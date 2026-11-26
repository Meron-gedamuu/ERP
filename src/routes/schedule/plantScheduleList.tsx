import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Chip,
    Collapse,
    Divider,
    Drawer,
    IconButton,
    InputAdornment,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Modal,
    Paper,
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
    Tooltip,
    Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { FadingBalls } from "react-cssfx-loading";
import {
    KeyboardArrowDown,
    KeyboardArrowUp,
    Refresh,
    Search,
    FactoryOutlined,
    AssignmentOutlined,
    LocalShippingOutlined,
    HourglassBottomOutlined,
    Close,
    MoreVert,
    PublishedWithChanges,
} from "@mui/icons-material";
import getPlantSchedules from "../../api/schedule/getMachineSchedules";
import { DrawerHeader } from "../root";
import DocumentPreview3 from "../../components/V/preview/documentPreview3";
import FormulationToPrint from "../item/formulationToPrint";
import { randomId } from "@mui/x-data-grid-generator";
import HighlightText from "./highlightText";
import { IFormulationData } from "../item/itemForm";
import ScheduleConversionModal from "./scheduleConversionModal";

// ─── Types ───────────────────────────────────────────────────────────────────

interface PlantScheduleItem {
    pk: string;
    xsBillCode: string;
    acode: string;
    pxxh: string | null;
    pk_station: string | null;
    pk_Customer: string;
    pk_recipe: string;
    qty: number;
    qty_now: number;
    remainingQty: number;
    price: number;
    oper_date: string;
    status: number;
    lqprojectname1: string;
    site: string;
    machineId: number;
    createdAt: string;
    updatedAt: string;
    customerName: string;
    customerTradeName: string;
    customerRemark: string | null;
    customerPhoneNumber: string | null;
    machineName: string;
    recipeDescription: string;
    recipeCost: number;
    recipeMixTime: number | null;
    productCode: string;
    productName: string;
    salesCode: string;
    schedules: PlantScheduleEntry[];
    formulation?: any

}

interface PlantScheduleEntry {
    id: number;
    xsBillPk: string;
    scheduleCode: string;
    salesCode: string;
    salesLineItemId: string;
    allocatedQuantity: number;
    deliveredQuantity: number;
    scheduleDate: string;
    fifoSequence: number;
    status: string;
    scheduleQuantity: number;
    scheduleProducedQuantity: number;
    scheduleStatus: string;
    productCode: string;
    productName: string;
    salesVoucherDefinition: number;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(value?: string | null): string {
    if (!value) return "—";
    const d = dayjs(value);
    return d.isValid() ? d.format("DD MMM YYYY HH:mm") : String(value);
}

function formatNumber(value?: number | null): string {
    if (value == null) return "—";
    return new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);
}

function getStatusLabel(status: number): string {
    if (status === 0) return "Pending";
    if (status === 1) return "In Progress";
    if (status === 2) return "Completed";
    return String(status);
}

function getStatusColor(status: number): "default" | "info" | "success" | "warning" | "error" {
    if (status === 0) return "info";
    if (status === 1) return "warning";
    if (status === 2) return "success";
    return "default";
}

function getScheduleStatusColor(status: string): "default" | "info" | "success" | "warning" | "error" {
    if (status === "completed") return "success";
    if (status === "in_progress") return "warning";
    if (status === "pending") return "info";
    return "default";
}

// ─── Quick Search Matcher (Plant Schedule Tab Data Only) ─────────────────────

function matchesPlantScheduleSearch(item: PlantScheduleItem, query: string): boolean {
    const q = query.toLowerCase().trim();
    if (!q) return true;

    // Check direct plant schedule fields
    if (
        (item.pk && item.pk.toLowerCase().includes(q)) ||
        (item.xsBillCode && item.xsBillCode.toLowerCase().includes(q)) ||
        (item.acode && item.acode.toLowerCase().includes(q)) ||
        (item.pxxh && String(item.pxxh).toLowerCase().includes(q)) ||
        (item.pk_station && String(item.pk_station).toLowerCase().includes(q)) ||
        (item.pk_Customer && item.pk_Customer.toLowerCase().includes(q)) ||
        (item.customerName && item.customerName.toLowerCase().includes(q)) ||
        (item.customerTradeName && item.customerTradeName.toLowerCase().includes(q)) ||
        (item.customerRemark && item.customerRemark.toLowerCase().includes(q)) ||
        (item.customerPhoneNumber && item.customerPhoneNumber.toLowerCase().includes(q)) ||
        (item.productCode && item.productCode.toLowerCase().includes(q)) ||
        (item.productName && item.productName.toLowerCase().includes(q)) ||
        (item.pk_recipe && item.pk_recipe.toLowerCase().includes(q)) ||
        (item.recipeDescription && item.recipeDescription.toLowerCase().includes(q)) ||
        (item.machineName && item.machineName.toLowerCase().includes(q)) ||
        (item.site && item.site.toLowerCase().includes(q)) ||
        (item.lqprojectname1 && item.lqprojectname1.toLowerCase().includes(q)) ||
        (item.salesCode && item.salesCode.toLowerCase().includes(q)) ||
        getStatusLabel(item.status).toLowerCase().includes(q) ||
        (item.oper_date && String(item.oper_date).toLowerCase().includes(q)) ||
        (item.createdAt && String(item.createdAt).toLowerCase().includes(q)) ||
        (item.updatedAt && String(item.updatedAt).toLowerCase().includes(q)) ||
        String(item.machineId).toLowerCase().includes(q) ||
        String(item.qty).toLowerCase().includes(q) ||
        String(item.qty_now).toLowerCase().includes(q) ||
        String(item.remainingQty).toLowerCase().includes(q) ||
        String(item.price).toLowerCase().includes(q) ||
        (item.recipeCost != null && String(item.recipeCost).toLowerCase().includes(q)) ||
        (item.recipeMixTime != null && String(item.recipeMixTime).toLowerCase().includes(q))
    ) {
        return true;
    }

    // Check nested schedule entries (transactions)
    if (Array.isArray(item.schedules)) {
        for (const entry of item.schedules) {
            if (
                (entry.scheduleCode && entry.scheduleCode.toLowerCase().includes(q)) ||
                (entry.salesCode && entry.salesCode.toLowerCase().includes(q)) ||
                (entry.salesLineItemId && entry.salesLineItemId.toLowerCase().includes(q)) ||
                (entry.productCode && entry.productCode.toLowerCase().includes(q)) ||
                (entry.productName && entry.productName.toLowerCase().includes(q)) ||
                (entry.status && entry.status.toLowerCase().includes(q)) ||
                (entry.scheduleStatus && entry.scheduleStatus.toLowerCase().includes(q)) ||
                (entry.scheduleDate && String(entry.scheduleDate).toLowerCase().includes(q)) ||
                (entry.xsBillPk && entry.xsBillPk.toLowerCase().includes(q)) ||
                String(entry.allocatedQuantity).toLowerCase().includes(q) ||
                String(entry.deliveredQuantity).toLowerCase().includes(q) ||
                String(entry.scheduleQuantity).toLowerCase().includes(q) ||
                String(entry.scheduleProducedQuantity).toLowerCase().includes(q) ||
                String(entry.fifoSequence).toLowerCase().includes(q) ||
                String(entry.salesVoucherDefinition).toLowerCase().includes(q)
            ) {
                return true;
            }
            // Check any other properties in schedule entry
            for (const sVal of Object.values(entry as unknown as Record<string, unknown>)) {
                if (sVal != null && (typeof sVal === "string" || typeof sVal === "number") && String(sVal).toLowerCase().includes(q)) {
                    return true;
                }
            }
        }
    }

    // Generically check any other top-level fields in item
    for (const [key, val] of Object.entries(item as unknown as Record<string, unknown>)) {
        if (key === "schedules") continue;
        if (val != null && (typeof val === "string" || typeof val === "number") && String(val).toLowerCase().includes(q)) {
            return true;
        }
    }

    return false;
}

// ─── Sub-table: schedule entries per plant schedule ─────────────────────────

function ScheduleEntriesTable({
    entries,
    onPreviewSalesCode,
    onSelectScheduleCode,
    highlightScheduleCode,
    searchText,
}: {
    entries: PlantScheduleEntry[];
    onPreviewSalesCode?: (salesCode: string, voucherDef?: number) => void;
    onSelectScheduleCode?: (scheduleCode: string) => void;
    highlightScheduleCode?: string | null;
    searchText?: string;
}) {
    if (!entries || entries.length === 0) {
        return (
            <Alert severity="info" variant="outlined" sx={{ py: 0.5, mt: 0.5 }}>
                No schedule entries found for this plant schedule.
            </Alert>
        );
    }
    return (
        <TableContainer component={Paper} variant="outlined" sx={{ bgcolor: "white", mt: 0.5 }}>
            <Table size="small">
                <TableHead sx={{ bgcolor: "#e9ecef" }}>
                    <TableRow>
                        <TableCell sx={{ fontWeight: "bold", pl: 3 }}>#</TableCell>
                        <TableCell sx={{ fontWeight: "bold" }}>Schedule Code</TableCell>
                        <TableCell sx={{ fontWeight: "bold" }}>Sales Code</TableCell>
                        <TableCell align="right" sx={{ fontWeight: "bold" }}>Allocated Qty</TableCell>
                        <TableCell align="right" sx={{ fontWeight: "bold" }}>Produced Qty</TableCell>
                        <TableCell align="right" sx={{ fontWeight: "bold" }}>Delivered Qty</TableCell>
                        <TableCell sx={{ fontWeight: "bold" }}>Schedule Date</TableCell>
                        <TableCell align="center" sx={{ fontWeight: "bold" }}>Status</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {entries.map((entry, idx) => {
                        const remaining = (entry.scheduleQuantity ?? 0) - (entry.scheduleProducedQuantity ?? 0);
                        const isTransactionMatched = Boolean(
                            highlightScheduleCode &&
                            entry.scheduleCode &&
                            entry.scheduleCode.trim().toLowerCase() === highlightScheduleCode.trim().toLowerCase()
                        );
                        return (
                            <TableRow
                                key={entry.id ?? idx}
                                hover
                                sx={{
                                    backgroundColor: isTransactionMatched ? "#fffde7 !important" : "inherit",
                                    "&:hover": {
                                        backgroundColor: isTransactionMatched ? "#fff9c4 !important" : undefined,
                                    },
                                }}
                            >
                                <TableCell sx={{ fontWeight: 400, color: "text.secondary", pl: 3 }}>
                                    {entry.fifoSequence ?? idx + 1}
                                </TableCell>
                                <TableCell sx={{ fontWeight: 400, fontFamily: "monospace", fontSize: "0.78rem" }}>
                                    {entry.scheduleCode ? (
                                        <Button
                                            variant="text"
                                            size="small"
                                            onClick={() => onSelectScheduleCode?.(entry.scheduleCode)}
                                            sx={{
                                                p: 0,
                                                minWidth: 0,
                                                textTransform: "none",
                                                fontFamily: "monospace",
                                                fontSize: "0.78rem",
                                                textDecoration: "underline",
                                                color: "primary.main",
                                                fontWeight: 600,
                                                cursor: "pointer",
                                            }}
                                        >
                                            <HighlightText text={entry.scheduleCode} query={searchText} />
                                        </Button>
                                    ) : (
                                        "—"
                                    )}
                                </TableCell>
                                <TableCell sx={{ fontWeight: 400, fontFamily: "monospace", fontSize: "0.78rem" }}>
                                    {entry.salesCode ? (
                                        <Button
                                            variant="text"
                                            size="small"
                                            onClick={() => onPreviewSalesCode?.(entry.salesCode, entry.salesVoucherDefinition)}
                                            sx={{
                                                p: 0,
                                                minWidth: 0,
                                                textTransform: "none",
                                                fontFamily: "monospace",
                                                fontSize: "0.78rem",
                                                textDecoration: "underline",
                                                color: "primary.main",
                                                fontWeight: 500,
                                            }}
                                        >
                                            <HighlightText text={entry.salesCode} query={searchText} />
                                        </Button>
                                    ) : (
                                        "—"
                                    )}
                                </TableCell>
                                <TableCell align="right" sx={{ fontWeight: 400 }}>
                                    <HighlightText text={formatNumber(entry.allocatedQuantity)} query={searchText} />
                                </TableCell>
                                <TableCell align="right" sx={{ fontWeight: 400 }}>
                                    <HighlightText text={formatNumber(entry.scheduleProducedQuantity)} query={searchText} />
                                </TableCell>
                                <TableCell
                                    align="right"
                                    sx={{
                                        fontWeight: 400,
                                        color: remaining > 0 ? "error.main" : "success.main",
                                    }}
                                >
                                    <HighlightText text={formatNumber(entry.deliveredQuantity)} query={searchText} />
                                </TableCell>
                                <TableCell sx={{ fontWeight: 400 }}>
                                    <HighlightText text={formatDate(entry.scheduleDate)} query={searchText} />
                                </TableCell>
                                <TableCell align="center">
                                    <Chip
                                        size="small"
                                        label={<HighlightText text={entry.scheduleStatus ?? entry.status} query={searchText} />}
                                        color={getScheduleStatusColor(entry.scheduleStatus ?? entry.status)}
                                        sx={{ fontWeight: 400, height: 20, textTransform: "capitalize" }}
                                    />
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export interface PlantScheduleListProps {
    onSelectScheduleCode?: (scheduleCode: string) => void;
    filterScheduleCode?: string | null;
    onClearScheduleCodeFilter?: () => void;
    onSelectedRowsChange?: (rows: any[]) => void;
}

export default function PlantScheduleList({
    onSelectScheduleCode,
    filterScheduleCode,
    onClearScheduleCodeFilter,
    onSelectedRowsChange,
}: PlantScheduleListProps = {}) {
    // Filters & Search
    const [searchText, setSearchText] = useState("");

    // Table state
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

    // Row selection state for multi-row conversion
    const [selectedRowPks, setSelectedRowPks] = useState<string[]>([]);

    // Conversion modal state
    const [openConversionModal, setOpenConversionModal] = useState(false);
    const [schedulesToConvert, setSchedulesToConvert] = useState<any[]>([]);

    // Row action menu state
    const [actionMenuAnchorEl, setActionMenuAnchorEl] = useState<null | HTMLElement>(null);
    const [actionMenuRow, setActionMenuRow] = useState<PlantScheduleItem | null>(null);

    const handleOpenActionMenu = (event: React.MouseEvent<HTMLElement>, item: PlantScheduleItem) => {
        event.stopPropagation();
        setActionMenuAnchorEl(event.currentTarget);
        setActionMenuRow(item);
    };

    const handleCloseActionMenu = () => {
        setActionMenuAnchorEl(null);
        setActionMenuRow(null);
    };

    const resolvePlantScheduleItem = useCallback((item: PlantScheduleItem) => {
        if (!item) return null;

        const customer = String(item.pk_Customer || item.customerName || '').trim();
        const sourceArticle = String(item.productCode || '').trim();
        const site = String(item.site || item.lqprojectname1 || '').trim();
        const totalQty = Number(item.qty || 0);
        const producedQty = Number(item.qty_now || 0);
        const effectiveAvailableQuantity = Number(
            (item as any).effectiveAvailableQuantity ??
            (item as any).effectiveAvailableQty ??
            item.remainingQty ??
            Math.max(0, totalQty - producedQty)
        );

        return {
            ...item,
            id: String(item.pk || item.xsBillCode),
            customer,
            consignee: customer,
            customerCode: customer,
            customerName: item.customerName || item.customerTradeName || '',
            sourceArticle,
            productCode: sourceArticle,
            productName: item.productName || sourceArticle,
            site: site && site !== 'null' && site !== 'undefined' ? site : '',
            quantity: totalQty,
            qty: totalQty,
            producedQuantity: producedQty,
            qty_now: producedQty,
            remainingQty: effectiveAvailableQuantity,
            effectiveAvailableQuantity,
            effectiveAvailableQty: effectiveAvailableQuantity,
            availableQty: effectiveAvailableQuantity,
            machineId: item.machineId,
            machineName: item.machineName || (item.machineId ? `Plant ${item.machineId}` : ''),
            status: item.status === 2 ? 'completed' : item.status === 1 ? 'in_progress' : 'pending',
            scheduleCode: undefined,
            code: undefined,
        };
    }, []);

    const handlePlantScheduleConvert = (item: PlantScheduleItem) => {
        const resolvedSchedule = resolvePlantScheduleItem(item);
        if (!resolvedSchedule) return;
        setSchedulesToConvert([resolvedSchedule]);
        setOpenConversionModal(true);
    };

    const getPlantRowCustomerKey = useCallback((item: PlantScheduleItem): string => {
        const raw = item.pk_Customer || item.customerName || item.customerTradeName;
        return String(raw || '').trim().toLowerCase();
    }, []);

    const handleToggleSelectRow = (item: PlantScheduleItem) => {
        if (item.status === 2) return;
        const pk = String(item.pk || item.xsBillCode);
        const itemCustomer = getPlantRowCustomerKey(item);
        setSelectedRowPks((prev) => {
            if (prev.includes(pk)) {
                return prev.filter((p) => p !== pk);
            }
            if (prev.length > 0) {
                const firstSelected = filteredRecords.find((r) =>
                    prev.includes(String(r.pk || r.xsBillCode))
                );
                const activeCustomer = firstSelected ? getPlantRowCustomerKey(firstSelected) : '';
                if (activeCustomer && itemCustomer !== activeCustomer) {
                    return prev;
                }
            }
            return [...prev, pk];
        });
    };

    // Document preview state
    const [previewDocCode, setPreviewDocCode] = useState<string | null>(null);
    const [previewDocDef, setPreviewDocDef] = useState<string | number | undefined>(undefined);

    const handleOpenPreview = (code: string, def?: string | number) => {
        setPreviewDocCode(code);
        setPreviewDocDef(def);
    };

    const handlePreviewClose = () => {
        setPreviewDocCode(null);
        setPreviewDocDef(undefined);
    };

    // Mix Design preview state (matches Production Schedule tab layout & styling)
    const [openMixDesign, setOpenMixDesign] = useState<boolean>(false);
    const [mixDesignDetail, setMixDesignDetial] = useState<IFormulationData | null>(null)
    const [selectedProductName, setSelectedProductName] = useState<string>("");

    // const handleOpenMixDesign = async (item: PlantScheduleItem) => {
    //     setSelectedProductName(item.productName || item.productCode || "Product");
    //     setSelectedPlantName(item.machineName || `Plant ${item.machineId}`);
    //     setSelectedMixTime(item.recipeMixTime ? `${item.recipeMixTime}s` : undefined);
    //     setOpenMixDesign(true);
    //     setMixDesignLoading(true);

    //     try {
    //         const res = await getMixDesign({
    //             recipeCode: item.pk_recipe,
    //             productCode: item.productCode,
    //             plantId: item.machineId,
    //         });

    //         const rows: IRawMaterialsRow[] = (res.consumptions || []).map((c) => ({
    //             id: randomId(),
    //             itemCode: c.article || "",
    //             itemName: c.name || "",
    //             uomCode: c.uom || "",
    //             uomDesc: c.uomDescription || c.uom || "",
    //             qty: Number(c.quantity || 0),
    //             unitCost: Number(c.unitCost || 0),
    //             totalCost: Number(c.totalCost || 0),
    //             itemCategory: "",
    //             conversionUomCodes: [],
    //         }));

    //         setMixDesignItems(rows);
    //     } catch {
    //         setMixDesignItems([]);
    //     } finally {
    //         setMixDesignLoading(false);
    //     }
    // };

    // ── Fetch ────────────────────────────────────────────────────────────────
    const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
        queryKey: ["plant_schedules"],
        queryFn: () => getPlantSchedules({}),
    });

    const rawRecords: PlantScheduleItem[] = useMemo(() => {
        if (!data) return [];
        if (Array.isArray(data)) return data;
        if (Array.isArray(data?.data)) return data.data;
        return [];
    }, [data]);

    // Filter documents matching filterScheduleCode from the Production Schedule tab,
    // retaining the matching document with all its related transactions and summary data.
    const recordsMatchingScheduleCode = useMemo(() => {
        if (!filterScheduleCode || !filterScheduleCode.trim()) return rawRecords;
        const target = filterScheduleCode.trim().toLowerCase();

        return rawRecords.filter((r) => {
            const schedules = Array.isArray(r.schedules) ? r.schedules : [];
            return schedules.some(
                (s) => s.scheduleCode && s.scheduleCode.trim().toLowerCase() === target
            );
        });
    }, [rawRecords, filterScheduleCode]);

    // Client-side quick search across all available fields from the Plant Schedule tab's data only
    const filteredRecords = useMemo(() => {
        if (!searchText.trim()) return recordsMatchingScheduleCode;
        return recordsMatchingScheduleCode.filter((r) => matchesPlantScheduleSearch(r, searchText));
    }, [recordsMatchingScheduleCode, searchText]);

    // When filterScheduleCode changes, reset page and auto-expand all matching rows
    useEffect(() => {
        if (filterScheduleCode && recordsMatchingScheduleCode.length > 0) {
            setPage(0);
            const newExpanded: Record<string, boolean> = {};
            recordsMatchingScheduleCode.forEach((_, idx) => {
                newExpanded[String(idx)] = true;
            });
            setExpandedRows(newExpanded);
        } else if (!filterScheduleCode) {
            setExpandedRows({});
        }
    }, [filterScheduleCode, recordsMatchingScheduleCode]);

    const paginatedRecords = useMemo(() => {
        return filteredRecords.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    }, [filteredRecords, page, rowsPerPage]);

    // Selectable records on current page (exclude completed plant schedules)
    const selectedCustomerKey = useMemo(() => {
        if (selectedRowPks.length === 0) return null;
        const firstSelected = filteredRecords.find((r) =>
            selectedRowPks.includes(String(r.pk || r.xsBillCode))
        );
        return firstSelected ? getPlantRowCustomerKey(firstSelected) || null : null;
    }, [selectedRowPks, filteredRecords, getPlantRowCustomerKey]);

    const selectablePageRecords = useMemo(() => {
        return paginatedRecords.filter((r) => {
            if (r.status === 2) return false;
            if (selectedCustomerKey && getPlantRowCustomerKey(r) !== selectedCustomerKey) {
                return false;
            }
            return true;
        });
    }, [paginatedRecords, selectedCustomerKey, getPlantRowCustomerKey]);

    const isAllSelectablePageChecked = useMemo(() => {
        return (
            selectablePageRecords.length > 0 &&
            selectablePageRecords.every((r) =>
                selectedRowPks.includes(String(r.pk || r.xsBillCode))
            )
        );
    }, [selectablePageRecords, selectedRowPks]);

    const isSomeSelectablePageChecked = useMemo(() => {
        return (
            selectablePageRecords.some((r) =>
                selectedRowPks.includes(String(r.pk || r.xsBillCode))
            ) && !isAllSelectablePageChecked
        );
    }, [selectablePageRecords, selectedRowPks, isAllSelectablePageChecked]);

    const handleToggleSelectAllPage = () => {
        const targetCustomer =
            selectedCustomerKey ||
            (selectablePageRecords[0] ? getPlantRowCustomerKey(selectablePageRecords[0]) : '');
        const eligibleRecords = targetCustomer
            ? selectablePageRecords.filter((r) => getPlantRowCustomerKey(r) === targetCustomer)
            : selectablePageRecords;
        const selectablePks = eligibleRecords.map((r) => String(r.pk || r.xsBillCode));
        setSelectedRowPks((prev) => {
            if (isAllSelectablePageChecked) {
                return prev.filter((pk) => !selectablePks.includes(pk));
            } else {
                const merged = new Set([...prev, ...selectablePks]);
                return Array.from(merged);
            }
        });
    };

    useEffect(() => {
        if (onSelectedRowsChange) {
            const selectedItems = filteredRecords.filter((r) =>
                selectedRowPks.includes(String(r.pk || r.xsBillCode))
            );
            const resolved = selectedItems
                .map((r) => resolvePlantScheduleItem(r))
                .filter(Boolean);
            onSelectedRowsChange(resolved);
        }
        return () => {
            onSelectedRowsChange?.([]);
        };
    }, [selectedRowPks, filteredRecords, onSelectedRowsChange, resolvePlantScheduleItem]);

    // ── Summary stats ────────────────────────────────────────────────────────
    const stats = useMemo(() => {
        let totalQty = 0;
        let totalQtyNow = 0;
        let totalRemaining = 0;
        let totalScheduleEntries = 0;
        const machines = new Set<string>();

        filteredRecords.forEach((r) => {
            totalQty += Number(r.qty ?? 0);
            totalQtyNow += Number(r.qty_now ?? 0);
            totalRemaining += Number(r.remainingQty ?? 0);
            totalScheduleEntries += Array.isArray(r.schedules) ? r.schedules.length : 0;
            if (r.machineName) machines.add(r.machineName);
        });

        return { totalQty, totalQtyNow, totalRemaining, totalScheduleEntries, machineCount: machines.size };
    }, [filteredRecords]);

    // ── Handlers ─────────────────────────────────────────────────────────────
    const toggleRow = (key: string) => {
        setExpandedRows((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const toggleAllPage = () => {
        const allExpanded = paginatedRecords.every((_, i) => expandedRows[String(page * rowsPerPage + i)]);
        const next = { ...expandedRows };
        paginatedRecords.forEach((_, i) => {
            next[String(page * rowsPerPage + i)] = !allExpanded;
        });
        setExpandedRows(next);
    };

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <Stack spacing={1} sx={{ px: 0, pb: 1 }}>
            {/* Filter banner when filtered from Production Schedule */}
            {filterScheduleCode && (
                <Paper
                    variant="outlined"
                    sx={{
                        p: 1,
                        bgcolor: "#f0f4f8",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        borderRadius: 1.5,
                        borderLeft: "4px solid",
                        borderLeftColor: "primary.main",
                    }}
                >
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                        <Typography variant="body2" sx={{ fontWeight: 600, color: "text.primary" }}>
                            Selected Schedule Code:
                        </Typography>
                        <Chip
                            size="small"
                            label={filterScheduleCode}
                            color="primary"
                            onDelete={onClearScheduleCodeFilter}
                            sx={{ fontWeight: 600, fontFamily: "monospace" }}
                        />
                        <Typography variant="caption" sx={{ color: "text.secondary" }}>
                            ({filteredRecords.length} {filteredRecords.length === 1 ? "record" : "records"} found)
                        </Typography>
                    </Stack>
                    {onClearScheduleCodeFilter && (
                        <Tooltip title="Clear filter and return to Production Schedule">
                            <IconButton
                                size="small"
                                onClick={onClearScheduleCodeFilter}
                                aria-label="Clear filter and return to Production Schedule"
                                sx={{ border: "1px solid", borderColor: "divider", bgcolor: "white" }}
                            >
                                <Close fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    )}
                </Paper>
            )}

            {/* ── KPI summary cards ───────────────────────────────────────── */}
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "repeat(2, 1fr)",
                        sm: "repeat(3, 1fr)",
                        md: "repeat(6, 1fr)",
                    },
                    gap: 1,
                    width: "100%",
                    mt: filterScheduleCode ? 0 : -0.75,
                }}
            >
                {[
                    {
                        label: "Plant Schedules",
                        value: filteredRecords.length.toLocaleString(),
                        icon: <AssignmentOutlined sx={{ fontSize: 22 }} color="primary" />,
                        color: "text.primary",
                    },
                    {
                        label: "Active Machines",
                        value: stats.machineCount.toLocaleString(),
                        icon: <FactoryOutlined sx={{ fontSize: 22 }} color="info" />,
                        color: "info.main",
                    },
                    {
                        label: "Total Ordered Qty",
                        value: formatNumber(stats.totalQty),
                        icon: <LocalShippingOutlined sx={{ fontSize: 22 }} color="action" />,
                        color: "text.primary",
                    },
                    {
                        label: "Total Produced Qty",
                        value: formatNumber(stats.totalQtyNow),
                        icon: <FactoryOutlined sx={{ fontSize: 22 }} color="success" />,
                        color: "success.main",
                    },
                    {
                        label: "Total Remaining Qty",
                        value: formatNumber(stats.totalRemaining),
                        icon: <HourglassBottomOutlined sx={{ fontSize: 22 }} color="error" />,
                        color: "error.main",
                    },
                    {
                        label: "Schedule Entries",
                        value: stats.totalScheduleEntries.toLocaleString(),
                        icon: <AssignmentOutlined sx={{ fontSize: 22 }} color="action" />,
                        color: "text.secondary",
                    },
                ].map((card) => (
                    <Paper
                        key={card.label}
                        variant="outlined"
                        sx={{
                            py: 1,
                            px: 1.5,
                            borderRadius: 1.5,
                            background: "white",
                            height: "100%",
                            boxSizing: "border-box",
                        }}
                    >
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 400, fontSize: "0.75rem", display: "block" }}>
                                    {card.label}
                                </Typography>
                                <Typography variant="h6" sx={{ color: card.color, fontWeight: 600, fontSize: "1.1rem" }}>
                                    {card.value}
                                </Typography>
                            </Box>
                            {card.icon}
                        </Stack>
                    </Paper>
                ))}
            </Box>

            {/* ── Error ───────────────────────────────────────────────────── */}
            {isError && (
                <Alert severity="error" sx={{ borderRadius: 1.5 }}>
                    {(error as Error)?.message || "Failed to load Plant Schedules."}
                </Alert>
            )}

            {/* ── Loading ──────────────────────────────────────────────────── */}
            {isLoading ? (
                <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 240, bgcolor: "white", borderRadius: 2 }}>
                    <FadingBalls color="black" />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                        Loading Plant Schedules...
                    </Typography>
                </Box>
            ) : (
                /* ── Main table ─────────────────────────────────────────── */
                <Paper variant="outlined" sx={{ background: "white", borderRadius: 2, p: 1 }}>
                    {/* Table toolbar */}
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ pb: 1, mb: 1, borderBottom: "1px solid", borderColor: "divider" }} flexWrap="wrap" gap={1}>
                        <Stack direction="row" alignItems="center" spacing={1}>
                            <Typography variant="subtitle2" sx={{ fontWeight: "bold" }}>
                                Plant Schedule Documents
                                {isFetching && (
                                    <Typography component="span" variant="caption" sx={{ ml: 1, color: "text.secondary" }}>
                                        (refreshing…)
                                    </Typography>
                                )}
                            </Typography>
                            {selectedRowPks.length > 0 && (
                                <Chip
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                    label={`${selectedRowPks.length} selected`}
                                    onDelete={() => setSelectedRowPks([])}
                                />
                            )}
                        </Stack>
                        <Stack direction="row" alignItems="center" spacing={1}>
                            <TextField
                                size="small"
                                placeholder="Quick search across all fields…"
                                value={searchText}
                                onChange={(e) => { setSearchText(e.target.value); setPage(0); }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search fontSize="small" />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{ width: { xs: "100%", sm: 260 } }}
                            />
                            <Tooltip title="Refresh">
                                <IconButton
                                    size="small"
                                    onClick={() => refetch()}
                                    disabled={isFetching}
                                    sx={{ border: "1px solid", borderColor: "divider", p: 0.5 }}
                                >
                                    <Refresh fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </Stack>
                    </Stack>

                    {filteredRecords.length === 0 ? (
                        <Box sx={{ py: 6, textAlign: "center" }}>
                            <Typography variant="body2" color="text.secondary">
                                No plant schedule records found.
                            </Typography>
                        </Box>
                    ) : (
                        <>
                            <TableContainer sx={{ width: "100%", overflowX: "hidden" }}>
                                <Table
                                    size="small"
                                    aria-label="plant schedule table"
                                    sx={{
                                        width: "100%",
                                        tableLayout: "fixed",
                                        "& > thead > tr > .MuiTableCell-root, & > tbody > tr > .MuiTableCell-root": {
                                            borderRight: (theme) =>
                                                `1px solid ${theme.palette.mode === "light" ? "#cbcbca" : "#303030"}`,
                                            "&:last-of-type": {
                                                borderRight: "none",
                                            },
                                        },
                                        "& .MuiTableCell-root": {
                                            px: 0.5,
                                            py: 0.5,
                                            fontSize: "0.76rem",
                                        },
                                        "& .MuiTableCell-head": {
                                            lineHeight: 1.2,
                                            py: 0.75,
                                            fontSize: "0.74rem",
                                        },
                                    }}
                                >
                                    <TableHead sx={{ bgcolor: "#f8f9fa" }}>
                                        <TableRow>
                                            {/* Expand toggle */}
                                            <TableCell sx={{ width: 28, px: 0.25 }}>
                                                <Tooltip title="Expand / Collapse all on this page">
                                                    <IconButton size="small" onClick={toggleAllPage} sx={{ p: 0.25 }}>
                                                        <KeyboardArrowDown fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            </TableCell>
                                            {/* Row checkbox */}
                                            <TableCell sx={{ width: 30, px: 0.25 }} align="center">
                                                <Checkbox
                                                    size="small"
                                                    sx={{ p: 0.25 }}
                                                    checked={isAllSelectablePageChecked}
                                                    indeterminate={isSomeSelectablePageChecked}
                                                    disabled={selectablePageRecords.length === 0}
                                                    onChange={handleToggleSelectAllPage}
                                                    inputProps={{ 'aria-label': 'Select all plant schedules on page' }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ width: 32, fontWeight: "bold" }}>No.</TableCell>
                                            <TableCell sx={{ width: 64, fontWeight: "bold" }}>Bill Code</TableCell>
                                            <TableCell sx={{ fontWeight: "bold" }}>Customer</TableCell>
                                            <TableCell sx={{ fontWeight: "bold" }}>Product</TableCell>
                                            <TableCell sx={{ width: 72, fontWeight: "bold" }}>Machine</TableCell>
                                            <TableCell sx={{ width: 78, fontWeight: "bold" }}>Site</TableCell>
                                            <TableCell sx={{ width: 90, fontWeight: "bold" }}>Sales Code</TableCell>
                                            <TableCell align="right" sx={{ width: 58, fontWeight: "bold" }}>Ordered Qty</TableCell>
                                            <TableCell align="right" sx={{ width: 62, fontWeight: "bold" }}>Produced Qty</TableCell>
                                            <TableCell align="right" sx={{ width: 68, fontWeight: "bold" }}>Remaining Qty</TableCell>
                                            <TableCell sx={{ width: 78, fontWeight: "bold" }}>Oper. Date</TableCell>
                                            <TableCell align="center" sx={{ width: 76, fontWeight: "bold" }}>Status</TableCell>
                                            <TableCell align="center" sx={{ width: 64, fontWeight: "bold" }}>Schedules</TableCell>
                                            <TableCell align="center" sx={{ width: 38, px: 0.25, fontWeight: "bold" }}>Action</TableCell>
                                        </TableRow>
                                    </TableHead>

                                    <TableBody>
                                        {paginatedRecords.map((item, index) => {
                                            const globalIndex = page * rowsPerPage + index;
                                            const rowKey = String(globalIndex);
                                            const isExpanded = Boolean(expandedRows[rowKey]);
                                            const scheduleCount = Array.isArray(item.schedules) ? item.schedules.length : 0;

                                            return (
                                                <React.Fragment key={item.pk || rowKey}>
                                                    {/* Main row */}
                                                    <TableRow
                                                        hover
                                                        sx={{
                                                            backgroundColor: isExpanded ? "action.hover" : "inherit",
                                                            "& > *": { borderBottom: "unset" },
                                                        }}
                                                    >
                                                        {/* Expand button */}
                                                        <TableCell sx={{ px: 0.25 }}>
                                                            <IconButton size="small" onClick={() => toggleRow(rowKey)} aria-label="expand row" sx={{ p: 0.25 }}>
                                                                {isExpanded ? <KeyboardArrowUp fontSize="small" /> : <KeyboardArrowDown fontSize="small" />}
                                                            </IconButton>
                                                        </TableCell>

                                                        {/* Row checkbox */}
                                                        <TableCell sx={{ px: 0.25 }} align="center">
                                                            {(() => {
                                                                const pk = String(item.pk || item.xsBillCode);
                                                                const isSelected = selectedRowPks.includes(pk);
                                                                const isDifferentCustomer =
                                                                    Boolean(selectedCustomerKey) &&
                                                                    getPlantRowCustomerKey(item) !== selectedCustomerKey;
                                                                return (
                                                                    <Checkbox
                                                                        size="small"
                                                                        sx={{ p: 0.25 }}
                                                                        checked={isSelected}
                                                                        onChange={() => handleToggleSelectRow(item)}
                                                                        disabled={item.status === 2 || (!isSelected && isDifferentCustomer)}
                                                                        inputProps={{ 'aria-label': `Select plant schedule ${item.pk}` }}
                                                                    />
                                                                );
                                                            })()}
                                                        </TableCell>

                                                        {/* No. */}
                                                        <TableCell sx={{ fontWeight: 400 }}>{globalIndex + 1}</TableCell>

                                                        {/* Bill Code */}
                                                        <TableCell sx={{ fontWeight: 400, fontFamily: "monospace", fontSize: "0.75rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                            <HighlightText text={item.pk} query={searchText} />
                                                        </TableCell>

                                                        {/* Customer */}
                                                        <TableCell sx={{ fontWeight: 400, overflow: "hidden" }}>
                                                            <Typography variant="body2" sx={{ fontWeight: 500, fontSize: "0.76rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                                <HighlightText text={item.customerName || item.customerTradeName || "—"} query={searchText} />
                                                            </Typography>
                                                            {item.pk_Customer && (
                                                                <Typography variant="caption" sx={{ color: "text.secondary", fontFamily: "monospace", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                                    <HighlightText text={item.pk_Customer} query={searchText} />
                                                                </Typography>
                                                            )}
                                                        </TableCell>

                                                        {/* Product */}
                                                        <TableCell sx={{ fontWeight: 400, overflow: "hidden" }}>
                                                            <Typography variant="body2" sx={{ fontWeight: 400, fontSize: "0.76rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                                <HighlightText text={item.productName || "—"} query={searchText} />
                                                            </Typography>
                                                            <Stack direction="row" spacing={0.5} alignItems="center" flexWrap="wrap">
                                                                <Typography variant="caption" sx={{ color: "text.secondary", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                                    <HighlightText text={item.productCode} query={searchText} />
                                                                </Typography>
                                                                {Boolean((item as any).targetArticle || (item as any).convertedProductCode) && (
                                                                    <Chip
                                                                        size="small"
                                                                        label={`Converted -> ${(item as any).targetArticle || (item as any).convertedProductCode}`}
                                                                        color="secondary"
                                                                        variant="outlined"
                                                                        sx={{ height: 18, fontSize: '0.65rem', fontWeight: 600, maxWidth: "100%" }}
                                                                    />
                                                                )}
                                                            </Stack>
                                                        </TableCell>

                                                        {/* Machine */}
                                                        <TableCell sx={{ fontWeight: 400 }}>
                                                            <Chip
                                                                size="small"
                                                                label={<HighlightText text={item.machineName || `Machine ${item.machineId}`} query={searchText} />}
                                                                variant="outlined"
                                                                color="primary"
                                                                sx={{ fontWeight: 400, maxWidth: "100%" }}
                                                            />
                                                        </TableCell>

                                                        {/* Site */}
                                                        <TableCell sx={{ fontWeight: 400, color: "text.secondary", fontSize: "0.76rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                            <HighlightText text={item.site || item.lqprojectname1 || "—"} query={searchText} />
                                                        </TableCell>

                                                        {/* Sales Code */}
                                                        <TableCell sx={{ fontWeight: 400, fontFamily: "monospace", fontSize: "0.75rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                            {item.salesCode ? (
                                                                <Button
                                                                    variant="text"
                                                                    size="small"
                                                                    onClick={() => handleOpenPreview(item.salesCode)}
                                                                    sx={{
                                                                        p: 0,
                                                                        minWidth: 0,
                                                                        maxWidth: "100%",
                                                                        textTransform: "none",
                                                                        fontFamily: "monospace",
                                                                        fontSize: "0.75rem",
                                                                        textDecoration: "underline",
                                                                        color: "primary.main",
                                                                        fontWeight: 500,
                                                                        whiteSpace: "nowrap",
                                                                        overflow: "hidden",
                                                                        textOverflow: "ellipsis",
                                                                        display: "block",
                                                                    }}
                                                                >
                                                                    <HighlightText text={item.salesCode} query={searchText} />
                                                                </Button>
                                                            ) : (
                                                                "—"
                                                            )}
                                                        </TableCell>

                                                        {/* Ordered Qty */}
                                                        <TableCell align="right" sx={{ fontWeight: 400 }}>
                                                            {formatNumber(item.qty)}
                                                        </TableCell>

                                                        {/* Produced Qty */}
                                                        <TableCell align="right" sx={{ fontWeight: 400, color: (item.qty_now ?? 0) > 0 ? "success.main" : "inherit" }}>
                                                            {formatNumber(item.qty_now)}
                                                        </TableCell>

                                                        {/* Remaining Qty */}
                                                        <TableCell
                                                            align="right"
                                                            sx={{ fontWeight: 500, color: (item.remainingQty ?? 0) > 0 ? "error.main" : "text.secondary" }}
                                                        >
                                                            {formatNumber(item.remainingQty)}
                                                        </TableCell>

                                                        {/* Oper. Date */}
                                                        <TableCell sx={{ fontWeight: 400, fontSize: "0.75rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                                            <HighlightText text={formatDate(item.oper_date)} query={searchText} />
                                                        </TableCell>

                                                        {/* Status */}
                                                        <TableCell align="center">
                                                            <Stack spacing={0.5} alignItems="center">
                                                                <Chip
                                                                    size="small"
                                                                    label={<HighlightText text={getStatusLabel(item.status)} query={searchText} />}
                                                                    color={getStatusColor(item.status)}
                                                                    sx={{ fontWeight: 400, height: 20, maxWidth: "100%" }}
                                                                />
                                                                {Boolean(
                                                                    (item as any).converted ||
                                                                    (item as any).isConverted ||
                                                                    (item as any).targetArticle ||
                                                                    (item as any).convertedProductCode
                                                                ) && (
                                                                    <Chip
                                                                        size="small"
                                                                        label="Converted"
                                                                        color="secondary"
                                                                        sx={{ height: 16, fontSize: '0.62rem', fontWeight: 600 }}
                                                                    />
                                                                )}
                                                            </Stack>
                                                        </TableCell>

                                                        {/* Schedule count badge */}
                                                        <TableCell align="center">
                                                            {scheduleCount > 0 ? (
                                                                <Chip
                                                                    size="small"
                                                                    label={`${scheduleCount} entry`}
                                                                    color="default"
                                                                    variant="outlined"
                                                                    sx={{ fontWeight: 400, maxWidth: "100%" }}
                                                                />
                                                            ) : (
                                                                <Typography variant="caption" color="text.disabled">—</Typography>
                                                            )}
                                                        </TableCell>

                                                        {/* Action */}
                                                        <TableCell align="center" sx={{ px: 0.25 }}>
                                                            <IconButton
                                                                size="small"
                                                                aria-label="more"
                                                                aria-haspopup="menu"
                                                                onClick={(e) => handleOpenActionMenu(e, item)}
                                                                sx={{ p: 0.25 }}
                                                            >
                                                                <MoreVert fontSize="small" />
                                                            </IconButton>
                                                        </TableCell>
                                                    </TableRow>

                                                    {/* ── Expanded detail row ──────────────── */}
                                                    {isExpanded && (
                                                        <TableRow sx={{ bgcolor: "#fafafa" }}>
                                                            <TableCell colSpan={16} sx={{ py: 1.5, pl: { xs: 2, sm: 6 }, pr: 2 }}>
                                                                <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                                                    <Stack spacing={1.5}>
                                                                        {/* Meta info */}
                                                                        <Box
                                                                            sx={{
                                                                                display: "flex",
                                                                                justifyContent: "space-between",
                                                                                alignItems: "flex-start",
                                                                                flexWrap: "wrap",
                                                                                gap: 2,
                                                                            }}
                                                                        >
                                                                            <Box>
                                                                                <Typography variant="caption" color="text.secondary">Recipe</Typography>
                                                                                {item.recipeDescription ? (
                                                                                    <Button
                                                                                        variant="text"
                                                                                        size="small"
                                                                                        onClick={() => {
                                                                                            const formulation = item?.formulation
                                                                                            setSelectedProductName(item?.productName)
                                                                                            setMixDesignDetial(
                                                                                                {
                                                                                                    id: formulation.code,
                                                                                                    description: formulation?.description,
                                                                                                    totalCost: formulation.cost,
                                                                                                    rawMaterials: formulation?.consumptions?.map((consumption: any) => (
                                                                                                        {
                                                                                                            id: randomId(),
                                                                                                            itemCode: consumption?.article,
                                                                                                            itemName: consumption?.name,
                                                                                                            uomCode: consumption?.uom,
                                                                                                            uomDesc: consumption?.uomDescription,
                                                                                                            qty: consumption?.quantity,
                                                                                                            unitCost: consumption?.unitCost,
                                                                                                            totalCost: consumption?.totalCost,
                                                                                                            itemCategory: '',
                                                                                                            conversionUomCodes: [],
                                                                                                        }
                                                                                                    )),
                                                                                                    portion: 1,

                                                                                                }
                                                                                            )
                                                                                            setOpenMixDesign(true)
                                                                                        }}
                                                                                        sx={{
                                                                                            p: 0,
                                                                                            minWidth: 0,
                                                                                            textTransform: "none",
                                                                                            fontSize: "0.875rem",
                                                                                            lineHeight: 1.43,
                                                                                            textDecoration: "underline",
                                                                                            color: "primary.main",
                                                                                            fontWeight: 500,
                                                                                            textAlign: "left",
                                                                                            display: "block",
                                                                                            "&:hover": {
                                                                                                textDecoration: "underline",
                                                                                                bgcolor: "transparent",
                                                                                            },
                                                                                        }}
                                                                                    >
                                                                                        <HighlightText text={item.recipeDescription} query={searchText} />
                                                                                    </Button>
                                                                                ) : (
                                                                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                                                        —
                                                                                    </Typography>
                                                                                )}
                                                                            </Box>
                                                                            <Box sx={{ textAlign: { xs: "left", sm: "right" } }}>
                                                                                <Typography variant="caption" color="text.secondary">Created At</Typography>
                                                                                <Typography variant="body2" sx={{ fontWeight: 400 }}>
                                                                                    <HighlightText text={formatDate(item.createdAt)} query={searchText} />
                                                                                </Typography>
                                                                                <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
                                                                                    Updated: <HighlightText text={formatDate(item.updatedAt)} query={searchText} />
                                                                                </Typography>
                                                                            </Box>
                                                                        </Box>

                                                                        <Divider />

                                                                        {/* Conversion Details (if item has been converted) */}
                                                                        {Boolean(
                                                                            (item as any).convertedProductCode ||
                                                                            (item as any).targetArticle ||
                                                                            (item as any).convertedQty != null
                                                                        ) && (
                                                                            <Box
                                                                                sx={{
                                                                                    p: 1.25,
                                                                                    bgcolor: '#f0fdf4',
                                                                                    borderRadius: 1,
                                                                                    border: '1px solid #bbf7d0',
                                                                                }}
                                                                            >
                                                                                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                                                                                    <PublishedWithChanges fontSize="small" color="success" />
                                                                                    <Typography variant="caption" fontWeight="bold" color="success.dark">
                                                                                        Conversion Information
                                                                                    </Typography>
                                                                                </Stack>
                                                                                <Typography variant="body2" color="text.primary">
                                                                                    Target Product:{' '}
                                                                                    <strong>
                                                                                        {(item as any).targetArticle || (item as any).convertedProductCode}
                                                                                    </strong>
                                                                                    {(item as any).targetArticleName && ` (${(item as any).targetArticleName})`}
                                                                                    {(item as any).convertedQty != null && ` | Converted Quantity: ${(item as any).convertedQty} m³`}
                                                                                    {(item as any).conversionRatio != null && ` | Ratio: ${(item as any).conversionRatio}`}
                                                                                </Typography>
                                                                            </Box>
                                                                        )}

                                                                        {/* Schedule entries sub-table */}
                                                                        <Box sx={{ pl: { xs: 1, sm: 2 } }}>
                                                                            <Typography
                                                                                variant="caption"
                                                                                sx={{ fontWeight: "bold", color: "text.primary", textTransform: "uppercase", letterSpacing: 0.5, display: "block", mb: 0.5 }}
                                                                            >
                                                                                Schedule Entries
                                                                            </Typography>
                                                                            <ScheduleEntriesTable
                                                                                entries={item.schedules}
                                                                                onPreviewSalesCode={handleOpenPreview}
                                                                                onSelectScheduleCode={onSelectScheduleCode}
                                                                                highlightScheduleCode={filterScheduleCode}
                                                                                searchText={searchText}
                                                                            />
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

                                    {/* Footer totals */}
                                    <TableFooter sx={{ bgcolor: "#f1f3f5" }}>
                                        <TableRow>
                                            <TableCell colSpan={9} sx={{ fontSize: "0.9rem", fontWeight: "bold" }}>
                                                Grand Total ({filteredRecords.length.toLocaleString()} records)
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                                {formatNumber(stats.totalQty)}
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontWeight: "bold", color: "success.main" }}>
                                                {formatNumber(stats.totalQtyNow)}
                                            </TableCell>
                                            <TableCell align="right" sx={{ fontWeight: "bold", color: stats.totalRemaining > 0 ? "error.main" : "text.secondary" }}>
                                                {formatNumber(stats.totalRemaining)}
                                            </TableCell>
                                            <TableCell colSpan={4} />
                                        </TableRow>
                                    </TableFooter>
                                </Table>
                            </TableContainer>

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
                        </>
                    )}
                </Paper>
            )}

            {/* Document Preview Drawer */}
            <Drawer
                anchor="right"
                open={Boolean(previewDocCode)}
                onClose={handlePreviewClose}
            >
                <DrawerHeader />
                {previewDocCode && (
                    <DocumentPreview3
                        providedDocumentCode={previewDocCode}
                        providedDocumentDef={previewDocDef ? String(previewDocDef) : undefined}
                        handlePreviewClose={handlePreviewClose}
                        type="L"
                        origin="reference"
                    />
                )}
            </Drawer>

            {/* Mix Design Preview Modal (following Production Schedule tab layout & styling) */}
            {
                mixDesignDetail && (
                    <Modal
                        open={openMixDesign}
                    >
                        <Box
                            sx={{
                                position: 'absolute',
                                left: 100,
                                width: '85%',
                                bgcolor: 'background.paper',
                                p: 2,
                                pl: 3,
                                pr: 8,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 1,
                                overflowY: 'auto',
                                height: '100vh',
                            }}
                        >
                            <FormulationToPrint
                                items={mixDesignDetail?.rawMaterials}
                                productName={selectedProductName}
                                onClose={() => {
                                    setOpenMixDesign(false);
                                }}
                            />
                        </Box>
                    </Modal>
                )
            }
            {/* Row Action Menu */}
            <Menu
                anchorEl={actionMenuAnchorEl}
                open={Boolean(actionMenuAnchorEl)}
                onClose={handleCloseActionMenu}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
            >
                <MenuItem
                    disabled={actionMenuRow?.status === 2}
                    onClick={() => {
                        const targetRow = actionMenuRow;
                        handleCloseActionMenu();
                        if (targetRow) {
                            handlePlantScheduleConvert(targetRow);
                        }
                    }}
                >
                    <ListItemIcon>
                        <PublishedWithChanges fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>Convert</ListItemText>
                </MenuItem>
            </Menu>
            {/* Schedule Conversion Modal */}
            {openConversionModal && (
                <ScheduleConversionModal
                    open={openConversionModal}
                    onClose={() => {
                        setOpenConversionModal(false);
                        setSchedulesToConvert([]);
                    }}
                    schedules={schedulesToConvert}
                    excludeScheduleCode
                    onSuccess={() => {
                        setSelectedRowPks([]);
                        refetch();
                    }}
                />
            )}
        </Stack>
    );
}