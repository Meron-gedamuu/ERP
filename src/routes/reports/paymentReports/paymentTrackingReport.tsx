import {
    Autocomplete,
    Box,
    Button,
    Chip,
    CircularProgress,
    Collapse,
    Drawer,
    Grid,
    IconButton,
    Paper,
    Popover,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
    useTheme,
} from "@mui/material"
import { DatePicker } from "@mui/x-date-pickers"
import { GridColDef } from "@mui/x-data-grid"
import { useQuery } from "@tanstack/react-query"
import match from "autosuggest-highlight/match"
import parse from "autosuggest-highlight/parse"
import dayjs, { Dayjs } from "dayjs"
import { ReactNode, useContext, useEffect, useMemo, useState } from "react"
import { FadingBalls } from "react-cssfx-loading"
import FilterAlt from "@mui/icons-material/FilterAlt"
import FilterAltOff from "@mui/icons-material/FilterAltOff"
import EventAvailable from "@mui/icons-material/EventAvailable"
import EventBusy from "@mui/icons-material/EventBusy"
import Schedule from "@mui/icons-material/Schedule"
import Assignment from "@mui/icons-material/Assignment"
import ReportGmailerrorred from "@mui/icons-material/ReportGmailerrorred"
import Refresh from "@mui/icons-material/Refresh"
import ExpandMore from "@mui/icons-material/ExpandMore"
import ExpandLess from "@mui/icons-material/ExpandLess"
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined"
import Close from "@mui/icons-material/Close"
import OpenInFull from "@mui/icons-material/OpenInFull"
import CloseFullscreen from "@mui/icons-material/CloseFullscreen"
import { alpha } from "@mui/material/styles"
import getPaymentTrackingReport, {
    PaymentDueStatus,
    PaymentTrackingLineItem,
    PaymentTrackingRow,
} from "../../../api/report/paymentReports/getPaymentTrackingReport"
import getConsigneesForDocumentBrowser from "../../../api/consignees/getConsigneesForDocumentBrowser"
import { BranchContext } from "../../../components/context/branchContext"
import { StyledDataGrid } from "../../../components/common/styledDataGrid"
import DocumentPreview3 from "../../../components/V/preview/documentPreview3"
import { DrawerHeader } from "../../root"
import NoReportDataFound from "../documentReport/noReportData"
import useSmallScreen from "../../../Utils/hooks/useSmallScreen"
import getDocumentReports from "../../../api/report/document report/getDocumentReports"
import CategorizedByDocumentSummerizedByItem from "../documentReport/reportTypes/categorizedByDocumentSummerizedByItem"
import { useSearchParams } from "react-router-dom"
import toast from "react-hot-toast"
import triggerTenantRentUtilityNotification from "../../../api/notification/triggerTenantRentUtilityNotification"

function isOverdueStatus(status?: string | null) {
    return String(status || "").toLowerCase() === "overdue"
}
function formatDate(value?: string | null) {
    if (!value) return "—"
    const parsed = dayjs(value)
    return parsed.isValid() ? parsed.format("DD MMM YYYY") : "—"
}

function dueStatusColor(status: PaymentDueStatus) {
    return status === "OVERDUE" ? "error" : "success"
}

function daysUntilDueColor(days: number) {
    if (days < 0) return "error.main"
    if (days <= 7) return "warning.main"
    return "success.main"
}

function daysUntilDueLabel(days: number) {
    if (days < 0) return `${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"} overdue`
    if (days === 0) return "Due today"
    return `In ${days} day${days === 1 ? "" : "s"}`
}

const dueStatusOptions: { value: PaymentDueStatus | ""; label: string; color: "default" | "success" | "error" }[] = [
    { value: "", label: "All", color: "default" },
    { value: "UPCOMING", label: "Upcoming", color: "success" },
    { value: "OVERDUE", label: "Overdue", color: "error" },
]

function formatAmount(value?: number | null) {
    if (value == null || Number.isNaN(value)) return "—"
    return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value)
}

function LineItemsTable({ items }: { items: PaymentTrackingLineItem[] }) {
    if (!items?.length) {
        return (
            <Typography variant="body2" color="text.secondary" sx={{ px: 1, py: 0.5 }}>
                No line items
            </Typography>
        )
    }
    return (
        <Table size="small">
            <TableHead>
                <TableRow>
                    <TableCell>Item</TableCell>
                    <TableCell align="right">Qty</TableCell>
                    <TableCell align="right">Unit</TableCell>
                    <TableCell align="right">Tax</TableCell>
                    <TableCell align="right">Total</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {items.map((item) => (
                    <TableRow key={item.id}>
                        <TableCell>
                            <Typography variant="body2">{item.name}</Typography>
                            <Typography variant="caption" color="text.secondary">
                                {item.article}
                            </Typography>
                        </TableCell>
                        <TableCell align="right">{item.quantity}</TableCell>
                        <TableCell align="right">{formatAmount(item.unitAmt)}</TableCell>
                        <TableCell align="right">{formatAmount(item.taxAmount)}</TableCell>
                        <TableCell align="right">{formatAmount(item.totalAmount)}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}

function LineItemsList({ items }: { items: PaymentTrackingLineItem[] }) {
    if (!items?.length) {
        return (
            <Typography variant="body2" color="text.secondary">
                No line items
            </Typography>
        )
    }
    return (
        <Stack spacing={1}>
            {items.map((item) => (
                <Box
                    key={item.id}
                    sx={{
                        p: 1.25,
                        borderRadius: 1,
                        bgcolor: "action.hover",
                    }}
                >
                    <Stack spacing={0.75}>
                        <Box>
                            <Typography variant="body2" fontWeight={600}>
                                {item.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {item.article}
                            </Typography>
                        </Box>
                        <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                            <Typography variant="body2" color="text.secondary">
                                {item.quantity} × {formatAmount(item.unitAmt)}
                            </Typography>
                            <Typography variant="body2" fontWeight={700}>
                                {formatAmount(item.totalAmount)}
                            </Typography>
                        </Stack>
                        <Typography variant="caption" color="text.secondary">
                            Tax {formatAmount(item.taxAmount)}
                        </Typography>
                    </Stack>
                </Box>
            ))}
        </Stack>
    )
}

interface SummaryCardProps {
    title: string
    value: string | number
    icon: ReactNode
    color: string
}

function SummaryCard({ title, value, icon, color }: SummaryCardProps) {
    return (
        <Paper
            variant="outlined"
            sx={{
                p: 1.5,
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                borderLeft: `4px solid ${color}`,
            }}
        >
            <Box sx={{ color, display: "flex" }}>{icon}</Box>
            <Box>
                <Typography variant="body2" color="text.secondary">
                    {title}
                </Typography>
                <Typography variant="h6" fontWeight="bold">
                    {value}
                </Typography>
            </Box>
        </Paper>
    )
}

function CardField({ label, value }: { label: string; value: ReactNode }) {
    return (
        <Box>
            <Typography variant="caption" color="text.secondary" display="block">
                {label}
            </Typography>
            {typeof value === "string" || typeof value === "number" ? (
                <Typography variant="body2" fontWeight={500}>
                    {value}
                </Typography>
            ) : (
                value
            )}
        </Box>
    )
}

function PaymentTrackingCard({
    row,
    onOpenVoucher,
    onOpenReferencedReport,
    onNotify,
    isNotifying,
}: {
    row: PaymentTrackingRow
    onOpenVoucher: (row: PaymentTrackingRow) => void
    onOpenReferencedReport: (row: PaymentTrackingRow) => void
    onNotify: (row: PaymentTrackingRow) => void
    isNotifying?: boolean
}) {
    const isOverdue = isOverdueStatus(row.dueStatus)
    const itemCount = row.lineItem?.length || 0
    const [showLineItems, setShowLineItems] = useState(false)
    return (
        <Paper
            variant="outlined"
            sx={{
                p: 1.5,
                borderLeft: `4px solid`,
                borderLeftColor: isOverdue ? "error.main" : "success.main",
            }}
        >
            <Stack spacing={1.25}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
                    <Box sx={{ minWidth: 0 }}>
                        <Stack direction="row" alignItems="center" spacing={0.5}>
                            <Typography
                                variant="subtitle2"
                                color="primary"
                                fontWeight={700}
                                sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
                                onClick={() => onOpenVoucher(row)}
                            >
                                {row.voucherCode}
                            </Typography>
                            <Tooltip title="Open related documents">
                                <IconButton
                                    size="small"
                                    onClick={() => onOpenReferencedReport(row)}
                                >
                                    <DescriptionOutlined fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </Stack>
                        <Typography variant="body2" noWrap>
                            {row.consigneeName || row.consigneeCode || "—"}
                        </Typography>
                    </Box>
                    <Stack alignItems="flex-end" spacing={0.5}>
                        <Stack direction="row" alignItems="center" spacing={0.5}>
                            <Chip
                                size="small"
                                label={isOverdue ? "Overdue" : "Upcoming"}
                                color={dueStatusColor(row.dueStatus)}
                                variant="outlined"
                            />
                            {isOverdue && (
                                <Button
                                    size="small"
                                    variant="outlined"
                                    color="error"
                                    disabled={isNotifying}
                                    onClick={(event) => {
                                        event.stopPropagation()
                                        onNotify(row)
                                    }}
                                    sx={{ minWidth: "auto", px: 1, py: 0.25, fontSize: "0.75rem", textTransform: "none" }}
                                >
                                    {isNotifying ? <CircularProgress size={14} color="inherit" /> : "Notify"}
                                </Button>
                            )}
                        </Stack>
                        <Typography variant="subtitle2" fontWeight={700}>
                            {formatAmount(row.grandTotal)}
                        </Typography>
                    </Stack>
                </Stack>
                <Typography variant="body2" fontWeight={700} sx={{ color: daysUntilDueColor(row.daysUntilDue) }}>
                    {daysUntilDueLabel(row.daysUntilDue)}
                </Typography>
                <Grid container spacing={1.5}>
                    <Grid item xs={6}>
                        <CardField label="Due date" value={formatDate(row.targetDate)} />
                    </Grid>
                    <Grid item xs={6}>
                        <CardField label="Reminder" value={formatDate(row.effectiveFireDate)} />
                    </Grid>
                    <Grid item xs={6}>
                        <CardField
                            label="Extension"
                            value={
                                <Chip
                                    size="small"
                                    label={row.extensionStatus || "—"}
                                    color={row.extensionStatus === "SCHEDULED" ? "info" : "default"}
                                    variant="outlined"
                                />
                            }
                        />
                    </Grid>
                </Grid>
                {itemCount > 0 && (
                    <>
                        <Button
                            size="small"
                            fullWidth
                            variant="outlined"
                            onClick={() => setShowLineItems((open) => !open)}
                            endIcon={showLineItems ? <ExpandLess /> : <ExpandMore />}
                        >
                            {showLineItems ? "Hide line items" : `Show line items (${itemCount})`}
                        </Button>
                        <Collapse in={showLineItems} unmountOnExit>
                            <LineItemsList items={row.lineItem} />
                        </Collapse>
                    </>
                )}
            </Stack>
        </Paper>
    )
}

export default function PaymentTrackingReport() {
    const theme = useTheme()
    const { activeBranch, companyDetail, userDetail } = useContext(BranchContext)
    const { mediumScreen } = useSmallScreen();
    const [hideFilter, setHideFilter] = useState(false)
    const [focusReport, setFocusReport] = useState(false)
    const [referenceDate, setReferenceDate] = useState<Dayjs | null>(dayjs())
    const [consignee, setConsignee] = useState<any>(null)
    const [consigneeInputValue, setConsigneeInputValue] = useState("")
    const [dueStatus, setDueStatus] = useState<PaymentDueStatus | "">("")
    const [branch, setBranch] = useState<any[]>([])
    const [branchInputValue, setBranchInputValue] = useState("")
    const [branchSelectionOff, setBranchSelectionOff] = useState(true)
    const [openPreview, setOpenPreview] = useState(false)
    const [lineItemAnchor, setLineItemAnchor] = useState<{
        el: HTMLElement
        items: PaymentTrackingLineItem[]
    } | null>(null)
    const [referencedVoucherCode, setReferencedVoucherCode] = useState<string | null>(null)
    const [notifyingRows, setNotifyingRows] = useState<Record<string, boolean>>({})

    const handleNotifyOverdue = async (row: PaymentTrackingRow) => {
        const consigneeCode = row?.consigneeCode?.trim()
        if (!consigneeCode) {
            toast.error("Consignee code is missing for this record.")
            return
        }
        if (notifyingRows[consigneeCode]) return

        setNotifyingRows((prev) => ({ ...prev, [consigneeCode]: true }))
        try {
            const response = await triggerTenantRentUtilityNotification(consigneeCode)
            toast.success(response?.message || "Notification sent successfully.")
        } catch (err: any) {
            toast.error(err?.message || "Failed to send notification.")
        } finally {
            setNotifyingRows((prev) => ({ ...prev, [consigneeCode]: false }))
        }
    }
    const [searchParams, setSearchParams] = useSearchParams();
    const params = new URLSearchParams(searchParams.toString());
    const addSearchParam = (name: string, value: string) => {
      params.set(name, value);
      setSearchParams(params);
    };
    const { data: consignees, isLoading: consigneesLoading } = useQuery({
        queryKey: ["get_consignees_for_payment_tracking"],
        queryFn: () => getConsigneesForDocumentBrowser({ gslType: 9 }),
    })

    const {
        data: reportResponse,
        isFetching,
        isFetched,
        isError,
        error,
        refetch,
    } = useQuery({
        queryKey: ["paymentTrackingReport"],
        queryFn: () =>
            getPaymentTrackingReport({
                referenceDate: referenceDate ? referenceDate.format("YYYY-MM-DD") : undefined,
                consignee: consignee?.OrganizationCode,
                branch:
                    branch?.length > 0
                        ? branch.map((b: any) => b?.code).join(",")
                        : undefined,
                dueStatus: dueStatus || undefined,
            }),
    })
    const rows: PaymentTrackingRow[] = reportResponse?.data ?? []

    const {
        data: referencedReportData,
        isFetching: referencedReportFetching,
        isError: referencedReportError,
        error: referencedReportErrorObj,
        refetch: refetchReferencedReport,
    } = useQuery({
        queryKey: ["articleInVoucher", referencedVoucherCode],
        queryFn: () =>
            getDocumentReports({
                path: "articleInVoucher",
                voucherDefinition: "136",
                referenced: referencedVoucherCode as string,
                
            }),
        enabled: Boolean(referencedVoucherCode),
    })

    const summary = useMemo(() => {
        const upcoming = rows.filter((row) => row.dueStatus === "UPCOMING").length
        const overdueRows = rows.filter((row) => row.dueStatus === "OVERDUE")
        const overdue = overdueRows.length
        const totalAmount = overdueRows.reduce((sum, row) => sum + (row.grandTotal || 0), 0)
        return {
            total: rows.length,
            upcoming,
            overdue,
            totalAmount,
        }
    }, [rows])

    useEffect(() => {
        if (
            Array.isArray(userDetail?.organizationunitdefinition) &&
            userDetail.organizationunitdefinition.length > 0
        ) {
            setBranch(
                userDetail.organizationunitdefinition.filter(
                    (b: any) => b?.code === activeBranch
                )
            )
            if (userDetail.organizationunitdefinition.length > 1) {
                setBranchSelectionOff(false)
            }
        }
    }, [userDetail, activeBranch])

    const columns: GridColDef[] = [
        {
            field: "actions",
            headerName: "",
            width: 52,
            sortable: false,
            filterable: false,
            disableColumnMenu: true,
            renderCell: ({ row }) => (
                <Tooltip title="Open related documents">
                    <IconButton
                        size="small"
                        onClick={(event) => {
                            event.stopPropagation()
                            setReferencedVoucherCode(row.voucherCode)
                        }}
                    >
                        <DescriptionOutlined fontSize="small" />
                    </IconButton>
                </Tooltip>
            ),
        },
        {
            field: "voucherCode",
            headerName: "Voucher",
            flex: 1,
            minWidth: 130,
            renderCell: ({ row }) => (
                <Typography
                    variant="body2"
                    sx={{
                        color: "primary.main",
                        fontWeight: 600,
                        cursor: "pointer",
                        "&:hover": { textDecoration: "underline" },
                    }}
                    onClick={() =>{
                        addSearchParam('selectedDocument', row.voucherCode)
                        addSearchParam('detailOpen', 'true')
                        addSearchParam('type', 'L')
                        setOpenPreview(true);
                    }}
                >
                    {row.voucherCode}
                </Typography>
            ),
        },
        {
            field: "consigneeName",
            headerName: "Consignee",
            flex: 1.2,
            minWidth: 160,
            renderCell: ({ row }) => (
                <Box>
                    <Typography variant="body2" noWrap>
                        {row.consigneeName || "—"}
                    </Typography>
                </Box>
            ),
        },
        {
            field: "grandTotal",
            headerName: "Amount",
            width: 120,
            type: "number",
            valueFormatter: (value) => formatAmount(value as number),
        },
        {
            field: "targetDate",
            headerName: "Due Date",
            width: 120,
            valueFormatter: (value) => formatDate(value as string),
        },
        {
            field: "effectiveFireDate",
            headerName: "Reminder",
            width: 120,
            valueFormatter: (value) => formatDate(value as string),
        },
        {
            field: "daysUntilDue",
            headerName: "Days Until Due",
            width: 150,
            renderCell: ({ row }) => (
                <Typography
                    variant="body2"
                    fontWeight={600}
                    sx={{ color: daysUntilDueColor(row.daysUntilDue) }}
                >
                    {daysUntilDueLabel(row.daysUntilDue)}
                </Typography>
            ),
        },
        {
            field: "dueStatus",
            headerName: "Due Status",
            width: 120,
            renderCell: ({ row }) => (
                <Chip
                    size="small"
                    label={isOverdueStatus(row.dueStatus) ? "Overdue" : "Upcoming"}
                    color={dueStatusColor(row.dueStatus)}
                    variant="outlined"
                />
            ),
        },
        {
            field: "notify",
            headerName: "Notify",
            width: 100,
            sortable: false,
            filterable: false,
            renderCell: ({ row }) => {
                if (!isOverdueStatus(row.dueStatus)) return null
                const isNotifying = Boolean(row.consigneeCode && notifyingRows[row.consigneeCode.trim()])
                return (
                    <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        disabled={isNotifying}
                        onClick={(event) => {
                            event.stopPropagation()
                            handleNotifyOverdue(row)
                        }}
                        sx={{ minWidth: "auto", px: 1, py: 0.25, fontSize: "0.75rem", textTransform: "none" }}
                    >
                        {isNotifying ? <CircularProgress size={14} color="inherit" /> : "Notify"}
                    </Button>
                )
            },
        },
        {
            field: "lineItem",
            headerName: "Items",
            width: 90,
            type: "number",
            valueGetter: (_, row) => row.lineItem?.length || 0,
            renderCell: ({ row }) => (
                <Button
                    size="small"
                    disabled={!row.lineItem?.length}
                    onClick={(event) => {
                        event.stopPropagation()
                        setLineItemAnchor({
                            el: event.currentTarget,
                            items: row.lineItem || [],
                        })
                    }}
                >
                    {row.lineItem?.length || 0}
                </Button>
            ),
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
                p: 1,
                pb: mediumScreen ? 3 : 1,
            }}
        >
            {!focusReport && (
            <Paper variant="outlined" sx={{ px: 1.5, py: 1 }}>
                {hideFilter ? (
                    <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
                        <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5 }}>
                            Filters
                        </Typography>
                        {referenceDate && (
                            <Chip size="small" variant="outlined" label={`From ${referenceDate.format("DD MMM")}`} />
                        )}
                        {consignee && (
                            <Chip
                                size="small"
                                variant="outlined"
                                label={consignee.tradeName || consignee.name}
                            />
                        )}
                        {branch.length > 0 && (
                            <Chip
                                size="small"
                                variant="outlined"
                                label={
                                    branch.length === 1
                                        ? branch[0]?.branchdesc
                                        : `${branch.length} branches`
                                }
                            />
                        )}
                        <Chip
                            size="small"
                            color={
                                dueStatus === "OVERDUE"
                                    ? "error"
                                    : dueStatus === "UPCOMING"
                                      ? "success"
                                      : "default"
                            }
                            variant={dueStatus ? "filled" : "outlined"}
                            label={dueStatusOptions.find((option) => option.value === dueStatus)?.label}
                        />
                        <Box sx={{ flex: 1 }} />
                        {filterToggle}
                        {focusToggle}
                    </Stack>
                ) : (
                    <Grid container spacing={2} alignItems="center">
                        <Grid item xs={12} sm={6} md={2}>
                            <DatePicker
                                label="Date"
                                value={referenceDate}
                                onChange={(newValue) => setReferenceDate(newValue)}
                                slotProps={{
                                    textField: {
                                        size: "small",
                                        fullWidth: true,
                                    },
                                }}
                                disablePast
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={2}>
                            <Autocomplete
                                size="small"
                                options={consignees || []}
                                loading={consigneesLoading}
                                value={consignee}
                                inputValue={consigneeInputValue}
                                onInputChange={(_, newValue) => setConsigneeInputValue(newValue)}
                                onChange={(_, newValue) => setConsignee(newValue)}
                                getOptionLabel={(option: any) =>
                                    option.tradeName || option.name || option.OrganizationCode || ""
                                }
                                isOptionEqualToValue={(option: any, value: any) =>
                                    option?.OrganizationCode === value?.OrganizationCode
                                }
                                renderInput={(params) => <TextField {...params} label="Consignee" />}
                                renderOption={(props, option, { inputValue }) => {
                                    const label = option.tradeName || option.name || ""
                                    const matches = match(label, inputValue, { insideWords: true })
                                    const parts = parse(label, matches)
                                    return (
                                        <Box component="li" {...props} key={option.OrganizationCode}>
                                            {parts.map((part, index) => (
                                                <span
                                                    key={index}
                                                    style={{
                                                        fontWeight: part.highlight ? 700 : 400,
                                                        color: part.highlight
                                                            ? theme.palette.primary.main
                                                            : "inherit",
                                                    }}
                                                >
                                                    {part.text}
                                                </span>
                                            ))}
                                        </Box>
                                    )
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6} md={2}>
                            <Autocomplete
                                multiple
                                size="small"
                                disabled={branchSelectionOff}
                                value={branch}
                                onChange={(_, newValue) => setBranch(newValue)}
                                inputValue={branchInputValue}
                                onInputChange={(_, newInputValue) => setBranchInputValue(newInputValue)}
                                options={userDetail?.organizationunitdefinition || []}
                                getOptionLabel={(option: any) => option?.branchdesc || ""}
                                isOptionEqualToValue={(option: any, value: any) =>
                                    option?.code === value?.code
                                }
                                renderInput={(params) => (
                                    <TextField {...params} label="Branch" size="small" />
                                )}
                                renderOption={(props, option, { inputValue }) => {
                                    const descriptionMatches = match(option.branchdesc || "", inputValue, {
                                        insideWords: true,
                                    })
                                    const descriptionParts = parse(option.branchdesc || "", descriptionMatches)
                                    return (
                                        <Box component="li" {...props}>
                                            {descriptionParts.map((part: any, index: number) => (
                                                <span
                                                    key={index}
                                                    style={{
                                                        fontWeight: part.highlight ? 700 : 400,
                                                        color: part.highlight
                                                            ? theme.palette.primary.main
                                                            : "inherit",
                                                    }}
                                                >
                                                    {part.text}
                                                </span>
                                            ))}
                                        </Box>
                                    )
                                }}
                            />
                        </Grid>
                        <Grid item xs={12} md={2}>
                            <Stack
                                direction="row"
                                spacing={1}
                                alignItems="center"
                                flexWrap="wrap"
                                useFlexGap
                            >
                                {dueStatusOptions.map((option) => {
                                    const selected = dueStatus === option.value
                                    return (
                                        <Chip
                                            key={option.label}
                                            size="small"
                                            clickable
                                            label={option.label}
                                            color={selected ? option.color : "default"}
                                            variant={selected ? "filled" : "outlined"}
                                            onClick={() => setDueStatus(option.value)}
                                        />
                                    )
                                })}
                            </Stack>
                        </Grid>
                        <Grid item xs={12} md={2} sx={{ display: "flex", justifyContent: "flex-end" }}>
                           {
                            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap> <Button
                            variant="contained"
                            size="small"
                            onClick={() => refetch()}
                        >
                            Run Report
                        </Button>
                         {
                          filterToggle
                         }
                         {
                          focusToggle
                         }
                        </Stack>    
                           }
                        </Grid> 
                    </Grid>
                )}
            </Paper>
            )}

            {isFetched && !isFetching && !isError && rows.length > 0 && !focusReport && (
                <Grid container spacing={1}>
                    <Grid item xs={6} sm={6} md={3}>
                        <SummaryCard
                            title="Tracked Payments"
                            value={summary.total}
                            icon={<Assignment />}
                            color={theme.palette.primary.main}
                        />
                    </Grid>
                    <Grid item xs={6} sm={6} md={3}>
                        <SummaryCard
                            title="Upcoming"
                            value={summary.upcoming}
                            icon={<EventAvailable />}
                            color={theme.palette.success.main}
                        />
                    </Grid>
                    <Grid item xs={6} sm={6} md={3}>
                        <SummaryCard
                            title="Overdue"
                            value={summary.overdue}
                            icon={<EventBusy />}
                            color={theme.palette.error.main}
                        />
                    </Grid>
                    <Grid item xs={6} sm={6} md={3}>
                        <SummaryCard
                            title="Amount Due"
                            value={formatAmount(summary.totalAmount)}
                            icon={<Schedule />}
                            color={theme.palette.warning.main}
                        />
                    </Grid>
                </Grid>
            )}

            <Paper
                variant="outlined"
                sx={{
                    flex: mediumScreen ? "none" : 1,
                    display: "flex",
                    flexDirection: "column",
                    overflow: mediumScreen ? "visible" : "hidden",
                    position: "relative",
                }}
            >
                {focusReport && (
                    <Box sx={{ position: "absolute", top: 4, right: 4, zIndex: 2 }}>
                        {focusToggle}
                    </Box>
                )}
                {isFetching ? (
                    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", flex: 1, py: 8 }}>
                        <FadingBalls color={theme.palette.primary.main} />
                    </Box>
                ) : isError ? (
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", flex: 1, p: 3 }}>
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
                                    Couldn't load payment tracking
                                </Typography>
                                <Typography variant="body2" color="text.secondary" textAlign="center">
                                    The report could not be generated. Check the filters and try again.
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
                ) : isFetched && rows.length === 0 ? (
                    <NoReportDataFound />
                ) : !isFetched ? (
                    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", flex: 1, py: 8 }}>
                        <Typography color="text.secondary">
                            Configure the filters and run the report to track upcoming and overdue payments.
                        </Typography>
                    </Box>
                ) : (
                    <Stack spacing={1} sx={{ p: 1, height: mediumScreen ? "auto" : "100%" }}>
                        {!mediumScreen && (
                            <Stack sx={{ alignSelf: "center" }}>
                                <Typography variant="h6" textAlign="center">
                                    {companyDetail?.name}
                                </Typography>
                                <Typography textAlign="center">Payment Tracking Report</Typography>
                                {referenceDate && (
                                    <Typography variant="body2" textAlign="center" color="text.secondary">
                                        {referenceDate ? referenceDate.format("DD MMM YYYY") : "…"}
                                    </Typography>
                                )}
                            </Stack>
                        )}
                        {mediumScreen ? (
                            <Stack spacing={1}>
                                {rows.map((row) => (
                                    <PaymentTrackingCard
                                        key={`${row.voucherCode}-${row.definitionName}-${row.targetDate}`}
                                        row={row}
                                        onOpenVoucher={(selected) =>{
                                            addSearchParam('selectedDocument', selected.voucherCode)
                                            addSearchParam('detailOpen', 'true')
                                            addSearchParam('type', 'L')
                                            setOpenPreview(true);
                                        }}
                                        onOpenReferencedReport={(selected) =>{
                                            setReferencedVoucherCode(selected.voucherCode)
                                        }}
                                        onNotify={handleNotifyOverdue}
                                        isNotifying={Boolean(row.consigneeCode && notifyingRows[row.consigneeCode.trim()])}
                                    />
                                ))}
                            </Stack>
                        ) : (
                            <Box sx={{ flex: 1, minHeight: 360 }}>
                                <StyledDataGrid
                                    columns={columns}
                                    rows={rows}
                                    getRowId={(row) =>
                                        `${row.voucherCode}-${row.definitionName}-${row.targetDate}`
                                    }
                                    disableRowSelectionOnClick
                                    density="compact"
                                />
                            </Box>
                        )}
                    </Stack>
                )}
            </Paper>

            <Popover
                open={Boolean(lineItemAnchor)}
                anchorEl={lineItemAnchor?.el}
                onClose={() => setLineItemAnchor(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                transformOrigin={{ vertical: "top", horizontal: "left" }}
            >
                <Box sx={{ p: 1, minWidth: 420, maxWidth: 640 }}>
                    <Typography variant="subtitle2" sx={{ px: 1, pb: 1 }}>
                        Line items
                    </Typography>
                    <LineItemsTable items={lineItemAnchor?.items || []} />
                </Box>
            </Popover>

            <Drawer
                anchor="right"
                open={Boolean(referencedVoucherCode)}
                onClose={() => setReferencedVoucherCode(null)}
            >
                <DrawerHeader />
                <Box
                    sx={{
                        width: { xs: "100vw", md: "90vw" },
                        maxWidth: 1200,
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        sx={{ px: 1.5, py: 1, borderBottom: 1, borderColor: "divider" }}
                    >
                        <Box>
                            <Typography variant="subtitle1" fontWeight={700}>
                                Categorized by Document Summarized by Item
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Referenced {referencedVoucherCode}
                            </Typography>
                        </Box>
                        <IconButton size="small" onClick={() => setReferencedVoucherCode(null)}>
                            <Close fontSize="small" />
                        </IconButton>
                    </Stack>
                    <Box sx={{ flex: 1, overflow: "auto", p: 1.5 }}>
                        {referencedReportFetching ? (
                            <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
                                <FadingBalls color={theme.palette.primary.main} />
                            </Box>
                        ) : referencedReportError ? (
                            <Stack alignItems="center" spacing={1.5} sx={{ py: 6 }}>
                                <Typography color="error">
                                    {(referencedReportErrorObj as Error)?.message ||
                                        "Couldn't load the related document report."}
                                </Typography>
                                <Button
                                    size="small"
                                    variant="contained"
                                    color="error"
                                    startIcon={<Refresh />}
                                    onClick={() => refetchReferencedReport()}
                                >
                                    Try Again
                                </Button>
                            </Stack>
                        ) : Array.isArray(referencedReportData) && referencedReportData.length > 0 ? (
                            <CategorizedByDocumentSummerizedByItem
                                data={referencedReportData}
                                tableId="categorizedByDocumentSummerizedByItem"
                                showDefinitionName
                            />
                        ) : (
                            <NoReportDataFound />
                        )}
                    </Box>
                </Box>
            </Drawer>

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
