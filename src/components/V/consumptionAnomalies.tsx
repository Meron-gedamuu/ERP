import { useQuery, useMutation } from "@tanstack/react-query";
import dayjs, { Dayjs } from "dayjs";
import { useState, useEffect, useMemo } from "react";
import getConsumptionAnomalies from "../../api/consumption/getConsumptionAnomalies";
import correctConsumptionAnomalies from "../../api/consumption/correctConsumptionAnomalies";
import {
    Divider,
    IconButton,
    Stack,
    Typography,
    Grid,
    Card,
    CardContent,
    Button,
    Box,
    Paper,
    TextField,
    InputAdornment,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Chip,
    Tooltip,
    TableContainer,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Switch,
    FormControlLabel,
    CircularProgress,
    Skeleton,
    useTheme
} from "@mui/material";
import { DesktopDatePicker } from '@mui/x-date-pickers';
import {
    Close,
    Warning,
    CheckCircle,
    Search,
    CalendarToday,
    Refresh,
    Info,
    ContentCopy,
    KeyboardArrowRight,
    Check,
    ArrowBack
} from "@mui/icons-material";
import toast from "react-hot-toast";

// --- TypeScript Interfaces for the Consumption Anomalies Schema ---

export interface AnomalyItem {
    store: string;
    sourceArticle: string[];
    article: string;
    articleName: string;
    expectedAutoQty: number;
    expectedHandQty: number;
    expectedTotalQty: number;
    actual120Qty: number;
    discrepancyQty: number;
    hasAnomaly: boolean;
    status: string; // "MATCH", "MISSING_120_VOUCHER", "ORPHAN_120_VOUCHER", "QUANTITY_MISMATCH" etc.
    existingVoucherCodes: string[];
    plants: string[]; // List of plant codes mapping to this item (e.g. ["A"], ["B"])
}

export interface AnomalyDate {
    date: string;
    day: string;
    hasAnomaly: boolean;
    anomaliesCount: number;
    totalExpectedQty: number;
    totalActual120Qty: number;
    items: AnomalyItem[];
}

export interface AnomaliesSummary {
    totalDatesChecked: number;
    datesWithAnomalies: number;
    totalAnomaliesCount: number;
    totalExpectedQty: number;
    totalActual120Qty: number;
    netDiscrepancyQty: number;
}

export interface AnomaliesResponse {
    startDate: string;
    endDate: string;
    sourcePlant: string | null;
    summary: AnomaliesSummary;
    dates: AnomalyDate[];
}

interface ConsumptionAnomaliesProps {
    onClose: () => void;
}

export default function ConsumptionAnomalies(props: ConsumptionAnomaliesProps) {
    const { onClose } = props;
    const theme = useTheme();

    // --- State Management ---
    const [startDate, setStartDate] = useState<Dayjs | null>(dayjs());
    const [endDate, setEndDate] = useState<Dayjs | null>(dayjs());
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [onlyAnomalies, setOnlyAnomalies] = useState<boolean>(false);
    
    // mobileView handles switching between list view (dates tree) and detail view (items table/list) on mobile
    const [mobileView, setMobileView] = useState<'list' | 'detail'>('list');

    // --- React Query API calls ---
    const { data: anomalies, isFetching, error, refetch } = useQuery<AnomaliesResponse>({
        queryKey: ["consumptionAnomalies"],
        queryFn: () => getConsumptionAnomalies({
            startDate: startDate?.format("YYYY-MM-DD") as string,
            endDate: endDate?.format("YYYY-MM-DD") as string,
        }),
        enabled: Boolean(startDate) && Boolean(endDate),
    });

    const correctAnomaliesMutation = useMutation({
        mutationFn: correctConsumptionAnomalies,
        onSuccess: (data) => {
            toast.success(data?.message || "Anomalies corrected successfully");
            refetch();
        },
        onError: (err: any) => {
            toast.error(err?.message || "Failed to correct anomalies");
        }
    });

    const handleCorrectAnomalies = () => {
        if (!startDate || !endDate) {
            toast.error("Please select a valid date range");
            return;
        }
        correctAnomaliesMutation.mutate({
            startDate: startDate.format("YYYY-MM-DD"),
            endDate: endDate.format("YYYY-MM-DD")
        });
    };

    // --- Selection Syncing ---
    useEffect(() => {
        if (anomalies && anomalies.dates && anomalies.dates.length > 0) {
            let initialDate: string | null = null;

            // Find first date with anomaly to select initially
            const dateWithAnomaly = anomalies.dates.find(d => d.hasAnomaly);
            if (dateWithAnomaly) {
                initialDate = dateWithAnomaly.date;
            } else {
                initialDate = anomalies.dates[0].date;
            }

            // Update selection if current selection is invalid or null
            const dateExists = anomalies.dates.some(d => d.date === selectedDate);
            if (!selectedDate || !dateExists) {
                setSelectedDate(initialDate);
            }
        }
    }, [anomalies]);

    // --- Quantity formatter ---
    const formatQty = (qty: number) => {
        if (qty === undefined || qty === null) return "0.00";
        if (Math.abs(qty) < 0.0001) return "0.00";
        return qty.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 });
    };

    // --- Clipboard copy helper ---
    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text)
            .then(() => toast.success(`Copied: ${text}`))
            .catch(() => toast.error("Failed to copy Document code"));
    };

    // --- Compute Selected Date Items ---
    const selectedDateItems = useMemo<AnomalyItem[]>(() => {
        if (!anomalies || !selectedDate) return [];
        const dateObj = anomalies.dates.find(d => d.date === selectedDate);
        return dateObj ? dateObj.items : [];
    }, [anomalies, selectedDate]);

    // --- Filter items based on search query, plants, and anomaly status ---
    const filteredItems = useMemo<AnomalyItem[]>(() => {
        return selectedDateItems.filter(item => {
            const matchesSearch =
                item.article.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.articleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.store.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.existingVoucherCodes.some(v => v.toLowerCase().includes(searchQuery.toLowerCase())) ||
                item.plants?.some(p => p.toLowerCase().includes(searchQuery.toLowerCase()));

            const matchesAnomaly = !onlyAnomalies || item.hasAnomaly;
            return matchesSearch && matchesAnomaly;
        });
    }, [selectedDateItems, searchQuery, onlyAnomalies]);

    // --- Calculate selected date summary metrics ---
    const selectedDateMetrics = useMemo(() => {
        if (!anomalies || !selectedDate) return null;
        return anomalies.dates.find(d => d.date === selectedDate) || null;
    }, [anomalies, selectedDate]);

    // Dynamic brand and status styles
    const primaryColor = theme.palette.primary.main;
    const isDark = theme.palette.mode === 'dark';

    const getStatusStyles = (status: string) => {
        const s = status.toUpperCase();
        if (s === "MATCH") {
            return {
                backgroundColor: isDark ? "rgba(76, 175, 80, 0.2)" : "#E8F8F5",
                color: isDark ? "#81c784" : "#117A65",
                border: `1px solid ${isDark ? "rgba(76, 175, 80, 0.3)" : "#A3E4D7"}`
            };
        }
        if (s === "MISSING_120_VOUCHER") {
            return {
                backgroundColor: isDark ? "rgba(239, 83, 80, 0.2)" : "#FDEDEC",
                color: isDark ? "#e57373" : "#C0392B",
                border: `1px solid ${isDark ? "rgba(239, 83, 80, 0.3)" : "#FADBD8"}`
            };
        }
        if (s === "ORPHAN_120_VOUCHER") {
            return {
                backgroundColor: isDark ? "rgba(243, 156, 18, 0.2)" : "#FEF9E7",
                color: isDark ? "#f8c471" : "#B7950B",
                border: `1px solid ${isDark ? "rgba(243, 156, 18, 0.3)" : "#F9E79F"}`
            };
        }
        if (s === "QUANTITY_MISMATCH") {
            return {
                backgroundColor: isDark ? "rgba(230, 126, 34, 0.2)" : "#FBEEE6",
                color: isDark ? "#f5b041" : "#A04000",
                border: `1px solid ${isDark ? "rgba(230, 126, 34, 0.3)" : "#F5CBA7"}`
            };
        }
        return {
            backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "#f5f5f5",
            color: theme.palette.text.primary,
            border: `1px solid ${isDark ? "#444" : "#ddd"}`
        };
    };

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                height: "100vh",
                width: "100%",
                backgroundColor: isDark ? "#121212" : "#ebedef",
                overflow: "hidden"
            }}
        >
            {/* --- Header Panel --- */}
            <Paper
                elevation={2}
                sx={{
                    p: 1,
                    borderBottom: `1px solid ${isDark ? "#333" : "#e0e0e0"}`,
                    borderRadius: 0,
                    zIndex: theme.zIndex.appBar
                }}
            >
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={1.5}
                    justifyContent="space-between"
                    alignItems={{ xs: "stretch", md: "center" }}
                >
                    <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box
                            sx={{
                                backgroundColor: isDark ? "rgba(35, 155, 86, 0.2)" : "rgba(35, 155, 86, 0.1)",
                                borderRadius: "8px",
                                p: 1,
                                display: "flex",
                                alignItems: "center"
                            }}
                        >
                            <Warning color="primary" sx={{ fontSize: 28 }} />
                        </Box>
                        <Box>
                            <Typography variant="h6" sx={{ fontWeight: 700, color: theme.palette.text.primary, fontSize: { xs: "1.1rem", md: "1.25rem" } }}>
                                Consumption Anomalies Analyzer
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Real-time matching logs, discrepancies, and document verifications
                            </Typography>
                        </Box>
                    </Stack>

                    {/* Controls & DatePickers */}
                    <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: { xs: 1, md: 0 } }}>
                        <DesktopDatePicker
                            label="Start Date"
                            value={startDate}
                            onChange={(val) => setStartDate(val)}
                            slotProps={{ textField: { size: 'small', sx: { width: { xs: 120, md: 150 } } } }}
                        />
                        <DesktopDatePicker
                            label="End Date"
                            value={endDate}
                            onChange={(val) => setEndDate(val)}
                            slotProps={{ textField: { size: 'small', sx: { width: { xs: 120, md: 150 } } } }}
                        />
                        <IconButton
                            onClick={() => refetch()}
                            disabled={isFetching}
                            color="primary"
                            sx={{
                                border: `1px solid ${isDark ? "#444" : "#ccc"}`,
                                borderRadius: "8px",
                                p: 1
                            }}
                        >
                            <Refresh className={isFetching ? "spin-animation" : ""} />
                        </IconButton>
                        <Button
                            variant="contained"
                            color="error"
                            size="small"
                            onClick={handleCorrectAnomalies}
                            disabled={correctAnomaliesMutation.isPending || isFetching || !anomalies || anomalies.summary.totalAnomaliesCount === 0}
                            startIcon={correctAnomaliesMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <Warning />}
                            sx={{
                                borderRadius: "8px",
                                textTransform: "none",
                                fontWeight: 600,
                            }}
                        >
                            {correctAnomaliesMutation.isPending ? "Correcting..." : "Correct Anomalies"}
                        </Button>
                        <Divider orientation="vertical" flexItem />
                        <IconButton
                            onClick={onClose}
                            color="error"
                            sx={{
                                border: `1px solid ${theme.palette.error.light}`,
                                borderRadius: "8px",
                                p: 1
                            }}
                        >
                            <Close />
                        </IconButton>
                    </Stack>
                </Stack>
            </Paper>

            {/* --- Main Dashboard Body --- */}
            <Box
                sx={{
                    flexGrow: 1,
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    p: { xs: 1, md: 2 },
                    gap: { xs: 1, md: 2 }
                }}
            >
                {/* --- KPI Summary Area (Responsive Grid) --- */}
                {isFetching && !anomalies ? (
                    <Grid container spacing={1.5}>
                        {[1, 2, 3, 4].map((i) => (
                            <Grid item xs={6} sm={6} md={3} key={i}>
                                <Skeleton variant="rounded" height={80} sx={{ borderRadius: "12px" }} />
                            </Grid>
                        ))}
                    </Grid>
                ) : anomalies ? (
                    <Grid container spacing={1.5}>
                        {/* KPI 1: Checked Dates Scope */}
                        <Grid item xs={6} sm={6} md={3}>
                            <Card
                                sx={{
                                    borderRadius: "12px",
                                    boxShadow: 1,
                                    border: `1px solid ${isDark ? "#333" : "#e0e0e0"}`,
                                    background: isDark
                                        ? "linear-gradient(135deg, #1e1e1e 0%, #252525 100%)"
                                        : "linear-gradient(135deg, #ffffff 0%, #f9fbfd 100%)"
                                }}
                            >
                                <CardContent sx={{ p: 1, "&:last-child": { pb: 1 } }}>
                                    <Stack direction="row" spacing={{ xs: 1, md: 2 }} alignItems="center">
                                        <Box sx={{ p: 0.8, borderRadius: "8px", backgroundColor: isDark ? "rgba(33, 150, 243, 0.2)" : "rgba(33, 150, 243, 0.1)" }}>
                                            <CalendarToday sx={{ color: theme.palette.info.main, fontSize: { xs: 18, md: 24 } }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.7rem", display: "block" }}>
                                                Scope Checked
                                            </Typography>
                                            <Typography variant="h6" sx={{ fontSize: { xs: "0.95rem", md: "1.2rem" }, fontWeight: 700 }}>
                                                {anomalies.summary.totalDatesChecked} Date(s)
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: "0.65rem", md: "0.72rem" } }}>
                                                {anomalies.summary.datesWithAnomalies} flagged
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* KPI 2: Anomalies Found */}
                        <Grid item xs={6} sm={6} md={3}>
                            <Card
                                sx={{
                                    borderRadius: "12px",
                                    boxShadow: 1,
                                    border: `1px solid ${anomalies.summary.totalAnomaliesCount > 0
                                        ? theme.palette.error.light
                                        : isDark ? "#333" : "#e0e0e0"
                                        }`,
                                    background: anomalies.summary.totalAnomaliesCount > 0
                                        ? (isDark ? "linear-gradient(135deg, #2c1616 0%, #3d1c1c 100%)" : "linear-gradient(135deg, #fdf2f2 0%, #fde8e8 100%)")
                                        : (isDark ? "linear-gradient(135deg, #1e2e22 0%, #203d27 100%)" : "linear-gradient(135deg, #f3faf5 0%, #eafaf1 100%)")
                                }}
                            >
                                <CardContent sx={{ p: 1, "&:last-child": { pb: 1 } }}>
                                    <Stack direction="row" spacing={{ xs: 1, md: 2 }} alignItems="center">
                                        <Box sx={{
                                            p: 0.8,
                                            borderRadius: "8px",
                                            backgroundColor: anomalies.summary.totalAnomaliesCount > 0
                                                ? "rgba(239, 83, 80, 0.2)"
                                                : "rgba(76, 175, 80, 0.2)"
                                        }}>
                                            {anomalies.summary.totalAnomaliesCount > 0 ? (
                                                <Warning sx={{ color: theme.palette.error.main, fontSize: { xs: 18, md: 24 } }} />
                                            ) : (
                                                <CheckCircle sx={{ color: theme.palette.success.main, fontSize: { xs: 18, md: 24 } }} />
                                            )}
                                        </Box>
                                        <Box>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.7rem", display: "block" }}>
                                                Anomalies Count
                                            </Typography>
                                            <Typography
                                                variant="h6"
                                                sx={{
                                                    fontSize: { xs: "0.95rem", md: "1.2rem" },
                                                    fontWeight: 700,
                                                    color: anomalies.summary.totalAnomaliesCount > 0
                                                        ? theme.palette.error.main
                                                        : theme.palette.success.main
                                                }}
                                            >
                                                {anomalies.summary.totalAnomaliesCount} Anomaly(s)
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: { xs: "0.65rem", md: "0.72rem" } }}>
                                                In {anomalies.summary.datesWithAnomalies} dates
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* KPI 3: Quantities Verified */}
                        <Grid item xs={6} sm={6} md={3}>
                            <Card
                                sx={{
                                    borderRadius: "12px",
                                    boxShadow: 1,
                                    border: `1px solid ${isDark ? "#333" : "#e0e0e0"}`,
                                    background: isDark
                                        ? "linear-gradient(135deg, #1e1e1e 0%, #252525 100%)"
                                        : "linear-gradient(135deg, #ffffff 0%, #f9fbfd 100%)"
                                }}
                            >
                                <CardContent sx={{ p: 1, "&:last-child": { pb: 1 } }}>
                                    <Stack direction="row" spacing={{ xs: 1, md: 2 }} alignItems="center">
                                        <Box sx={{ p: 0.8, borderRadius: "8px", backgroundColor: isDark ? "rgba(156, 39, 176, 0.2)" : "rgba(156, 39, 176, 0.1)" }}>
                                            <Info sx={{ color: theme.palette.secondary.main, fontSize: { xs: 18, md: 24 } }} />
                                        </Box>
                                        <Box sx={{ overflow: "hidden", textOverflow: "ellipsis", width: "100%" }}>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.7rem", display: "block" }}>
                                                Quantities Verified
                                            </Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 700, fontSize: { xs: "0.8rem", md: "0.88rem" }, whiteSpace: "nowrap" }}>
                                                Exp: {formatQty(anomalies.summary.totalExpectedQty)}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: "0.8rem", md: "0.88rem" }, whiteSpace: "nowrap" }}>
                                                Act: {formatQty(anomalies.summary.totalActual120Qty)}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* KPI 4: Net Discrepancy */}
                        <Grid item xs={6} sm={6} md={3}>
                            <Card
                                sx={{
                                    borderRadius: "12px",
                                    boxShadow: 1,
                                    border: `1px solid ${Math.abs(anomalies.summary.netDiscrepancyQty) > 0.01
                                        ? "rgba(243, 156, 18, 0.5)"
                                        : isDark ? "#333" : "#e0e0e0"
                                        }`,
                                    background: Math.abs(anomalies.summary.netDiscrepancyQty) > 0.01
                                        ? (isDark ? "linear-gradient(135deg, #322514 0%, #463417 100%)" : "linear-gradient(135deg, #fefef5 0%, #fdfae6 100%)")
                                        : (isDark ? "linear-gradient(135deg, #1e1e1e 0%, #252525 100%)" : "linear-gradient(135deg, #ffffff 0%, #f9fbfd 100%)")
                                }}
                            >
                                <CardContent sx={{ p: 1, "&:last-child": { pb: 1 } }}>
                                    <Stack direction="row" spacing={{ xs: 1, md: 2 }} alignItems="center">
                                        <Box sx={{
                                            p: 0.8,
                                            borderRadius: "8px",
                                            backgroundColor: Math.abs(anomalies.summary.netDiscrepancyQty) > 0.01
                                                ? "rgba(243, 156, 18, 0.2)"
                                                : "rgba(128, 128, 128, 0.2)"
                                        }}>
                                            <Warning sx={{
                                                color: Math.abs(anomalies.summary.netDiscrepancyQty) > 0.01
                                                    ? "#f39c12"
                                                    : "text.secondary",
                                                fontSize: { xs: 18, md: 24 }
                                            }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.7rem", display: "block" }}>
                                                Net Discrepancy
                                            </Typography>
                                            <Typography
                                                variant="h6"
                                                sx={{
                                                    fontSize: { xs: "0.95rem", md: "1.2rem" },
                                                    fontWeight: 700,
                                                    color: anomalies.summary.netDiscrepancyQty < -0.01
                                                        ? theme.palette.error.main
                                                        : anomalies.summary.netDiscrepancyQty > 0.01
                                                            ? "#f39c12"
                                                            : theme.palette.text.primary
                                                }}
                                            >
                                                {formatQty(anomalies.summary.netDiscrepancyQty)}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.62rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: { xs: 70, md: 150 }, display: "block" }}>
                                                {anomalies.summary.netDiscrepancyQty < -0.01 ? "Voucher Shortage" : "Voucher Surplus"}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                ) : null}

                {/* --- Explorer Workspace --- */}
                {error ? (
                    <Box
                        sx={{
                            flexGrow: 1,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                            gap: 2,
                            p: 3,
                            backgroundColor: theme.palette.background.paper,
                            borderRadius: "12px",
                            border: `1px solid ${isDark ? "#333" : "#e0e0e0"}`,
                            boxShadow: 1
                        }}
                    >
                        <Warning color="error" sx={{ fontSize: 50 }} />
                        <Typography variant="h6">Failed to retrieve anomalies data</Typography>
                        <Typography variant="body2" color="text.secondary" align="center" sx={{ maxWidth: 400 }}>
                            {error.message || "An unexpected network or server error occurred."}
                        </Typography>
                        <Button variant="contained" onClick={() => refetch()} startIcon={<Refresh />}>
                            Try Again
                        </Button>
                    </Box>
                ) : isFetching && !anomalies ? (
                    // Loader state
                    <Box
                        sx={{
                            flexGrow: 1,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                            gap: 2,
                            backgroundColor: theme.palette.background.paper,
                            borderRadius: "12px",
                            boxShadow: 1
                        }}
                    >
                        <CircularProgress />
                        <Typography color="text.secondary">Analyzing consumption anomalies...</Typography>
                    </Box>
                ) : anomalies && (!anomalies.dates || anomalies.dates.length === 0) ? (
                    // Empty state
                    <Box
                        sx={{
                            flexGrow: 1,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                            gap: 2,
                            p: 3,
                            backgroundColor: theme.palette.background.paper,
                            borderRadius: "12px",
                            border: `1px solid ${isDark ? "#333" : "#e0e0e0"}`,
                            boxShadow: 1
                        }}
                    >
                        <CheckCircle color="success" sx={{ fontSize: 50 }} />
                        <Typography variant="h6" >
                            All Clean! No Anomalies Found
                        </Typography>
                        <Typography variant="body2" color="text.secondary" align="center" sx={{ maxWidth: 450 }}>
                            No raw material discrepancies or missing document anomalies were found in the selected date range ({startDate?.format("MMM DD, YYYY")} - {endDate?.format("MMM DD, YYYY")}).
                        </Typography>
                    </Box>
                ) : anomalies ? (
                    // Loaded Workspace Layout
                    <Box
                        sx={{
                            flexGrow: 1,
                            overflow: "hidden",
                            display: "flex",
                            flexDirection: { xs: "column", md: "row" },
                            gap: 2
                        }}
                    >
                        {/* --- LEFT EXPLORER SIDEBAR (Checked Dates) --- */}
                        <Paper
                            elevation={1}
                            sx={{
                                width: { xs: "100%", md: 300 },
                                flexShrink: 0,
                                overflowY: "auto",
                                display: { xs: mobileView === 'list' ? 'flex' : 'none', md: 'flex' },
                                flexDirection: "column",
                                borderRadius: "12px",
                                border: `1px solid ${isDark ? "#333" : "#e0e0e0"}`
                            }}
                        >
                            <Box sx={{ p: 2, borderBottom: `1px solid ${isDark ? "#333" : "#e0e0e0"}` }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 1 }}>
                                    <CalendarToday sx={{ fontSize: 18, color: "text.secondary" }} />
                                    Checked Dates Browser
                                </Typography>
                            </Box>

                            <List component="nav" sx={{ p: 1 }}>
                                {anomalies.dates.map((dateObj) => {
                                    const isSelected = selectedDate === dateObj.date;

                                    return (
                                        <ListItemButton
                                            key={dateObj.date}
                                            onClick={() => {
                                                setSelectedDate(dateObj.date);
                                                setMobileView('detail');
                                            }}
                                            sx={{
                                                borderRadius: "8px",
                                                mb: 0.5,
                                                backgroundColor: isSelected
                                                    ? (isDark ? "rgba(35, 155, 86, 0.25)" : "rgba(35, 155, 86, 0.12)")
                                                    : "transparent",
                                                "&:hover": {
                                                    backgroundColor: isSelected
                                                        ? (isDark ? "rgba(35, 155, 86, 0.35)" : "rgba(35, 155, 86, 0.2)")
                                                        : (isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)")
                                                }
                                            }}
                                        >
                                            <ListItemIcon sx={{ minWidth: 32 }}>
                                                <CalendarToday sx={{ fontSize: 18, color: isSelected ? primaryColor : "text.secondary" }} />
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={
                                                    <Typography
                                                        variant="body2"
                                                        sx={{
                                                            fontWeight: isSelected ? 700 : 500,
                                                            color: isSelected ? primaryColor : "text.primary"
                                                        }}
                                                    >
                                                        {dayjs(dateObj.date).format("MMM DD, YYYY")}
                                                    </Typography>
                                                }
                                                secondary={`Day ${dateObj.day}`}
                                            />
                                            {dateObj.hasAnomaly ? (
                                                <Chip
                                                    label={`${dateObj.anomaliesCount} anomalies`}
                                                    size="small"
                                                    color="error"
                                                    sx={{
                                                        height: 18,
                                                        fontSize: "0.65rem",
                                                        fontWeight: 700,
                                                        px: 0.5
                                                    }}
                                                />
                                            ) : (
                                                <CheckCircle
                                                    color="success"
                                                    sx={{ fontSize: 16 }}
                                                />
                                            )}
                                        </ListItemButton>
                                    );
                                })}
                            </List>
                        </Paper>

                        {/* --- RIGHT DETAILS PANEL --- */}
                        <Paper
                            elevation={1}
                            sx={{
                                flexGrow: 1,
                                overflow: "hidden",
                                display: { xs: mobileView === 'detail' ? 'flex' : 'none', md: 'flex' },
                                flexDirection: "column",
                                borderRadius: "12px",
                                border: `1px solid ${isDark ? "#333" : "#e0e0e0"}`
                            }}
                        >
                            {/* Selected Date Summary Banner */}
                            {selectedDateMetrics && (
                                <Box
                                    sx={{
                                        p: { xs: 1.5, md: 2 },
                                        borderBottom: `1px solid ${isDark ? "#333" : "#e0e0e0"}`,
                                        backgroundColor: isDark ? "rgba(255,255,255,0.01)" : "#fcfcfc",
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        flexWrap: "wrap",
                                        gap: 2
                                    }}
                                >
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                        {/* Back Button on Mobile */}
                                        <IconButton
                                            onClick={() => setMobileView('list')}
                                            sx={{ display: { xs: "inline-flex", md: "none" }, p: 0.5 }}
                                            color="primary"
                                        >
                                            <ArrowBack />
                                        </IconButton>
                                        <Box>
                                            <Typography variant="subtitle1" sx={{ fontWeight: 700, fontSize: { xs: "0.92rem", md: "1.1rem" } }}>
                                                Analysis for {dayjs(selectedDate).format("dddd, MMM DD")} (Day {selectedDateMetrics.day})
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: "0.75rem", md: "0.875rem" } }}>
                                                Found {selectedDateMetrics.anomaliesCount} anomalies here. Net Discrepancy:{" "}
                                                <span
                                                    style={{
                                                        fontWeight: 700,
                                                        color:
                                                            selectedDateMetrics.totalActual120Qty - selectedDateMetrics.totalExpectedQty < -0.01
                                                                ? theme.palette.error.main
                                                                : "inherit"
                                                    }}
                                                >
                                                    {formatQty(selectedDateMetrics.totalActual120Qty - selectedDateMetrics.totalExpectedQty)}
                                                </span>
                                            </Typography>
                                        </Box>
                                    </Box>

                                    {/* Action items counter / search */}
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={onlyAnomalies}
                                                    onChange={(e) => setOnlyAnomalies(e.target.checked)}
                                                    color="error"
                                                    size="small"
                                                />
                                            }
                                            label={
                                                <Typography variant="body2" >
                                                    Only Anomalies
                                                </Typography>
                                            }
                                        />
                                    </Stack>
                                </Box>
                            )}

                            {/* Search Filter Header */}
                            <Box
                                sx={{
                                    p: 1.5,
                                    borderBottom: `1px solid ${isDark ? "#333" : "#e0e0e0"}`,
                                    display: "flex",
                                    gap: 2,
                                    alignItems: "center"
                                }}
                            >
                                <TextField
                                    fullWidth
                                    placeholder="Search by item description, code, store, document, or plant..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    size="small"
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Search color="action" />
                                            </InputAdornment>
                                        ),
                                        endAdornment: searchQuery && (
                                            <InputAdornment position="end">
                                                <IconButton size="small" onClick={() => setSearchQuery("")}>
                                                    <Close fontSize="small" />
                                                </IconButton>
                                            </InputAdornment>
                                        )
                                    }}
                                />
                            </Box>

                            {/* Details Table (Desktop only) */}
                            <TableContainer sx={{ flexGrow: 1, overflowY: "auto", display: { xs: "none", md: "block" } }}>
                                <Table stickyHeader size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Store</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Plants</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Item Description</TableCell>
                                            <TableCell sx={{ fontWeight: 700, textAlign: "right" }}>Expected Qty</TableCell>
                                            <TableCell sx={{ fontWeight: 700, textAlign: "right" }}>Actual 120 Qty</TableCell>
                                            <TableCell sx={{ fontWeight: 700, textAlign: "right" }}>Discrepancy</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Existing Documents</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {filteredItems.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                                                    <Info color="action" sx={{ fontSize: 32, mb: 1 }} />
                                                    <Typography variant="body2" color="text.secondary">
                                                        No matching items found for this selection.
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredItems.map((item, index) => {
                                                const hasItemAnomaly = item.hasAnomaly;

                                                return (
                                                    <TableRow
                                                        key={`${item.article}-${item.store}-${index}`}
                                                        hover
                                                        sx={{
                                                            position: "relative",
                                                            "&:hover": {
                                                                backgroundColor: isDark
                                                                    ? "rgba(255,255,255,0.02) !important"
                                                                    : "rgba(0,0,0,0.01) !important"
                                                            },
                                                            ...(hasItemAnomaly && {
                                                                backgroundColor: isDark
                                                                    ? "rgba(239, 83, 80, 0.05)"
                                                                    : "rgba(253, 237, 236, 0.6)",
                                                                "& td": {
                                                                    borderLeft: index === 0 || true ? `4px solid ${theme.palette.error.main}` : "inherit"
                                                                }
                                                            })
                                                        }}
                                                    >
                                                        {/* Status Badge */}
                                                        <TableCell>
                                                            <Chip
                                                                label={item.status.replace(/_/g, " ")}
                                                                size="small"
                                                                sx={{
                                                                    fontWeight: 700,
                                                                    fontSize: "0.7rem",
                                                                    borderRadius: "6px",
                                                                    ...getStatusStyles(item.status)
                                                                }}
                                                            />
                                                        </TableCell>

                                                        {/* Store Code */}
                                                        <TableCell>
                                                            {item.store}
                                                        </TableCell>

                                                        {/* Plants List */}
                                                        <TableCell>
                                                            <Stack direction="row" spacing={0.5} flexWrap="wrap">
                                                                {item.plants?.map((p) => (
                                                                    <Chip
                                                                        key={p}
                                                                        label={p}
                                                                        size="small"
                                                                        variant="outlined"
                                                                        sx={{
                                                                            height: 18,
                                                                            fontSize: "0.65rem",
                                                                            fontWeight: 700,
                                                                            borderRadius: "4px"
                                                                        }}
                                                                    />
                                                                )) || "-"}
                                                            </Stack>
                                                        </TableCell>

                                                        {/* Article Code & Name */}
                                                        <TableCell>
                                                            <Typography variant="body2" >
                                                                {item.articleName || <span style={{ fontStyle: "italic", opacity: 0.6 }}>(Blank Item Name)</span>}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontFamily: "monospace" }}>
                                                                ID: {item.article}
                                                            </Typography>
                                                        </TableCell>

                                                        {/* Expected Quantities */}
                                                        <TableCell align="right">
                                                            <Tooltip
                                                                title={
                                                                    <Box sx={{ p: 0.5 }}>
                                                                        <Typography variant="caption" display="block">Auto Qty: {formatQty(item.expectedAutoQty)}</Typography>
                                                                        <Typography variant="caption" display="block">Hand Qty: {formatQty(item.expectedHandQty)}</Typography>
                                                                    </Box>
                                                                }
                                                                arrow
                                                            >
                                                                <Box>
                                                                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                                                        {formatQty(item.expectedTotalQty)}
                                                                    </Typography>
                                                                    <Typography variant="caption" color="text.secondary">
                                                                        Auto: {formatQty(item.expectedAutoQty)}
                                                                    </Typography>
                                                                </Box>
                                                            </Tooltip>
                                                        </TableCell>

                                                        {/* Actual 120 Quantity */}
                                                        <TableCell align="right">
                                                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                                                {formatQty(item.actual120Qty)}
                                                            </Typography>
                                                        </TableCell>

                                                        {/* Discrepancy */}
                                                        <TableCell align="right">
                                                            <Typography
                                                                variant="body2"
                                                                sx={{
                                                                    fontWeight: 700,
                                                                    color:
                                                                        item.discrepancyQty < -0.01
                                                                            ? theme.palette.error.main
                                                                            : item.discrepancyQty > 0.01
                                                                                ? "#f39c12"
                                                                                : "text.primary"
                                                                }}
                                                            >
                                                                {formatQty(item.discrepancyQty)}
                                                            </Typography>
                                                        </TableCell>

                                                        {/* Voucher codes */}
                                                        <TableCell>
                                                            {item.existingVoucherCodes && item.existingVoucherCodes.length > 0 ? (
                                                                <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                                                                    {item.existingVoucherCodes.map((code) => (
                                                                        <Tooltip key={code} title="Click to copy document code" arrow>
                                                                            <Chip
                                                                                label={code}
                                                                                size="small"
                                                                                onClick={() => copyToClipboard(code)}
                                                                                onDelete={() => copyToClipboard(code)}
                                                                                deleteIcon={<ContentCopy sx={{ width: 12, height: 12 }} />}
                                                                                sx={{
                                                                                    cursor: "pointer",
                                                                                    height: 22,
                                                                                    fontSize: "0.72rem",
                                                                                    borderRadius: "4px"
                                                                                }}
                                                                            />
                                                                        </Tooltip>
                                                                    ))}
                                                                </Stack>
                                                            ) : (
                                                                <Typography variant="caption" color="text.secondary" sx={{ fontStyle: "italic" }}>
                                                                    No Documents
                                                                </Typography>
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>

                            {/* Details List Cards (Mobile only) */}
                            <Box sx={{ display: { xs: "block", md: "none" }, overflowY: "auto", flexGrow: 1, p: 1 }}>
                                {filteredItems.length === 0 ? (
                                    <Box align="center" sx={{ py: 6 }}>
                                        <Info color="action" sx={{ fontSize: 32, mb: 1 }} />
                                        <Typography variant="body2" color="text.secondary">
                                            No matching items found for this selection.
                                        </Typography>
                                    </Box>
                                ) : (
                                    filteredItems.map((item, index) => {
                                        const hasItemAnomaly = item.hasAnomaly;
                                        return (
                                            <Paper
                                                key={`${item.article}-${item.store}-${index}`}
                                                elevation={1}
                                                sx={{
                                                    p: 1.5,
                                                    mb: 1.5,
                                                    borderRadius: "8px",
                                                    border: `1px solid ${hasItemAnomaly ? theme.palette.error.light : (isDark ? "#333" : "#e0e0e0")}`,
                                                    borderLeft: `4px solid ${hasItemAnomaly ? theme.palette.error.main : (isDark ? "#333" : "#e0e0e0")}`,
                                                    backgroundColor: hasItemAnomaly
                                                        ? (isDark ? "rgba(239, 83, 80, 0.05)" : "rgba(253, 237, 236, 0.4)")
                                                        : theme.palette.background.paper
                                                }}
                                            >
                                                {/* Status & Store */}
                                                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                                                    <Chip
                                                        label={item.status.replace(/_/g, " ")}
                                                        size="small"
                                                        sx={{
                                                            fontWeight: 700,
                                                            fontSize: "0.65rem",
                                                            borderRadius: "4px",
                                                            ...getStatusStyles(item.status)
                                                        }}
                                                    />
                                                    <Typography variant="caption" color="text.secondary">
                                                        Store: <strong>{item.store}</strong>
                                                    </Typography>
                                                </Stack>

                                                {/* Plants */}
                                                {item.plants && item.plants.length > 0 && (
                                                    <Stack direction="row" spacing={0.5} sx={{ mb: 1 }} alignItems="center">
                                                        <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5, fontSize: "0.72rem" }}>
                                                            Plants:
                                                        </Typography>
                                                        {item.plants.map(p => (
                                                            <Chip
                                                                key={p}
                                                                label={p}
                                                                size="small"
                                                                variant="outlined"
                                                                sx={{ height: 16, fontSize: "0.6rem", borderRadius: "3px" }}
                                                            />
                                                        ))}
                                                    </Stack>
                                                )}

                                                {/* Item Description */}
                                                <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.2 }}>
                                                    {item.articleName || <span style={{ fontStyle: "italic", opacity: 0.6 }}>(Blank Item Name)</span>}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontFamily: "monospace", mb: 1 }}>
                                                    ID: {item.article}
                                                </Typography>

                                                <Divider sx={{ my: 1 }} />

                                                {/* Quantities Grid */}
                                                <Grid container spacing={1} sx={{ mb: 1 }}>
                                                    <Grid item xs={4}>
                                                        <Typography variant="caption" color="text.secondary" display="block" sx={{ fontSize: "0.7rem" }}>Expected</Typography>
                                                        <Typography variant="body2" sx={{ fontWeight: 700, fontSize: "0.82rem" }}>{formatQty(item.expectedTotalQty)}</Typography>
                                                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.6rem" }}>
                                                            Auto: {formatQty(item.expectedAutoQty)}
                                                        </Typography>
                                                    </Grid>
                                                    <Grid item xs={4}>
                                                        <Typography variant="caption" color="text.secondary" display="block" sx={{ fontSize: "0.7rem" }}>Actual 120</Typography>
                                                        <Typography variant="body2" sx={{ fontWeight: 700, fontSize: "0.82rem" }}>{formatQty(item.actual120Qty)}</Typography>
                                                    </Grid>
                                                    <Grid item xs={4}>
                                                        <Typography variant="caption" color="text.secondary" display="block" sx={{ fontSize: "0.7rem" }}>Discrepancy</Typography>
                                                        <Typography
                                                            variant="body2"
                                                            sx={{
                                                                fontWeight: 700,
                                                                fontSize: "0.82rem",
                                                                color: item.discrepancyQty < -0.01
                                                                    ? theme.palette.error.main
                                                                    : item.discrepancyQty > 0.01
                                                                        ? "#f39c12"
                                                                        : "text.primary"
                                                            }}
                                                        >
                                                            {formatQty(item.discrepancyQty)}
                                                        </Typography>
                                                    </Grid>
                                                </Grid>

                                                {/* Vouchers */}
                                                {item.existingVoucherCodes && item.existingVoucherCodes.length > 0 ? (
                                                    <Box sx={{ mt: 1 }}>
                                                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                                                            Existing Documents:
                                                        </Typography>
                                                        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                                                            {item.existingVoucherCodes.map((code) => (
                                                                <Chip
                                                                    key={code}
                                                                    label={code}
                                                                    size="small"
                                                                    onClick={() => copyToClipboard(code)}
                                                                    onDelete={() => copyToClipboard(code)}
                                                                    deleteIcon={<ContentCopy sx={{ width: 10, height: 10 }} />}
                                                                    sx={{ cursor: "pointer", height: 20, fontSize: "0.68rem", borderRadius: "4px" }}
                                                                />
                                                            ))}
                                                        </Stack>
                                                    </Box>
                                                ) : (
                                                    <Typography variant="caption" color="text.secondary" sx={{ fontStyle: "italic", display: "block", mt: 1 }}>
                                                        No Documents
                                                    </Typography>
                                                )}
                                            </Paper>
                                        );
                                    })
                                )}
                            </Box>
                        </Paper>
                    </Box>
                ) : null}
            </Box>

            {/* --- Global Spinner Animations Custom CSS --- */}
            <style>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
                .spin-animation {
                    animation: spin 1s linear infinite;
                }
            `}</style>
        </Box>
    );
}