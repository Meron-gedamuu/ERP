import {
    Box,
    Button,
    Chip,
    Drawer,
    Grid,
    IconButton,
    InputAdornment,
    Paper,
    Stack,
    TextField,
    Tooltip,
    Typography,
    useTheme,
} from "@mui/material"
import { DatePicker } from "@mui/x-date-pickers"
import { GridColDef } from "@mui/x-data-grid"
import { useQuery } from "@tanstack/react-query"
import dayjs, { Dayjs } from "dayjs"
import { useContext, useMemo, useState } from "react"
import { FadingBalls } from "react-cssfx-loading"
import { useSearchParams } from "react-router-dom"
import * as XLSX from "xlsx"

import FilterAlt from "@mui/icons-material/FilterAlt"
import FilterAltOff from "@mui/icons-material/FilterAltOff"
import Refresh from "@mui/icons-material/Refresh"
import FileDownloadOutlined from "@mui/icons-material/FileDownloadOutlined"
import Search from "@mui/icons-material/Search"
import Clear from "@mui/icons-material/Clear"
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutline"
import HighlightOff from "@mui/icons-material/HighlightOff"
import PeopleOutline from "@mui/icons-material/PeopleOutline"
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined"
import OpenInFull from "@mui/icons-material/OpenInFull"
import CloseFullscreen from "@mui/icons-material/CloseFullscreen"
import ReportGmailerrorred from "@mui/icons-material/ReportGmailerrorred"
import CalendarMonth from "@mui/icons-material/CalendarMonth"
import AccountBalanceWallet from "@mui/icons-material/AccountBalanceWallet"
import BadgeOutlined from "@mui/icons-material/BadgeOutlined"
import { alpha } from "@mui/material/styles"

import getPaymentStatusReport, {
    PaymentStatusRow,
} from "../../../api/report/paymentReports/getPaymentStatusReport"
import { BranchContext } from "../../../components/context/branchContext"
import { StyledDataGrid } from "../../../components/common/styledDataGrid"
import DocumentPreview3 from "../../../components/V/preview/documentPreview3"
import { DrawerHeader } from "../../root"
import NoReportDataFound from "../documentReport/noReportData"
import useSmallScreen from "../../../Utils/hooks/useSmallScreen"
import { sampleDocuments } from "../../../Utils/sampleDocuments"

function formatDate(value?: string | null) {
    if (!value) return "—"
    const parsed = dayjs(value)
    return parsed.isValid() ? parsed.format("DD MMM YYYY") : "—"
}

function formatAmount(value?: number | null) {
    if (value == null || Number.isNaN(Number(value))) return "—"
    return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(value))
}

const statusOptions: { value: "PAID" | "UNPAID" | ""; label: string; color: "default" | "success" | "error" }[] = [
    { value: "", label: "All Statuses", color: "default" },
    { value: "PAID", label: "Paid", color: "success" },
    { value: "UNPAID", label: "Unpaid", color: "error" },
]

interface SummaryCardProps {
    title: string
    value: string | number
    subtext?: string
    icon: React.ReactNode
    color: string
}

function SummaryCard({ title, value, subtext, icon, color }: SummaryCardProps) {
    return (
        <Paper
            variant="outlined"
            sx={{
                p: 1.5,
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                borderLeft: `4px solid ${color}`,
                height: "100%",
            }}
        >
            <Box
                sx={{
                    width: 44,
                    height: 44,
                    borderRadius: "10px",
                    bgcolor: alpha(color, 0.12),
                    color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                }}
            >
                {icon}
            </Box>
            <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant="caption" color="text.secondary" noWrap display="block">
                    {title}
                </Typography>
                <Typography variant="h6" fontWeight="bold" noWrap>
                    {value}
                </Typography>
                {subtext && (
                    <Typography variant="caption" color="text.secondary" noWrap display="block">
                        {subtext}
                    </Typography>
                )}
            </Box>
        </Paper>
    )
}

function PaymentStatusCard({
    row,
    onOpenVoucher,
}: {
    row: PaymentStatusRow
    onOpenVoucher: (voucherCode: string) => void
}) {
    const isPaid = row.paymentStatus?.toUpperCase() === "PAID"
    const displayName = row.fullName?.trim() || `${row.firstName || ""} ${row.lastName || ""}`.trim() || "—"
    return (
        <Paper
            variant="outlined"
            sx={{
                p: 1.75,
                borderRadius: 1.5,
                borderLeft: "4px solid",
                borderLeftColor: isPaid ? "success.main" : "error.main",
            }}
        >
            <Stack spacing={1.25}>
                {/* Header: Name, Person Code & Status Chip */}
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography variant="subtitle2" fontWeight={700} noWrap>
                            {displayName}
                        </Typography>
                        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.25 }}>
                            <BadgeOutlined sx={{ fontSize: 14, color: "text.secondary" }} />
                            <Typography variant="caption" color="text.secondary">
                                {row.personCode || "—"}
                            </Typography>
                        </Stack>
                    </Box>
                    <Chip
                        size="small"
                        icon={isPaid ? <CheckCircleOutline /> : <HighlightOff />}
                        label={row.paymentStatus || "UNPAID"}
                        color={isPaid ? "success" : "error"}
                        variant={isPaid ? "filled" : "outlined"}
                        sx={{ fontWeight: 600 }}
                    />
                </Stack>

                {/* Amount and Issued Date */}
                <Box
                    sx={{
                        p: 1,
                        borderRadius: 1,
                        bgcolor: "action.hover",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                            Grand Total
                        </Typography>
                        <Typography variant="body1" fontWeight={700} color={isPaid ? "success.main" : "text.primary"}>
                            {row.grandTotal != null ? `${formatAmount(row.grandTotal)} ETB` : "—"}
                        </Typography>
                    </Box>
                    <Box sx={{ textAlign: "right" }}>
                        <Typography variant="caption" color="text.secondary" display="block">
                            Issued Date
                        </Typography>
                        <Typography variant="body2" fontWeight={500}>
                            {formatDate(row.IssuedDate)}
                        </Typography>
                    </Box>
                </Box>

                {/* Voucher Code Link & Details */}
                <Grid container spacing={1} alignItems="center">
                    <Grid item xs={12} sm={6}>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                            <Typography variant="caption" color="text.secondary">
                                Voucher:
                            </Typography>
                            {row.voucherCode ? (
                                <Chip
                                    size="small"
                                    icon={<DescriptionOutlined sx={{ fontSize: "14px !important" }} />}
                                    label={row.voucherCode}
                                    color="primary"
                                    variant="outlined"
                                    clickable
                                    onClick={() => {
                                        if (row.voucherCode) {
                                            onOpenVoucher(row.voucherCode)
                                        }
                                    }}
                                    sx={{ fontWeight: 600 }}
                                />
                            ) : (
                                <Typography variant="caption" color="text.disabled">
                                    None
                                </Typography>
                            )}
                        </Stack>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <Typography variant="caption" color="text.secondary">
                            Method:{" "}
                            <Typography component="span" variant="caption" fontWeight={600} color="text.primary">
                                {row.paymentMethod || "—"}
                            </Typography>
                        </Typography>
                    </Grid>
                    {row.paymentReference && (
                        <Grid item xs={12}>
                            <Typography variant="caption" color="text.secondary">
                                Reference:{" "}
                                <Typography component="span" variant="caption" fontWeight={500} color="text.primary">
                                    {row.paymentReference}
                                </Typography>
                            </Typography>
                        </Grid>
                    )}
                </Grid>
            </Stack>
        </Paper>
    )
}

export default function PaymentStatusReport() {
    const theme = useTheme()
    const { companyDetail } = useContext(BranchContext)
    const { mediumScreen } = useSmallScreen()

    // Filter states
    const [startDate, setStartDate] = useState<Dayjs | null>(dayjs().startOf("month"))
    const [endDate, setEndDate] = useState<Dayjs | null>(dayjs())
    const [paymentStatus, setPaymentStatus] = useState<"PAID" | "UNPAID" | "">("")
    const [searchQuery, setSearchQuery] = useState("")

    // View states
    const [hideFilter, setHideFilter] = useState(false)
    const [focusReport, setFocusReport] = useState(false)
    const [openPreview, setOpenPreview] = useState(false)

    const [searchParams, setSearchParams] = useSearchParams();
    const params = new URLSearchParams(searchParams.toString());
    const addSearchParam = (name: string, value: string) => {
        params.set(name, value);
        setSearchParams(params);
    };

    const handleOpenVoucher = (voucherCode: string) => {
        const paymentDocument = sampleDocuments.find((sample: any) => String(sample?.voucherDef) === '136')
        if (paymentDocument) {
            addSearchParam("selectedDocument", voucherCode)
            addSearchParam("detailOpen", "true")
            addSearchParam("type", paymentDocument?.isLineitem ? "L" : "NL")
            setOpenPreview(true)
        }
    }

    // Query report data
    const {
        data: reportResponse,
        isFetching,
        isFetched,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: [
            "paymentStatusReport",
            startDate ? startDate.format("YYYY-MM-DD") : undefined,
            endDate ? endDate.format("YYYY-MM-DD") : undefined,
            paymentStatus || undefined,
        ],
        queryFn: () =>
            getPaymentStatusReport({
                startDate: startDate ? startDate.format("YYYY-MM-DD") : undefined,
                endDate: endDate ? endDate.format("YYYY-MM-DD") : undefined,
                paymentStatus: paymentStatus || undefined,
            }),
    })

    const rawRows: PaymentStatusRow[] = useMemo(() => {
        if (!reportResponse) return []
        if (Array.isArray(reportResponse)) return reportResponse
        const potentialData = (reportResponse as unknown as { data?: PaymentStatusRow[] })?.data
        if (Array.isArray(potentialData)) return potentialData
        return []
    }, [reportResponse])

    // Client-side text search filter
    const filteredRows = useMemo(() => {
        const term = searchQuery.trim().toLowerCase()
        if (!term) return rawRows
        return rawRows.filter((row) => {
            const personCode = (row.personCode || "").toLowerCase()
            const fullName = (row.fullName || `${row.firstName || ""} ${row.lastName || ""}`).toLowerCase()
            const voucherCode = (row.voucherCode || "").toLowerCase()
            const method = (row.paymentMethod || "").toLowerCase()
            const ref = (row.paymentReference || "").toLowerCase()
            return (
                personCode.includes(term) ||
                fullName.includes(term) ||
                voucherCode.includes(term) ||
                method.includes(term) ||
                ref.includes(term)
            )
        })
    }, [rawRows, searchQuery])

    // Rows with guaranteed unique row ID for DataGrid
    const rowsWithId = useMemo(() => {
        return filteredRows.map((row, idx) => ({
            ...row,
            _rowId: `${row.personCode || "person"}-${row.voucherCode || "v"}-${row.IssuedDate || ""}-${idx}`,
        }))
    }, [filteredRows])

    // Summary calculations
    const summary = useMemo(() => {
        const total = rawRows.length
        const paidRows = rawRows.filter((r) => r.paymentStatus?.toUpperCase() === "PAID")
        const unpaidRows = rawRows.filter((r) => r.paymentStatus?.toUpperCase() === "UNPAID")
        const paidCount = paidRows.length
        const unpaidCount = unpaidRows.length
        const paidAmount = paidRows.reduce((sum, r) => sum + (Number(r.grandTotal) || 0), 0)
        const unpaidAmount = unpaidRows.reduce((sum, r) => sum + (Number(r.grandTotal) || 0), 0)
        const totalAmount = rawRows.reduce((sum, r) => sum + (Number(r.grandTotal) || 0), 0)

        const paidRate = total > 0 ? ((paidCount / total) * 100).toFixed(0) : "0"
        const unpaidRate = total > 0 ? ((unpaidCount / total) * 100).toFixed(0) : "0"

        return {
            total,
            paidCount,
            unpaidCount,
            paidAmount,
            unpaidAmount,
            totalAmount,
            paidRate,
            unpaidRate,
        }
    }, [rawRows])

    // Export to Excel
    const handleExportExcel = () => {
        if (!filteredRows.length) return
        const exportData = filteredRows.map((row) => ({
            "Person Code": row.personCode || "",
            "First Name": row.firstName || "",
            "Last Name": row.lastName || "",
            "Full Name": row.fullName || `${row.firstName || ""} ${row.lastName || ""}`.trim(),
            "Payment Status": row.paymentStatus || "",
            "Voucher Code": row.voucherCode || "",
            "Issued Date": formatDate(row.IssuedDate),
            "Grand Total": row.grandTotal != null ? row.grandTotal : "",
            "Payment Method": row.paymentMethod || "",
            "Payment Reference": row.paymentReference || "",
        }))
        const worksheet = XLSX.utils.json_to_sheet(exportData)
        const workbook = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(workbook, worksheet, "Payment Status")
        const dateSuffix = dayjs().format("YYYY-MM-DD")
        XLSX.writeFile(workbook, `Payment_Status_Report_${dateSuffix}.xlsx`)
    }

    // Quick date preset handlers
    const handlePresetThisMonth = () => {
        setStartDate(dayjs().startOf("month"))
        setEndDate(dayjs().endOf("month"))
    }

    const handlePresetLast30Days = () => {
        setStartDate(dayjs().subtract(30, "day"))
        setEndDate(dayjs())
    }

    const handleClearDates = () => {
        setStartDate(null)
        setEndDate(null)
    }

    // Desktop DataGrid columns
    const columns: GridColDef[] = [
        {
            field: "personCode",
            headerName: "Person Code",
            width: 140,
            renderCell: ({ row }) => (
                <Typography variant="body2" fontWeight={600}>
                    {row.personCode || "—"}
                </Typography>
            ),
        },
        {
            field: "fullName",
            headerName: "Full Name",
            flex: 1.2,
            minWidth: 160,
            valueGetter: (_, row) =>
                row.fullName?.trim() || `${row.firstName || ""} ${row.lastName || ""}`.trim() || "—",
            renderCell: ({ value }) => (
                <Typography variant="body2" fontWeight={500} noWrap>
                    {value}
                </Typography>
            ),
        },
        {
            field: "paymentStatus",
            headerName: "Status",
            width: 130,
            renderCell: ({ row }) => {
                const isPaid = row.paymentStatus?.toUpperCase() === "PAID"
                return (
                    <Chip
                        size="small"
                        icon={isPaid ? <CheckCircleOutline /> : <HighlightOff />}
                        label={row.paymentStatus || "UNPAID"}
                        color={isPaid ? "success" : "error"}
                        variant={isPaid ? "filled" : "outlined"}
                        sx={{ fontWeight: 600, px: 0.5 }}
                    />
                )
            },
        },
        {
            field: "voucherCode",
            headerName: "Voucher Code",
            flex: 1,
            minWidth: 130,
            renderCell: ({ row }) =>
                row.voucherCode ? (
                    <Typography
                        variant="body2"
                        sx={{
                            color: "primary.main",
                            fontWeight: 600,
                            cursor: "pointer",
                            "&:hover": { textDecoration: "underline" },
                        }}
                        onClick={() => handleOpenVoucher(row.voucherCode)}
                    >
                        {row.voucherCode}
                    </Typography>
                ) : (
                    <Typography variant="body2" color="text.secondary">
                        —
                    </Typography>
                ),
        },
        {
            field: "IssuedDate",
            headerName: "Issued Date",
            width: 130,
            valueFormatter: (value) => formatDate(value as string),
        },
        {
            field: "grandTotal",
            headerName: "Grand Total",
            width: 140,
            type: "number",
            renderCell: ({ row }) => (
                <Typography
                    variant="body2"
                    fontWeight={600}
                    sx={{
                        color:
                            row.paymentStatus?.toUpperCase() === "PAID"
                                ? "success.main"
                                : "text.primary",
                    }}
                >
                    {row.grandTotal != null ? formatAmount(row.grandTotal) : "—"}
                </Typography>
            ),
        },
        {
            field: "paymentMethod",
            headerName: "Payment Method",
            width: 140,
            valueGetter: (_, row) => row.paymentMethod || "—",
        },
        {
            field: "paymentReference",
            headerName: "Payment Reference",
            flex: 1,
            minWidth: 140,
            valueGetter: (_, row) => row.paymentReference || "—",
        },
    ]

    const filterToggle = (
        <Tooltip title={hideFilter ? "Show filters" : "Hide filters"}>
            <IconButton onClick={() => setHideFilter(!hideFilter)} size="small">
                {hideFilter ? <FilterAlt fontSize="small" /> : <FilterAltOff fontSize="small" />}
            </IconButton>
        </Tooltip>
    )

    const focusToggle = (
        <Tooltip title={focusReport ? "Show filters and summary" : "Focus on report"}>
            <IconButton onClick={() => setFocusReport(!focusReport)} size="small">
                {focusReport ? <CloseFullscreen fontSize="small" /> : <OpenInFull fontSize="small" />}
            </IconButton>
        </Tooltip>
    )

    return (
        <Stack
            spacing={1}
            sx={{
                height: mediumScreen ? "auto" : "100%",
                minHeight: mediumScreen ? "auto" : "100%",
                p: { xs: 1, sm: 1.5 },
                pb: mediumScreen ? 4 : 1,
            }}
        >
            {/* Filter Section */}
            {!focusReport && (
                <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 1.5 }}>
                    {hideFilter ? (
                        <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
                            <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5 }}>
                                Active Filters:
                            </Typography>
                            {startDate && (
                                <Chip
                                    size="small"
                                    variant="outlined"
                                    icon={<CalendarMonth sx={{ fontSize: "14px !important" }} />}
                                    label={`From ${startDate.format("DD MMM YYYY")}`}
                                    onDelete={() => setStartDate(null)}
                                />
                            )}
                            {endDate && (
                                <Chip
                                    size="small"
                                    variant="outlined"
                                    icon={<CalendarMonth sx={{ fontSize: "14px !important" }} />}
                                    label={`To ${endDate.format("DD MMM YYYY")}`}
                                    onDelete={() => setEndDate(null)}
                                />
                            )}
                            <Chip
                                size="small"
                                color={
                                    paymentStatus === "PAID"
                                        ? "success"
                                        : paymentStatus === "UNPAID"
                                            ? "error"
                                            : "default"
                                }
                                variant={paymentStatus ? "filled" : "outlined"}
                                label={statusOptions.find((opt) => opt.value === paymentStatus)?.label}
                            />
                            {searchQuery && (
                                <Chip
                                    size="small"
                                    variant="outlined"
                                    label={`Search: "${searchQuery}"`}
                                    onDelete={() => setSearchQuery("")}
                                />
                            )}
                            <Box sx={{ flex: 1 }} />
                            {filterToggle}
                            {focusToggle}
                        </Stack>
                    ) : (
                        <Stack spacing={1.5}>
                            {/* Row 1: Date Pickers & Status Selector */}
                            <Grid container spacing={1.5} alignItems="center">
                                <Grid item xs={12} sm={6} md={3}>
                                    <DatePicker
                                        label="Start Date"
                                        value={startDate}
                                        onChange={(newValue) => setStartDate(newValue)}
                                        slotProps={{
                                            textField: {
                                                size: "small",
                                                fullWidth: true,
                                            },
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <DatePicker
                                        label="End Date"
                                        value={endDate}
                                        onChange={(newValue) => setEndDate(newValue)}
                                        slotProps={{
                                            textField: {
                                                size: "small",
                                                fullWidth: true,
                                            },
                                        }}
                                    />
                                </Grid>
                                <Grid item xs={12} md={3}>
                                    <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                                        {statusOptions.map((option) => {
                                            const selected = paymentStatus === option.value
                                            return (
                                                <Chip
                                                    key={option.label}
                                                    size="small"
                                                    clickable
                                                    label={option.label}
                                                    color={selected ? option.color : "default"}
                                                    variant={selected ? "filled" : "outlined"}
                                                    onClick={() => setPaymentStatus(option.value)}
                                                    sx={{ fontWeight: selected ? 600 : 400 }}
                                                />
                                            )
                                        })}
                                    </Stack>
                                </Grid>
                                <Grid item xs={12} md={3}>
                                    <Stack
                                        direction="row"
                                        spacing={1}
                                        alignItems="center"
                                        justifyContent={{ xs: "flex-start", md: "flex-end" }}
                                    >
                                        <Button
                                            variant="contained"
                                            size="small"
                                            startIcon={<Refresh />}
                                            onClick={() => refetch()}
                                        >
                                            Run Report
                                        </Button>
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            startIcon={<FileDownloadOutlined />}
                                            disabled={!filteredRows.length}
                                            onClick={handleExportExcel}
                                        >
                                            Excel
                                        </Button>
                                        {filterToggle}
                                        {focusToggle}
                                    </Stack>
                                </Grid>
                            </Grid>

                            {/* Row 2: Search Input & Quick Date Presets */}
                            <Stack
                                direction={{ xs: "column", sm: "row" }}
                                spacing={1}
                                alignItems={{ xs: "stretch", sm: "center" }}
                                justifyContent="space-between"
                            >
                                <TextField
                                    size="small"
                                    placeholder="Filter by person, voucher, method, reference..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    sx={{ width: { xs: "100%", sm: 340 } }}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Search fontSize="small" sx={{ color: "text.secondary" }} />
                                            </InputAdornment>
                                        ),
                                        endAdornment: searchQuery ? (
                                            <InputAdornment position="end">
                                                <IconButton size="small" onClick={() => setSearchQuery("")}>
                                                    <Clear fontSize="small" />
                                                </IconButton>
                                            </InputAdornment>
                                        ) : null,
                                    }}
                                />

                                <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" useFlexGap>
                                    <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5 }}>
                                        Presets:
                                    </Typography>
                                    <Button size="small" variant="text" onClick={handlePresetThisMonth}>
                                        This Month
                                    </Button>
                                    <Button size="small" variant="text" onClick={handlePresetLast30Days}>
                                        Last 30 Days
                                    </Button>
                                    <Button size="small" variant="text" color="inherit" onClick={handleClearDates}>
                                        All Dates
                                    </Button>
                                </Stack>
                            </Stack>
                        </Stack>
                    )}
                </Paper>
            )}

            {/* KPI / Summary Cards */}
            {isFetched && !isFetching && !isError && rawRows.length > 0 && !focusReport && (
                <Grid container spacing={1}>
                    <Grid item xs={6} sm={6} md={3}>
                        <SummaryCard
                            title="Total Records"
                            value={summary.total}
                            subtext={searchQuery ? `${filteredRows.length} matching search` : undefined}
                            icon={<PeopleOutline />}
                            color={theme.palette.primary.main}
                        />
                    </Grid>
                    <Grid item xs={6} sm={6} md={3}>
                        <SummaryCard
                            title="Paid"
                            value={summary.paidCount}
                            subtext={`${summary.paidRate}% of total`}
                            icon={<CheckCircleOutline />}
                            color={theme.palette.success.main}
                        />
                    </Grid>
                    <Grid item xs={6} sm={6} md={3}>
                        <SummaryCard
                            title="Unpaid"
                            value={summary.unpaidCount}
                            subtext={`${summary.unpaidRate}% of total`}
                            icon={<HighlightOff />}
                            color={theme.palette.error.main}
                        />
                    </Grid>
                    <Grid item xs={6} sm={6} md={3}>
                        <SummaryCard
                            title="Total Paid Amount"
                            value={formatAmount(summary.paidAmount)}
                            subtext={`Grand total: ${formatAmount(summary.totalAmount)}`}
                            icon={<AccountBalanceWallet />}
                            color={theme.palette.info.main}
                        />
                    </Grid>
                </Grid>
            )}

            {/* Main Content Area */}
            <Paper
                variant="outlined"
                sx={{
                    flex: mediumScreen ? "none" : 1,
                    display: "flex",
                    flexDirection: "column",
                    overflow: mediumScreen ? "visible" : "hidden",
                    position: "relative",
                    borderRadius: 1.5,
                }}
            >
                {focusReport && (
                    <Box sx={{ position: "absolute", top: 8, right: 8, zIndex: 2 }}>
                        {focusToggle}
                    </Box>
                )}

                {/* Loading State */}
                {isFetching ? (
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                            gap: 2,
                            flex: 1,
                            py: 10,
                        }}
                    >
                        <FadingBalls color={theme.palette.primary.main} />
                        <Typography variant="body2" color="text.secondary">
                            Loading payment status report...
                        </Typography>
                    </Box>
                ) : isError ? (
                    /* Error State */
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flex: 1,
                            p: 3,
                        }}
                    >
                        <Stack alignItems="center" spacing={2} sx={{ maxWidth: 480 }}>
                            <Box
                                sx={{
                                    width: 64,
                                    height: 64,
                                    borderRadius: "16px",
                                    bgcolor: alpha(theme.palette.error.main, 0.1),
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    color: theme.palette.error.main,
                                }}
                            >
                                <ReportGmailerrorred fontSize="large" />
                            </Box>
                            <Stack spacing={0.5} alignItems="center">
                                <Typography variant="h6" fontWeight={700} textAlign="center">
                                    Couldn't load payment status report
                                </Typography>
                                <Typography variant="body2" color="text.secondary" textAlign="center">
                                    An error occurred while fetching the report. Check your filters or network connection.
                                </Typography>
                            </Stack>
                            <Box
                                sx={{
                                    width: "100%",
                                    bgcolor: alpha(theme.palette.error.main, 0.06),
                                    border: `1px solid ${alpha(theme.palette.error.main, 0.25)}`,
                                    borderRadius: 1,
                                    p: 1.5,
                                }}
                            >
                                <Typography variant="body2" color="error" textAlign="center">
                                    {(error as Error)?.message || "An unexpected error occurred."}
                                </Typography>
                            </Box>
                            <Button
                                variant="contained"
                                color="error"
                                startIcon={<Refresh />}
                                onClick={() => refetch()}
                            >
                                Try Again
                            </Button>
                        </Stack>
                    </Box>
                ) : isFetched && filteredRows.length === 0 ? (
                    /* Empty State */
                    <Box sx={{ py: 6 }}>
                        <NoReportDataFound />
                        {searchQuery && (
                            <Box sx={{ textAlign: "center", mt: 1 }}>
                                <Button size="small" onClick={() => setSearchQuery("")}>
                                    Clear search "{searchQuery}"
                                </Button>
                            </Box>
                        )}
                    </Box>
                ) : !isFetched ? (
                    /* Initial State */
                    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", flex: 1, py: 10 }}>
                        <Typography color="text.secondary">
                            Configure your desired date range and status filters, then click "Run Report".
                        </Typography>
                    </Box>
                ) : (
                    /* Data Display */
                    <Stack spacing={1} sx={{ p: 1, height: mediumScreen ? "auto" : "100%" }}>
                        {/* Company & Report Title Header (Desktop) */}
                        {!mediumScreen && (
                            <Stack sx={{ alignSelf: "center", py: 0.5 }}>
                                {companyDetail?.name && (
                                    <Typography variant="h6" textAlign="center" fontWeight={700}>
                                        {companyDetail.name}
                                    </Typography>
                                )}
                                <Typography variant="subtitle1" textAlign="center" fontWeight={600} color="text.secondary">
                                    Payment Status Report
                                </Typography>
                                {(startDate || endDate) && (
                                    <Typography variant="caption" textAlign="center" color="text.secondary">
                                        {startDate ? startDate.format("DD MMM YYYY") : "Start"} —{" "}
                                        {endDate ? endDate.format("DD MMM YYYY") : "Present"}
                                    </Typography>
                                )}
                            </Stack>
                        )}

                        {/* Mobile View: Card List */}
                        {mediumScreen ? (
                            <Stack spacing={1.25}>
                                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 0.5 }}>
                                    <Typography variant="caption" color="text.secondary">
                                        Showing {filteredRows.length} record{filteredRows.length === 1 ? "" : "s"}
                                    </Typography>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        startIcon={<FileDownloadOutlined />}
                                        onClick={handleExportExcel}
                                    >
                                        Export
                                    </Button>
                                </Stack>
                                {filteredRows.map((row, index) => (
                                    <PaymentStatusCard
                                        key={`${row.personCode}-${row.voucherCode || index}`}
                                        row={row}
                                        onOpenVoucher={handleOpenVoucher}
                                    />
                                ))}
                            </Stack>
                        ) : (
                            /* Desktop View: Styled DataGrid */
                            <Box sx={{ flex: 1, minHeight: 400 }}>
                                <StyledDataGrid
                                    columns={columns}
                                    rows={rowsWithId}
                                    getRowId={(row) => row._rowId}
                                    disableRowSelectionOnClick
                                    density="compact"
                                    pageSizeOptions={[25, 50, 100]}
                                    initialState={{
                                        pagination: {
                                            paginationModel: { pageSize: 50 },
                                        },
                                    }}
                                />
                            </Box>
                        )}
                    </Stack>
                )}
            </Paper>

            {/* Voucher Document Preview Drawer */}
            <Drawer
                anchor="right"
                open={openPreview}
                onClose={() => setOpenPreview(false)}
            >
                <DrawerHeader />
                <Box sx={{ width: { xs: "100vw", sm: 800 } }}>
                    {openPreview && (
                        <DocumentPreview3
                            handlePreviewClose={() => setOpenPreview(false)}
                            type="L"
                            origin="reference"
                        />
                    )}
                </Box>
            </Drawer>
        </Stack>
    )
}