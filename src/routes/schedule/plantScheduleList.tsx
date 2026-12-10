import React, { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Chip,
    Collapse,
    Divider,
    Drawer,
    Grid,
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
import { DatePicker } from "@mui/x-date-pickers";
import { useQuery } from "@tanstack/react-query";
import dayjs, { Dayjs } from "dayjs";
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
    PublishedWithChanges,
    MoreVert,
    Edit,
    EditLocationAlt,
} from "@mui/icons-material";
import getPlantSchedules from "../../api/schedule/getMachineSchedules";
import { DrawerHeader } from "../root";
import DocumentPreview3 from "../../components/V/preview/documentPreview3";
import FormulationToPrint from "../item/formulationToPrint";
import { IRawMaterialsRow } from "../item/formulation/formulationForm";
import { randomId } from "@mui/x-data-grid-generator";
import HighlightText from "./highlightText";
import { IFormulationData } from "../item/itemForm";
import ScheduleConversionModal from "./scheduleConversionModal";
import ScheduleEditForm from "./scheduleEditForm";
import ChangeSiteModal, { ChangeSiteScheduleItem, ChangeSiteTarget } from "./changeSiteModal";
import { IScheduleToEdit } from "./scheduleList";
import getItems from "../../api/Warehouse/item/getItems";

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
}

export default function PlantScheduleList({
    onSelectScheduleCode,
    filterScheduleCode,
    onClearScheduleCodeFilter,
}: PlantScheduleListProps = {}) {
    // Filters
    const [productCode, setProductCode] = useState("");
    const [customer, setCustomer] = useState("");
    const [startDate, setStartDate] = useState<Dayjs | null>(null);
    const [endDate, setEndDate] = useState<Dayjs | null>(null);
    const [searchText, setSearchText] = useState("");

    // Active filter values (applied on Run / mount)
    const [appliedFilters, setAppliedFilters] = useState({
        productCode: "",
        customer: "",
        startDate: undefined as string | undefined,
        endDate: undefined as string | undefined,
    });

    // Table state
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(25);
    const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
    const [selectedRowPks, setSelectedRowPks] = useState<string[]>([]);

    // Conversion modal state
    const [openConversionModal, setOpenConversionModal] = useState(false);
    const [scheduleToConvert, setScheduleToConvert] = useState<any>(null);

    // Change Site modal state
    const [openChangeSiteModal, setOpenChangeSiteModal] = useState(false);
    const [changeSiteTarget, setChangeSiteTarget] = useState<ChangeSiteTarget | null>(null);

    // Edit modal state
    const access = JSON.parse(localStorage.getItem('access') as string);
    const canEditSchedule = access?.find((acc: any) => acc.description === 'Edit Production Schedule');
    const [openEditForm, setOpenEditForm] = useState(false);
    const [scheduleToEdit, setScheduleToEdit] = useState<IScheduleToEdit | null>(null);

    const handlePlantScheduleEdit = (item: PlantScheduleItem) => {
        if (!item) return;
        const firstSchedule = item.schedules?.[0];
        const productCode = String(
            item.productCode ||
            item.acode ||
            firstSchedule?.productCode ||
            ''
        ).trim();
        const productName = String(
            item.productName ||
            item.recipeDescription ||
            firstSchedule?.productName ||
            productCode
        ).trim();
        const scheduleCode = firstSchedule?.scheduleCode || item.xsBillCode || item.pk;
        const formulationCode = Array.isArray(item.formulation)
            ? item.formulation?.[0]?.code
            : (item.formulation?.code || item.pk_recipe);
        const start = firstSchedule?.scheduleDate || item.oper_date || item.createdAt;

        setScheduleToEdit({
            productCode,
            productName,
            qty: Number(item.qty ?? firstSchedule?.scheduleQuantity ?? 0),
            startDate: dayjs(start),
            endDate: dayjs(start),
            machine: item.machineId,
            code: scheduleCode,
            formulation: formulationCode,
            plantMappings: Array.isArray((item as any)?.plantMappings) ? (item as any).plantMappings : undefined,
        });
        setOpenEditForm(true);
    };

    const handlePlantScheduleConvert = (item: PlantScheduleItem) => {
        if (!item) return;

        const customer = String(
            item.customerCode ||
            item.pk_Customer ||
            item.consignee ||
            item.customerName ||
            item.customerTradeName ||
            ''
        ).trim();
        const sourceArticle = String(
            item.productCode ||
            item.acode ||
            item.schedules?.[0]?.productCode ||
            ''
        ).trim();
        const site = String(item.site || item.lqprojectname1 || '').trim();
        const totalQty = Number(item.qty || 0);
        const producedQty = Number(item.qty_now || 0);
        const remainingQty = Number(item.remainingQty ?? Math.max(0, totalQty - producedQty));
        const scheduleCode = item.schedules?.[0]?.scheduleCode || undefined;

        const resolvedSchedule = {
            ...item,
            customer,
            consignee: customer,
            customerCode: customer,
            customerName: item.customerName || item.customerTradeName || '',
            sourceArticle,
            productCode: sourceArticle,
            productName: item.productName || item.recipeDescription || item.schedules?.[0]?.productName || sourceArticle,
            site: site && site !== 'null' && site !== 'undefined' ? site : '',
            quantity: totalQty,
            qty: totalQty,
            producedQuantity: producedQty,
            qty_now: producedQty,
            remainingQty,
            machineId: item.machineId,
            machineName: item.machineName || (item.machineId ? `Plant ${item.machineId}` : ''),
            status: item.status === 2 ? 'completed' : item.status === 1 ? 'in_progress' : 'pending',
            scheduleCode,
            code: scheduleCode,
        };

        setScheduleToConvert(resolvedSchedule);
        setOpenConversionModal(true);
    };

    const handlePlantScheduleChangeSite = (item: PlantScheduleItem) => {
        if (!item) return;
        const totalQty = Number(item.qty || 0);
        const producedQty = Number(item.qty_now || 0);
        const remainingQty = Number(item.remainingQty ?? Math.max(0, totalQty - producedQty));

        setChangeSiteTarget({
            mode: "xsBill",
            xsBillPk: item.pk,
            currentSite: String(item.site || item.lqprojectname1 || "").trim(),
            customerName: item.customerName || item.customerTradeName || "",
            productName: item.productName || item.recipeDescription || item.productCode || "",
            machineName: item.machineName || (item.machineId ? `Machine ${item.machineId}` : ""),
            quantity: remainingQty > 0 ? remainingQty : totalQty,
            maxQuantity: remainingQty,
        });
        setOpenChangeSiteModal(true);
    };

    const handleBulkChangeSite = () => {
        const selectedItems = rawRecords.filter((r) => selectedRowPks.includes(r.pk));
        if (selectedItems.length === 0) return;

        const scheduleMap = new Map<string, ChangeSiteScheduleItem>();
        for (const item of selectedItems) {
            if (Array.isArray(item.schedules) && item.schedules.length > 0) {
                for (const entry of item.schedules) {
                    const code = String(entry.scheduleCode || "").trim();
                    if (!code || scheduleMap.has(code)) continue;
                    const total = Number(entry.scheduleQuantity ?? entry.allocatedQuantity ?? 0);
                    const produced = Number(entry.scheduleProducedQuantity ?? 0);
                    const remaining = Math.max(0, total - produced);
                    scheduleMap.set(code, {
                        scheduleCode: code,
                        quantity: remaining > 0 ? remaining : total,
                        maxQuantity: remaining,
                        productName: entry.productName || item.productName || item.recipeDescription || entry.productCode || item.productCode || "",
                    });
                }
            } else {
                const fallbackCode = String(item.xsBillCode || item.pk || "").trim();
                if (fallbackCode && !scheduleMap.has(fallbackCode)) {
                    const totalQty = Number(item.qty || 0);
                    const producedQty = Number(item.qty_now || 0);
                    const remainingQty = Number(item.remainingQty ?? Math.max(0, totalQty - producedQty));
                    scheduleMap.set(fallbackCode, {
                        scheduleCode: fallbackCode,
                        quantity: remainingQty > 0 ? remainingQty : totalQty,
                        maxQuantity: remainingQty,
                        productName: item.productName || item.recipeDescription || item.productCode || "",
                    });
                }
            }
        }

        const schedulesPayload = Array.from(scheduleMap.values());
        if (schedulesPayload.length === 0) return;

        const machineIds = new Set(selectedItems.map((i) => i.machineId).filter((id) => id != null));
        const sharedMachineId = machineIds.size === 1 ? Array.from(machineIds)[0] : undefined;
        const sharedMachineName = sharedMachineId != null
            ? (selectedItems[0]?.machineName || `Machine ${sharedMachineId}`)
            : undefined;

        const sites = Array.from(new Set(selectedItems.map((i) => String(i.site || i.lqprojectname1 || "").trim()).filter(Boolean)));
        const customers = Array.from(new Set(selectedItems.map((i) => String(i.customerName || i.customerTradeName || "").trim()).filter(Boolean)));

        setChangeSiteTarget({
            mode: "schedule",
            schedules: schedulesPayload,
            currentSite: sites.length === 1 ? sites[0] : sites.join(", "),
            customerName: customers.length === 1 ? customers[0] : `${selectedItems.length} selected bills`,
            machineId: sharedMachineId,
            machineName: sharedMachineName,
        });
        setOpenChangeSiteModal(true);
    };

    // Row Action (Three-Dot) Menu state
    const [actionMenuAnchorEl, setActionMenuAnchorEl] = useState<null | HTMLElement>(null);
    const [actionMenuItem, setActionMenuItem] = useState<null | PlantScheduleItem>(null);

    const handleOpenActionMenu = (event: React.MouseEvent<HTMLElement>, item: PlantScheduleItem) => {
        event.stopPropagation();
        setActionMenuAnchorEl(event.currentTarget);
        setActionMenuItem(item);
    };

    const handleCloseActionMenu = () => {
        setActionMenuAnchorEl(null);
        setActionMenuItem(null);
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
    const [selectedPlantName, setSelectedPlantName] = useState<string | undefined>(undefined);
    const [selectedMixTime, setSelectedMixTime] = useState<string | undefined>(undefined);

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
        queryKey: ["plant_schedules", appliedFilters],
        queryFn: () =>
            getPlantSchedules({
                productCode: appliedFilters.productCode || undefined,
                customer: appliedFilters.customer || undefined,
                startDate: appliedFilters.startDate,
                endDate: appliedFilters.endDate,
            }),
    });

    const rawRecords: PlantScheduleItem[] = useMemo(() => {
        if (!data) return [];
        if (Array.isArray(data)) return data;
        if (Array.isArray(data?.data)) return data.data;
        return [];
    }, [data]);

    // Extract unique product items from loaded plant schedule records for conversion dropdown autofill
    const plantScheduleProducts = useMemo(() => {
        const productMap = new Map<string, { code: string; name: string; grade: string }>();
        for (const item of rawRecords) {
            const code = String(item.productCode || item.acode || '').trim();
            const name = String(item.productName || item.recipeDescription || code).trim();
            if (code && !productMap.has(code.toLowerCase())) {
                productMap.set(code.toLowerCase(), { code, name, grade: '' });
            }
            if (Array.isArray(item.schedules)) {
                for (const s of item.schedules) {
                    const sCode = String(s.productCode || '').trim();
                    const sName = String(s.productName || sCode).trim();
                    if (sCode && !productMap.has(sCode.toLowerCase())) {
                        productMap.set(sCode.toLowerCase(), { code: sCode, name: sName, grade: '' });
                    }
                }
            }
        }
        return Array.from(productMap.values());
    }, [rawRecords]);

    const plantSiteOptions = useMemo(() => {
        const siteSet = new Set<string>();
        for (const r of rawRecords) {
            const s = String(r.site || r.lqprojectname1 || "").trim();
            if (s) siteSet.add(s);
        }
        return Array.from(siteSet);
    }, [rawRecords]);

    // Query standard concrete products to ensure target product list is cached and ready
    useQuery({
        queryKey: ["system_conversion_articles"],
        queryFn: () => getItems({ type: 2 }),
        staleTime: 5 * 60 * 1000,
    });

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
    const handleRunReport = () => {
        setPage(0);
        setExpandedRows({});
        setSelectedRowPks([]);
        setAppliedFilters({
            productCode: productCode.trim(),
            customer: customer.trim(),
            startDate: startDate?.isValid() ? startDate.format("YYYY-MM-DD") : undefined,
            endDate: endDate?.isValid() ? endDate.format("YYYY-MM-DD") : undefined,
        });
    };

    const handleClear = () => {
        setProductCode("");
        setCustomer("");
        setStartDate(null);
        setEndDate(null);
        setSearchText("");
        setPage(0);
        setExpandedRows({});
        setSelectedRowPks([]);
        setPreviewDocCode(null);
        setPreviewDocDef(undefined);
        setOpenMixDesign(false);
        setAppliedFilters({ productCode: "", customer: "", startDate: undefined, endDate: undefined });
    };

    const toggleSelectRow = (pk: string) => {
        setSelectedRowPks((prev) =>
            prev.includes(pk) ? prev.filter((id) => id !== pk) : [...prev, pk]
        );
    };

    const selectablePagePks = useMemo(
        () => paginatedRecords.filter((item) => item.status !== 2 && item.pk).map((item) => item.pk),
        [paginatedRecords]
    );

    const allPageSelected =
        selectablePagePks.length > 0 &&
        selectablePagePks.every((pk) => selectedRowPks.includes(pk));

    const somePageSelected =
        selectablePagePks.some((pk) => selectedRowPks.includes(pk)) && !allPageSelected;

    const toggleSelectAllPage = () => {
        if (allPageSelected) {
            setSelectedRowPks((prev) => prev.filter((pk) => !selectablePagePks.includes(pk)));
        } else {
            setSelectedRowPks((prev) => Array.from(new Set([...prev, ...selectablePagePks])));
        }
    };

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

            {/* ── Filter bar ─────────────────────────────────────────────── */}
            <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 1.5, background: "white" }}>
                <Grid container spacing={1} alignItems="center">
                    <Grid item xs={12} sm={6} md={3}>
                        <TextField
                            label="Product Code"
                            size="small"
                            fullWidth
                            value={productCode}
                            onChange={(e) => setProductCode(e.target.value)}
                            placeholder="e.g. DEC0007"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <TextField
                            label="Customer"
                            size="small"
                            fullWidth
                            value={customer}
                            onChange={(e) => setCustomer(e.target.value)}
                            placeholder="Customer name or code"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2.5}>
                        <DatePicker
                            label="Start Date"
                            value={startDate}
                            onChange={(v) => setStartDate(v)}
                            slotProps={{ textField: { size: "small", fullWidth: true } }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2.5}>
                        <DatePicker
                            label="End Date"
                            value={endDate}
                            onChange={(v) => setEndDate(v)}
                            slotProps={{ textField: { size: "small", fullWidth: true } }}
                        />
                    </Grid>
                </Grid>

                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.25 }}>
                    <Box
                        component="button"
                        onClick={handleRunReport}
                        disabled={isFetching}
                        sx={{
                            px: 2, py: 0.6, borderRadius: 1, border: "none", cursor: "pointer",
                            bgcolor: "primary.main", color: "white", fontWeight: 500,
                            fontSize: "0.82rem", "&:hover": { bgcolor: "primary.dark" },
                            "&:disabled": { opacity: 0.6, cursor: "not-allowed" },
                        }}
                    >
                        Run Report
                    </Box>
                    <Box
                        component="button"
                        onClick={handleClear}
                        sx={{
                            px: 2, py: 0.6, borderRadius: 1, border: "1px solid #ccc",
                            cursor: "pointer", bgcolor: "white", fontWeight: 400, fontSize: "0.82rem",
                            "&:hover": { bgcolor: "#f5f5f5" },
                        }}
                    >
                        Clear
                    </Box>
                    <Tooltip title="Refresh">
                        <IconButton size="small" onClick={() => refetch()} disabled={isFetching}
                            sx={{ border: "1px solid", borderColor: "divider", p: 0.5 }}>
                            <Refresh fontSize="small" />
                        </IconButton>
                    </Tooltip>
                </Stack>
            </Paper>

            {/* ── KPI summary cards ───────────────────────────────────────── */}
            <Grid container spacing={1}>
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
                    <Grid item xs={6} sm={4} md={2} key={card.label}>
                        <Paper variant="outlined" sx={{ py: 1, px: 1.5, borderRadius: 1.5, background: "white", height: "100%" }}>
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
                    </Grid>
                ))}
            </Grid>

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
                <Paper variant="outlined" sx={{ background: "white", borderRadius: 2, p: 1.5 }}>
                    {/* Table toolbar */}
                    <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1} sx={{ pb: 1, mb: 1, borderBottom: "1px solid", borderColor: "divider" }}>
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Typography variant="subtitle2" sx={{ fontWeight: "bold" }}>
                                Plant Schedule Documents
                                {isFetching && (
                                    <Typography component="span" variant="caption" sx={{ ml: 1, color: "text.secondary" }}>
                                        (refreshing…)
                                    </Typography>
                                )}
                            </Typography>
                            {selectedRowPks.length > 0 && (
                                <Button
                                    variant="contained"
                                    size="small"
                                    startIcon={<EditLocationAlt fontSize="small" />}
                                    onClick={handleBulkChangeSite}
                                    sx={{ textTransform: "none", fontWeight: 500 }}
                                >
                                    Change Site ({selectedRowPks.length})
                                </Button>
                            )}
                        </Stack>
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
                    </Stack>

                    {filteredRecords.length === 0 ? (
                        <Box sx={{ py: 6, textAlign: "center" }}>
                            <Typography variant="body2" color="text.secondary">
                                No plant schedule records found. Adjust filters and run the report.
                            </Typography>
                        </Box>
                    ) : (
                        <>
                            <TableContainer>
                                <Table size="small" aria-label="plant schedule table">
                                    <TableHead sx={{ bgcolor: "#f8f9fa" }}>
                                        <TableRow>
                                            {/* Row selection */}
                                            <TableCell padding="checkbox" sx={{ width: 42 }}>
                                                <Checkbox
                                                    size="small"
                                                    indeterminate={somePageSelected}
                                                    checked={allPageSelected}
                                                    onChange={toggleSelectAllPage}
                                                    disabled={selectablePagePks.length === 0}
                                                    inputProps={{ "aria-label": "select all plant schedules on page" }}
                                                />
                                            </TableCell>
                                            {/* Expand toggle */}
                                            <TableCell sx={{ width: 44, p: 0.5 }}>
                                                <Tooltip title="Expand / Collapse all on this page">
                                                    <IconButton size="small" onClick={toggleAllPage}>
                                                        <KeyboardArrowDown fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: "bold" }}>No.</TableCell>
                                            <TableCell sx={{ fontWeight: "bold" }}>Bill Code</TableCell>
                                            <TableCell sx={{ fontWeight: "bold" }}>Customer</TableCell>
                                            <TableCell sx={{ fontWeight: "bold" }}>Product</TableCell>
                                            <TableCell sx={{ fontWeight: "bold" }}>Machine</TableCell>
                                            <TableCell sx={{ fontWeight: "bold" }}>Site</TableCell>
                                            <TableCell sx={{ fontWeight: "bold" }}>Sales Code</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: "bold" }}>Ordered Qty</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: "bold" }}>Produced Qty</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: "bold" }}>Remaining Qty</TableCell>
                                            <TableCell sx={{ fontWeight: "bold" }}>Oper. Date</TableCell>
                                            <TableCell align="center" sx={{ fontWeight: "bold" }}>Status</TableCell>
                                            <TableCell align="center" sx={{ fontWeight: "bold" }}>Schedules</TableCell>
                                            <TableCell align="center" sx={{ fontWeight: "bold" }}>Action</TableCell>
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
                                                        selected={Boolean(item.pk && selectedRowPks.includes(item.pk))}
                                                        sx={{
                                                            backgroundColor: isExpanded ? "action.hover" : "inherit",
                                                            "& > *": { borderBottom: "unset" },
                                                        }}
                                                    >
                                                        {/* Selection checkbox */}
                                                        <TableCell padding="checkbox">
                                                            <Checkbox
                                                                size="small"
                                                                checked={Boolean(item.pk && selectedRowPks.includes(item.pk))}
                                                                disabled={item.status === 2 || !item.pk}
                                                                onClick={(e) => e.stopPropagation()}
                                                                onChange={() => item.pk && toggleSelectRow(item.pk)}
                                                                inputProps={{ "aria-label": `select ${item.pk || "row"}` }}
                                                            />
                                                        </TableCell>

                                                        {/* Expand button */}
                                                        <TableCell sx={{ p: 0.5 }}>
                                                            <IconButton size="small" onClick={() => toggleRow(rowKey)} aria-label="expand row">
                                                                {isExpanded ? <KeyboardArrowUp fontSize="small" /> : <KeyboardArrowDown fontSize="small" />}
                                                            </IconButton>
                                                        </TableCell>

                                                        {/* No. */}
                                                        <TableCell sx={{ fontWeight: 400 }}>{globalIndex + 1}</TableCell>

                                                        {/* Bill Code */}
                                                        <TableCell sx={{ fontWeight: 400, fontFamily: "monospace", fontSize: "0.78rem" }}>
                                                            <HighlightText text={item.pk} query={searchText} />
                                                        </TableCell>

                                                        {/* Customer */}
                                                        <TableCell sx={{ fontWeight: 400 }}>
                                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                                <HighlightText text={item.customerName || item.customerTradeName || "—"} query={searchText} />
                                                            </Typography>
                                                            {item.pk_Customer && (
                                                                <Typography variant="caption" sx={{ color: "text.secondary", fontFamily: "monospace" }}>
                                                                    <HighlightText text={item.pk_Customer} query={searchText} />
                                                                </Typography>
                                                            )}
                                                        </TableCell>

                                                        {/* Product */}
                                                        <TableCell sx={{ fontWeight: 400 }}>
                                                            <Typography variant="body2" sx={{ fontWeight: 400 }}>
                                                                <HighlightText text={item.productName || "—"} query={searchText} />
                                                            </Typography>
                                                            <Typography variant="caption" sx={{ color: "text.secondary" }}>
                                                                <HighlightText text={item.productCode} query={searchText} />
                                                            </Typography>
                                                        </TableCell>

                                                        {/* Machine */}
                                                        <TableCell sx={{ fontWeight: 400 }}>
                                                            <Chip
                                                                size="small"
                                                                label={<HighlightText text={item.machineName || `Machine ${item.machineId}`} query={searchText} />}
                                                                variant="outlined"
                                                                color="primary"
                                                                sx={{ fontWeight: 400 }}
                                                            />
                                                        </TableCell>

                                                        {/* Site */}
                                                        <TableCell sx={{ fontWeight: 400, color: "text.secondary", fontSize: "0.82rem" }}>
                                                            <HighlightText text={item.site || item.lqprojectname1 || "—"} query={searchText} />
                                                        </TableCell>

                                                        {/* Sales Code */}
                                                        <TableCell sx={{ fontWeight: 400, fontFamily: "monospace", fontSize: "0.78rem" }}>
                                                            {item.salesCode ? (
                                                                <Button
                                                                    variant="text"
                                                                    size="small"
                                                                    onClick={() => handleOpenPreview(item.salesCode)}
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
                                                        <TableCell sx={{ fontWeight: 400, fontSize: "0.78rem" }}>
                                                            <HighlightText text={formatDate(item.oper_date)} query={searchText} />
                                                        </TableCell>

                                                        {/* Status */}
                                                        <TableCell align="center">
                                                            <Chip
                                                                size="small"
                                                                label={<HighlightText text={getStatusLabel(item.status)} query={searchText} />}
                                                                color={getStatusColor(item.status)}
                                                                sx={{ fontWeight: 400, height: 20 }}
                                                            />
                                                        </TableCell>

                                                        {/* Schedule count badge */}
                                                        <TableCell align="center">
                                                            {scheduleCount > 0 ? (
                                                                <Chip
                                                                    size="small"
                                                                    label={`${scheduleCount} entry`}
                                                                    color="default"
                                                                    variant="outlined"
                                                                    sx={{ fontWeight: 400 }}
                                                                />
                                                            ) : (
                                                                <Typography variant="caption" color="text.disabled">—</Typography>
                                                            )}
                                                        </TableCell>

                                                        {/* Action */}
                                                        <TableCell align="center" sx={{ p: 0.5, width: 64 }}>
                                                            <Tooltip title="Actions">
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={(e) => handleOpenActionMenu(e, item)}
                                                                    aria-label="actions"
                                                                    aria-controls={actionMenuAnchorEl && actionMenuItem === item ? "plant-schedule-action-menu" : undefined}
                                                                    aria-haspopup="true"
                                                                    sx={{
                                                                        color: "text.secondary",
                                                                        "&:hover": { bgcolor: "action.hover" },
                                                                    }}
                                                                >
                                                                    <MoreVert fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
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

            {/* Row Action (Three-Dot) Menu */}
            <Menu
                id="plant-schedule-action-menu"
                anchorEl={actionMenuAnchorEl}
                open={Boolean(actionMenuAnchorEl)}
                onClose={handleCloseActionMenu}
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                }}
                transformOrigin={{
                    vertical: "top",
                    horizontal: "right",
                }}
                PaperProps={{
                    elevation: 3,
                    sx: {
                        minWidth: 160,
                        borderRadius: 1.5,
                        py: 0.5,
                        boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
                        border: "1px solid",
                        borderColor: "divider",
                    },
                }}
            >
                <MenuItem
                    onClick={() => {
                        if (actionMenuItem) {
                            handlePlantScheduleEdit(actionMenuItem);
                        }
                        handleCloseActionMenu();
                    }}
                    disabled={!canEditSchedule}
                    sx={{
                        py: 1,
                        px: 2,
                        gap: 1.5,
                        fontSize: "0.875rem",
                        color: "text.primary",
                        "&:hover": {
                            bgcolor: "action.hover",
                        },
                    }}
                >
                    <ListItemIcon sx={{ minWidth: "auto", color: "text.secondary" }}>
                        <Edit fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                        primary="Edit"
                        primaryTypographyProps={{
                            fontSize: "0.875rem",
                            fontWeight: 400,
                            color: "text.primary",
                        }}
                    />
                </MenuItem>
                <MenuItem
                    onClick={() => {
                        if (actionMenuItem) {
                            handlePlantScheduleConvert(actionMenuItem);
                        }
                        handleCloseActionMenu();
                    }}
                    disabled={actionMenuItem?.status === 2}
                    sx={{
                        py: 1,
                        px: 2,
                        gap: 1.5,
                        fontSize: "0.875rem",
                        color: "text.primary",
                        "&:hover": {
                            bgcolor: "action.hover",
                        },
                    }}
                >
                    <ListItemIcon sx={{ minWidth: "auto", color: "text.secondary" }}>
                        <PublishedWithChanges fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                        primary="Convert"
                        primaryTypographyProps={{
                            fontSize: "0.875rem",
                            fontWeight: 400,
                            color: "text.primary",
                        }}
                    />
                </MenuItem>
                <MenuItem
                    onClick={() => {
                        if (actionMenuItem) {
                            handlePlantScheduleChangeSite(actionMenuItem);
                        }
                        handleCloseActionMenu();
                    }}
                    disabled={actionMenuItem?.status === 2}
                    sx={{
                        py: 1,
                        px: 2,
                        gap: 1.5,
                        fontSize: "0.875rem",
                        color: "text.primary",
                        "&:hover": {
                            bgcolor: "action.hover",
                        },
                    }}
                >
                    <ListItemIcon sx={{ minWidth: "auto", color: "text.secondary" }}>
                        <EditLocationAlt fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                        primary="Change Site"
                        primaryTypographyProps={{
                            fontSize: "0.875rem",
                            fontWeight: 400,
                            color: "text.primary",
                        }}
                    />
                </MenuItem>
            </Menu>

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
            {/* Conversion Modal */}
            <Modal
                open={openConversionModal}
                onClose={() => setOpenConversionModal(false)}
            >
                <Box
                    sx={{
                        position: 'absolute',
                        left: { xs: 20, sm: 60, md: 100 },
                        width: { xs: 'calc(100% - 40px)', sm: 'calc(100% - 120px)', md: '85%' },
                        maxHeight: '92vh',
                        overflowY: 'auto',
                        bgcolor: 'background.paper',
                        p: 2,
                        pl: 3,
                        pr: { xs: 3, md: 8 },
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 1,
                        top: 10,
                        boxShadow: 24,
                        borderRadius: 1,
                    }}
                >
                    <ScheduleConversionModal
                        schedule={scheduleToConvert}
                        fallbackProducts={plantScheduleProducts}
                        excludeScheduleCode
                        onClose={() => setOpenConversionModal(false)}
                    />
                </Box>
            </Modal>

            {/* Edit Modal */}
            <Modal
                open={openEditForm}
                onClose={() => setOpenEditForm(false)}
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
                        top: 10,
                    }}
                >
                    <ScheduleEditForm
                        editData={scheduleToEdit as IScheduleToEdit}
                        onClose={() => setOpenEditForm(false)}
                        mode="EDIT"
                    />
                </Box>
            </Modal>

            {/* Change Site Modal */}
            <Modal
                open={openChangeSiteModal}
                onClose={() => setOpenChangeSiteModal(false)}
            >
                <Box
                    sx={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: 'calc(100% - 32px)', sm: 560 },
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        bgcolor: 'background.paper',
                        p: 3,
                        boxShadow: 24,
                        borderRadius: 1.5,
                    }}
                >
                    <ChangeSiteModal
                        target={changeSiteTarget}
                        siteOptions={plantSiteOptions}
                        onClose={() => setOpenChangeSiteModal(false)}
                        onSuccess={() => {
                            setSelectedRowPks([]);
                            refetch();
                        }}
                    />
                </Box>
            </Modal>
        </Stack>
    );
}