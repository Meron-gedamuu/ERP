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
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutline";
import PaidOutlined from "@mui/icons-material/PaidOutlined";
import ReceiptLongOutlined from "@mui/icons-material/ReceiptLongOutlined";
import Close from "@mui/icons-material/Close";
import CheckCircle from "@mui/icons-material/CheckCircle";
import RadioButtonUnchecked from "@mui/icons-material/RadioButtonUnchecked";

import getVehicleCommissionReport, {
    ETHIOPIAN_MONTHS,
    VehicleCommissionQueryParams,
    VehicleCommissionRecord,
    VehicleCommissionTransaction,
    VehicleCommissionMonthInfo,
    VehicleOption,
} from "../../../api/report/paymentReports/getVehicleCommissionReport";
import NoReportDataFound from "../documentReport/noReportData";
import DocumentPreview3 from "../../../components/V/preview/documentPreview3";
import { DrawerHeader } from "../../root";

// Format currency
function formatCurrency(amount?: number | null): string {
    if (amount == null || Number.isNaN(Number(amount))) return "-";
    return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(amount));
}

// Format date
function formatDate(dateStr?: string | null): string {
    if (!dateStr) return "-";
    const d = dayjs(dateStr);
    return d.isValid() ? d.format("DD MMM YYYY") : String(dateStr);
}

// Extract vehicle row metrics depending on whether an Ethiopian month is selected
interface VehicleRowMetrics {
    studentCount: number;
    vehicleAmount: number;
    commissionAmount: number;
    totalAmount: number;
    periodLabel: string;
    transactions: VehicleCommissionTransaction[];
    hasActivity: boolean;
}

function getVehicleRowMetrics(
    record: VehicleCommissionRecord,
    selectedMonth: string
): VehicleRowMetrics {
    const isSpecificMonth = Boolean(selectedMonth && selectedMonth !== "ALL");
    const paymentInfoList = Array.isArray(record.paymentInfo) ? record.paymentInfo : [];

    if (isSpecificMonth) {
        const monthItem = paymentInfoList.find(
            (p) => String(p.month || p.payment || p.period).toLowerCase() === selectedMonth.toLowerCase()
        );

        if (monthItem) {
            const vAmt = Number(monthItem.totalAmountPaidForVehicle ?? monthItem.approvedAmountPaidForVehicle ?? 0);
            const cAmt = Number(monthItem.commissionAmount ?? monthItem.approvedCommissionAmount ?? 0);
            const tAmt = Number(monthItem.totalAmount ?? monthItem.totalApprovedAmount ?? vAmt + cAmt);
            const sCount = Number(monthItem.studentCount ?? 0);
            const txs = Array.isArray(monthItem.transactions) ? monthItem.transactions : [];

            return {
                studentCount: sCount,
                vehicleAmount: vAmt,
                commissionAmount: cAmt,
                totalAmount: tAmt,
                periodLabel: monthItem.month || monthItem.payment || selectedMonth,
                transactions: txs,
                hasActivity: vAmt > 0 || cAmt > 0 || txs.length > 0,
            };
        }

        return {
            studentCount: 0,
            vehicleAmount: 0,
            commissionAmount: 0,
            totalAmount: 0,
            periodLabel: selectedMonth,
            transactions: [],
            hasActivity: false,
        };
    }

    // "ALL" months
    const vAmt = Number(record.totalAmountPaidForVehicle ?? record.approvedAmountPaidForVehicle ?? 0);
    const cAmt = Number(record.totalCommissionAmount ?? record.commissionAmount ?? record.approvedCommissionAmount ?? 0);
    const tAmt = Number(record.totalAmount ?? record.totalApprovedAmount ?? vAmt + cAmt);
    const sCount = Number(record.studentCount ?? 0);

    let txs = Array.isArray(record.transactions) ? record.transactions : [];
    if (txs.length === 0 && paymentInfoList.length > 0) {
        paymentInfoList.forEach((pi) => {
            if (Array.isArray(pi.transactions) && pi.transactions.length > 0) {
                txs.push(...pi.transactions);
            }
        });
    }

    return {
        studentCount: sCount,
        vehicleAmount: vAmt,
        commissionAmount: cAmt,
        totalAmount: tAmt,
        periodLabel: "All Months",
        transactions: txs,
        hasActivity: vAmt > 0 || cAmt > 0 || txs.length > 0,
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
    const [detail, setDetail] = useState<boolean>(true);
    const [searchFilter, setSearchFilter] = useState<string>("");

    // Pagination state
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(25);

    // Expandable row state
    const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

    // Document Preview state
    const [previewCode, setPreviewCode] = useState<string | null>(null);

    // Build query params
    const effectiveVehicleCode = selectedVehicle?.code;
    const queryParams: VehicleCommissionQueryParams = useMemo(() => {
        return {
            vehicleCode: effectiveVehicleCode,
            vehicle: effectiveVehicleCode,
            month: month !== "ALL" ? month : undefined,
            period: month !== "ALL" ? month : undefined,
            startDate: startDate && startDate.isValid() ? startDate.format("YYYY-MM-DD") : undefined,
            endDate: endDate && endDate.isValid() ? endDate.format("YYYY-MM-DD") : undefined,
            detail,
        };
    }, [effectiveVehicleCode, month, startDate, endDate, detail]);

    // Fetch confirmed endpoint: GET /api/voucher/report/transport/vehicle-commission
    const {
        data: apiResponse,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ["transport_vehicle_commission_report", queryParams],
        queryFn: () => getVehicleCommissionReport(queryParams),
        staleTime: 1000 * 60 * 5,
    });

    // Normalize vehicle records
    const rawRecords: VehicleCommissionRecord[] = useMemo(() => {
        if (!apiResponse) return [];
        if (Array.isArray(apiResponse.data)) return apiResponse.data;
        if (Array.isArray(apiResponse)) return apiResponse as VehicleCommissionRecord[];
        return [];
    }, [apiResponse]);

    // Vehicle options for Autocomplete (deduplicated from API)
    const availableVehicles: VehicleOption[] = useMemo(() => {
        const map = new Map<string, VehicleOption>();

        rawRecords.forEach((r) => {
            const code = String(r.vehicleCode || "").trim();
            if (!code) return;
            const name = String(r.vehicleName || code).trim();
            const targa = String(r.vehicleTarga || "").trim();
            const driver = String(r.driverName || "").trim();
            const studentCount = Number(r.studentCount ?? 0);

            if (!map.has(code)) {
                map.set(code, {
                    code,
                    name,
                    targa,
                    driver,
                    studentCount,
                });
            }
        });

        return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
    }, [rawRecords]);

    // Client-side quick search filter (name, code, targa, driver)
    const filteredRecords = useMemo(() => {
        let list = rawRecords;

        if (searchFilter.trim()) {
            const q = searchFilter.toLowerCase().trim();
            list = list.filter((r) => {
                const name = String(r.vehicleName || "").toLowerCase();
                const code = String(r.vehicleCode || "").toLowerCase();
                const targa = String(r.vehicleTarga || "").toLowerCase();
                const driver = String(r.driverName || "").toLowerCase();
                return name.includes(q) || code.includes(q) || targa.includes(q) || driver.includes(q);
            });
        }

        return list;
    }, [rawRecords, searchFilter]);

    // Summary metrics (using backend summary if present)
    const summaryMetrics = useMemo(() => {
        const backendSum = apiResponse?.summary;

        if (backendSum && !searchFilter.trim()) {
            return {
                totalVehicles: backendSum.totalVehicles ?? rawRecords.length,
                activeVehicles: backendSum.activeVehiclesWithTransactions ?? 0,
                totalVehicleAmount: Number(backendSum.totalVehicleAmount ?? 0),
                totalCommissionAmount: Number(backendSum.totalCommissionAmount ?? 0),
                totalAmount: Number(backendSum.totalAmount ?? 0),
                recordCount: backendSum.recordCount ?? rawRecords.length,
            };
        }

        // Calculate from filtered records
        let totalVehicleAmount = 0;
        let totalCommissionAmount = 0;
        let totalAmount = 0;
        let activeVehicles = 0;

        filteredRecords.forEach((r) => {
            const metrics = getVehicleRowMetrics(r, month);
            totalVehicleAmount += metrics.vehicleAmount;
            totalCommissionAmount += metrics.commissionAmount;
            totalAmount += metrics.totalAmount;
            if (metrics.hasActivity) {
                activeVehicles++;
            }
        });

        return {
            totalVehicles: filteredRecords.length,
            activeVehicles,
            totalVehicleAmount,
            totalCommissionAmount,
            totalAmount,
            recordCount: filteredRecords.length,
        };
    }, [apiResponse, filteredRecords, rawRecords.length, searchFilter, month]);

    // Total transactions across filtered records
    const totalTransactionsCount = useMemo(() => {
        let count = 0;
        filteredRecords.forEach((r) => {
            const metrics = getVehicleRowMetrics(r, month);
            count += metrics.transactions.length;
        });
        return count;
    }, [filteredRecords, month]);

    // Paginated records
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
        setDetail(true);
        setSearchFilter("");
        setPage(0);
    };

    // Print handler
    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
        documentTitle: `Vehicle_Commission_Report_${dayjs().format("YYYY-MM-DD")}`,
    });

    // Export to Excel handler
    const handleExportExcel = () => {
        if (!filteredRecords || filteredRecords.length === 0) return;

        const excelRows = filteredRecords.map((item, idx) => {
            const metrics = getVehicleRowMetrics(item, month);

            return {
                "No.": idx + 1,
                "Vehicle Code": item.vehicleCode,
                "Vehicle Name": item.vehicleName,
                "License / Targa": item.vehicleTarga || "-",
                "Driver Name": item.driverName || "-",
                "Commission Rate": item.schoolCommissionRate ?? 0,
                "Assigned Students": metrics.studentCount,
                "Period / Month": metrics.periodLabel,
                "Transport Fee Paid (ETB)": metrics.vehicleAmount,
                "Commission Amount (ETB)": metrics.commissionAmount,
                "Total Amount (ETB)": metrics.totalAmount,
                "Activity Status": metrics.hasActivity ? "Active" : "No Activity",
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(excelRows);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Vehicle Commission");
        XLSX.writeFile(workbook, `Vehicle_Commission_Report_${dayjs().format("YYYYMMDD_HHmm")}.xlsx`);
    };

    return (
        <Stack spacing={1.5} sx={{ p: { xs: 1, sm: 1.5 } }}>
            {/* Header Title Bar - Compact layout */}
            <Paper variant="outlined" sx={{ py: 1, px: 2, borderRadius: 1.5, background: "white" }}>
                <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    spacing={1}
                >
                    <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: "bold", color: "text.primary" }}>
                            Vehicle Commission Report
                        </Typography>
                        <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400 }}>
                            Vehicle transport payment tracking and commission breakdown (Document Definitions 342 & 343)
                        </Typography>
                    </Box>

                    <Stack direction="row" spacing={1} flexWrap="wrap">
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Refresh fontSize="small" />}
                            onClick={() => refetch()}
                            disabled={isFetching}
                            sx={{ fontWeight: 400 }}
                        >
                            Refresh
                        </Button>
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Print fontSize="small" />}
                            onClick={handlePrint}
                            disabled={filteredRecords.length === 0}
                            sx={{ fontWeight: 400 }}
                        >
                            Print
                        </Button>
                        <Button
                            size="small"
                            variant="contained"
                            color="primary"
                            startIcon={<FileDownloadOutlined fontSize="small" />}
                            onClick={handleExportExcel}
                            disabled={filteredRecords.length === 0}
                            sx={{ fontWeight: 400 }}
                        >
                            Export Excel
                        </Button>
                    </Stack>
                </Stack>
            </Paper>

            {/* Compact KPI Summary Cards */}
            <Grid container spacing={1.5}>
                {/* Total Vehicles */}
                <Grid item xs={12} sm={4} md={2}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400 }}>
                                    Total Vehicles
                                </Typography>
                                <Typography variant="h6" sx={{ color: "text.primary", fontWeight: 400 }}>
                                    {summaryMetrics.totalVehicles}
                                </Typography>
                            </Box>
                            <DirectionsBusOutlined color="primary" fontSize="small" />
                        </Stack>
                    </Paper>
                </Grid>

                {/* Active Vehicles */}
                <Grid item xs={12} sm={4} md={2}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400 }}>
                                    Active Vehicles
                                </Typography>
                                <Typography variant="h6" sx={{ color: "info.main", fontWeight: 400 }}>
                                    {summaryMetrics.activeVehicles}
                                </Typography>
                            </Box>
                            <CheckCircleOutline color="info" fontSize="small" />
                        </Stack>
                    </Paper>
                </Grid>

                {/* Vehicle Transport Fee */}
                <Grid item xs={12} sm={4} md={2}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white" }}>
                        <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400 }}>
                            Vehicle Transport Fee
                        </Typography>
                        <Typography variant="subtitle1" sx={{ color: "primary.main", fontWeight: 400 }}>
                            ETB {formatCurrency(summaryMetrics.totalVehicleAmount)}
                        </Typography>
                    </Paper>
                </Grid>

                {/* Total Commission */}
                <Grid item xs={12} sm={4} md={2}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "#fffbf2" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400 }}>
                                    Total Commission
                                </Typography>
                                <Typography variant="subtitle1" sx={{ color: "warning.dark", fontWeight: 400 }}>
                                    ETB {formatCurrency(summaryMetrics.totalCommissionAmount)}
                                </Typography>
                            </Box>
                            <PaidOutlined color="warning" fontSize="small" />
                        </Stack>
                    </Paper>
                </Grid>

                {/* Total Amount */}
                <Grid item xs={12} sm={4} md={2}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white" }}>
                        <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400 }}>
                            Total Transport Fee
                        </Typography>
                        <Typography variant="subtitle1" sx={{ color: "success.main", fontWeight: 400 }}>
                            ETB {formatCurrency(summaryMetrics.totalAmount)}
                        </Typography>
                    </Paper>
                </Grid>

                {/* Total Transactions */}
                <Grid item xs={12} sm={4} md={2}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400 }}>
                                    Transactions (342/343)
                                </Typography>
                                <Typography variant="h6" sx={{ color: "text.primary", fontWeight: 400 }}>
                                    {totalTransactionsCount}
                                </Typography>
                            </Box>
                            <ReceiptLongOutlined color="action" fontSize="small" />
                        </Stack>
                    </Paper>
                </Grid>
            </Grid>

            {/* Filter Bar - Compact single row + options */}
            <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 1.5, background: "white" }}>
                <Grid container spacing={1.25} alignItems="center">
                    {/* Vehicle Autocomplete (Van-style dropdown: open on focus, filters by name, targa, code) */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Autocomplete
                            id="vehicle-select"
                            size="small"
                            fullWidth
                            openOnFocus
                            selectOnFocus
                            options={availableVehicles}
                            value={selectedVehicle}
                            onChange={(_event, newValue: VehicleOption | null) => {
                                setSelectedVehicle(newValue);
                                setPage(0);
                            }}
                            inputValue={vehicleInputValue}
                            onInputChange={(_event, newInputValue, reason) => {
                                setVehicleInputValue(newInputValue);
                                if (!newInputValue && (reason === "clear" || reason === "input")) {
                                    setSelectedVehicle(null);
                                }
                            }}
                            getOptionLabel={(option) => {
                                if (!option) return "";
                                const targaStr = option.targa ? ` [${option.targa}]` : "";
                                return `${option.name}${targaStr} (${option.code})`;
                            }}
                            isOptionEqualToValue={(option, val) => option.code === val?.code}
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

                    {/* Month / Period Filter */}
                    <Grid item xs={12} sm={6} md={2.25}>
                        <FormControl fullWidth size="small">
                            <InputLabel id="vehicle-month-label">Month / Period</InputLabel>
                            <Select
                                labelId="vehicle-month-label"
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
                    <Grid item xs={12} sm={6} md={2.25}>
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
                    <Grid item xs={12} sm={6} md={2.25}>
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

                    {/* Quick Search */}
                    <Grid item xs={12} sm={6} md={2.25}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Search Vehicle"
                            placeholder="Name, Targa, driver..."
                            value={searchFilter}
                            onChange={(e) => {
                                setSearchFilter(e.target.value);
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

                    {/* Options row */}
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
                                variant="text"
                                color="inherit"
                                startIcon={<FilterAltOff fontSize="small" />}
                                onClick={handleResetFilters}
                                sx={{ color: "text.secondary", fontWeight: 400 }}
                            >
                                Clear Filters
                            </Button>
                        </Stack>
                    </Grid>
                </Grid>
            </Paper>

            {/* Error state */}
            {isError && (
                <Alert severity="error" sx={{ mb: 1, borderRadius: 1.5 }}>
                    {(error as Error)?.message || "Failed to load vehicle commission report"}
                </Alert>
            )}

            {/* Loading state */}
            {isLoading ? (
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: 280,
                        background: "white",
                        borderRadius: 2,
                        p: 4,
                    }}
                >
                    <FadingBalls color="black" />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                        Loading Vehicle Commission Report...
                    </Typography>
                </Box>
            ) : filteredRecords.length === 0 ? (
                <NoReportDataFound />
            ) : (
                <Paper variant="outlined" sx={{ background: "white", borderRadius: 2 }}>
                    <TableContainer ref={componentRef} sx={{ overflowX: "auto" }}>
                        <Table size="small" aria-label="vehicle commission table">
                            <TableHead sx={{ bgcolor: "#f8f9fa" }}>
                                <TableRow>
                                    <TableCell sx={{ width: 44, p: 0.5 }}>
                                        <IconButton
                                            size="small"
                                            onClick={toggleAllCurrentPageRows}
                                            title="Expand / Collapse current page"
                                        >
                                            <KeyboardArrowDown fontSize="small" />
                                        </IconButton>
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>No.</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Vehicle Code</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Vehicle Name</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>License / Targa</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Driver</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Commission Rate
                                    </TableCell>
                                    <TableCell align="center" sx={{ fontWeight: "bold" }}>
                                        Students
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Period / Month</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Vehicle Amount
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Commission Amount
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Total Amount
                                    </TableCell>
                                    <TableCell align="center" sx={{ fontWeight: "bold" }}>
                                        Activity
                                    </TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {paginatedRecords.map((item, index) => {
                                    const globalIndex = page * rowsPerPage + index;
                                    const rowKey = String(globalIndex);
                                    const isExpanded = Boolean(expandedRows[rowKey]);
                                    const metrics = getVehicleRowMetrics(item, month);
                                    const paymentInfoList = Array.isArray(item.paymentInfo) ? item.paymentInfo : [];

                                    return (
                                        <React.Fragment key={item.vehicleCode || rowKey}>
                                            <TableRow
                                                hover
                                                sx={{
                                                    backgroundColor: isExpanded ? "action.hover" : "inherit",
                                                    "& > *": { borderBottom: "unset" },
                                                }}
                                            >
                                                {/* Expand row button */}
                                                <TableCell sx={{ p: 0.5 }}>
                                                    <IconButton
                                                        aria-label="expand row"
                                                        size="small"
                                                        onClick={() => toggleExpandRow(rowKey)}
                                                    >
                                                        {isExpanded ? (
                                                            <KeyboardArrowUp fontSize="small" />
                                                        ) : (
                                                            <KeyboardArrowDown fontSize="small" />
                                                        )}
                                                    </IconButton>
                                                </TableCell>

                                                {/* No. */}
                                                <TableCell sx={{ fontWeight: 400 }}>{globalIndex + 1}</TableCell>

                                                {/* Vehicle Code */}
                                                <TableCell sx={{ fontWeight: 400 }}>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{
                                                            fontWeight: 400,
                                                            color: "primary.main",
                                                            fontFamily: "monospace",
                                                        }}
                                                    >
                                                        {item.vehicleCode}
                                                    </Typography>
                                                </TableCell>

                                                {/* Vehicle Name */}
                                                <TableCell sx={{ fontWeight: 400 }}>{item.vehicleName || "-"}</TableCell>

                                                {/* License / Targa */}
                                                <TableCell sx={{ fontWeight: 400 }}>
                                                    {item.vehicleTarga ? (
                                                        <Chip
                                                            size="small"
                                                            label={item.vehicleTarga}
                                                            variant="outlined"
                                                            sx={{ fontWeight: 400 }}
                                                        />
                                                    ) : (
                                                        "-"
                                                    )}
                                                </TableCell>

                                                {/* Driver Name */}
                                                <TableCell sx={{ fontWeight: 400 }}>{item.driverName || "-"}</TableCell>

                                                {/* Commission Rate */}
                                                <TableCell align="right" sx={{ fontWeight: 400 }}>
                                                    {item.schoolCommissionRate != null
                                                        ? `ETB ${formatCurrency(item.schoolCommissionRate)}`
                                                        : "-"}
                                                </TableCell>

                                                {/* Students Count */}
                                                <TableCell align="center" sx={{ fontWeight: 400 }}>
                                                    <Chip
                                                        size="small"
                                                        label={metrics.studentCount}
                                                        color={metrics.studentCount > 0 ? "primary" : "default"}
                                                        variant={metrics.studentCount > 0 ? "filled" : "outlined"}
                                                        sx={{ fontWeight: 400 }}
                                                    />
                                                </TableCell>

                                                {/* Period / Month */}
                                                <TableCell sx={{ fontWeight: 400 }}>
                                                    <Chip
                                                        size="small"
                                                        label={metrics.periodLabel}
                                                        variant="outlined"
                                                        sx={{ fontWeight: 400 }}
                                                    />
                                                </TableCell>

                                                {/* Vehicle Paid Amount */}
                                                <TableCell align="right" sx={{ fontWeight: 400 }}>
                                                    ETB {formatCurrency(metrics.vehicleAmount)}
                                                </TableCell>

                                                {/* Commission Amount */}
                                                <TableCell
                                                    align="right"
                                                    sx={{
                                                        fontWeight: 400,
                                                        color: metrics.commissionAmount > 0 ? "warning.dark" : "inherit",
                                                    }}
                                                >
                                                    ETB {formatCurrency(metrics.commissionAmount)}
                                                </TableCell>

                                                {/* Total Amount */}
                                                <TableCell
                                                    align="right"
                                                    sx={{
                                                        fontWeight: 400,
                                                        color: metrics.totalAmount > 0 ? "success.main" : "inherit",
                                                    }}
                                                >
                                                    ETB {formatCurrency(metrics.totalAmount)}
                                                </TableCell>

                                                {/* Activity Status */}
                                                <TableCell align="center" sx={{ fontWeight: 400 }}>
                                                    {metrics.hasActivity ? (
                                                        <Chip
                                                            size="small"
                                                            icon={<CheckCircle fontSize="small" />}
                                                            label="Active"
                                                            color="success"
                                                            variant="outlined"
                                                            sx={{ fontWeight: 400 }}
                                                        />
                                                    ) : (
                                                        <Chip
                                                            size="small"
                                                            icon={<RadioButtonUnchecked fontSize="small" />}
                                                            label="No Activity"
                                                            variant="outlined"
                                                            sx={{ fontWeight: 400, color: "text.secondary" }}
                                                        />
                                                    )}
                                                </TableCell>
                                            </TableRow>

                                            {/* Expanded row view */}
                                            {isExpanded && (
                                                <TableRow sx={{ bgcolor: "#fafafa" }}>
                                                    <TableCell colSpan={13} sx={{ py: 1.5, px: 2 }}>
                                                        <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                                            <Stack spacing={2}>
                                                                {/* 1. Monthly Periods Breakdown Table (Moderate grey styling) */}
                                                                <Box>
                                                                    <Typography
                                                                        variant="caption"
                                                                        sx={{
                                                                            fontWeight: "bold",
                                                                            color: "text.primary",
                                                                            textTransform: "uppercase",
                                                                            letterSpacing: 0.5,
                                                                            display: "block",
                                                                            mb: 0.75,
                                                                        }}
                                                                    >
                                                                        Monthly Transport & Commission Breakdown
                                                                    </Typography>

                                                                    <TableContainer
                                                                        component={Paper}
                                                                        variant="outlined"
                                                                        sx={{ bgcolor: "white" }}
                                                                    >
                                                                        <Table size="small">
                                                                            <TableHead sx={{ bgcolor: "#e9ecef" }}>
                                                                                <TableRow>
                                                                                    <TableCell sx={{ fontWeight: "bold" }}>
                                                                                        Ethiopian Month
                                                                                    </TableCell>
                                                                                    <TableCell align="center" sx={{ fontWeight: "bold" }}>
                                                                                        Students
                                                                                    </TableCell>
                                                                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                                                                        Vehicle Transport Paid
                                                                                    </TableCell>
                                                                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                                                                        Commission Amount
                                                                                    </TableCell>
                                                                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                                                                        Total Amount
                                                                                    </TableCell>
                                                                                    <TableCell align="center" sx={{ fontWeight: "bold" }}>
                                                                                        Transactions
                                                                                    </TableCell>
                                                                                </TableRow>
                                                                            </TableHead>
                                                                            <TableBody>
                                                                                {paymentInfoList.map((pi: VehicleCommissionMonthInfo, pIdx: number) => {
                                                                                    const vPaid = Number(
                                                                                        pi.totalAmountPaidForVehicle ??
                                                                                        pi.approvedAmountPaidForVehicle ??
                                                                                        0
                                                                                    );
                                                                                    const cPaid = Number(
                                                                                        pi.commissionAmount ??
                                                                                        pi.approvedCommissionAmount ??
                                                                                        0
                                                                                    );
                                                                                    const totPaid = Number(
                                                                                        pi.totalAmount ??
                                                                                        pi.totalApprovedAmount ??
                                                                                        vPaid + cPaid
                                                                                    );
                                                                                    const txCount = Array.isArray(pi.transactions)
                                                                                        ? pi.transactions.length
                                                                                        : 0;

                                                                                    return (
                                                                                        <TableRow
                                                                                            key={pIdx}
                                                                                            hover
                                                                                            sx={{
                                                                                                bgcolor:
                                                                                                    month !== "ALL" &&
                                                                                                    String(pi.month || pi.payment).toLowerCase() === month.toLowerCase()
                                                                                                        ? "action.selected"
                                                                                                        : "inherit",
                                                                                            }}
                                                                                        >
                                                                                            <TableCell sx={{ fontWeight: 400 }}>
                                                                                                {pi.month || pi.payment}{" "}
                                                                                                {pi.nameAm && (
                                                                                                    <Typography
                                                                                                        component="span"
                                                                                                        variant="caption"
                                                                                                        sx={{ color: "text.secondary", ml: 0.5, fontWeight: 400 }}
                                                                                                    >
                                                                                                        ({pi.nameAm})
                                                                                                    </Typography>
                                                                                                )}
                                                                                            </TableCell>
                                                                                            <TableCell align="center" sx={{ fontWeight: 400 }}>
                                                                                                {pi.studentCount ?? 0}
                                                                                            </TableCell>
                                                                                            <TableCell align="right" sx={{ fontWeight: 400 }}>
                                                                                                ETB {formatCurrency(vPaid)}
                                                                                            </TableCell>
                                                                                            <TableCell
                                                                                                align="right"
                                                                                                sx={{
                                                                                                    fontWeight: 400,
                                                                                                    color: cPaid > 0 ? "warning.dark" : "inherit",
                                                                                                }}
                                                                                            >
                                                                                                ETB {formatCurrency(cPaid)}
                                                                                            </TableCell>
                                                                                            <TableCell
                                                                                                align="right"
                                                                                                sx={{
                                                                                                    fontWeight: 400,
                                                                                                    color: totPaid > 0 ? "success.main" : "inherit",
                                                                                                }}
                                                                                            >
                                                                                                ETB {formatCurrency(totPaid)}
                                                                                            </TableCell>
                                                                                            <TableCell align="center" sx={{ fontWeight: 400 }}>
                                                                                                {txCount > 0 ? (
                                                                                                    <Chip
                                                                                                        size="small"
                                                                                                        label={`${txCount} tx`}
                                                                                                        color="info"
                                                                                                        variant="outlined"
                                                                                                        sx={{ fontWeight: 400 }}
                                                                                                    />
                                                                                                ) : (
                                                                                                    "-"
                                                                                                )}
                                                                                            </TableCell>
                                                                                        </TableRow>
                                                                                    );
                                                                                })}
                                                                            </TableBody>
                                                                        </Table>
                                                                    </TableContainer>
                                                                </Box>

                                                                {/* 2. Transaction Details (Document Definitions 342 & 343) */}
                                                                <Box>
                                                                    <Typography
                                                                        variant="caption"
                                                                        sx={{
                                                                            fontWeight: "bold",
                                                                            color: "text.primary",
                                                                            textTransform: "uppercase",
                                                                            letterSpacing: 0.5,
                                                                            display: "block",
                                                                            mb: 0.75,
                                                                        }}
                                                                    >
                                                                        Transaction Breakdown (Document Definitions 342: Vehicle Payment & 343: School Commission)
                                                                    </Typography>

                                                                    {!detail ? (
                                                                        <Alert severity="info" variant="outlined" sx={{ py: 0.5 }}>
                                                                            Transaction details are hidden. Switch on "Include Transactions (Document Definitions 342 & 343)" in filters to load document lines.
                                                                        </Alert>
                                                                    ) : metrics.transactions.length === 0 ? (
                                                                        <Alert severity="info" variant="outlined" sx={{ py: 0.5 }}>
                                                                            No document transactions found for this vehicle in the selected period.
                                                                        </Alert>
                                                                    ) : (
                                                                        <TableContainer
                                                                            component={Paper}
                                                                            variant="outlined"
                                                                            sx={{ bgcolor: "white" }}
                                                                        >
                                                                            <Table size="small">
                                                                                <TableHead sx={{ bgcolor: "#e9ecef" }}>
                                                                                    <TableRow>
                                                                                        <TableCell sx={{ fontWeight: "bold" }}>Document Code</TableCell>
                                                                                        <TableCell sx={{ fontWeight: "bold" }}>Document Type</TableCell>
                                                                                        <TableCell sx={{ fontWeight: "bold" }}>Student Code</TableCell>
                                                                                        <TableCell sx={{ fontWeight: "bold" }}>Student Name</TableCell>
                                                                                        <TableCell sx={{ fontWeight: "bold" }}>Date</TableCell>
                                                                                        <TableCell align="right" sx={{ fontWeight: "bold" }}>Amount</TableCell>
                                                                                        <TableCell sx={{ fontWeight: "bold" }}>Parent Receipt</TableCell>
                                                                                        <TableCell align="center" sx={{ fontWeight: "bold" }}>Status</TableCell>
                                                                                    </TableRow>
                                                                                </TableHead>
                                                                                <TableBody>
                                                                                    {metrics.transactions.map((tx: VehicleCommissionTransaction, tIdx: number) => {
                                                                                        const is343 = Number(tx.voucherDefinition) === 343;
                                                                                        const docLabel = is343
                                                                                            ? "343: School Commission"
                                                                                            : "342: Vehicle Payment";

                                                                                        return (
                                                                                            <TableRow key={tIdx} hover>
                                                                                                {/* Clickable Document Code */}
                                                                                                <TableCell sx={{ fontWeight: 400 }}>
                                                                                                    <Button
                                                                                                        variant="text"
                                                                                                        size="small"
                                                                                                        onClick={() => setPreviewCode(tx.documentCode)}
                                                                                                        sx={{
                                                                                                            textTransform: "none",
                                                                                                            p: 0,
                                                                                                            minWidth: 0,
                                                                                                            fontWeight: 400,
                                                                                                            textDecoration: "underline",
                                                                                                            color: "primary.main",
                                                                                                            fontFamily: "monospace",
                                                                                                        }}
                                                                                                    >
                                                                                                        {tx.documentCode}
                                                                                                    </Button>
                                                                                                </TableCell>

                                                                                                {/* Voucher Definition badge */}
                                                                                                <TableCell sx={{ fontWeight: 400 }}>
                                                                                                    <Chip
                                                                                                        size="small"
                                                                                                        label={docLabel}
                                                                                                        color={is343 ? "warning" : "info"}
                                                                                                        variant="outlined"
                                                                                                        sx={{ fontWeight: 400 }}
                                                                                                    />
                                                                                                </TableCell>

                                                                                                {/* Student Code */}
                                                                                                <TableCell sx={{ fontWeight: 400 }}>
                                                                                                    {tx.studentCode || "-"}
                                                                                                </TableCell>

                                                                                                {/* Student Name */}
                                                                                                <TableCell sx={{ fontWeight: 400 }}>
                                                                                                    {tx.studentName || "-"}
                                                                                                </TableCell>

                                                                                                {/* Date */}
                                                                                                <TableCell sx={{ fontWeight: 400 }}>
                                                                                                    {formatDate(tx.date)}
                                                                                                </TableCell>

                                                                                                {/* Amount */}
                                                                                                <TableCell
                                                                                                    align="right"
                                                                                                    sx={{
                                                                                                        fontWeight: 400,
                                                                                                        color: is343 ? "warning.dark" : "success.main",
                                                                                                    }}
                                                                                                >
                                                                                                    ETB {formatCurrency(tx.amount)}
                                                                                                </TableCell>

                                                                                                {/* Parent Receipt */}
                                                                                                <TableCell sx={{ fontWeight: 400 }}>
                                                                                                    {tx.parentReceiptCode ? (
                                                                                                        <Button
                                                                                                            variant="text"
                                                                                                            size="small"
                                                                                                            onClick={() => setPreviewCode(String(tx.parentReceiptCode))}
                                                                                                            sx={{
                                                                                                                textTransform: "none",
                                                                                                                p: 0,
                                                                                                                minWidth: 0,
                                                                                                                fontWeight: 400,
                                                                                                                color: "text.secondary",
                                                                                                                fontFamily: "monospace",
                                                                                                            }}
                                                                                                        >
                                                                                                            {tx.parentReceiptCode}
                                                                                                        </Button>
                                                                                                    ) : (
                                                                                                        "-"
                                                                                                    )}
                                                                                                </TableCell>

                                                                                                {/* Status */}
                                                                                                <TableCell align="center" sx={{ fontWeight: 400 }}>
                                                                                                    <Stack direction="row" spacing={0.5} justifyContent="center">
                                                                                                        {tx.isIssued && (
                                                                                                            <Chip size="small" label="Issued" color="success" sx={{ fontWeight: 400, height: 20 }} />
                                                                                                        )}
                                                                                                        {tx.isApproved && (
                                                                                                            <Chip size="small" label="Approved" color="info" sx={{ fontWeight: 400, height: 20 }} />
                                                                                                        )}
                                                                                                    </Stack>
                                                                                                </TableCell>
                                                                                            </TableRow>
                                                                                        );
                                                                                    })}
                                                                                </TableBody>
                                                                            </Table>
                                                                        </TableContainer>
                                                                    )}
                                                                </Box>
                                                            </Stack>
                                                        </Collapse>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </TableBody>

                            {/* Grand Total Summary Footer Row */}
                            <TableFooter sx={{ bgcolor: "#f1f3f5" }}>
                                <TableRow>
                                    <TableCell />
                                    <TableCell colSpan={5} sx={{ fontSize: "0.95rem", fontWeight: "bold" }}>
                                        Grand Total ({filteredRecords.length.toLocaleString()} Vehicles, {summaryMetrics.activeVehicles} Active)
                                    </TableCell>
                                    <TableCell />
                                    <TableCell align="center" sx={{ fontSize: "0.95rem", fontWeight: "bold" }}>
                                        {/* Total students */}
                                        {filteredRecords.reduce((sum, r) => sum + getVehicleRowMetrics(r, month).studentCount, 0)}
                                    </TableCell>
                                    <TableCell sx={{ fontSize: "0.95rem", fontWeight: "bold" }}>
                                        {month !== "ALL" ? month : "10 Months"}
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontSize: "0.95rem", fontWeight: "bold" }}>
                                        ETB {formatCurrency(summaryMetrics.totalVehicleAmount)}
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{ fontSize: "0.95rem", fontWeight: "bold", color: "warning.dark" }}
                                    >
                                        ETB {formatCurrency(summaryMetrics.totalCommissionAmount)}
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{ fontSize: "0.95rem", fontWeight: "bold", color: "success.main" }}
                                    >
                                        ETB {formatCurrency(summaryMetrics.totalAmount)}
                                    </TableCell>
                                    <TableCell align="center" />
                                </TableRow>
                            </TableFooter>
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
                        onRowsPerPageChange={(e) => {
                            setRowsPerPage(parseInt(e.target.value, 10));
                            setPage(0);
                        }}
                    />
                </Paper>
            )}

            {/* Document Preview Drawer */}
            <Drawer
                anchor="right"
                open={Boolean(previewCode)}
                onClose={() => setPreviewCode(null)}
                PaperProps={{
                    sx: { width: { xs: "100%", sm: 600, md: 800 } },
                }}
            >
                <DrawerHeader>
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        sx={{ width: "100%", px: 2 }}
                    >
                        <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                            Document Preview: {previewCode}
                        </Typography>
                        <IconButton onClick={() => setPreviewCode(null)} size="small">
                            <Close fontSize="small" />
                        </IconButton>
                    </Stack>
                </DrawerHeader>
                <Divider />
                <Box sx={{ p: 2 }}>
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
