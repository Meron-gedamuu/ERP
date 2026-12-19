import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import {
    Box,
    Button,
    Chip,
    Collapse,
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
    useMediaQuery,
    Alert,
    FormControlLabel,
    Switch,
    Drawer,
    Tooltip,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { useQuery } from "@tanstack/react-query";
import dayjs, { Dayjs } from "dayjs";
import { useReactToPrint } from "react-to-print";
import * as XLSX from "xlsx";
import { FadingBalls } from "react-cssfx-loading";

// Icons
import Print from "@mui/icons-material/Print";
import FileDownloadOutlined from "@mui/icons-material/FileDownloadOutlined";
import Search from "@mui/icons-material/Search";
import FilterAlt from "@mui/icons-material/FilterAlt";
import FilterAltOff from "@mui/icons-material/FilterAltOff";
import OpenInFull from "@mui/icons-material/OpenInFull";
import CloseFullscreen from "@mui/icons-material/CloseFullscreen";
import KeyboardArrowDown from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUp from "@mui/icons-material/KeyboardArrowUp";
import PeopleAltOutlined from "@mui/icons-material/PeopleAltOutlined";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutline";
import PendingOutlined from "@mui/icons-material/PendingOutlined";
import ReceiptLongOutlined from "@mui/icons-material/ReceiptLongOutlined";
import DirectionsBusOutlined from "@mui/icons-material/DirectionsBusOutlined";
import Close from "@mui/icons-material/Close";

import getStudentPaymentReport, {
    ETHIOPIAN_MONTHS,
    PaymentStatusFilter,
    StudentPaymentQueryParams,
    StudentPaymentRecord,
    StudentPaymentDetailItem,
} from "../../../api/report/paymentReports/getStudentPaymentReport";
import NoReportDataFound from "../documentReport/noReportData";
import DocumentPreview3 from "../../../components/V/preview/documentPreview3";
import { DrawerHeader, drawerStateContext, drawerWidth } from "../../root";
import { BranchContext } from "../../../components/context/branchContext";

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

// Extract transaction detail list from record safely
function extractTransactions(record: StudentPaymentRecord): StudentPaymentDetailItem[] {
    const candidates = [
        record.details,
        record.transactions,
        record.payment_info,
        record.payments,
        record.items,
        record.lineItems,
    ];

    for (const list of candidates) {
        if (Array.isArray(list) && list.length > 0) {
            return list;
        }
    }
    return [];
}

// Extract student code with fallback mappings
function getRecordStudentCode(record: StudentPaymentRecord): string {
    return String(
        record.studentCode ??
        record.personCode ??
        record.code ??
        record.id ??
        "-"
    );
}

// Extract full student name safely
function getRecordStudentName(record: StudentPaymentRecord): string {
    if (record.fullName && record.fullName !== "0") return String(record.fullName);
    if (record.studentName) return String(record.studentName);
    if (record.name) return String(record.name);
    const parts = [record.firstName, record.middleName, record.lastName].filter(
        (p) => p && p !== "0"
    );
    if (parts.length > 0) return parts.join(" ");
    return "-";
}

// Extract grade/class
function getRecordGrade(record: StudentPaymentRecord): string {
    return String(
        record.studentClass ??
        record.grade ??
        record.class ??
        record.gradeLevel ??
        "-"
    );
}

// Extract section
function getRecordSection(record: StudentPaymentRecord): string {
    return String(
        record.studentSection ??
        record.section ??
        "-"
    );
}

// Extract vehicle information
function getRecordVehicle(record: StudentPaymentRecord): string {
    if (record.vehicleName) return String(record.vehicleName);
    if (record.vehicleCode) return String(record.vehicleCode);
    if (record.vehicleTarga) return String(record.vehicleTarga);
    if (record.vehicle) return String(record.vehicle);
    return "-";
}

// Calculate row metrics based on whether an Ethiopian Month filter is selected or ALL
function getStudentRecordRowData(record: StudentPaymentRecord, selectedMonth: string) {
    const isSpecificMonth = Boolean(selectedMonth && selectedMonth !== "ALL");
    const monthItem = isSpecificMonth
        ? record.paymentInfo?.find(
            (p) => p.payment?.toLowerCase() === selectedMonth.toLowerCase()
        )
        : undefined;

    let expected = 0;
    let paid = 0;
    let remaining = 0;
    let status = "UNPAID";
    let monthLabel = "All Months (10 Mos)";
    let transactions: StudentPaymentDetailItem[] = [];

    if (isSpecificMonth && monthItem) {
        expected = Number(monthItem.expectedAmount ?? record.monthlyPrice ?? 0);
        paid = Number(monthItem.paidAmount ?? 0);
        remaining = Number(monthItem.left ?? Math.max(0, expected - paid));
        status = monthItem.status || (remaining <= 0 && expected > 0 ? "PAID" : paid > 0 ? "PARTIAL" : "UNPAID");
        monthLabel = monthItem.payment;
        transactions = monthItem.transactions || [];
    } else {
        expected = Number(
            record.totalExpected ??
            record.expectedAmount ??
            record.grandTotal ??
            record.totalAmount ??
            (record.monthlyPrice ? record.monthlyPrice * 10 : 0)
        );
        paid = Number(
            record.totalPaid ??
            record.paidAmount ??
            record.payedAmount ??
            0
        );
        remaining = Number(
            record.totalLeft ??
            record.remainingAmount ??
            record.balance ??
            Math.max(0, expected - paid)
        );
        status = record.paymentStatus || (remaining <= 0 && expected > 0 ? "PAID" : paid > 0 ? "PARTIAL" : "UNPAID");
        monthLabel = record.month ?? "10 Months";

        if (Array.isArray(record.paymentInfo) && record.paymentInfo.length > 0) {
            for (const pi of record.paymentInfo) {
                if (Array.isArray(pi.transactions) && pi.transactions.length > 0) {
                    transactions.push(...pi.transactions);
                }
            }
        }
        if (transactions.length === 0) {
            transactions = extractTransactions(record);
        }
    }

    return {
        expected,
        paid,
        remaining,
        status,
        monthLabel,
        transactions,
    };
}



export default function StudentPaymentReport() {
    const theme = useTheme();
    const componentRef = useRef<HTMLDivElement | null>(null);
    const { open: navDrawerOpened } = useContext(drawerStateContext);
    const { userDetail } = useContext(BranchContext);
    const isSmallScreen = useMediaQuery(theme.breakpoints.down("md"));

    const userGslType = Number(userDetail?.gslType ?? userDetail?.person?.gslType);
    const isVehicleLocked = userGslType === 15;
    const assignedUserCode = String(
        userDetail?.usercode ?? userDetail?.code ?? localStorage.getItem("code") ?? ""
    ).trim();

    // Filter states
    const [month, setMonth] = useState<string>("ALL");
    const [startDate, setStartDate] = useState<Dayjs | null>(null);
    const [endDate, setEndDate] = useState<Dayjs | null>(null);
    const [studentSearch, setStudentSearch] = useState<string>("");
    const [grade, setGrade] = useState<string>("");
    const [section, setSection] = useState<string>("");
    const [vehicleCode, setVehicleCode] = useState<string>(() =>
        isVehicleLocked ? assignedUserCode : ""
    );
    const [paymentStatus, setPaymentStatus] = useState<PaymentStatusFilter>("ALL");
    const [detail, setDetail] = useState<boolean>(true);

    // Pagination state
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(25);

    // Expandable row state (set of student codes / index)
    const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

    // Voucher preview state
    const [previewCode, setPreviewCode] = useState<string | null>(null);

    // Filter visibility state
    const [showFilters, setShowFilters] = useState<boolean>(true);

    // Fullscreen state
    const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

    // Auto-populate and lock Vehicle Code when gslType is 15
    useEffect(() => {
        if (isVehicleLocked && assignedUserCode) {
            setVehicleCode(assignedUserCode);
            setPage(0);
        }
    }, [isVehicleLocked, assignedUserCode]);

    // Allow Escape key to minimize/exit fullscreen mode
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isFullscreen) {
                setIsFullscreen(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isFullscreen]);

    // Build query params
    const queryParams: StudentPaymentQueryParams = useMemo(() => {
        const trimmed = studentSearch.trim();
        return {
            month: month !== "ALL" ? month : undefined,
            period: month !== "ALL" ? month : undefined,
            startDate: startDate && startDate.isValid() ? startDate.format("YYYY-MM-DD") : undefined,
            endDate: endDate && endDate.isValid() ? endDate.format("YYYY-MM-DD") : undefined,
            student: trimmed || undefined,
            searchText: trimmed || undefined,
            studentCode: trimmed || undefined,
            grade: grade.trim() || undefined,
            section: section.trim() || undefined,
            vehicleCode: vehicleCode.trim() || undefined,
            paymentStatus: paymentStatus !== "ALL" ? paymentStatus : undefined,
            detail,
        };
    }, [month, startDate, endDate, studentSearch, grade, section, vehicleCode, paymentStatus, detail]);

    // Query report data
    const {
        data: rawData,
        isFetching,
        error,
        refetch,
    } = useQuery({
        queryKey: ["student_payment_report", queryParams],
        queryFn: () => getStudentPaymentReport(queryParams),
        staleTime: 1000 * 60 * 2,
    });

    // Normalize records into typed array
    const studentRecords: StudentPaymentRecord[] = useMemo(() => {
        if (!rawData) return [];
        let items: any[] = [];
        if (Array.isArray(rawData)) {
            items = rawData;
        } else if (typeof rawData === "object" && rawData !== null) {
            const cast = rawData as Record<string, any>;
            if (Array.isArray(cast.data)) items = cast.data;
            else if (Array.isArray(cast.items)) items = cast.items;
            else if (Array.isArray(cast.students)) items = cast.students;
            else if (Array.isArray(cast.records)) items = cast.records;
            else if (Array.isArray(cast.personPayment)) items = cast.personPayment;
            else if (Array.isArray(cast.result)) items = cast.result;
            else {
                items = [cast];
            }
        }

        const validItems = items.filter((r) => {
            if (!r || typeof r !== "object") return false;
            const code = getRecordStudentCode(r);
            if (!code || code === "-" || code === "0" || code.toLowerCase().startsWith("total")) {
                return false;
            }
            return true;
        });

        const q = studentSearch.trim().toLowerCase();
        if (!q) return validItems;

        return validItems.filter((record) => {
            const code = getRecordStudentCode(record).toLowerCase();
            const name = getRecordStudentName(record).toLowerCase();
            const fName = String(record.fullName || "").toLowerCase();
            const sName = String(record.studentName || "").toLowerCase();
            const rName = String(record.name || "").toLowerCase();
            return (
                code.includes(q) ||
                name.includes(q) ||
                fName.includes(q) ||
                sName.includes(q) ||
                rName.includes(q)
            );
        });
    }, [rawData, studentSearch]);

    // Calculate aggregated metrics (utilizing backend summary if present)
    const summary = useMemo(() => {
        const backendSum = (rawData as any)?.summary;

        let totalExpected = backendSum?.totalExpected ?? 0;
        let totalPaid = backendSum?.totalPaid ?? 0;
        let totalRemaining = backendSum?.totalLeft ?? 0;
        let paidCount = 0;
        let partialCount = 0;
        let unpaidCount = 0;

        for (const item of studentRecords) {
            const rowData = getStudentRecordRowData(item, month);
            if (!backendSum) {
                totalExpected += rowData.expected;
                totalPaid += rowData.paid;
                totalRemaining += rowData.remaining;
            }

            const st = String(rowData.status || "").toUpperCase();
            if (st === "PAID" || st === "FULLY_PAID") {
                paidCount++;
            } else if (st === "PARTIAL" || st === "PARTIALLY_PAID") {
                partialCount++;
            } else {
                unpaidCount++;
            }
        }

        const vehicleNetAmount =
            backendSum?.vehicleNetAmount != null && !Number.isNaN(Number(backendSum.vehicleNetAmount))
                ? Number(backendSum.vehicleNetAmount)
                : 0;
        const totalExpectedByVehicle =
            backendSum?.totalExpectedByVehicle != null && !Number.isNaN(Number(backendSum.totalExpectedByVehicle))
                ? Number(backendSum.totalExpectedByVehicle)
                : 0;
        const unpaidVehicleAmount = totalExpectedByVehicle - vehicleNetAmount;

        return {
            totalStudents: backendSum?.totalStudents ?? studentRecords.length,
            totalExpected,
            totalPaid,
            totalRemaining,
            vehicleNetAmount,
            totalExpectedByVehicle,
            unpaidVehicleAmount,
            paidCount,
            partialCount,
            unpaidCount,
        };
    }, [studentRecords, rawData, month]);

    // Paginated records for fast virtualized rendering
    const paginatedRecords = useMemo(() => {
        const start = page * rowsPerPage;
        return studentRecords.slice(start, start + rowsPerPage);
    }, [studentRecords, page, rowsPerPage]);

    // Toggle expand row
    const toggleExpandRow = (key: string) => {
        setExpandedRows((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    // Reset filters
    const handleResetFilters = () => {
        setMonth("ALL");
        setStartDate(null);
        setEndDate(null);
        setStudentSearch("");
        setGrade("");
        setSection("");
        setVehicleCode(isVehicleLocked ? assignedUserCode : "");
        setPaymentStatus("ALL");
        setDetail(true);
        setPage(0);
        setExpandedRows({});
        setPreviewCode(null);
        setTimeout(() => {
            refetch();
        }, 0);
    };

    // Print handler
    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
        documentTitle: `Student_Payment_Report_${dayjs().format("YYYY-MM-DD")}`,
    });

    // Export to Excel handler (exports ALL matched records)
    const handleExportExcel = () => {
        if (!studentRecords || studentRecords.length === 0) return;

        const excelRows = studentRecords.map((item, idx) => {
            const code = getRecordStudentCode(item);
            const name = getRecordStudentName(item);
            const gr = getRecordGrade(item);
            const sec = getRecordSection(item);
            const veh = getRecordVehicle(item);
            const rowData = getStudentRecordRowData(item, month);

            return {
                "No.": idx + 1,
                "Student Code": code,
                "Student Name": name,
                "Grade / Class": gr,
                "Section": sec,
                "Vehicle": veh,
                "Period / Month": rowData.monthLabel,
                "Expected Amount": rowData.expected,
                "Paid Amount": rowData.paid,
                "Remaining Amount": rowData.remaining,
                "Payment Status": rowData.status,
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(excelRows);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Student Payments");
        XLSX.writeFile(workbook, `Student_Payment_Report_${dayjs().format("YYYYMMDD_HHmm")}.xlsx`);
    };

    return (
        <Stack spacing={1} sx={{ px: 1, pb: 1, pt: 0, mt: { xs: 0, sm: "-8px" } }}>
            {/* 1. Filter Section (Placed above Summary/KPI cards with slightly increased size) */}
            <Paper elevation={0} variant="outlined" sx={{ p: 1.5, background: "white", borderRadius: 1.5 }}>
                <Collapse in={showFilters}>
                    <Grid container spacing={1.25} alignItems="center">
                    {/* Ethiopian Month / Period */}
                    <Grid item xs={12} sm={6} md={3}>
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
                    <Grid item xs={12} sm={6} md={3}>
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
                    <Grid item xs={12} sm={6} md={3}>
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
                    <Grid item xs={12} sm={6} md={3}>
                        <FormControl fullWidth size="small">
                            <InputLabel id="payment-status-label">Payment Status</InputLabel>
                            <Select
                                labelId="payment-status-label"
                                value={paymentStatus}
                                label="Payment Status"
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

                    {/* Search Student (Searchable Text Field) */}
                    <Grid item xs={12} sm={6} md={3}>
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
                                endAdornment: studentSearch ? (
                                    <InputAdornment position="end">
                                        <IconButton
                                            size="small"
                                            onClick={() => {
                                                setStudentSearch("");
                                                setPage(0);
                                            }}
                                            edge="end"
                                        >
                                            <Close fontSize="small" />
                                        </IconButton>
                                    </InputAdornment>
                                ) : null,
                            }}
                        />
                    </Grid>

                    {/* Grade / Class */}
                    <Grid item xs={6} sm={3} md={2}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Grade / Class"
                            placeholder="e.g. 3, 4, Grade 10"
                            value={grade}
                            onChange={(e) => {
                                setGrade(e.target.value);
                                setPage(0);
                            }}
                        />
                    </Grid>

                    {/* Section */}
                    <Grid item xs={6} sm={3} md={2}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Section"
                            placeholder="e.g. A, B, D"
                            value={section}
                            onChange={(e) => {
                                setSection(e.target.value);
                                setPage(0);
                            }}
                        />
                    </Grid>

                    {/* Vehicle Code */}
                    <Grid item xs={12} sm={6} md={2}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Vehicle Code"
                            placeholder="e.g. CAR-001"
                            value={vehicleCode}
                            onChange={(e) => {
                                if (isVehicleLocked) return;
                                setVehicleCode(e.target.value);
                                setPage(0);
                            }}
                            InputProps={{
                                readOnly: isVehicleLocked,
                            }}
                            sx={
                                isVehicleLocked
                                    ? {
                                          "& .MuiInputBase-root": {
                                              bgcolor: "action.hover",
                                          },
                                      }
                                    : undefined
                            }
                        />
                    </Grid>

                    {/* Include Switch (Detail word removed) */}
                    <Grid item xs={12} sm={6} md={3}>
                        <FormControlLabel
                            control={
                                <Switch
                                    size="small"
                                    checked={detail}
                                    onChange={(e) => setDetail(e.target.checked)}
                                    color="primary"
                                />
                            }
                            label={
                                <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 400, fontSize: "0.85rem" }}>
                                    Include Transactions
                                </Typography>
                            }
                        />
                    </Grid>
                </Grid>
            </Collapse>

            {/* Toolbar: Run Report & Clear Filter on left; Hide Filters & Fullscreen on far right */}
            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ mt: showFilters ? 1.5 : 0 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                    <Button
                        size="small"
                        variant="contained"
                        color="primary"
                        onClick={() => {
                            setPage(0);
                            refetch();
                        }}
                        disabled={isFetching}
                        sx={{ fontWeight: 500, textTransform: "none", px: 1.5 }}
                    >
                        Run Report
                    </Button>

                    {!isFullscreen && (
                        <Button
                            size="small"
                            variant="outlined"
                            color="inherit"
                            startIcon={<FilterAltOff fontSize="small" />}
                            onClick={handleResetFilters}
                            sx={{ fontWeight: 400, textTransform: "none", px: 1.5 }}
                        >
                            Clear Filter
                        </Button>
                    )}
                </Stack>

                <Stack direction="row" spacing={1} alignItems="center">
                    <Tooltip title={showFilters ? "Hide Filters" : "Show Filters"}>
                        <IconButton
                            size="small"
                            aria-label={showFilters ? "Hide Filters" : "Show Filters"}
                            onClick={() => setShowFilters((prev) => !prev)}
                            color="inherit"
                            sx={{ border: "1px solid", borderColor: "divider", p: 0.5 }}
                        >
                            {showFilters ? <FilterAltOff fontSize="small" /> : <FilterAlt fontSize="small" />}
                        </IconButton>
                    </Tooltip>

                    <Tooltip title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"} disableInteractive>
                        <IconButton
                            size="small"
                            aria-label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setIsFullscreen((prev) => !prev);
                            }}
                            color="inherit"
                            sx={{ border: "1px solid", borderColor: "divider", p: 0.5, cursor: "pointer" }}
                        >
                            {isFullscreen ? (
                                <CloseFullscreen fontSize="small" sx={{ pointerEvents: "none" }} />
                            ) : (
                                <OpenInFull fontSize="small" sx={{ pointerEvents: "none" }} />
                            )}
                        </IconButton>
                    </Tooltip>
                </Stack>
            </Stack>
        </Paper>

            {/* 2. Summary KPI Cards - Placed below Filters with slightly increased size for better visibility */}
            <Grid container spacing={1.25}>
                <Grid item xs={12} sm={6} md={3}>
                    <Paper
                        variant="outlined"
                        sx={{
                            py: 1,
                            px: 1.5,
                            borderLeft: `4px solid ${theme.palette.primary.main}`,
                            bgcolor: "white",
                            borderRadius: 1.5,
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Box
                                sx={{
                                    p: 0.75,
                                    borderRadius: 1.5,
                                    bgcolor: theme.palette.primary.light + "22",
                                    color: theme.palette.primary.main,
                                    display: "flex",
                                }}
                            >
                                <PeopleAltOutlined sx={{ fontSize: 22 }} />
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.78rem" }}>
                                    Total Students
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "1.15rem" }}>
                                    {summary.totalStudents.toLocaleString()}
                                </Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Paper
                        variant="outlined"
                        sx={{
                            py: 1,
                            px: 1.5,
                            borderLeft: `4px solid ${theme.palette.info.main}`,
                            bgcolor: "white",
                            borderRadius: 1.5,
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Box
                                sx={{
                                    p: 0.75,
                                    borderRadius: 1.5,
                                    bgcolor: theme.palette.info.light + "22",
                                    color: theme.palette.info.main,
                                    display: "flex",
                                }}
                            >
                                <ReceiptLongOutlined sx={{ fontSize: 22 }} />
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.78rem" }}>
                                    Total Expected
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 600, color: "info.main", fontSize: "1.15rem" }}>
                                    {formatCurrency(summary.totalExpected)}
                                </Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Paper
                        variant="outlined"
                        sx={{
                            py: 1,
                            px: 1.5,
                            borderLeft: `4px solid ${theme.palette.success.main}`,
                            bgcolor: "white",
                            borderRadius: 1.5,
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Box
                                sx={{
                                    p: 0.75,
                                    borderRadius: 1.5,
                                    bgcolor: theme.palette.success.light + "22",
                                    color: theme.palette.success.main,
                                    display: "flex",
                                }}
                            >
                                <CheckCircleOutline sx={{ fontSize: 22 }} />
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.78rem" }}>
                                    Total Paid
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 600, color: "success.main", fontSize: "1.15rem" }}>
                                    {formatCurrency(summary.totalPaid)}
                                </Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Paper
                        variant="outlined"
                        sx={{
                            py: 1,
                            px: 1.5,
                            borderLeft: `4px solid ${theme.palette.error.main}`,
                            bgcolor: "white",
                            borderRadius: 1.5,
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Box
                                sx={{
                                    p: 0.75,
                                    borderRadius: 1.5,
                                    bgcolor: theme.palette.error.light + "22",
                                    color: theme.palette.error.main,
                                    display: "flex",
                                }}
                            >
                                <PendingOutlined sx={{ fontSize: 22 }} />
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.78rem" }}>
                                    Total Remaining
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 600, color: "error.main", fontSize: "1.15rem" }}>
                                    {formatCurrency(summary.totalRemaining)}
                                </Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Paper
                        variant="outlined"
                        sx={{
                            py: 1,
                            px: 1.5,
                            borderLeft: `4px solid ${theme.palette.success.main}`,
                            bgcolor: "white",
                            borderRadius: 1.5,
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Box
                                sx={{
                                    p: 0.75,
                                    borderRadius: 1.5,
                                    bgcolor: theme.palette.success.light + "22",
                                    color: theme.palette.success.main,
                                    display: "flex",
                                }}
                            >
                                <DirectionsBusOutlined sx={{ fontSize: 22 }} />
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.78rem" }}>
                                    Paid for Vehicle
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 600, color: "success.main", fontSize: "1.15rem" }}>
                                    {formatCurrency(summary.vehicleNetAmount)}
                                </Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Paper
                        variant="outlined"
                        sx={{
                            py: 1,
                            px: 1.5,
                            borderLeft: `4px solid ${theme.palette.info.main}`,
                            bgcolor: "white",
                            borderRadius: 1.5,
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Box
                                sx={{
                                    p: 0.75,
                                    borderRadius: 1.5,
                                    bgcolor: theme.palette.info.light + "22",
                                    color: theme.palette.info.main,
                                    display: "flex",
                                }}
                            >
                                <DirectionsBusOutlined sx={{ fontSize: 22 }} />
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.78rem" }}>
                                    Total Expected By Vehicle
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 600, color: "info.main", fontSize: "1.15rem" }}>
                                    {formatCurrency(summary.totalExpectedByVehicle)}
                                </Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Paper
                        variant="outlined"
                        sx={{
                            py: 1,
                            px: 1.5,
                            borderLeft: `4px solid ${theme.palette.error.main}`,
                            bgcolor: "white",
                            borderRadius: 1.5,
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Box
                                sx={{
                                    p: 0.75,
                                    borderRadius: 1.5,
                                    bgcolor: theme.palette.error.light + "22",
                                    color: theme.palette.error.main,
                                    display: "flex",
                                }}
                            >
                                <PendingOutlined sx={{ fontSize: 22 }} />
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.78rem" }}>
                                    Unpaid Vehicle Amount
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 600, color: "error.main", fontSize: "1.15rem" }}>
                                    {formatCurrency(summary.unpaidVehicleAmount)}
                                </Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>
            </Grid>

            {/* Error banner if fetch failed */}
            {error && (
                <Alert
                    severity="error"
                    action={
                        <Button color="inherit" size="small" onClick={() => refetch()}>
                            Retry
                        </Button>
                    }
                >
                    Failed to load Student Payment Report: {String((error as any)?.message || error)}
                </Alert>
            )}

            {/* Table or Loading / Empty States */}
            {isFetching ? (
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
                        Loading Student Payment Report...
                    </Typography>
                </Box>
            ) : studentRecords.length === 0 ? (
                <NoReportDataFound />
            ) : (
                <Paper
                    variant="outlined"
                    sx={{
                        background: "white",
                        borderRadius: 2,
                        p: 1.5,
                        transition: theme.transitions.create(["width", "left"], {
                            easing: theme.transitions.easing.sharp,
                            duration: theme.transitions.duration.enteringScreen,
                        }),
                        ...(isFullscreen && {
                            position: "fixed",
                            top: { xs: "56px", sm: "64px" },
                            left: isSmallScreen ? 0 : (navDrawerOpened ? `${drawerWidth}px` : "49px"),
                            width: isSmallScreen ? "100%" : `calc(100vw - ${navDrawerOpened ? drawerWidth : 49}px)`,
                            right: 0,
                            bottom: 0,
                            height: { xs: "calc(100vh - 56px)", sm: "calc(100vh - 64px)" },
                            zIndex: 1200,
                            p: 2,
                            boxSizing: "border-box",
                            display: "flex",
                            flexDirection: "column",
                            overflow: "hidden",
                            borderRadius: 0,
                        }),
                    }}
                >
                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{ pb: 1, mb: 1, borderBottom: "1px solid", borderColor: "divider", flexShrink: 0 }}
                    >
                        <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                            Student Payment Report
                        </Typography>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Button
                                size="small"
                                variant="outlined"
                                color="inherit"
                                startIcon={<Print fontSize="small" />}
                                onClick={handlePrint}
                                disabled={studentRecords.length === 0}
                                sx={{ fontWeight: 400, textTransform: "none" }}
                            >
                                Print
                            </Button>
                            <Button
                                size="small"
                                variant="contained"
                                color="success"
                                startIcon={<FileDownloadOutlined fontSize="small" />}
                                onClick={handleExportExcel}
                                disabled={studentRecords.length === 0}
                                sx={{ fontWeight: 400, textTransform: "none" }}
                            >
                                Export
                            </Button>
                            <Tooltip title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"} disableInteractive>
                                <IconButton
                                    size="small"
                                    aria-label={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setIsFullscreen((prev) => !prev);
                                    }}
                                    color="inherit"
                                    sx={{ border: "1px solid", borderColor: "divider", p: 0.5, cursor: "pointer" }}
                                >
                                    {isFullscreen ? (
                                        <CloseFullscreen fontSize="small" sx={{ pointerEvents: "none" }} />
                                    ) : (
                                        <OpenInFull fontSize="small" sx={{ pointerEvents: "none" }} />
                                    )}
                                </IconButton>
                            </Tooltip>
                        </Stack>
                    </Stack>
                    <TableContainer
                        ref={componentRef}
                        sx={{
                            overflowX: "auto",
                            overflowY: isFullscreen ? "auto" : "visible",
                            flex: isFullscreen ? 1 : "none",
                        }}
                    >
                        <Table size="small" aria-label="student payment table">
                            <TableHead sx={{ bgcolor: "#f8f9fa" }}>
                                <TableRow>
                                    {detail && <TableCell sx={{ width: 48 }} />}
                                    <TableCell sx={{ fontWeight: "bold" }}>Student Code</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Student Name</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Grade / Section</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Vehicle</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Month</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Expected Amount
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Paid Amount
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Remaining Amount
                                    </TableCell>
                                    <TableCell align="center" sx={{ fontWeight: "bold" }}>
                                        Status
                                    </TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {paginatedRecords.map((record, index) => {
                                    const globalIndex = page * rowsPerPage + index;
                                    const rowKey = String(record.studentCode ?? record.personCode ?? globalIndex);
                                    const isExpanded = Boolean(expandedRows[String(globalIndex)]);
                                    const studentName = getRecordStudentName(record);
                                    const studentCode = getRecordStudentCode(record);
                                    const gradeVal = getRecordGrade(record);
                                    const sectionVal = getRecordSection(record);
                                    const vehicleVal = getRecordVehicle(record);
                                    const rowData = getStudentRecordRowData(record, month);
                                    const txs = rowData.transactions;

                                    return (
                                        <React.Fragment key={rowKey}>
                                            <TableRow
                                                hover
                                                sx={{
                                                    bgcolor: index % 2 === 0 ? "inherit" : "#fafafa",
                                                    "& > *": { borderBottom: "unset" },
                                                }}
                                            >
                                                {/* Expand arrow if details enabled */}
                                                {detail && (
                                                    <TableCell>
                                                        {(txs.length > 0 || (Array.isArray(record.paymentInfo) && record.paymentInfo.length > 0)) ? (
                                                            <IconButton
                                                                aria-label="expand row"
                                                                size="small"
                                                                onClick={() => toggleExpandRow(String(globalIndex))}
                                                            >
                                                                {isExpanded ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                                                            </IconButton>
                                                        ) : (
                                                            <Box sx={{ width: 28 }} />
                                                        )}
                                                    </TableCell>
                                                )}

                                                <TableCell sx={{ color: "text.primary" }}>
                                                    {studentCode}
                                                </TableCell>

                                                <TableCell>
                                                    {studentName}
                                                </TableCell>

                                                <TableCell>
                                                    {gradeVal !== "-" ? `${gradeVal}` : "-"}
                                                    {sectionVal !== "-" && ` (${sectionVal})`}
                                                </TableCell>

                                                <TableCell>{vehicleVal}</TableCell>

                                                <TableCell>{rowData.monthLabel}</TableCell>

                                                <TableCell align="right">
                                                    {formatCurrency(rowData.expected)}
                                                </TableCell>

                                                <TableCell
                                                    align="right"
                                                    sx={{
                                                        color: rowData.paid > 0 ? "success.main" : "text.secondary",
                                                    }}
                                                >
                                                    {formatCurrency(rowData.paid)}
                                                </TableCell>

                                                <TableCell
                                                    align="right"
                                                    sx={{
                                                        color: rowData.remaining > 0 ? "error.main" : "text.secondary",
                                                    }}
                                                >
                                                    {formatCurrency(rowData.remaining)}
                                                </TableCell>

                                                <TableCell align="center">
                                                    {getStatusChip(rowData.status)}
                                                </TableCell>
                                            </TableRow>

                                            {/* Nested Transaction Details Collapse (when detail=true) */}
                                            {detail && (
                                                <TableRow>
                                                    <TableCell
                                                        style={{ paddingBottom: 0, paddingTop: 0 }}
                                                        colSpan={10}
                                                    >
                                                        <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                                            <Box
                                                                sx={{
                                                                    margin: 1.5,
                                                                    p: 2,
                                                                    borderRadius: 1.5,
                                                                    bgcolor: "#f4f5f7",
                                                                    border: "1px solid #dcdfe4",
                                                                }}
                                                            >
                                                                {/* If month is ALL and paymentInfo exists, show monthly breakdown */}
                                                                {month === "ALL" && Array.isArray(record.paymentInfo) && record.paymentInfo.length > 0 && (
                                                                    <Box sx={{ mb: 2 }}>
                                                                        <Typography
                                                                            variant="subtitle2"
                                                                            gutterBottom
                                                                            sx={{ fontWeight: 700, color: "text.primary" }}
                                                                        >
                                                                            Monthly Periods Breakdown
                                                                        </Typography>
                                                                        <Grid container spacing={1}>
                                                                            {record.paymentInfo.map((pInfo, pIdx) => (
                                                                                <Grid item xs={12} sm={6} md={2.4} key={pIdx}>
                                                                                    <Paper
                                                                                        variant="outlined"
                                                                                        sx={{
                                                                                            p: 1,
                                                                                            bgcolor: "white",
                                                                                            borderTop: `3px solid ${pInfo.status === "PAID"
                                                                                                    ? theme.palette.success.main
                                                                                                    : pInfo.status === "PARTIAL"
                                                                                                        ? theme.palette.warning.main
                                                                                                        : theme.palette.error.main
                                                                                                }`,
                                                                                        }}
                                                                                    >
                                                                                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                                                            <Typography variant="caption">
                                                                                                {pInfo.payment}
                                                                                            </Typography>
                                                                                            {getStatusChip(pInfo.status)}
                                                                                        </Stack>
                                                                                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                                                                                            Exp: {formatCurrency(pInfo.expectedAmount)} | Paid: {formatCurrency(pInfo.paidAmount)}
                                                                                        </Typography>
                                                                                    </Paper>
                                                                                </Grid>
                                                                            ))}
                                                                        </Grid>
                                                                    </Box>
                                                                )}

                                                                <Typography
                                                                    variant="subtitle2"
                                                                    gutterBottom
                                                                    component="div"
                                                                    sx={{ fontWeight: 700, color: "text.primary" }}
                                                                >
                                                                    Payment Transactions ({txs.length})
                                                                </Typography>
                                                                {txs.length === 0 ? (
                                                                    <Typography variant="caption" color="text.secondary">
                                                                        No payment transactions recorded for this period.
                                                                    </Typography>
                                                                ) : (
                                                                    <Table size="small" aria-label="transactions">
                                                                        <TableHead>
                                                                            <TableRow sx={{ bgcolor: "white" }}>
                                                                                <TableCell sx={{ fontWeight: 600 }}>
                                                                                    Receipt / Voucher #
                                                                                </TableCell>
                                                                                <TableCell sx={{ fontWeight: 600 }}>
                                                                                    Issued Date
                                                                                </TableCell>
                                                                                <TableCell sx={{ fontWeight: 600 }}>
                                                                                    Payment Method
                                                                                </TableCell>
                                                                                <TableCell sx={{ fontWeight: 600 }}>
                                                                                    Reference
                                                                                </TableCell>
                                                                                <TableCell align="right" sx={{ fontWeight: 600 }}>
                                                                                    Amount
                                                                                </TableCell>
                                                                                <TableCell align="center" sx={{ fontWeight: 600 }}>
                                                                                    Action
                                                                                </TableCell>
                                                                            </TableRow>
                                                                        </TableHead>
                                                                        <TableBody>
                                                                            {txs.map((tx, txIdx) => {
                                                                                const vCode =
                                                                                    tx.documentCode ||
                                                                                    tx.parentReceiptCode ||
                                                                                    tx.voucherCode ||
                                                                                    tx.receiptNumber ||
                                                                                    String(tx.id || "");
                                                                                const receiptVoucherCode =
                                                                                    tx.documentCode ||
                                                                                    tx.voucherCode ||
                                                                                    tx.receiptNumber ||
                                                                                    String(tx.id || "");
                                                                                const parentReceiptCode = tx.parentReceiptCode?.trim() || "";
                                                                                const displayReceiptVoucher =
                                                                                    receiptVoucherCode &&
                                                                                    parentReceiptCode &&
                                                                                    receiptVoucherCode !== parentReceiptCode
                                                                                        ? `${receiptVoucherCode} / ${parentReceiptCode}`
                                                                                        : receiptVoucherCode || parentReceiptCode || "-";
                                                                                const txDate = tx.date || tx.IssuedDate;
                                                                                const pMethod = tx.paymentMethod || "-";
                                                                                const pRef = tx.reference || tx.paymentReference || "-";
                                                                                const txAmt = Number(tx.amount || 0);

                                                                                return (
                                                                                    <TableRow key={txIdx} sx={{ bgcolor: "white" }}>
                                                                                        <TableCell>
                                                                                            {displayReceiptVoucher}
                                                                                        </TableCell>
                                                                                        <TableCell>
                                                                                            {formatDate(txDate)}
                                                                                        </TableCell>
                                                                                        <TableCell>{pMethod}</TableCell>
                                                                                        <TableCell>{pRef}</TableCell>
                                                                                        <TableCell
                                                                                            align="right"
                                                                                            sx={{ color: "success.main" }}
                                                                                        >
                                                                                            {formatCurrency(txAmt)}
                                                                                        </TableCell>
                                                                                        <TableCell align="center">
                                                                                            {vCode ? (
                                                                                                <Button
                                                                                                    size="small"
                                                                                                    variant="text"
                                                                                                    onClick={() => setPreviewCode(vCode)}
                                                                                                >
                                                                                                    View Voucher
                                                                                                </Button>
                                                                                            ) : (
                                                                                                "-"
                                                                                            )}
                                                                                        </TableCell>
                                                                                    </TableRow>
                                                                                );
                                                                            })}
                                                                        </TableBody>
                                                                    </Table>
                                                                )}
                                                            </Box>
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
                                    {detail && <TableCell />}
                                    <TableCell colSpan={4} sx={{ fontSize: "0.95rem" }}>
                                        Grand Total ({studentRecords.length.toLocaleString()} Students)
                                    </TableCell>
                                    <TableCell>-</TableCell>
                                    <TableCell align="right" sx={{ fontSize: "0.95rem" }}>
                                        {formatCurrency(summary.totalExpected)}
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{ fontSize: "0.95rem", color: "success.main" }}
                                    >
                                        {formatCurrency(summary.totalPaid)}
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{ fontSize: "0.95rem", color: "error.main" }}
                                    >
                                        {formatCurrency(summary.totalRemaining)}
                                    </TableCell>
                                    <TableCell align="center">
                                        -
                                    </TableCell>
                                </TableRow>
                            </TableFooter>
                        </Table>
                    </TableContainer>

                    {/* Pagination */}
                    <TablePagination
                        rowsPerPageOptions={[10, 25, 50, 100]}
                        component="div"
                        count={studentRecords.length}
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

            {/* Document / Voucher Preview Drawer */}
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
                        <Typography variant="h6">
                            Voucher Preview: {previewCode}
                        </Typography>
                        <IconButton onClick={() => setPreviewCode(null)} size="small">
                            <Close />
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
