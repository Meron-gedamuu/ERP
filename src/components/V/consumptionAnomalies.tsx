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
    Collapse,
    CircularProgress,
    Skeleton,
    useTheme
} from "@mui/material";
import { DatePicker, DesktopDatePicker } from '@mui/x-date-pickers';
import {
    Close,
    Warning,
    CheckCircle,
    Search,
    CalendarToday,
    Business,
    Refresh,
    Info,
    ContentCopy,
    FilterList,
    KeyboardArrowRight,
    KeyboardArrowDown,
    Check
} from "@mui/icons-material";
import toast from "react-hot-toast";

// --- TypeScript Interfaces for Consumption Anomalies ---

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
    status: string; // "MATCH", "MISSING_120_VOUCHER", etc.
    existingVoucherCodes: string[];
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

export interface AnomalyPlant {
    plant: string;
    hasAnomaly: boolean;
    anomaliesCount: number;
    totalExpectedQty: number;
    totalActual120Qty: number;
    dates: AnomalyDate[];
}

export interface AnomaliesSummary {
    totalPlantsFound: number;
    plantsWithAnomalies: number;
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
    sourcePlant: string;
    summary: AnomaliesSummary;
    plants: AnomalyPlant[];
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
    const [selectedPlant, setSelectedPlant] = useState<string | null>(null);
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [expandedPlants, setExpandedPlants] = useState<Record<string, boolean>>({});
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [onlyAnomalies, setOnlyAnomalies] = useState<boolean>(false);

    // --- React Query API call ---
    const { data: anomalies, isFetching, error, refetch } = useQuery<AnomaliesResponse>({
        queryKey: ["consumptionAnomalies",],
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

    // --- Auto-expand and Selection Syncing ---
    useEffect(() => {
        if (anomalies && anomalies.plants && anomalies.plants.length > 0) {
            const newExpanded: Record<string, boolean> = {};
            let initialPlant: string | null = null;
            let initialDate: string | null = null;

            // Find first plant & date with anomaly to expand and select
            for (const p of anomalies.plants) {
                if (p.hasAnomaly) {
                    newExpanded[p.plant] = true;
                    if (!initialPlant) {
                        initialPlant = p.plant;
                        const dateWithAnomaly = p.dates.find(d => d.hasAnomaly);
                        if (dateWithAnomaly) {
                            initialDate = dateWithAnomaly.date;
                        } else if (p.dates.length > 0) {
                            initialDate = p.dates[0].date;
                        }
                    }
                }
            }

            // Fallback to first overall if none have anomalies
            if (!initialPlant) {
                initialPlant = anomalies.plants[0].plant;
                newExpanded[initialPlant] = true;
                if (anomalies.plants[0].dates && anomalies.plants[0].dates.length > 0) {
                    initialDate = anomalies.plants[0].dates[0].date;
                }
            }

            setExpandedPlants(prev => ({ ...newExpanded, ...prev }));

            // Update selections if current selection is invalid or null
            const plantExists = anomalies.plants.some(p => p.plant === selectedPlant);
            const dateExists = anomalies.plants
                .find(p => p.plant === selectedPlant)
                ?.dates.some(d => d.date === selectedDate);

            if (!selectedPlant || !plantExists || !selectedDate || !dateExists) {
                setSelectedPlant(initialPlant);
                setSelectedDate(initialDate);
            }
        }
    }, [anomalies]);

    // --- Toggle plant expansion ---
    const handleTogglePlant = (plantName: string) => {
        setExpandedPlants(prev => ({
            ...prev,
            [plantName]: !prev[plantName]
        }));
    };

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
        if (!anomalies || !selectedPlant || !selectedDate) return [];
        const plant = anomalies.plants.find(p => p.plant === selectedPlant);
        if (!plant) return [];
        const dateObj = plant.dates.find(d => d.date === selectedDate);
        return dateObj ? dateObj.items : [];
    }, [anomalies, selectedPlant, selectedDate]);

    // --- Filter items based on search and toggle ---
    const filteredItems = useMemo<AnomalyItem[]>(() => {
        return selectedDateItems.filter(item => {
            const matchesSearch =
                item.article.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.articleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.store.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.existingVoucherCodes.some(v => v.toLowerCase().includes(searchQuery.toLowerCase()));

            const matchesAnomaly = !onlyAnomalies || item.hasAnomaly;
            return matchesSearch && matchesAnomaly;
        });
    }, [selectedDateItems, searchQuery, onlyAnomalies]);

    // --- Calculate selected date summary metrics ---
    const selectedDateMetrics = useMemo(() => {
        if (!anomalies || !selectedPlant || !selectedDate) return null;
        const plant = anomalies.plants.find(p => p.plant === selectedPlant);
        if (!plant) return null;
        return plant.dates.find(d => d.date === selectedDate) || null;
    }, [anomalies, selectedPlant, selectedDate]);

    // Dynamic brand elements
    const primaryColor = theme.palette.primary.main;
    const isDark = theme.palette.mode === 'dark';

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
            {/* --- Premium Header --- */}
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
                    spacing={2}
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
                            <Typography variant="h6" sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
                                Consumption Anomalies Analyzer
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                Real-time matching logs, discrepancies, and document verifications
                            </Typography>
                        </Box>
                    </Stack>

                    {/* Controls & DatePickers */}
                    <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
                        <DesktopDatePicker
                            label="Start Date"
                            value={startDate}
                            onChange={(val) => setStartDate(val)}
                            slotProps={{ textField: { size: 'small', sx: { width: 150 } } }}
                        />
                        <DesktopDatePicker
                            label="End Date"
                            value={endDate}
                            onChange={(val) => setEndDate(val)}
                            slotProps={{ textField: { size: 'small', sx: { width: 150 } } }}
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
                    p: 2,
                    gap: 2
                }}
            >
                {/* --- KPI Summary Area --- */}
                {isFetching && !anomalies ? (
                    <Grid container spacing={2}>
                        {[1, 2, 3, 4].map((i) => (
                            <Grid item xs={12} sm={6} md={3} key={i}>
                                <Skeleton variant="rounded" height={90} sx={{ borderRadius: "12px" }} />
                            </Grid>
                        ))}
                    </Grid>
                ) : anomalies ? (
                    <Grid container spacing={2}>
                        {/* KPI 1: Plants & Dates Scope */}
                        <Grid item xs={12} sm={6} md={3}>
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
                                <CardContent sx={{ p: 1, "&:last-child": { pb: 2 } }}>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Box sx={{ p: 1, borderRadius: "8px", backgroundColor: isDark ? "rgba(33, 150, 243, 0.2)" : "rgba(33, 150, 243, 0.1)" }}>
                                            <CalendarToday sx={{ color: theme.palette.info.main }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="caption" color="text.secondary" >
                                                Scope Checked
                                            </Typography>
                                            <Typography variant="h6">
                                                {anomalies.summary.totalPlantsFound} Plant(s)
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                Across {anomalies.summary.totalDatesChecked} checked date(s)
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* KPI 2: Anomalies Found */}
                        <Grid item xs={12} sm={6} md={3}>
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
                                <CardContent sx={{ p: 1, "&:last-child": { pb: 2 } }}>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Box sx={{
                                            p: 1,
                                            borderRadius: "8px",
                                            backgroundColor: anomalies.summary.totalAnomaliesCount > 0
                                                ? "rgba(239, 83, 80, 0.2)"
                                                : "rgba(76, 175, 80, 0.2)"
                                        }}>
                                            {anomalies.summary.totalAnomaliesCount > 0 ? (
                                                <Warning sx={{ color: theme.palette.error.main }} />
                                            ) : (
                                                <CheckCircle sx={{ color: theme.palette.success.main }} />
                                            )}
                                        </Box>
                                        <Box>
                                            <Typography variant="caption" color="text.secondary" >
                                                Anomalies Count
                                            </Typography>
                                            <Typography
                                                variant="h6"
                                                sx={{

                                                    color: anomalies.summary.totalAnomaliesCount > 0
                                                        ? theme.palette.error.main
                                                        : theme.palette.success.main
                                                }}
                                            >
                                                {anomalies.summary.totalAnomaliesCount} Anomaly(s)
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {anomalies.summary.plantsWithAnomalies} plant(s) / {anomalies.summary.datesWithAnomalies} date(s) flagged
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* KPI 3: Quantities Verified */}
                        <Grid item xs={12} sm={6} md={3}>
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
                                <CardContent sx={{ p: 1, "&:last-child": { pb: 2 } }}>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Box sx={{ p: 1, borderRadius: "8px", backgroundColor: isDark ? "rgba(156, 39, 176, 0.2)" : "rgba(156, 39, 176, 0.1)" }}>
                                            <Info sx={{ color: theme.palette.secondary.main }} />
                                        </Box>
                                        <Box sx={{ overflow: "hidden", textOverflow: "ellipsis", width: "100%" }}>
                                            <Typography variant="caption" color="text.secondary" >
                                                Quantities Verified
                                            </Typography>
                                            <Typography variant="body2" sx={{ whiteSpace: "nowrap" }}>
                                                Exp: {formatQty(anomalies.summary.totalExpectedQty)}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "nowrap" }}>
                                                Act: {formatQty(anomalies.summary.totalActual120Qty)}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* KPI 4: Net Discrepancy */}
                        <Grid item xs={12} sm={6} md={3}>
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
                                <CardContent sx={{ p: 1, "&:last-child": { pb: 2 } }}>
                                    <Stack direction="row" spacing={2} alignItems="center">
                                        <Box sx={{
                                            p: 1,
                                            borderRadius: "8px",
                                            backgroundColor: Math.abs(anomalies.summary.netDiscrepancyQty) > 0.01
                                                ? "rgba(243, 156, 18, 0.2)"
                                                : "rgba(128, 128, 128, 0.2)"
                                        }}>
                                            <Warning sx={{
                                                color: Math.abs(anomalies.summary.netDiscrepancyQty) > 0.01
                                                    ? "#f39c12"
                                                    : "text.secondary"
                                            }} />
                                        </Box>
                                        <Box>
                                            <Typography variant="caption" color="text.secondary" >
                                                Net Discrepancy
                                            </Typography>
                                            <Typography
                                                variant="h6"
                                                sx={{
                                                    color: anomalies.summary.netDiscrepancyQty < -0.01
                                                        ? theme.palette.error.main
                                                        : anomalies.summary.netDiscrepancyQty > 0.01
                                                            ? "#f39c12"
                                                            : theme.palette.text.primary
                                                }}
                                            >
                                                {formatQty(anomalies.summary.netDiscrepancyQty)}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {anomalies.summary.netDiscrepancyQty < -0.01
                                                    ? "Shortfall in actual qty"
                                                    : anomalies.summary.netDiscrepancyQty > 0.01
                                                        ? "Excess in actual qty"
                                                        : "Perfect quantities balance"}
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
                ) : anomalies && (!anomalies.plants || anomalies.plants.length === 0) ? (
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
                        {/* --- LEFT EXPLORER SIDEBAR --- */}
                        <Paper
                            elevation={1}
                            sx={{
                                width: { xs: "100%", md: 300 },
                                flexShrink: 0,
                                overflowY: "auto",
                                display: "flex",
                                flexDirection: "column",
                                borderRadius: "12px",
                                border: `1px solid ${isDark ? "#333" : "#e0e0e0"}`
                            }}
                        >
                            <Box sx={{ p: 2, borderBottom: `1px solid ${isDark ? "#333" : "#e0e0e0"}` }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 1 }}>
                                    <Business sx={{ fontSize: 18, color: "text.secondary" }} />
                                    Plants & Checked Dates
                                </Typography>
                            </Box>

                            <List component="nav" sx={{ p: 1 }}>
                                {anomalies.plants.map((plantItem) => {
                                    const hasPlantAnomaly = plantItem.hasAnomaly;
                                    const isExpanded = expandedPlants[plantItem.plant];

                                    return (
                                        <Box key={plantItem.plant} sx={{ mb: 1 }}>
                                            {/* Plant Header Row */}
                                            <ListItemButton
                                                onClick={() => handleTogglePlant(plantItem.plant)}
                                                sx={{
                                                    borderRadius: "8px",
                                                    mb: 0.5,
                                                    backgroundColor: isExpanded
                                                        ? (isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)")
                                                        : "transparent"
                                                }}
                                            >
                                                <ListItemIcon sx={{ minWidth: 32 }}>
                                                    {isExpanded ? <KeyboardArrowDown /> : <KeyboardArrowRight />}
                                                </ListItemIcon>
                                                <ListItemText
                                                    primary={
                                                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                                            Plant: {plantItem.plant}
                                                        </Typography>
                                                    }
                                                />
                                                {hasPlantAnomaly && (
                                                    <Chip
                                                        label={`${plantItem.anomaliesCount} anomaly`}
                                                        size="small"
                                                        color="error"
                                                        sx={{ height: 20, fontSize: "0.7rem", }}
                                                    />
                                                )}
                                            </ListItemButton>

                                            {/* Collapsed Dates Row */}
                                            <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                                <List component="div" disablePadding sx={{ pl: 1 }}>
                                                    {plantItem.dates.map((dateObj) => {
                                                        const isSelected =
                                                            selectedPlant === plantItem.plant &&
                                                            selectedDate === dateObj.date;

                                                        return (
                                                            <ListItemButton
                                                                key={dateObj.date}
                                                                onClick={() => {
                                                                    setSelectedPlant(plantItem.plant);
                                                                    setSelectedDate(dateObj.date);
                                                                }}
                                                                sx={{
                                                                    pl: 4,
                                                                    borderRadius: "6px",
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
                                                                        label={dateObj.anomaliesCount}
                                                                        size="small"
                                                                        color="error"
                                                                        sx={{
                                                                            height: 18,
                                                                            fontSize: "0.65rem",
                                                                            fontWeight: 700,
                                                                            minWidth: 18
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
                                            </Collapse>
                                        </Box>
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
                                display: "flex",
                                flexDirection: "column",
                                borderRadius: "12px",
                                border: `1px solid ${isDark ? "#333" : "#e0e0e0"}`
                            }}
                        >
                            {/* Selected Date Summary Banner */}
                            {selectedDateMetrics && (
                                <Box
                                    sx={{
                                        p: 2,
                                        borderBottom: `1px solid ${isDark ? "#333" : "#e0e0e0"}`,
                                        backgroundColor: isDark ? "rgba(255,255,255,0.01)" : "#fcfcfc",
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        flexWrap: "wrap",
                                        gap: 2
                                    }}
                                >
                                    <Box>
                                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                                            Plant {selectedPlant} — {dayjs(selectedDate).format("dddd, MMMM DD, YYYY")}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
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
                                    placeholder="Search by item, store, or document..."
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

                            {/* Details Table */}
                            <TableContainer sx={{ flexGrow: 1, overflowY: "auto" }}>
                                <Table stickyHeader size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>Store</TableCell>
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
                                                <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                                                    <Info color="action" sx={{ fontSize: 32, mb: 1 }} />
                                                    <Typography variant="body2" color="text.secondary">
                                                        No matching items found for this selection.
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredItems.map((item, index) => {
                                                const hasItemAnomaly = item.hasAnomaly;
                                                const isMatch = item.status === "MATCH";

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
                                                                    ...(isMatch
                                                                        ? {
                                                                            backgroundColor: isDark ? "rgba(76, 175, 80, 0.2)" : "#E8F8F5",
                                                                            color: isDark ? "#81c784" : "#117A65",
                                                                            border: `1px solid ${isDark ? "rgba(76, 175, 80, 0.3)" : "#A3E4D7"}`
                                                                        }
                                                                        : {
                                                                            backgroundColor: isDark ? "rgba(239, 83, 80, 0.2)" : "#FDEDEC",
                                                                            color: isDark ? "#e57373" : "#C0392B",
                                                                            border: `1px solid ${isDark ? "rgba(239, 83, 80, 0.3)" : "#FADBD8"}`
                                                                        })
                                                                }}
                                                            />
                                                        </TableCell>

                                                        {/* Store Code */}
                                                        <TableCell >
                                                            {item.store}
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