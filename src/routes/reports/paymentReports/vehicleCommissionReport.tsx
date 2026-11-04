import React, { useMemo, useRef, useState } from "react";
import {
    Autocomplete,
    Box,
    Button,
    Chip,
    Collapse,
    createFilterOptions,
    Divider,
    FormControl,
    Grid,
    IconButton,
    InputAdornment,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    SelectChangeEvent,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableFooter,
    TableHead,
    TablePagination,
    TableRow,
    TextField,
    Typography,
    useTheme,
    Alert,
    FormControlLabel,
    Switch,
    Drawer,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { useQuery } from "@tanstack/react-query";
import dayjs, { Dayjs } from "dayjs";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useReactToPrint } from "react-to-print";
import * as XLSX from "xlsx";
import { FadingBalls } from "react-cssfx-loading";

// Icons
import Print from "@mui/icons-material/Print";
import Refresh from "@mui/icons-material/Refresh";
import FileDownloadOutlined from "@mui/icons-material/FileDownloadOutlined";
import Search from "@mui/icons-material/Search";
import FilterAltOff from "@mui/icons-material/FilterAltOff";
import KeyboardArrowDown from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUp from "@mui/icons-material/KeyboardArrowUp";
import DirectionsBusOutlined from "@mui/icons-material/DirectionsBusOutlined";
import PeopleAltOutlined from "@mui/icons-material/PeopleAltOutlined";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutline";
import PaidOutlined from "@mui/icons-material/PaidOutlined";
import ReceiptLongOutlined from "@mui/icons-material/ReceiptLongOutlined";
import Close from "@mui/icons-material/Close";

import getVehicleCommissionReport, {
    DEFAULT_VEHICLES,
    ETHIOPIAN_MONTHS,
    PaymentStatusFilter,
    VehicleCommissionQueryParams,
    VehicleCommissionRecord,
    VehicleCommissionTransaction,
    VehicleOption,
} from "../../../api/report/paymentReports/getVehicleCommissionReport";
import NoReportDataFound from "../documentReport/noReportData";
import DocumentPreview3 from "../../../components/V/preview/documentPreview3";
import { DrawerHeader } from "../../root";

// Format helper functions
function formatCurrency(amount?: number | null): string {
    if (amount == null || Number.isNaN(Number(amount))) return "-";
    return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(amount));
}

function formatDate(dateStr?: string | null): string {
    if (!dateStr) return "-";
    const d = dayjs(dateStr);
    return d.isValid() ? d.format("DD MMM YYYY") : String(dateStr);
}

// Payment status badge helper
function getStatusChip(status?: string | null) {
    const raw = String(status || "").trim().toUpperCase();
    if (!raw) return <Chip size="small" label="Unknown" variant="outlined" />;

    if (raw === "PAID" || raw === "FULLY_PAID") {
        return <Chip size="small" label={raw} color="success" />;
    }
    if (raw === "PARTIAL" || raw === "PARTIALLY_PAID") {
        return <Chip size="small" label={raw} color="warning" />;
    }
    if (raw === "UNPAID") {
        return <Chip size="small" label={raw} color="error" />;
    }
    return <Chip size="small" label={raw} variant="outlined" />;
}

// Extract student code with fallback mappings
function getRecordStudentCode(record: VehicleCommissionRecord): string {
    return String(
        record.studentCode ??
        record.personCode ??
        record.code ??
        record.id ??
        "-"
    );
}

// Extract full student name safely
function getRecordStudentName(record: VehicleCommissionRecord): string {
    if (record.fullName && String(record.fullName).trim()) {
        return String(record.fullName).trim();
    }
    if (record.studentName && String(record.studentName).trim()) {
        return String(record.studentName).trim();
    }
    if (record.name && String(record.name).trim()) {
        return String(record.name).trim();
    }
    const parts = [record.firstName, record.middleName, record.lastName].filter(Boolean);
    if (parts.length > 0) {
        return parts.join(" ");
    }
    return "-";
}

// Extract grade/class
function getRecordGrade(record: VehicleCommissionRecord): string {
    return String(
        record.studentClass ??
        record.grade ??
        record.class ??
        "-"
    );
}

// Extract section
function getRecordSection(record: VehicleCommissionRecord): string {
    return String(
        record.studentSection ??
        record.section ??
        "-"
    );
}

// Extract vehicle display string
function getRecordVehicleDisplay(record: VehicleCommissionRecord): string {
    const code = record.vehicleCode || record.vehicle || "";
    const name = record.vehicleName || "";
    const targa = record.vehicleTarga || "";

    if (name && targa) return `${name} (${targa})`;
    if (name) return name;
    if (targa) return `${code || "Vehicle"} (${targa})`;
    if (code) return String(code);
    return "-";
}

// Helper to calculate or extract student values for selected month or across all months
interface RecordRowData {
    expected: number;
    paid: number;
    remaining: number;
    commissionAmount: number;
    commissioned: boolean;
    status: string;
    monthLabel: string;
    transactions: VehicleCommissionTransaction[];
}

function getVehicleRecordRowData(
    record: VehicleCommissionRecord,
    selectedMonth: string
): RecordRowData {
    const list = Array.isArray(record.paymentInfo) ? record.paymentInfo : [];

    if (selectedMonth && selectedMonth !== "ALL") {
        const found = list.find(
            (item) => String(item.payment).toLowerCase() === String(selectedMonth).toLowerCase()
        );
        if (found) {
            const exp = Number(found.expectedAmount ?? 0);
            const pd = Number(found.paidAmount ?? 0);
            const rem = Number(found.left ?? Math.max(0, exp - pd));
            const comm = Number(found.commissionAmount ?? 0);
            const isComm = Boolean(found.commissioned || comm > 0);
            return {
                expected: exp,
                paid: pd,
                remaining: rem,
                commissionAmount: comm,
                commissioned: isComm,
                status: found.status || (pd >= exp && exp > 0 ? "PAID" : pd > 0 ? "PARTIAL" : "UNPAID"),
                monthLabel: found.payment,
                transactions: Array.isArray(found.transactions) ? found.transactions : [],
            };
        }
    }

    // "ALL" months aggregate
    let expected = 0;
    let paid = 0;
    let remaining = 0;
    let commissionAmount = 0;
    let commissioned = false;
    const transactions: VehicleCommissionTransaction[] = [];

    if (list.length > 0) {
        list.forEach((m) => {
            expected += Number(m.expectedAmount ?? 0);
            paid += Number(m.paidAmount ?? 0);
            remaining += Number(m.left ?? 0);
            commissionAmount += Number(m.commissionAmount ?? 0);
            if (m.commissioned || (m.commissionAmount && m.commissionAmount > 0)) {
                commissioned = true;
            }
            if (Array.isArray(m.transactions)) {
                transactions.push(...m.transactions);
            }
        });
    } else {
        expected = Number(record.totalExpected ?? 0);
        paid = Number(record.totalPaid ?? 0);
        remaining = Number(record.totalLeft ?? Math.max(0, expected - paid));
        commissionAmount = Number(record.totalCommission ?? record.commissionAmount ?? 0);
        commissioned = commissionAmount > 0;
    }

    let status = "UNPAID";
    if (paid >= expected && expected > 0) {
        status = "PAID";
    } else if (paid > 0) {
        status = "PARTIAL";
    }

    return {
        expected,
        paid,
        remaining,
        commissionAmount,
        commissioned,
        status,
        monthLabel: "All Months",
        transactions,
    };
}

const vehicleFilterOptions = createFilterOptions<VehicleOption>({
    stringify: (option) => `${option.name} ${option.code} ${option.targa || ""}`,
});

export default function VehicleCommissionReport() {
    const theme = useTheme();
    const componentRef = useRef<HTMLDivElement | null>(null);

    // Filter states
    const [selectedVehicle, setSelectedVehicle] = useState<VehicleOption | null>(null);
    const [vehicleInputValue, setVehicleInputValue] = useState<string>("");
    const [month, setMonth] = useState<string>("ALL");
    const [startDate, setStartDate] = useState<Dayjs | null>(null);
    const [endDate, setEndDate] = useState<Dayjs | null>(null);
    const [paymentStatus, setPaymentStatus] = useState<PaymentStatusFilter>("ALL");
    const [studentSearch, setStudentSearch] = useState<string>("");
    const [detail, setDetail] = useState<boolean>(true);

    // Pagination state
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(25);

    // Expandable row state
    const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

    // Voucher preview state
    const [previewCode, setPreviewCode] = useState<string | null>(null);

    // Build query params
    const queryParams: VehicleCommissionQueryParams = useMemo(() => {
        return {
            vehicleCode: selectedVehicle?.code || undefined,
            vehicle: selectedVehicle?.code || undefined,
            month: month !== "ALL" ? month : undefined,
            period: month !== "ALL" ? month : undefined,
            startDate: startDate && startDate.isValid() ? startDate.format("YYYY-MM-DD") : undefined,
            endDate: endDate && endDate.isValid() ? endDate.format("YYYY-MM-DD") : undefined,
            paymentStatus: paymentStatus !== "ALL" ? paymentStatus : undefined,
            studentCode: studentSearch.trim() || undefined,
            student: studentSearch.trim() || undefined,
            detail,
        };
    }, [selectedVehicle, month, startDate, endDate, paymentStatus, studentSearch, detail]);

    // Query fetch
    const {
        data: rawData,
        isFetching,
        isLoading,
        error,
        refetch,
    } = useQuery({
        queryKey: ["vehicle_commission_report", queryParams],
        queryFn: () => getVehicleCommissionReport(queryParams),
        staleTime: 1000 * 60 * 2,
    });

    // Normalize records into typed array
    const rawRecords: VehicleCommissionRecord[] = useMemo(() => {
        if (!rawData) return [];
        let items: any[] = [];
        if (Array.isArray(rawData)) {
            items = rawData;
        } else if (typeof rawData === "object" && rawData !== null) {
            const cast = rawData as Record<string, any>;
            if (Array.isArray(cast.data)) {
                items = cast.data;
            } else if (Array.isArray(cast.records)) {
                items = cast.records;
            } else if (Array.isArray(cast.result)) {
                items = cast.result;
            }
        }
        return items.filter((item) => {
            const code = String(item?.studentCode ?? "");
            return !code.toLowerCase().includes("total students");
        });
    }, [rawData]);

    // Available vehicles list (combines default known vehicles with any discovered from API records)
    const availableVehicles = useMemo<VehicleOption[]>(() => {
        const map = new Map<string, VehicleOption>();

        // Preload default vehicles
        DEFAULT_VEHICLES.forEach((v) => {
            map.set(v.code, { ...v });
        });

        // Scan raw records to extract all unique vehicles dynamically
        rawRecords.forEach((r) => {
            const vCode = String(r.vehicleCode || r.vehicle || "").trim();
            const vName = String(r.vehicleName || "").trim();
            const vTarga = String(r.vehicleTarga || "").trim();
            const vDriver = String(r.driverName || "").trim();

            if (vCode) {
                if (!map.has(vCode)) {
                    map.set(vCode, {
                        code: vCode,
                        name: vName || vCode,
                        targa: vTarga,
                        driver: vDriver,
                    });
                } else {
                    const existing = map.get(vCode)!;
                    if (!existing.targa && vTarga) existing.targa = vTarga;
                    if (!existing.driver && vDriver) existing.driver = vDriver;
                }
            }
        });

        return Array.from(map.values());
    }, [rawRecords]);

    // Filter records: when a vehicle is selected, filter by that vehicle; otherwise show all records assigned to vehicles
    const filteredRecords = useMemo(() => {
        let list = rawRecords;

        if (selectedVehicle?.code) {
            list = list.filter((r) => {
                const code = String(r.vehicleCode || r.vehicle || "").trim();
                return code.toLowerCase() === selectedVehicle.code.toLowerCase();
            });
        }

        if (paymentStatus && paymentStatus !== "ALL") {
            list = list.filter((r) => {
                const rowData = getVehicleRecordRowData(r, month);
                return rowData.status.toUpperCase() === paymentStatus.toUpperCase();
            });
        }

        if (studentSearch.trim()) {
            const q = studentSearch.toLowerCase().trim();
            list = list.filter((r) => {
                const name = getRecordStudentName(r).toLowerCase();
                const code = getRecordStudentCode(r).toLowerCase();
                const veh = getRecordVehicleDisplay(r).toLowerCase();
                return name.includes(q) || code.includes(q) || veh.includes(q);
            });
        }

        return list;
    }, [rawRecords, selectedVehicle, paymentStatus, month, studentSearch]);

    // Summary calculations
    const summaryMetrics = useMemo(() => {
        const vehiclesSet = new Set<string>();
        let assignedStudents = 0;
        let totalExpected = 0;
        let totalPaid = 0;
        let totalCommission = 0;
        let commissionedPeriodsCount = 0;

        filteredRecords.forEach((r) => {
            const vCode = r.vehicleCode || r.vehicle;
            if (vCode) vehiclesSet.add(String(vCode).trim());

            assignedStudents++;
            const rowData = getVehicleRecordRowData(r, month);
            totalExpected += rowData.expected;
            totalPaid += rowData.paid;
            totalCommission += rowData.commissionAmount;
            if (rowData.commissioned) {
                commissionedPeriodsCount++;
            }
        });

        return {
            totalVehicles: vehiclesSet.size || (selectedVehicle ? 1 : availableVehicles.length),
            assignedStudents,
            totalExpected,
            totalPaid,
            totalRemaining: Math.max(0, totalExpected - totalPaid),
            totalCommission,
            commissionedPeriodsCount,
        };
    }, [filteredRecords, month, selectedVehicle, availableVehicles]);

    // Paginated records for fast virtualized rendering
    const paginatedRecords = useMemo(() => {
        const start = page * rowsPerPage;
        return filteredRecords.slice(start, start + rowsPerPage);
    }, [filteredRecords, page, rowsPerPage]);

    // Toggle expand row
    const toggleExpandRow = (key: string) => {
        setExpandedRows((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    // Expand / collapse all rows on current page
    const toggleAllCurrentPageRows = () => {
        const allExpanded = paginatedRecords.every((_, idx) => expandedRows[String(page * rowsPerPage + idx)]);
        const next = { ...expandedRows };
        paginatedRecords.forEach((_, idx) => {
            next[String(page * rowsPerPage + idx)] = !allExpanded;
        });
        setExpandedRows(next);
    };

    // Reset filters
    const handleResetFilters = () => {
        setSelectedVehicle(null);
        setVehicleInputValue("");
        setMonth("ALL");
        setStartDate(null);
        setEndDate(null);
        setPaymentStatus("ALL");
        setStudentSearch("");
        setDetail(true);
        setPage(0);
    };

    // Print handler
    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
        documentTitle: `Vehicle_Commission_Report_${dayjs().format("YYYY-MM-DD")}`,
    });

    // Export to Excel handler (exports all filtered records)
    const handleExportExcel = () => {
        if (!filteredRecords || filteredRecords.length === 0) return;

        const excelRows = filteredRecords.map((item, idx) => {
            const code = getRecordStudentCode(item);
            const name = getRecordStudentName(item);
            const gr = getRecordGrade(item);
            const sec = getRecordSection(item);
            const veh = getRecordVehicleDisplay(item);
            const rowData = getVehicleRecordRowData(item, month);

            return {
                "No.": idx + 1,
                "Vehicle": veh,
                "Student Code": code,
                "Student Name": name,
                "Grade": gr,
                "Section": sec,
                "Period / Month": rowData.monthLabel,
                "Expected Amount": rowData.expected,
                "Paid Amount": rowData.paid,
                "Commission Amount": rowData.commissionAmount,
                "Commissioned": rowData.commissioned ? "YES" : "NO",
                "Remaining Balance": rowData.remaining,
                "Payment Status": rowData.status,
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(excelRows);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Vehicle Commission");
        XLSX.writeFile(workbook, `Vehicle_Commission_Report_${dayjs().format("YYYY-MM-DD")}.xlsx`);
    };

    return (
        <Stack spacing={2} sx={{ p: { xs: 1, sm: 2 }, height: "100%" }}>
            {/* Header Title Bar */}
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 1.5 }}>
                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    spacing={1.5}
                >
                    <Box>
                        <Typography variant="h6" sx={{ fontWeight: "bold", color: "text.primary" }}>
                            Vehicle Commission Report
                        </Typography>
                        <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 400 }}>
                            Vehicle transport payment tracking and commission breakdown (Document Definitions 342 & 343)
                        </Typography>
                    </Box>

                    <Stack direction="row" spacing={1} flexWrap="wrap">
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Refresh />}
                            onClick={() => refetch()}
                            disabled={isFetching}
                        >
                            Refresh
                        </Button>
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Print />}
                            onClick={handlePrint}
                            disabled={filteredRecords.length === 0}
                        >
                            Print
                        </Button>
                        <Button
                            size="small"
                            variant="contained"
                            color="primary"
                            startIcon={<FileDownloadOutlined />}
                            onClick={handleExportExcel}
                            disabled={filteredRecords.length === 0}
                        >
                            Export Excel
                        </Button>
                    </Stack>
                </Stack>
            </Paper>

            {/* Summary Cards */}
            <Grid container spacing={2}>
                {/* Total Vehicles */}
                <Grid item xs={12} sm={6} md={2}>
                    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 1.5 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400 }}>
                                    Vehicles
                                </Typography>
                                <Typography variant="h6" sx={{ color: "text.primary", fontWeight: 400 }}>
                                    {summaryMetrics.totalVehicles}
                                </Typography>
                            </Box>
                            <DirectionsBusOutlined color="primary" />
                        </Stack>
                    </Paper>
                </Grid>

                {/* Assigned Students */}
                <Grid item xs={12} sm={6} md={2}>
                    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 1.5 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400 }}>
                                    Assigned Students
                                </Typography>
                                <Typography variant="h6" sx={{ color: "text.primary", fontWeight: 400 }}>
                                    {summaryMetrics.assignedStudents}
                                </Typography>
                            </Box>
                            <PeopleAltOutlined color="info" />
                        </Stack>
                    </Paper>
                </Grid>

                {/* Expected Transport Fee */}
                <Grid item xs={12} sm={6} md={2}>
                    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 1.5 }}>
                        <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400 }}>
                            Expected Transport Fee
                        </Typography>
                        <Typography variant="h6" sx={{ color: "primary.main", fontWeight: 400 }}>
                            ETB {formatCurrency(summaryMetrics.totalExpected)}
                        </Typography>
                    </Paper>
                </Grid>

                {/* Paid Transport Fee */}
                <Grid item xs={12} sm={6} md={2}>
                    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 1.5 }}>
                        <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400 }}>
                            Paid Transport Fee
                        </Typography>
                        <Typography variant="h6" sx={{ color: "success.main", fontWeight: 400 }}>
                            ETB {formatCurrency(summaryMetrics.totalPaid)}
                        </Typography>
                    </Paper>
                </Grid>

                {/* Total Commission */}
                <Grid item xs={12} sm={6} md={2}>
                    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 1.5, bgcolor: "action.hover" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400 }}>
                                    Total Commission
                                </Typography>
                                <Typography variant="h6" sx={{ color: "warning.dark", fontWeight: 400 }}>
                                    ETB {formatCurrency(summaryMetrics.totalCommission)}
                                </Typography>
                            </Box>
                            <PaidOutlined color="warning" />
                        </Stack>
                    </Paper>
                </Grid>

                {/* Commissioned Periods */}
                <Grid item xs={12} sm={6} md={2}>
                    <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 1.5 }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400 }}>
                                    Commissioned Months
                                </Typography>
                                <Typography variant="h6" sx={{ color: "text.primary", fontWeight: 400 }}>
                                    {summaryMetrics.commissionedPeriodsCount}
                                </Typography>
                            </Box>
                            <CheckCircleOutline color="success" />
                        </Stack>
                    </Paper>
                </Grid>
            </Grid>

            {/* Filter Bar */}
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 1.5 }}>
                <Grid container spacing={1.5} alignItems="center">
                    {/* Vehicle Autocomplete (behaves like Unilever UnderOver Van dropdown) */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Autocomplete
                            id="vehicle-select"
                            size="small"
                            fullWidth
                            openOnFocus
                            options={availableVehicles}
                            value={selectedVehicle}
                            onChange={(_event, newValue: VehicleOption | null) => {
                                setSelectedVehicle(newValue);
                                setPage(0);
                            }}
                            inputValue={vehicleInputValue}
                            onInputChange={(_event, newInputValue) => {
                                setVehicleInputValue(newInputValue);
                                if (!newInputValue) {
                                    setSelectedVehicle(null);
                                }
                            }}
                            getOptionLabel={(option) => {
                                if (!option) return "";
                                const targaStr = option.targa ? ` [${option.targa}]` : "";
                                return `${option.name}${targaStr} (${option.code})`;
                            }}
                            isOptionEqualToValue={(option, val) => option.code === val.code}
                            filterOptions={vehicleFilterOptions}
                            loading={isLoading}
                            loadingText="Loading vehicles..."
                            noOptionsText="No vehicles found"
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Vehicle"
                                    placeholder="Search by name, Targa, or code..."
                                    size="small"
                                    InputProps={{
                                        ...params.InputProps,
                                        startAdornment: (
                                            <>
                                                <InputAdornment position="start">
                                                    <DirectionsBusOutlined fontSize="small" color="action" />
                                                </InputAdornment>
                                                {params.InputProps.startAdornment}
                                            </>
                                        ),
                                    }}
                                />
                            )}
                            renderOption={(props, option, { inputValue }) => {
                                const { key, ...otherProps } = props;
                                const nameMatches = match(option.name, inputValue, { insideWords: true });
                                const nameParts = parse(option.name, nameMatches);
                                const codeMatches = match(option.code, inputValue, { insideWords: true });
                                const codeParts = parse(option.code, codeMatches);
                                const targaMatches = match(option.targa || "", inputValue, { insideWords: true });
                                const targaParts = parse(option.targa || "", targaMatches);

                                return (
                                    <Box
                                        component="li"
                                        key={key || option.code}
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            width: "100%",
                                            gap: 1,
                                            py: 0.5,
                                        }}
                                        {...otherProps}
                                    >
                                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis",
                                                    whiteSpace: "nowrap",
                                                    fontWeight: 400,
                                                }}
                                            >
                                                {nameParts.map((part, index) => (
                                                    <span
                                                        key={index}
                                                        style={{
                                                            fontWeight: part.highlight ? 600 : 400,
                                                            color: part.highlight ? theme.palette.primary.main : "inherit",
                                                        }}
                                                    >
                                                        {part.text}
                                                    </span>
                                                ))}
                                            </Typography>
                                            {option.targa && (
                                                <Typography
                                                    variant="caption"
                                                    sx={{ color: "text.secondary", fontWeight: 400 }}
                                                >
                                                    Targa:{" "}
                                                    {targaParts.map((part, index) => (
                                                        <span
                                                            key={index}
                                                            style={{
                                                                fontWeight: part.highlight ? 600 : 400,
                                                                color: part.highlight ? theme.palette.primary.main : "inherit",
                                                            }}
                                                        >
                                                            {part.text}
                                                        </span>
                                                    ))}
                                                </Typography>
                                            )}
                                        </Box>

                                        {option.code && (
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    color: "text.secondary",
                                                    flexShrink: 0,
                                                    backgroundColor: "action.hover",
                                                    px: 0.75,
                                                    py: 0.25,
                                                    borderRadius: 0.5,
                                                    fontWeight: 400,
                                                }}
                                            >
                                                {codeParts.map((part, index) => (
                                                    <span
                                                        key={index}
                                                        style={{
                                                            fontWeight: part.highlight ? 600 : 400,
                                                            color: part.highlight ? theme.palette.primary.main : "inherit",
                                                        }}
                                                    >
                                                        {part.text}
                                                    </span>
                                                ))}
                                            </Typography>
                                        )}
                                    </Box>
                                );
                            }}
                        />
                    </Grid>

                    {/* Ethiopian Month / Period */}
                    <Grid item xs={12} sm={6} md={2}>
                        <FormControl fullWidth size="small">
                            <InputLabel id="ethiopian-month-label">Month / Period</InputLabel>
                            <Select
                                labelId="ethiopian-month-label"
                                value={month}
                                label="Month / Period"
                                onChange={(e: SelectChangeEvent) => {
                                    setMonth(e.target.value);
                                    setPage(0);
                                }}
                            >
                                <MenuItem value="ALL">All Months</MenuItem>
                                {ETHIOPIAN_MONTHS.map((m) => (
                                    <MenuItem key={m} value={m}>
                                        {m}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>

                    {/* Start Date */}
                    <Grid item xs={12} sm={6} md={2}>
                        <DatePicker
                            label="Start Date"
                            value={startDate}
                            onChange={(newValue) => {
                                setStartDate(newValue);
                                setPage(0);
                            }}
                            slotProps={{
                                textField: {
                                    size: "small",
                                    fullWidth: true,
                                },
                            }}
                        />
                    </Grid>

                    {/* End Date */}
                    <Grid item xs={12} sm={6} md={2}>
                        <DatePicker
                            label="End Date"
                            value={endDate}
                            onChange={(newValue) => {
                                setEndDate(newValue);
                                setPage(0);
                            }}
                            slotProps={{
                                textField: {
                                    size: "small",
                                    fullWidth: true,
                                },
                            }}
                        />
                    </Grid>

                    {/* Payment Status */}
                    <Grid item xs={12} sm={6} md={1.5}>
                        <FormControl fullWidth size="small">
                            <InputLabel id="payment-status-label">Status</InputLabel>
                            <Select
                                labelId="payment-status-label"
                                value={paymentStatus}
                                label="Status"
                                onChange={(e: SelectChangeEvent) => {
                                    setPaymentStatus(e.target.value as PaymentStatusFilter);
                                    setPage(0);
                                }}
                            >
                                <MenuItem value="ALL">All Statuses</MenuItem>
                                <MenuItem value="PAID">PAID</MenuItem>
                                <MenuItem value="UNPAID">UNPAID</MenuItem>
                                <MenuItem value="PARTIAL">PARTIAL</MenuItem>
                                <MenuItem value="FULLY_PAID">FULLY_PAID</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    {/* Search Student / Text */}
                    <Grid item xs={12} sm={6} md={1.5}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Search Student"
                            placeholder="Name or code..."
                            value={studentSearch}
                            onChange={(e) => {
                                setStudentSearch(e.target.value);
                                setPage(0);
                            }}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search fontSize="small" color="action" />
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Grid>

                    {/* Options: Detail Switch & Clear Filters */}
                    <Grid item xs={12}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap">
                            <FormControlLabel
                                control={
                                    <Switch
                                        size="small"
                                        checked={detail}
                                        onChange={(e) => setDetail(e.target.checked)}
                                    />
                                }
                                label={
                                    <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 400 }}>
                                        Include Transactions (Document Definitions 342 & 343)
                                    </Typography>
                                }
                            />

                            <Button
                                size="small"
                                color="inherit"
                                startIcon={<FilterAltOff />}
                                onClick={handleResetFilters}
                            >
                                Clear Filters
                            </Button>
                        </Stack>
                    </Grid>
                </Grid>
            </Paper>

            {/* Error Message */}
            {error && (
                <Alert
                    severity="error"
                    action={
                        <Button color="inherit" size="small" onClick={() => refetch()}>
                            Retry
                        </Button>
                    }
                >
                    {error instanceof Error ? error.message : "Failed to load vehicle commission report."}
                </Alert>
            )}

            {/* Main Report Table Container */}
            <Paper variant="outlined" sx={{ flexGrow: 1, borderRadius: 1.5, overflow: "hidden" }} ref={componentRef}>
                <TableContainer sx={{ maxHeight: "calc(100vh - 430px)" }}>
                    <Table stickyHeader size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ width: 48, fontWeight: "bold" }}>
                                    <IconButton size="small" onClick={toggleAllCurrentPageRows}>
                                        <KeyboardArrowDown fontSize="small" />
                                    </IconButton>
                                </TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>No.</TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>Vehicle</TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>Student Code</TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>Student Name</TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>Grade / Class</TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>Section</TableCell>
                                <TableCell sx={{ fontWeight: "bold" }}>Month</TableCell>
                                <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                    Expected Amount
                                </TableCell>
                                <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                    Paid Amount
                                </TableCell>
                                <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                    Commission
                                </TableCell>
                                <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                    Remaining
                                </TableCell>
                                <TableCell align="center" sx={{ fontWeight: "bold" }}>
                                    Status
                                </TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {isFetching && filteredRecords.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={13} align="center" sx={{ py: 6 }}>
                                        <Stack direction="column" alignItems="center" spacing={2}>
                                            <FadingBalls color={theme.palette.primary.main} width="40px" height="15px" />
                                            <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 400 }}>
                                                Loading vehicle commission records...
                                            </Typography>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ) : filteredRecords.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={13} align="center" sx={{ py: 4 }}>
                                        <NoReportDataFound />
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedRecords.map((record, index) => {
                                    const globalIndex = page * rowsPerPage + index;
                                    const rowKey = String(record.studentCode ?? record.personCode ?? globalIndex);
                                    const isExpanded = Boolean(expandedRows[String(globalIndex)]);
                                    const studentName = getRecordStudentName(record);
                                    const studentCode = getRecordStudentCode(record);
                                    const gradeVal = getRecordGrade(record);
                                    const sectionVal = getRecordSection(record);
                                    const vehicleDisplay = getRecordVehicleDisplay(record);
                                    const rowData = getVehicleRecordRowData(record, month);
                                    const txs = rowData.transactions;

                                    return (
                                        <React.Fragment key={rowKey}>
                                            <TableRow
                                                hover
                                                sx={{
                                                    backgroundColor: isExpanded ? "action.hover" : "inherit",
                                                    "& > *": { borderBottom: isExpanded ? "unset" : undefined },
                                                }}
                                            >
                                                {/* Expand Arrow */}
                                                <TableCell>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => toggleExpandRow(String(globalIndex))}
                                                    >
                                                        {isExpanded ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                                                    </IconButton>
                                                </TableCell>

                                                {/* No. */}
                                                <TableCell sx={{ color: "text.secondary" }}>
                                                    {globalIndex + 1}
                                                </TableCell>

                                                {/* Vehicle */}
                                                <TableCell sx={{ color: "text.primary" }}>
                                                    {vehicleDisplay}
                                                </TableCell>

                                                {/* Student Code */}
                                                <TableCell sx={{ color: "text.primary" }}>
                                                    {studentCode}
                                                </TableCell>

                                                {/* Student Name */}
                                                <TableCell>
                                                    {studentName}
                                                </TableCell>

                                                {/* Grade */}
                                                <TableCell>
                                                    {gradeVal !== "-" ? `${gradeVal}` : "-"}
                                                </TableCell>

                                                {/* Section */}
                                                <TableCell>
                                                    {sectionVal}
                                                </TableCell>

                                                {/* Period / Month */}
                                                <TableCell>
                                                    {rowData.monthLabel}
                                                </TableCell>

                                                {/* Expected Amount */}
                                                <TableCell align="right">
                                                    ETB {formatCurrency(rowData.expected)}
                                                </TableCell>

                                                {/* Paid Amount */}
                                                <TableCell align="right" sx={{ color: "success.main" }}>
                                                    ETB {formatCurrency(rowData.paid)}
                                                </TableCell>

                                                {/* Commission Amount */}
                                                <TableCell align="right">
                                                    <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={0.75}>
                                                        {rowData.commissioned && (
                                                            <Chip
                                                                size="small"
                                                                label="Commissioned"
                                                                color="warning"
                                                                variant="outlined"
                                                                sx={{ height: 20, fontSize: "0.68rem" }}
                                                            />
                                                        )}
                                                        <Typography variant="body2" sx={{ fontWeight: 400, color: rowData.commissionAmount > 0 ? "warning.dark" : "inherit" }}>
                                                            ETB {formatCurrency(rowData.commissionAmount)}
                                                        </Typography>
                                                    </Stack>
                                                </TableCell>

                                                {/* Remaining Balance */}
                                                <TableCell align="right" sx={{ color: rowData.remaining > 0 ? "error.main" : "text.secondary" }}>
                                                    ETB {formatCurrency(rowData.remaining)}
                                                </TableCell>

                                                {/* Payment Status */}
                                                <TableCell align="center">
                                                    {getStatusChip(rowData.status)}
                                                </TableCell>
                                            </TableRow>

                                            {/* Expanded Row Breakdown & Transactions */}
                                            <TableRow>
                                                <TableCell
                                                    colSpan={13}
                                                    sx={{
                                                        p: 0,
                                                        backgroundColor: "inherit",
                                                    }}
                                                >
                                                    <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                                        <Box
                                                            sx={{
                                                                p: 2,
                                                                m: 1,
                                                                borderRadius: 1,
                                                                backgroundColor: "#f4f5f7",
                                                                border: "1px solid #dcdfe4",
                                                            }}
                                                        >
                                                            <Typography
                                                                variant="subtitle2"
                                                                sx={{
                                                                    mb: 1.5,
                                                                    fontWeight: "bold",
                                                                    color: "#374151",
                                                                }}
                                                            >
                                                                Vehicle Transport Commission & Transactions: {studentName} ({studentCode}) — {vehicleDisplay}
                                                            </Typography>

                                                            {/* Monthly Breakdown Table */}
                                                            <Table size="small" sx={{ mb: 2, backgroundColor: "background.paper", borderRadius: 1 }}>
                                                                <TableHead>
                                                                    <TableRow sx={{ backgroundColor: "action.hover" }}>
                                                                        <TableCell sx={{ fontWeight: "bold" }}>Month / Period</TableCell>
                                                                        <TableCell align="right" sx={{ fontWeight: "bold" }}>Expected Amount</TableCell>
                                                                        <TableCell align="right" sx={{ fontWeight: "bold" }}>Paid Amount</TableCell>
                                                                        <TableCell align="right" sx={{ fontWeight: "bold" }}>Commission</TableCell>
                                                                        <TableCell align="center" sx={{ fontWeight: "bold" }}>Commission Status</TableCell>
                                                                        <TableCell align="right" sx={{ fontWeight: "bold" }}>Remaining</TableCell>
                                                                        <TableCell align="center" sx={{ fontWeight: "bold" }}>Status</TableCell>
                                                                    </TableRow>
                                                                </TableHead>
                                                                <TableBody>
                                                                    {Array.isArray(record.paymentInfo) && record.paymentInfo.length > 0 ? (
                                                                        record.paymentInfo.map((p) => (
                                                                            <TableRow key={p.payment} hover>
                                                                                <TableCell sx={{ color: "text.primary" }}>
                                                                                    {p.payment} {p.nameAm ? `(${p.nameAm})` : ""}
                                                                                </TableCell>
                                                                                <TableCell align="right">
                                                                                    ETB {formatCurrency(p.expectedAmount)}
                                                                                </TableCell>
                                                                                <TableCell align="right" sx={{ color: "success.main" }}>
                                                                                    ETB {formatCurrency(p.paidAmount)}
                                                                                </TableCell>
                                                                                <TableCell align="right" sx={{ color: p.commissionAmount ? "warning.dark" : "inherit" }}>
                                                                                    ETB {formatCurrency(p.commissionAmount || 0)}
                                                                                </TableCell>
                                                                                <TableCell align="center">
                                                                                    {p.commissioned ? (
                                                                                        <Chip size="small" label="Commissioned" color="warning" sx={{ height: 20 }} />
                                                                                    ) : (
                                                                                        <Typography variant="caption" sx={{ color: "text.secondary" }}>None</Typography>
                                                                                    )}
                                                                                </TableCell>
                                                                                <TableCell align="right" sx={{ color: p.left > 0 ? "error.main" : "text.secondary" }}>
                                                                                    ETB {formatCurrency(p.left)}
                                                                                </TableCell>
                                                                                <TableCell align="center">
                                                                                    {getStatusChip(p.status)}
                                                                                </TableCell>
                                                                            </TableRow>
                                                                        ))
                                                                    ) : (
                                                                        <TableRow>
                                                                            <TableCell colSpan={7} align="center">
                                                                                No period breakdown available.
                                                                            </TableCell>
                                                                        </TableRow>
                                                                    )}
                                                                </TableBody>
                                                            </Table>

                                                            {/* Transaction Details (Document Definitions 342 & 343) */}
                                                            <Typography
                                                                variant="subtitle2"
                                                                sx={{
                                                                    mb: 1,
                                                                    fontWeight: "bold",
                                                                    color: "#374151",
                                                                }}
                                                            >
                                                                Recorded Transport & Commission Vouchers ({txs.length})
                                                            </Typography>

                                                            {txs.length === 0 ? (
                                                                <Typography variant="body2" sx={{ color: "text.secondary", py: 1 }}>
                                                                    No transaction vouchers found for this record.
                                                                </Typography>
                                                            ) : (
                                                                <Table size="small" sx={{ backgroundColor: "background.paper", borderRadius: 1 }}>
                                                                    <TableHead>
                                                                        <TableRow sx={{ backgroundColor: "action.hover" }}>
                                                                            <TableCell sx={{ fontWeight: "bold" }}>Document Code</TableCell>
                                                                            <TableCell sx={{ fontWeight: "bold" }}>Type</TableCell>
                                                                            <TableCell sx={{ fontWeight: "bold" }}>Date</TableCell>
                                                                            <TableCell align="right" sx={{ fontWeight: "bold" }}>Amount</TableCell>
                                                                            <TableCell sx={{ fontWeight: "bold" }}>Parent Receipt</TableCell>
                                                                            <TableCell sx={{ fontWeight: "bold" }}>Reference</TableCell>
                                                                            <TableCell align="center" sx={{ fontWeight: "bold" }}>Status</TableCell>
                                                                            <TableCell align="center" sx={{ fontWeight: "bold" }}>Action</TableCell>
                                                                        </TableRow>
                                                                    </TableHead>
                                                                    <TableBody>
                                                                        {txs.map((tx, txIdx) => (
                                                                            <TableRow key={tx.documentCode || txIdx} hover>
                                                                                <TableCell sx={{ color: "text.primary" }}>
                                                                                    {tx.documentCode || "-"}
                                                                                </TableCell>
                                                                                <TableCell>
                                                                                    {String(tx.documentCode).startsWith("BPV") ? (
                                                                                        <Chip size="small" label="Payment (342)" color="primary" variant="outlined" sx={{ height: 20 }} />
                                                                                    ) : (
                                                                                        <Chip size="small" label="Receipt (343)" color="secondary" variant="outlined" sx={{ height: 20 }} />
                                                                                    )}
                                                                                </TableCell>
                                                                                <TableCell>{formatDate(tx.date)}</TableCell>
                                                                                <TableCell align="right" sx={{ color: "success.main" }}>
                                                                                    ETB {formatCurrency(tx.amount)}
                                                                                </TableCell>
                                                                                <TableCell>{tx.parentReceiptCode || "-"}</TableCell>
                                                                                <TableCell>{tx.reference || "-"}</TableCell>
                                                                                <TableCell align="center">
                                                                                    {tx.isApproved ? (
                                                                                        <Chip size="small" label="Approved" color="success" sx={{ height: 20 }} />
                                                                                    ) : tx.isIssued ? (
                                                                                        <Chip size="small" label="Issued" color="info" sx={{ height: 20 }} />
                                                                                    ) : (
                                                                                        <Chip size="small" label="Draft" variant="outlined" sx={{ height: 20 }} />
                                                                                    )}
                                                                                </TableCell>
                                                                                <TableCell align="center">
                                                                                    <Button
                                                                                        size="small"
                                                                                        variant="text"
                                                                                        startIcon={<ReceiptLongOutlined />}
                                                                                        onClick={() => setPreviewCode(tx.documentCode)}
                                                                                    >
                                                                                        View
                                                                                    </Button>
                                                                                </TableCell>
                                                                            </TableRow>
                                                                        ))}
                                                                    </TableBody>
                                                                </Table>
                                                            )}
                                                        </Box>
                                                    </Collapse>
                                                </TableCell>
                                            </TableRow>
                                        </React.Fragment>
                                    );
                                })
                            )}
                        </TableBody>

                        {/* Grand Total Footer */}
                        {filteredRecords.length > 0 && (
                            <TableFooter>
                                <TableRow sx={{ backgroundColor: "action.hover" }}>
                                    <TableCell colSpan={8} align="right" sx={{ fontWeight: "bold" }}>
                                        Grand Total:
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold", color: "primary.main" }}>
                                        ETB {formatCurrency(summaryMetrics.totalExpected)}
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold", color: "success.main" }}>
                                        ETB {formatCurrency(summaryMetrics.totalPaid)}
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold", color: "warning.dark" }}>
                                        ETB {formatCurrency(summaryMetrics.totalCommission)}
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold", color: summaryMetrics.totalRemaining > 0 ? "error.main" : "text.secondary" }}>
                                        ETB {formatCurrency(summaryMetrics.totalRemaining)}
                                    </TableCell>
                                    <TableCell />
                                </TableRow>
                            </TableFooter>
                        )}
                    </Table>
                </TableContainer>

                {/* Pagination */}
                <TablePagination
                    rowsPerPageOptions={[10, 25, 50, 100]}
                    component="div"
                    count={filteredRecords.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={(_, newPage) => setPage(newPage)}
                    onRowsPerPageChange={(event) => {
                        setRowsPerPage(parseInt(event.target.value, 10));
                        setPage(0);
                    }}
                />
            </Paper>

            {/* Voucher Preview Drawer */}
            <Drawer
                anchor="right"
                open={Boolean(previewCode)}
                onClose={() => setPreviewCode(null)}
                PaperProps={{ sx: { width: { xs: "100%", sm: "80%", md: "70%", lg: "60%" } } }}
            >
                <DrawerHeader>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ width: "100%", px: 2 }}>
                        <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                            Voucher Details: {previewCode}
                        </Typography>
                        <IconButton onClick={() => setPreviewCode(null)}>
                            <Close />
                        </IconButton>
                    </Stack>
                </DrawerHeader>
                <Divider />
                <Box sx={{ p: 2, overflowY: "auto", height: "calc(100vh - 64px)" }}>
                    {previewCode && (
                        <DocumentPreview3
                            handlePreviewClose={() => setPreviewCode(null)}
                            providedDocumentCode={previewCode}
                            type="L"
                            origin="reference"
                        />
                    )}
                </Box>
            </Drawer>
        </Stack>
    );
}

