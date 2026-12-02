import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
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
    useMediaQuery,
    Alert,
    FormControlLabel,
    Switch,
    Drawer,
    Tooltip,
    CircularProgress,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import dayjs, { Dayjs } from "dayjs";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useReactToPrint } from "react-to-print";
import * as XLSX from "xlsx";
import { FadingBalls } from "react-cssfx-loading";

// Icons
import Print from "@mui/icons-material/Print";
import FileDownloadOutlined from "@mui/icons-material/FileDownloadOutlined";
import FilterAlt from "@mui/icons-material/FilterAlt";
import FilterAltOff from "@mui/icons-material/FilterAltOff";
import OpenInFull from "@mui/icons-material/OpenInFull";
import CloseFullscreen from "@mui/icons-material/CloseFullscreen";
import KeyboardArrowDown from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUp from "@mui/icons-material/KeyboardArrowUp";
import DirectionsBusOutlined from "@mui/icons-material/DirectionsBusOutlined";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutline";
import PaidOutlined from "@mui/icons-material/PaidOutlined";
import PersonOutline from "@mui/icons-material/PersonOutline";
import AccountBalanceWalletOutlined from "@mui/icons-material/AccountBalanceWalletOutlined";
import Close from "@mui/icons-material/Close";

import getVehicleCommissionReport, {
    ETHIOPIAN_MONTHS,
    VehicleCommissionQueryParams,
    VehicleCommissionRecord,
    VehicleCommissionTransaction,
    VehicleCommissionMonthInfo,
    VehicleOption,
    VehicleCommissionPagination,
} from "../../../api/report/paymentReports/getVehicleCommissionReport";
import {
    payVehicleCommission,
    PayVehicleCommissionPayload,
} from "../../../api/report/paymentReports/payVehicleCommission";
<<<<<<< HEAD
import getItems from "../../../api/Warehouse/item/getItems";
=======
>>>>>>> personal/UomBasedQtyInsertion
import NoReportDataFound from "../documentReport/noReportData";
import DocumentPreview3 from "../../../components/V/preview/documentPreview3";
import { DrawerHeader, drawerStateContext, drawerWidth } from "../../root";
import { BranchContext } from "../../../components/context/branchContext";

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
    paidStudentCount: number;
    totalExpectedCommissionAmount: number;
    schoolCommissionRate: number;
    totalAmountPaidForVehicle: number;
    totalCommissionAmount: number;
    totalRemainingCommission: number;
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
    const schoolCommissionRate = Number(record.schoolCommissionRate ?? 0);

    if (isSpecificMonth) {
        const monthItem = paymentInfoList.find(
            (p) => String(p.month || p.payment || p.period).toLowerCase() === selectedMonth.toLowerCase()
        );

        if (monthItem) {
            const studentCount = Number(monthItem.studentCount ?? record.studentCount ?? 0);
            const totalAmountPaidForVehicle = Number(
                monthItem.totalAmountPaidForVehicle ?? monthItem.approvedAmountPaidForVehicle ?? 0
            );
            const totalCommissionAmount = Number(
                monthItem.commissionAmount ?? monthItem.approvedCommissionAmount ?? 0
            );
            const totalAmount = Number(
                monthItem.totalAmount ?? monthItem.totalApprovedAmount ?? totalAmountPaidForVehicle + totalCommissionAmount
            );

            const totalExpectedCommissionAmount = Number(
                monthItem.totalExpectedCommissionAmount ??
                (record.totalExpectedCommissionAmount != null && paymentInfoList.length === 0
                    ? record.totalExpectedCommissionAmount
                    : schoolCommissionRate * studentCount)
            );

            const totalRemainingCommission = totalExpectedCommissionAmount - totalCommissionAmount;

            const paidStudentCount = Number(
                monthItem.paidStudentCount ??
                (record.paidStudentCount != null && paymentInfoList.length === 0
                    ? record.paidStudentCount
                    : schoolCommissionRate > 0
                    ? Math.round(totalCommissionAmount / schoolCommissionRate)
                    : 0)
            );

            const txs = Array.isArray(monthItem.transactions) ? monthItem.transactions : [];

            return {
                studentCount,
                paidStudentCount,
                totalExpectedCommissionAmount,
                schoolCommissionRate,
                totalAmountPaidForVehicle,
                totalCommissionAmount,
                totalRemainingCommission,
                totalAmount,
                periodLabel: monthItem.month || monthItem.payment || selectedMonth,
                transactions: txs,
                hasActivity: totalAmountPaidForVehicle > 0 || totalCommissionAmount > 0 || txs.length > 0,
            };
        }

        return {
            studentCount: 0,
            paidStudentCount: 0,
            totalExpectedCommissionAmount: 0,
            schoolCommissionRate,
            totalAmountPaidForVehicle: 0,
            totalCommissionAmount: 0,
            totalRemainingCommission: 0,
            totalAmount: 0,
            periodLabel: selectedMonth,
            transactions: [],
            hasActivity: false,
        };
    }

    // "ALL" months
    const studentCount = Number(record.studentCount ?? 0);
    const totalAmountPaidForVehicle = Number(
        record.totalAmountPaidForVehicle ?? record.approvedAmountPaidForVehicle ?? 0
    );
    const totalCommissionAmount = Number(
        record.totalCommissionAmount ?? record.commissionAmount ?? record.approvedCommissionAmount ?? 0
    );
    const totalAmount = Number(
        record.totalAmount ?? record.totalApprovedAmount ?? totalAmountPaidForVehicle + totalCommissionAmount
    );

    const totalExpectedCommissionAmount = Number(
        record.totalExpectedCommissionAmount ??
        (paymentInfoList.length > 0
            ? paymentInfoList.reduce(
                  (sum, pi) =>
                      sum +
                      Number(
                          pi.totalExpectedCommissionAmount ??
                          (schoolCommissionRate * (pi.studentCount ?? studentCount))
                      ),
                  0
              )
            : schoolCommissionRate * studentCount * 10)
    );

    const totalRemainingCommission = totalExpectedCommissionAmount - totalCommissionAmount;

    const paidStudentCount = Number(
        record.paidStudentCount ??
        (schoolCommissionRate > 0 ? Math.round(totalCommissionAmount / schoolCommissionRate) : 0)
    );

    const txs = Array.isArray(record.transactions) ? record.transactions : [];
    if (txs.length === 0 && paymentInfoList.length > 0) {
        paymentInfoList.forEach((pi) => {
            if (Array.isArray(pi.transactions) && pi.transactions.length > 0) {
                txs.push(...pi.transactions);
            }
        });
    }

    return {
        studentCount,
        paidStudentCount,
        totalExpectedCommissionAmount,
        schoolCommissionRate,
        totalAmountPaidForVehicle,
        totalCommissionAmount,
        totalRemainingCommission,
        totalAmount,
        periodLabel: "All Months",
        transactions: txs,
        hasActivity: totalAmountPaidForVehicle > 0 || totalCommissionAmount > 0 || txs.length > 0,
    };
}

function extractVehicleCode(vehicle: unknown, inputValue?: string): string {
    if (typeof vehicle === "string" && vehicle.trim()) {
        return vehicle.trim();
    }
    if (vehicle && typeof vehicle === "object") {
        const v = vehicle as Record<string, unknown>;
        const code = v.code || v.vehicleCode || v.vehicle || v.id || v.value;
        if (code != null && String(code).trim()) {
            return String(code).trim();
        }
    }
    if (inputValue && typeof inputValue === "string" && inputValue.trim()) {
        return inputValue.trim();
    }
    return "";
}

function isValidDateValue(val: unknown): boolean {
    if (!val) return false;
    if (dayjs.isDayjs(val)) return val.isValid();
    if (val instanceof Date) return !isNaN(val.getTime());
    if (typeof val === "string" && val.trim()) {
        const parsed = dayjs(val);
        return parsed.isValid();
    }
    return false;
}

function formatDateValue(val: unknown): string {
    if (!val) return "";
    if (dayjs.isDayjs(val)) return val.isValid() ? val.format("YYYY-MM-DD") : "";
    if (val instanceof Date) return isNaN(val.getTime()) ? "" : dayjs(val).format("YYYY-MM-DD");
    if (typeof val === "string" && val.trim()) {
        const parsed = dayjs(val);
        return parsed.isValid() ? parsed.format("YYYY-MM-DD") : "";
    }
    return "";
}

const vehicleFilterOptions = createFilterOptions<VehicleOption | string>({
    stringify: (option) => {
        if (typeof option === "string") return option;
        return `${option.name} ${option.code} ${option.targa || ""}`;
    },
});

export default function VehicleCommissionReport() {
    const theme = useTheme();
    const { open: navDrawerOpened } = useContext(drawerStateContext);
    const { activeBranch, userDetail } = useContext(BranchContext);
    const queryClient = useQueryClient();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down("md"));

    // Filter states
    const [selectedVehicle, setSelectedVehicle] = useState<VehicleOption | string | null>(null);
    const [vehicleInputValue, setVehicleInputValue] = useState<string>("");
    const [month, setMonth] = useState<string>("ALL");
    const [startDate, setStartDate] = useState<Dayjs | null>(null);
    const [endDate, setEndDate] = useState<Dayjs | null>(null);
    const [detail, setDetail] = useState<boolean>(true);

    // Pagination state
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(25);

    // Expandable row state
    const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

    // Document Preview state
    const [previewCode, setPreviewCode] = useState<string | null>(null);

    // Filter visibility state
    const [showFilters, setShowFilters] = useState<boolean>(true);

    // Fullscreen state
    const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
    const componentRef = useRef<HTMLDivElement>(null);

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
    const effectiveVehicleCode = useMemo(() => {
        const code = extractVehicleCode(selectedVehicle, vehicleInputValue);
        return code && code.toUpperCase() !== "ALL" ? code : undefined;
    }, [selectedVehicle, vehicleInputValue]);

    const queryParams: VehicleCommissionQueryParams = useMemo(() => {
        return {
            vehicleCode: effectiveVehicleCode,
            vehicle: effectiveVehicleCode,
            month: month !== "ALL" ? month : undefined,
            period: month !== "ALL" ? month : undefined,
            startDate: isValidDateValue(startDate) ? formatDateValue(startDate) : undefined,
            endDate: isValidDateValue(endDate) ? formatDateValue(endDate) : undefined,
            detail,
            page: page + 1,       // backend is 1-indexed; MUI page is 0-indexed
            limit: rowsPerPage,
        };
    }, [effectiveVehicleCode, month, startDate, endDate, detail, page, rowsPerPage]);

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

    // Server-side pagination metadata
    const serverPagination: VehicleCommissionPagination | null = apiResponse?.pagination ?? null;
    const serverTotal = serverPagination?.total ?? rawRecords.length;

    // Fetch vehicle options from Warehouse getItems API (gslType = 36)
    const vehicleBranch = (
        activeBranch ||
        userDetail?.organizationunitdefinition?.[0]?.code ||
        localStorage.getItem("activeBranch") ||
        localStorage.getItem("branch") ||
        ""
    ).trim();

    const { data: vehicleItemsResponse, isLoading: isVehiclesLoading } = useQuery({
        queryKey: ["vehicle_items", vehicleBranch, 36],
        queryFn: () => getItems({ branch: vehicleBranch, type: 36 }),
        enabled: Boolean(vehicleBranch),
        staleTime: 1000 * 60 * 5,
    });

    // Vehicle options for Autocomplete (from getItems type=36)
    const availableVehicles: VehicleOption[] = useMemo(() => {
        const items = Array.isArray(vehicleItemsResponse) ? vehicleItemsResponse : [];
        const map = new Map<string, VehicleOption>();

        items.forEach((item: Record<string, unknown>) => {
            const code = String(item.ArticleCode || "").trim();
            if (!code) return;
            const name = String(item.ArticleName || code).trim();

            if (!map.has(code)) {
                map.set(code, {
                    code,
                    name,
                    targa: "",
                });
            }
        });

        return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
    }, [vehicleItemsResponse]);

    // Client-side quick search filter (name, code, targa, driver)
    const filteredRecords = useMemo(() => {
        let list = rawRecords;

        if (vehicleInputValue.trim() && !selectedVehicle) {
            const q = vehicleInputValue.toLowerCase().trim();
            list = list.filter((r) => {
                const name = String(r.vehicleName || "").toLowerCase();
                const code = String(r.vehicleCode || "").toLowerCase();
                const targa = String(r.vehicleTarga || "").toLowerCase();
                const driver = String(r.driverName || "").toLowerCase();
                return name.includes(q) || code.includes(q) || targa.includes(q) || driver.includes(q);
            });
        }

        return list;
    }, [rawRecords, vehicleInputValue, selectedVehicle]);

    // Summary metrics (using backend summary if present)
    const summaryMetrics = useMemo(() => {
        const backendSum = apiResponse?.summary;
        const isDefaultView = month === "ALL" && !vehicleInputValue.trim() && !selectedVehicle && !startDate && !endDate;

        // Calculate fallbacks from filteredRecords
        let calcVehicleAmount = 0;
        let calcCommissionAmount = 0;
        let calcTotalAmount = 0;
        let calcActiveVehicles = 0;
        let calcTotalStudents = 0;
        let calcExpectedCommission = 0;

        filteredRecords.forEach((r) => {
            const m = getVehicleRowMetrics(r, month);
            calcVehicleAmount += m.totalAmountPaidForVehicle;
            calcCommissionAmount += m.totalCommissionAmount;
            calcTotalAmount += m.totalAmount;
            calcTotalStudents += m.studentCount;
            calcExpectedCommission += m.totalExpectedCommissionAmount;
            if (m.hasActivity) {
                calcActiveVehicles++;
            }
        });

        const apiTotalExpectedAmount =
            backendSum?.totalExpectedAmount != null && !Number.isNaN(Number(backendSum.totalExpectedAmount))
                ? Number(backendSum.totalExpectedAmount)
                : 0;
        const apiTotalAmount =
            backendSum?.totalAmount != null && !Number.isNaN(Number(backendSum.totalAmount))
                ? Number(backendSum.totalAmount)
                : 0;
        const apiTotalRemainingAmount = apiTotalExpectedAmount - apiTotalAmount;

        if (backendSum && isDefaultView) {
            const expComm = Number(backendSum.totalExpectedCommissionAmount ?? calcExpectedCommission);
            const commPaid = Number(backendSum.totalCommissionAmount ?? calcCommissionAmount);

            return {
                totalVehicles: Number(backendSum.totalVehicles ?? filteredRecords.length),
                activeVehiclesWithTransactions: Number(backendSum.activeVehiclesWithTransactions ?? calcActiveVehicles),
                totalStudents: Number(backendSum.totalStudents ?? calcTotalStudents),
                totalExpectedAmount: apiTotalExpectedAmount,
                totalExpectedCommissionAmount: expComm,
                totalVehicleAmount: Number(backendSum.totalVehicleAmount ?? calcVehicleAmount),
                totalApprovedVehicleAmount: Number(backendSum.totalApprovedVehicleAmount ?? 0),
                totalCommissionAmount: commPaid,
                totalAmount: apiTotalAmount,
                totalRemainingAmount: apiTotalRemainingAmount,
            };
        }

        return {
            totalVehicles: filteredRecords.length,
            activeVehiclesWithTransactions: calcActiveVehicles,
            totalStudents: calcTotalStudents,
            totalExpectedAmount: apiTotalExpectedAmount,
            totalExpectedCommissionAmount: calcExpectedCommission,
            totalVehicleAmount: calcVehicleAmount,
            totalApprovedVehicleAmount: 0,
            totalCommissionAmount: calcCommissionAmount,
            totalAmount: apiTotalAmount,
            totalRemainingAmount: apiTotalRemainingAmount,
        };
    }, [apiResponse, filteredRecords, month, vehicleInputValue, selectedVehicle, startDate, endDate]);

    // Footer totals across filtered records
    const footerTotals = useMemo(() => {
        let totalExpectedCommissionAmount = 0;
        let totalVehicleAmount = 0;
        let totalApprovedVehicleAmount = 0;
        let totalCommissionAmount = 0;
        let totalRemainingCommission = 0;
        let studentCount = 0;

        filteredRecords.forEach((r) => {
            const m = getVehicleRowMetrics(r, month);
            totalExpectedCommissionAmount += m.totalExpectedCommissionAmount;
            totalVehicleAmount += m.totalAmountPaidForVehicle;
            totalApprovedVehicleAmount += Number(r.approvedAmountPaidForVehicle ?? 0);
            totalCommissionAmount += m.totalCommissionAmount;
            totalRemainingCommission += m.totalRemainingCommission;
            studentCount += m.studentCount;
        });

        return {
            totalExpectedCommissionAmount,
            totalVehicleAmount,
            totalApprovedVehicleAmount,
            totalCommissionAmount,
            totalRemainingCommission,
            studentCount,
        };
    }, [filteredRecords, month]);

    // With server-side pagination, rawRecords is already the current page of data.
    // Apply a local text search filter on top of the server page.
    const paginatedRecords = filteredRecords;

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
        setPage(0);
        setExpandedRows({});
        setPreviewCode(null);
        setTimeout(() => {
            refetch();
        }, 0);
    };

    // Pay button conditions:
    // Vehicle is mandatory, and either a valid month other than "ALL" or both valid start and end dates are selected
    const selectedVehicleCode = useMemo(() => {
        return extractVehicleCode(selectedVehicle, vehicleInputValue);
    }, [selectedVehicle, vehicleInputValue]);

    const isVehicleSelected = Boolean(selectedVehicleCode && selectedVehicleCode.toUpperCase() !== "ALL");

    const selectedMonth = useMemo(() => {
        if (typeof month === "string") return month.trim();
        if (month && typeof month === "object") {
            const m = month as Record<string, unknown>;
            return String(m.value || m.month || m.name || "").trim();
        }
        return "";
    }, [month]);

    const isMonthSelected = Boolean(
        selectedMonth &&
        selectedMonth.toUpperCase() !== "ALL" &&
        selectedMonth.toUpperCase() !== "ALL MONTHS"
    );

    const areDatesSelected = Boolean(isValidDateValue(startDate) && isValidDateValue(endDate));

    const canShowPayButton = isVehicleSelected && (isMonthSelected || areDatesSelected);

    // Pay commission mutation
    const payMutation = useMutation({
        mutationFn: (payload: PayVehicleCommissionPayload) => payVehicleCommission(payload),
        onSuccess: (data) => {
            const successMsg = data?.message || "Payment processed successfully";
            toast.success(successMsg);
            refetch();
            queryClient.invalidateQueries({ queryKey: ["transport_vehicle_commission_report"] });
        },
        onError: (err: Error) => {
            console.error("Payment error:", err);
            toast.error(err?.message || "Failed to process payment");
        },
    });

    // Pay button click handler
    const handlePay = () => {
        if (payMutation.isPending) return;

        const vehicleCode = extractVehicleCode(selectedVehicle, vehicleInputValue);

        if (!vehicleCode || vehicleCode.toUpperCase() === "ALL") {
            toast.error("Please select a vehicle");
            return;
        }

        if (!isMonthSelected && !areDatesSelected) {
            toast.error("Please select a month or both start and end dates");
            return;
        }

        const formattedStartDate = areDatesSelected ? formatDateValue(startDate) : undefined;
        const formattedEndDate = areDatesSelected ? formatDateValue(endDate) : undefined;

        if (areDatesSelected && formattedStartDate && formattedEndDate) {
            const startD = dayjs(formattedStartDate);
            const endD = dayjs(formattedEndDate);
            if (startD.isAfter(endD)) {
                toast.error("Start date cannot be after end date");
                return;
            }
        }

        const effectiveBranch = (
            activeBranch ||
            userDetail?.organizationunitdefinition?.[0]?.code ||
            localStorage.getItem("activeBranch") ||
            localStorage.getItem("branch") ||
            ""
        ).trim();

        const effectiveUser = (
            userDetail?.code ||
            localStorage.getItem("code") ||
            localStorage.getItem("userCode") ||
            localStorage.getItem("user") ||
            ""
        ).trim();

        if (!effectiveBranch) {
            toast.error("Active branch is required to process payment");
            return;
        }

        if (!effectiveUser) {
            toast.error("Logged-in user information is required to process payment");
            return;
        }

        const payload: PayVehicleCommissionPayload = {
            vehicle: vehicleCode,
            branch: effectiveBranch,
            user: effectiveUser,
        };

        if (isMonthSelected && selectedMonth) {
            payload.month = selectedMonth;
        }

        if (areDatesSelected && formattedStartDate && formattedEndDate) {
            payload.startDate = formattedStartDate;
            payload.endDate = formattedEndDate;
        }

        payMutation.mutate(payload);
    };

    // Print handler
    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
        documentTitle: `ወተመህ_Revenue_Report_${dayjs().format("YYYY-MM-DD")}`,
    });

    // Export to Excel handler (exports ALL matched filtered records)
    const handleExportExcel = () => {
        if (!filteredRecords || filteredRecords.length === 0) return;

        const excelRows = filteredRecords.map((item, idx) => {
            const metrics = getVehicleRowMetrics(item, month);
            return {
                "No.": idx + 1,
                "Vehicle Name": item.vehicleName || "-",
                "Vehicle Plate": item.vehicleTarga || "-",
                "Driver Name": item.driverName || "-",
                "Student Count": metrics.studentCount,
                "Total Vehicle Payment": metrics.totalAmountPaidForVehicle,
                "Approved Vehicle Amount": item.approvedAmountPaidForVehicle ?? 0,
                "Total Expected ወተመህ": metrics.totalExpectedCommissionAmount,
                "Total ወተመህ Paid": metrics.totalCommissionAmount,
                "Total Remaining ወተመህ": metrics.totalRemainingCommission,
                "Vehicle Code": item.vehicleCode || "-",
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(excelRows);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "ወተመህ Revenue");
        XLSX.writeFile(workbook, `ወተመህ_Revenue_Report_${dayjs().format("YYYYMMDD_HHmm")}.xlsx`);
    };

    return (
        <Stack spacing={1} sx={{ px: 1, pb: 1, pt: 0, mt: { xs: 0, sm: "-8px" } }}>
            {/* 1. Filter Section (Placed above Summary/KPI cards with slightly increased size) */}
            <Paper elevation={0} variant="outlined" sx={{ p: 1.5, background: "white", borderRadius: 1.5 }}>
                <Collapse in={showFilters}>
                    <Grid container spacing={1.25} alignItems="center">
                        {/* Vehicle Autocomplete (Van-style dropdown: open on focus, filters by name, targa, code) */}
                        <Grid item xs={12} sm={6} md={3}>
                            <Autocomplete
                                id="vehicle-select"
                                size="small"
                                fullWidth
                                freeSolo
                                openOnFocus
                                selectOnFocus
                                options={availableVehicles}
                                value={selectedVehicle}
                                onChange={(_event, newValue: VehicleOption | string | null) => {
                                    if (typeof newValue === "string") {
                                        const trimmed = newValue.trim();
                                        const matched = availableVehicles.find(
                                            (v) =>
                                                v.code.toLowerCase() === trimmed.toLowerCase() ||
                                                v.name.toLowerCase() === trimmed.toLowerCase() ||
                                                (v.targa && v.targa.toLowerCase() === trimmed.toLowerCase())
                                        );
                                        setSelectedVehicle(matched || { code: trimmed, name: trimmed, targa: "" });
                                    } else {
                                        setSelectedVehicle(newValue);
                                    }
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
                                    if (typeof option === "string") return option;
                                    const targaStr = option.targa ? ` [${option.targa}]` : "";
                                    return `${option.name || option.code}${targaStr} (${option.code || ""})`;
                                }}
                                isOptionEqualToValue={(option, val) => {
                                    const oCode = typeof option === "string" ? option : option?.code;
                                    const vCode = typeof val === "string" ? val : val?.code;
                                    return Boolean(oCode && vCode && oCode === vCode);
                                }}
                                filterOptions={vehicleFilterOptions}
                                loading={isVehiclesLoading}
                                loadingText="Loading vehicles..."
                                noOptionsText="No vehicles found"
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Vehicle"
                                        placeholder="Search by name or code..."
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
                                    if (typeof option === "string") {
                                        return (
                                            <Box component="li" key={key || option} {...otherProps}>
                                                <Typography variant="body2">{option}</Typography>
                                            </Box>
                                        );
                                    }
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
                        <Grid item xs={12} sm={6} md={2.5}>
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

                        {/* Options row */}
                        <Grid item xs={12} sm={6} md={2}>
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
                                sx={{ my: 0 }}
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

                        {canShowPayButton && (
                            <Button
                                size="small"
                                variant="contained"
                                color="success"
                                startIcon={
                                    payMutation.isPending ? (
                                        <CircularProgress size={16} color="inherit" />
                                    ) : (
                                        <PaidOutlined fontSize="small" />
                                    )
                                }
                                onClick={handlePay}
                                disabled={payMutation.isPending}
                                sx={{ fontWeight: 500, textTransform: "none", px: 1.5 }}
                            >
                                {payMutation.isPending ? "Processing..." : "Pay"}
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

            {/* 2. KPI Summary Cards */}
            <Grid container spacing={1}>
                {/* 1. Total Vehicles */}
                <Grid item xs={6} sm={4} md={3}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white", height: "100%" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400, fontSize: "0.78rem" }}>
                                    Total Vehicles
                                </Typography>
                                <Typography variant="h6" sx={{ color: "text.primary", fontWeight: 600, fontSize: "1.15rem" }}>
                                    {summaryMetrics.totalVehicles}
                                </Typography>
                            </Box>
                            <DirectionsBusOutlined color="primary" sx={{ fontSize: 22 }} />
                        </Stack>
                    </Paper>
                </Grid>

                {/* 2. Active Vehicles with Transactions */}
                <Grid item xs={6} sm={4} md={3}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white", height: "100%" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400, fontSize: "0.78rem" }}>
                                    Active Vehicles with Transactions
                                </Typography>
                                <Typography variant="h6" sx={{ color: "info.main", fontWeight: 600, fontSize: "1.15rem" }}>
                                    {summaryMetrics.activeVehiclesWithTransactions}
                                </Typography>
                            </Box>
                            <CheckCircleOutline color="info" sx={{ fontSize: 22 }} />
                        </Stack>
                    </Paper>
                </Grid>

                {/* 3. Total Students */}
                <Grid item xs={6} sm={4} md={3}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white", height: "100%" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400, fontSize: "0.78rem" }}>
                                    Total Students
                                </Typography>
                                <Typography variant="h6" sx={{ color: "text.primary", fontWeight: 600, fontSize: "1.15rem" }}>
                                    {summaryMetrics.totalStudents}
                                </Typography>
                            </Box>
                            <PersonOutline color="action" sx={{ fontSize: 22 }} />
                        </Stack>
                    </Paper>
                </Grid>

                {/* 3b. Total Expected Amount */}
                <Grid item xs={6} sm={4} md={3}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white", height: "100%" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400, fontSize: "0.78rem" }}>
                                    Total Expected Amount
                                </Typography>
                                <Typography variant="h6" sx={{ color: "info.main", fontWeight: 600, fontSize: "1.15rem" }}>
                                    ETB {formatCurrency(summaryMetrics.totalExpectedAmount)}
                                </Typography>
                            </Box>
                            <PaidOutlined color="info" sx={{ fontSize: 22 }} />
                        </Stack>
                    </Paper>
                </Grid>

                {/* 3c. Total Amount */}
                <Grid item xs={6} sm={4} md={3}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white", height: "100%" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400, fontSize: "0.78rem" }}>
                                    Total Amount
                                </Typography>
                                <Typography variant="h6" sx={{ color: "success.main", fontWeight: 600, fontSize: "1.15rem" }}>
                                    ETB {formatCurrency(summaryMetrics.totalAmount)}
                                </Typography>
                            </Box>
                            <PaidOutlined color="success" sx={{ fontSize: 22 }} />
                        </Stack>
                    </Paper>
                </Grid>

                {/* 3d. Total Remaining Amount */}
                <Grid item xs={6} sm={4} md={3}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white", height: "100%" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400, fontSize: "0.78rem" }}>
                                    Total Remaining Amount
                                </Typography>
                                <Typography variant="h6" sx={{ color: "error.main", fontWeight: 600, fontSize: "1.15rem" }}>
                                    ETB {formatCurrency(summaryMetrics.totalRemainingAmount)}
                                </Typography>
                            </Box>
                            <AccountBalanceWalletOutlined color="error" sx={{ fontSize: 22 }} />
                        </Stack>
                    </Paper>
                </Grid>

                {/* 4. Total Vehicle Payments */}
                <Grid item xs={6} sm={4} md={3}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white", height: "100%" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400, fontSize: "0.78rem" }}>
                                    Total Vehicle Payments
                                </Typography>
                                <Typography variant="h6" sx={{ color: "primary.main", fontWeight: 600, fontSize: "1.15rem" }}>
                                    ETB {formatCurrency(summaryMetrics.totalVehicleAmount)}
                                </Typography>
                            </Box>
                            <DirectionsBusOutlined color="primary" sx={{ fontSize: 22 }} />
                        </Stack>
                    </Paper>
                </Grid>

                {/* 4b. Total Approved Vehicle Amount */}
                <Grid item xs={6} sm={4} md={3}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white", height: "100%" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400, fontSize: "0.78rem" }}>
                                    Total Approved Vehicle Amount
                                </Typography>
                                <Typography variant="h6" sx={{ color: "success.main", fontWeight: 600, fontSize: "1.15rem" }}>
                                    ETB {formatCurrency(summaryMetrics.totalApprovedVehicleAmount)}
                                </Typography>
                            </Box>
                            <CheckCircleOutline color="success" sx={{ fontSize: 22 }} />
                        </Stack>
                    </Paper>
                </Grid>

                {/* 5. Total Expected ወተመህ */}
                <Grid item xs={6} sm={4} md={4}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white", height: "100%" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400, fontSize: "0.78rem" }}>
                                    Total Expected ወተመህ
                                </Typography>
                                <Typography variant="h6" sx={{ color: "black", fontWeight: 600, fontSize: "1.15rem" }}>
                                    ETB {formatCurrency(summaryMetrics.totalExpectedCommissionAmount)}
                                </Typography>
                            </Box>
                            <PaidOutlined color="action" sx={{ fontSize: 22 }} />
                        </Stack>
                    </Paper>
                </Grid>

                {/* 6. Total ወተመህ Paid */}
                <Grid item xs={6} sm={4} md={4}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white", height: "100%" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400, fontSize: "0.78rem" }}>
                                    Total ወተመህ Paid
                                </Typography>
                                <Typography variant="h6" sx={{ color: "black", fontWeight: 600, fontSize: "1.15rem" }}>
                                    ETB {formatCurrency(summaryMetrics.totalCommissionAmount)}
                                </Typography>
                            </Box>
                            <PaidOutlined color="action" sx={{ fontSize: 22 }} />
                        </Stack>
                    </Paper>
                </Grid>

                {/* 8. Total ወተመህ Unpaid */}
                <Grid item xs={6} sm={4} md={3}>
                    <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white", height: "100%" }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400, fontSize: "0.78rem" }}>
                                    Total ወተመህ Unpaid
                                </Typography>
                                <Typography variant="h6" sx={{ color: "error.main", fontWeight: 600, fontSize: "1.15rem" }}>
                                    ETB {formatCurrency((summaryMetrics.totalExpectedCommissionAmount ?? 0) - (summaryMetrics.totalCommissionAmount ?? 0))}
                                </Typography>
                            </Box>
                            <AccountBalanceWalletOutlined color="error" sx={{ fontSize: 22 }} />
                        </Stack>
                    </Paper>
                </Grid>
            </Grid>

            {/* Error state */}
            {isError && (
                <Alert severity="error" sx={{ mb: 1, borderRadius: 1.5 }}>
                    {(error as Error)?.message || "Failed to load ወተመህ Revenue Report"}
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
                        Loading ወተመህ Revenue Report...
                    </Typography>
                </Box>
            ) : filteredRecords.length === 0 ? (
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
                            ወተመህ Revenue Report
                        </Typography>
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Button
                                size="small"
                                variant="outlined"
                                color="inherit"
                                startIcon={<Print fontSize="small" />}
                                onClick={handlePrint}
                                disabled={filteredRecords.length === 0}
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
                                disabled={filteredRecords.length === 0}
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
                        <Table size="small" aria-label="vehicle ወተመህ table">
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
                                    <TableCell sx={{ fontWeight: "bold" }}>Vehicle Name</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Vehicle Plate</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Driver Name</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: "bold" }}>
                                        Student Count
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Total Vehicle Payment
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Approved Vehicle Amount
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Total Expected ወተመህ
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Total ወተመህ Paid
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Total Remaining ወተመህ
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

                                                {/* 1. Vehicle Name */}
                                                <TableCell sx={{ fontWeight: 400 }}>
                                                    <Typography variant="body2" sx={{ fontWeight: 500, color: "text.primary" }}>
                                                        {item.vehicleName || "-"}
                                                    </Typography>
                                                    {item.vehicleCode && (
                                                        <Typography variant="caption" sx={{ color: "text.secondary", fontFamily: "monospace" }}>
                                                            {item.vehicleCode}
                                                        </Typography>
                                                    )}
                                                </TableCell>

                                                {/* 2. Vehicle Plate */}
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

                                                {/* 3. Driver Name */}
                                                <TableCell sx={{ fontWeight: 400 }}>{item.driverName || "-"}</TableCell>

                                                {/* 4. Student Count */}
                                                <TableCell align="center" sx={{ fontWeight: 400 }}>
                                                    <Chip
                                                        size="small"
                                                        label={metrics.studentCount}
                                                        color={metrics.studentCount > 0 ? "primary" : "default"}
                                                        variant={metrics.studentCount > 0 ? "filled" : "outlined"}
                                                        sx={{ fontWeight: 400 }}
                                                    />
                                                </TableCell>

                                                {/* 5. Total Vehicle Payment */}
                                                <TableCell align="right" sx={{ fontWeight: 400 }}>
                                                    ETB {formatCurrency(metrics.totalAmountPaidForVehicle)}
                                                </TableCell>

                                                {/* 5b. Approved Amount Paid for Vehicle */}
                                                <TableCell align="right" sx={{ fontWeight: 400, color: (item.approvedAmountPaidForVehicle ?? 0) > 0 ? "success.main" : "inherit" }}>
                                                    ETB {formatCurrency(item.approvedAmountPaidForVehicle ?? 0)}
                                                </TableCell>

                                                {/* 6. Total Expected ወተመህ */}
                                                <TableCell align="right" sx={{ fontWeight: 400, color: metrics.totalExpectedCommissionAmount > 0 ? "warning.dark" : "inherit" }}>
                                                    ETB {formatCurrency(metrics.totalExpectedCommissionAmount)}
                                                </TableCell>

                                                {/* 7. Total ወተመህ Paid */}
                                                <TableCell align="right" sx={{ fontWeight: 400, color: metrics.totalCommissionAmount > 0 ? "warning.dark" : "inherit" }}>
                                                    ETB {formatCurrency(metrics.totalCommissionAmount)}
                                                </TableCell>

                                                {/* 8. Total Remaining ወተመህ */}
                                                <TableCell
                                                    align="right"
                                                    sx={{
                                                        fontWeight: 500,
                                                        color: metrics.totalRemainingCommission > 0 ? "error.main" : "text.secondary",
                                                    }}
                                                >
                                                    ETB {formatCurrency(metrics.totalRemainingCommission)}
                                                </TableCell>
                                            </TableRow>

                                            {/* Expanded row view */}
                                            {isExpanded && (
                                                <TableRow sx={{ bgcolor: "#fafafa" }}>
                                                    <TableCell colSpan={10} sx={{ py: 1.5, px: 2 }}>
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
                                                                        Monthly Transport & ወተመህ Breakdown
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
                                                                                        ወተመህ Amount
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

                                                                {/* 2. Transaction Details */}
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
                                                                        Transaction Breakdown (Vehicle Payment & School ወተመህ)
                                                                    </Typography>

                                                                    {!detail ? (
                                                                        <Alert severity="info" variant="outlined" sx={{ py: 0.5 }}>
                                                                            Transaction details are hidden. Switch on "Include Transactions" in filters to load document lines.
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
                                                                                        <TableCell sx={{ fontWeight: "bold" }}>Student Code</TableCell>
                                                                                        <TableCell sx={{ fontWeight: "bold" }}>Student Name</TableCell>
                                                                                        <TableCell sx={{ fontWeight: "bold" }}>Date</TableCell>
                                                                                        <TableCell align="right" sx={{ fontWeight: "bold" }}>Amount</TableCell>
                                                                                        <TableCell sx={{ fontWeight: "bold" }}>Parent Receipt</TableCell>
                                                                                        <TableCell align="center" sx={{ fontWeight: "bold" }}>Approved Check</TableCell>
                                                                                    </TableRow>
                                                                                </TableHead>
                                                                                <TableBody>
                                                                                    {metrics.transactions.map((tx: VehicleCommissionTransaction, tIdx: number) => {
                                                                                        const is343 = Number(tx.voucherDefinition) === 343;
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

                                                                                                {/* Approved Check */}
                                                                                                <TableCell align="center" sx={{ fontWeight: 400 }}>
                                                                                                    {tx.isApproved ? (
                                                                                                        <Chip size="small" label="Approved" color="success" sx={{ fontWeight: 400, height: 20 }} />
                                                                                                    ) : (
                                                                                                        <Chip size="small" label="Pending" color="default" variant="outlined" sx={{ fontWeight: 400, height: 20 }} />
                                                                                                    )}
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
                                    <TableCell colSpan={4} sx={{ fontSize: "0.95rem", fontWeight: "bold" }}>
                                        Grand Total ({serverTotal.toLocaleString()} Vehicles, {summaryMetrics.activeVehiclesWithTransactions} Active)
                                    </TableCell>
                                    <TableCell align="center" sx={{ fontSize: "0.95rem", fontWeight: "bold" }}>
                                        {footerTotals.studentCount}
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{ fontSize: "0.95rem", fontWeight: "bold", color: "primary.main" }}
                                    >
                                        ETB {formatCurrency(footerTotals.totalVehicleAmount)}
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{ fontSize: "0.95rem", fontWeight: "bold", color: "success.main" }}
                                    >
                                        ETB {formatCurrency(footerTotals.totalApprovedVehicleAmount)}
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{ fontSize: "0.95rem", fontWeight: "bold", color: "warning.dark" }}
                                    >
                                        ETB {formatCurrency(footerTotals.totalExpectedCommissionAmount)}
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{ fontSize: "0.95rem", fontWeight: "bold", color: "warning.dark" }}
                                    >
                                        ETB {formatCurrency(footerTotals.totalCommissionAmount)}
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{
                                            fontSize: "0.95rem",
                                            fontWeight: "bold",
                                            color: footerTotals.totalRemainingCommission > 0 ? "error.main" : "text.primary",
                                        }}
                                    >
                                        ETB {formatCurrency(footerTotals.totalRemainingCommission)}
                                    </TableCell>
                                </TableRow>
                            </TableFooter>
                        </Table>
                    </TableContainer>

                    {/* Pagination */}
                    <TablePagination
                        rowsPerPageOptions={[10, 25, 50, 100]}
                        component="div"
                        count={serverTotal}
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
