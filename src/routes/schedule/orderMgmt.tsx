import {
    Close,
    FilterAlt,
    ExpandMore,
    Search,
    FileDownload,
    Timeline as TimelineIcon,
    ViewList,
    ReceiptLong,
    Engineering,
    LocalShipping,
    InfoOutlined,
    RestartAlt,
    Clear,
    ArrowBack,
    LocationOn,
    ArrowRight,
    Launch
} from "@mui/icons-material";
import {
    Box,
    Divider,
    IconButton,
    Stack,
    Typography,
    Paper,
    Drawer,
    Button,
    Grid,
    Autocomplete,
    TextField,
    createFilterOptions,
    useTheme,
    Alert,
    Tabs,
    Tab,
    Tooltip,
    Chip,
    LinearProgress,
    CircularProgress,
    InputAdornment,
    useMediaQuery,
    Dialog
} from "@mui/material";
import { FadingBalls } from "react-cssfx-loading";
import { GridColDef } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../components/common/styledDataGrid";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useContext, useState, useEffect, useMemo } from "react";
import { DateTimePicker } from "@mui/x-date-pickers";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { BranchContext } from "../../components/context/branchContext";
import { useQuery } from "@tanstack/react-query";
import getItems from "../../api/Warehouse/item/getItems";
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import getActiveProductionMachines from "../../api/schedule/getActiveProductionMachines";
import dayjs, { Dayjs } from "dayjs";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);
import React from "react";
import getOrderMgmtReport from "../../api/schedule/getOrderMgmtReport";
import useReactRouterQuery from "../../Utils/hooks/useQuery";
import * as XLSX from "xlsx";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { sampleDocuments } from "../../Utils/sampleDocuments";
import { DrawerHeader } from "../root";
import DocumentPreview3 from "../../components/V/preview/documentPreview3";
import ReadyMixBatchReport from "../../components/common/readyMixBatchReport";
import { Transition } from "../../components/dashboard/userSalesSummary";

interface OrderMgmtProps {
    handleClose?: () => void;
}

interface ApiDelivery {
    order: string | null;
    customer: string;
    customerName: string;
    project: string | null;
    site: string | null;
    product: string | null;
    productName: string | null;
    batchStart: string | null;
    batchEnd: string | null;
    plateNumber: string | null;
    customerPhoneNumber: string | null;
    orderedQuantity: number;
    deliveredQuantity: number;
    producedQuantity: number;
    remainingQuantity: number;
    plant: string | null;
    driver: string | null;
    salesVoucherDefinition?: number,
    deliveryVoucherCode?: string,
    deliveryVoucherDefinition?: number,
}

interface ApiOrder {
    orderNumber: string | null;
    salesDocumentCode: string | null;
    totalOrderedQuantity: number;
    totalProducedQuantity: number;
    totalDeliveredQuantity: number;
    remainingQuantity: number;
    completionPercentage: number;
    deliveryCount: number;
    data: ApiDelivery[];
}

interface ApiCustomerRecord {
    customer: string;
    customerName: string;
    totalOrderedQuantity: number;
    totalProducedQuantity: number;
    totalDeliveredQuantity: number;
    totalRemainingQuantity: number;
    completionPercentage: number;
    orderCount: number;
    deliveryCount: number;
    orders: ApiOrder[];
}

interface GroupedSalesOrder {
    salesDocumentCode: string;
    totalOrderedQuantity: number;
    totalProducedQuantity: number;
    totalDeliveredQuantity: number;
    totalRemainingQuantity: number;
    completionPercentage: number;
    schedules: ApiOrder[];
}

// Custom KPI Card Component with rich gradient accents
interface StatCardProps {
    title: string;
    value: string | number;
    subValue?: string;
    icon: React.ReactNode;
    gradient: string;
    color: string;
}

function StatCard({ title, value, subValue, icon, gradient, color }: StatCardProps) {
    return (
        <Paper
            elevation={0}
            sx={{
                p: 1.8,
                borderRadius: '12px',
                background: '#fff',
                border: '1px solid #eef2f6',
                boxShadow: '0 2px 6px 0 rgba(0, 0, 0, 0.01)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                    transform: 'translateY(-1px)',
                    boxShadow: '0 6px 16px -4px rgba(0, 0, 0, 0.06)',
                    borderColor: '#cbd5e1'
                }
            }}
        >
            <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, mb: 0.4, letterSpacing: '0.3px', textTransform: 'uppercase', fontSize: '0.72rem', display: 'block' }}>
                    {title}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#0f172a', letterSpacing: '-0.3px', fontSize: '1.2rem', lineHeight: 1.2 }}>
                    {value}
                </Typography>
                {subValue && (
                    <Typography variant="caption" sx={{ color: 'text.secondary', mt: 0.4, display: 'block', fontWeight: 500, fontSize: '0.75rem', lineHeight: 1.1 }}>
                        {subValue}
                    </Typography>
                )}
            </Box>
            <Box
                sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '10px',
                    background: gradient,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: color,
                    flexShrink: 0,
                    ml: 1.5,
                    '& svg': { fontSize: '22px' }
                }}
            >
                {icon}
            </Box>
        </Paper>
    );
}

export default function OrderMgmt({ handleClose }: OrderMgmtProps) {
    const query = useReactRouterQuery();
    const providedCustomer = query.get('customer');
    const providedSchedule = query.get('schedule');
    const { smallScreen } = useSmallScreen();
    const navigate = useNavigate();
    const location = useLocation();
    const theme = useTheme();
    const isMdUp = useMediaQuery(theme.breakpoints.up('md'));
    const previlagedDocumentCodes = sampleDocuments?.map((sample: any) => sample?.voucherDef)
    const [documentIdToPreview, setDocumentIdToPreview] = React.useState('')
    const [showDocumentDetail, setShowDocumentDetail] = React.useState(false)
    const handlePreviewClose = () => {
        setShowDocumentDetail(false)
        removePrams('detailOpen')
        removePrams('selectedDocument')
        removePrams('type')
    }
    const [openReadyMixBatchReportModal, setOpenReadyMixBatchReportModal] = React.useState(false)
    const [deliverDocumentCode, setDeliveryDocumentCode] = React.useState('')
    // Filter states
    const [openFilter, setOpenFilter] = useState(false);
    const [product, setProduct] = useState<any>(null);
    const [proudctInputValue, setProductInputValue] = useState('');
    const [customer, setCustomer] = useState<any>(null);
    const [customerInputValue, setCustomerInputValue] = useState('');
    const [machine, setMachine] = useState<any>(null);
    const [machineInputValue, setMachineInputValue] = useState('');
    const [startTime, setStartTime] = useState<Dayjs | null>(null);
    const [endTime, setEndTime] = useState<Dayjs | null>(null);
    const [plateNumber, setPlateNumber] = useState('');
    const [orderNumber, setOrderNumber] = useState('');

    // Active Dashboard View States
    const [activeTab, setActiveTab] = useState<'timeline' | 'grid'>('timeline');
    const [selectedCustomer, setSelectedCustomer] = useState<ApiCustomerRecord | null>(null);
    const [customerSearchText, setCustomerSearchText] = useState('');
    const [mobileViewMode, setMobileViewMode] = useState<'list' | 'detail'>('list');
    const [expandedSchedules, setExpandedSchedules] = useState<Record<string, boolean>>({});

    const { activeBranch } = useContext(BranchContext);
    const [openProduct, setOpenProduct] = useState(false);

    const articleFilterOptions = createFilterOptions({
        stringify: (option: any) => option.ArticleName + option.ArticleCode
    });
    const customerFilterOptions = createFilterOptions({
        stringify: (option: any) => option.name + option.OrganizationCode
    });

    const [searchParams, setSearchParams] = useSearchParams();
    const params = new URLSearchParams(searchParams.toString());

    const addSearchParam = (name: string, value: string) => {
        params.set(name, value);
        setSearchParams(params);
    };

    const removePrams = (name: string) => {
        params.delete(name);
        setSearchParams(params);
    };

    // React Query Hooks
    const { data: products, isLoading: productsLoading } = useQuery({
        queryKey: ['get_Products', activeBranch],
        queryFn: () => getItems({ branch: activeBranch, type: 2 }),
        enabled: openProduct
    });

    const { data: consigneeList } = useQuery({
        queryKey: ['consigneeList'],
        queryFn: () => getConsigneesForDocumentBrowser({ gslType: 6 })
    });

    const { data: productionMachines } = useQuery({
        queryKey: ['get_production_machines'],
        queryFn: () => getActiveProductionMachines(),
    });

    const {
        data: getOrderMgmtReportData,
        isFetching: getOrderMgmtReportLoading,
        isError: getOrderMgmtReportError,
        refetch
    } = useQuery({
        queryKey: ['get_order_mgmt_report', query],
        queryFn: () => getOrderMgmtReport({
            customer: providedCustomer ? providedCustomer : customer ? customer?.OrganizationCode : undefined,
        }),
    });

    // Reset filters
    const handleResetFilters = () => {
        setProduct(null);
        setProductInputValue('');
        setCustomer(null);
        setCustomerInputValue('');
        setMachine(null);
        setMachineInputValue('');
        setStartTime(null);
        setEndTime(null);
        setPlateNumber('');
        setOrderNumber('');
        removePrams('customer');
        refetch();
        setOpenFilter(false);
        toast.success("Filters reset successfully");
    };

    // Client-side search and filtering based on all Drawer criteria
    const filteredData = useMemo(() => {
        if (!getOrderMgmtReportData) return [];

        return (getOrderMgmtReportData as ApiCustomerRecord[]).map(customerRecord => {
            // Filter schedules (orders)
            const filteredOrders = customerRecord.orders.map(order => {
                // Filter delivery records (data)
                const filteredDeliveries = order.data.filter(delivery => {
                    // Product filter
                    if (product && delivery.product !== product.ArticleCode) {
                        return false;
                    }
                    // Order Number / Schedule code filter
                    if (orderNumber &&
                        !order.orderNumber?.toLowerCase().includes(orderNumber.toLowerCase()) &&
                        !order.salesDocumentCode?.toLowerCase().includes(orderNumber.toLowerCase())) {
                        return false;
                    }
                    // Plate number filter
                    if (plateNumber && !delivery.plateNumber?.toLowerCase().includes(plateNumber.toLowerCase())) {
                        return false;
                    }
                    // Date time filter
                    if (startTime || endTime) {
                        const deliveryTime = delivery.batchStart ? dayjs(delivery.batchStart) : null;
                        if (deliveryTime) {
                            if (startTime && deliveryTime.isBefore(startTime)) return false;
                            if (endTime && deliveryTime.isAfter(endTime)) return false;
                        } else {
                            return false; // Skip if date is filtered but batchStart is missing
                        }
                    }
                    return true;
                });

                return {
                    ...order,
                    data: filteredDeliveries
                };
            }).filter(order => {
                // Keep the schedule if it matches delivery filters, or if no delivery filters are active
                const hasDeliveryFilters = product || orderNumber || plateNumber || startTime || endTime;
                if (hasDeliveryFilters) {
                    return order.data.length > 0;
                }
                return true;
            });

            // Adjust totals for the filtered customer
            const totalOrderedQuantity = filteredOrders.reduce((sum, o) => sum + o.totalOrderedQuantity, 0);
            const totalProducedQuantity = filteredOrders.reduce((sum, o) => sum + o.totalProducedQuantity, 0);
            const totalDeliveredQuantity = filteredOrders.reduce((sum, o) => sum + o.totalDeliveredQuantity, 0);
            const totalRemainingQuantity = Math.max(0, totalOrderedQuantity - totalDeliveredQuantity);
            const completionPercentage = totalOrderedQuantity > 0 ? parseFloat(((totalDeliveredQuantity / totalOrderedQuantity) * 100).toFixed(2)) : 0;
            const deliveryCount = filteredOrders.reduce((sum, o) => sum + o.data.length, 0);

            return {
                ...customerRecord,
                orders: filteredOrders,
                totalOrderedQuantity,
                totalProducedQuantity,
                totalDeliveredQuantity,
                totalRemainingQuantity,
                completionPercentage,
                orderCount: filteredOrders.length,
                deliveryCount
            };
        }).filter(customerRecord => {
            // Keep customer if they have schedules matching filters
            const hasActiveFilters = product || orderNumber || plateNumber || startTime || endTime;
            if (hasActiveFilters) {
                return customerRecord.orders.length > 0;
            }
            return true;
        });
    }, [getOrderMgmtReportData, product, orderNumber, plateNumber, startTime, endTime]);

    // Selected customer synchronizer
    useEffect(() => {
        if (filteredData && filteredData.length > 0) {
            if (providedCustomer) {
                const found = filteredData.find(c => c.customer === providedCustomer);
                if (found) {
                    setSelectedCustomer(found);
                } else {
                    setSelectedCustomer(filteredData[0]);
                }
            } else {
                if (selectedCustomer) {
                    const found = filteredData.find(c => c.customer === selectedCustomer.customer);
                    if (found) {
                        setSelectedCustomer(found);
                        return;
                    }
                }
                setSelectedCustomer(filteredData[0]);
            }
        } else {
            setSelectedCustomer(null);
        }
    }, [filteredData, providedCustomer]);

    // Autoselect schedule if highlighted parameter is present
    useEffect(() => {
        if (providedSchedule && selectedCustomer) {
            setExpandedSchedules(prev => ({
                ...prev,
                [providedSchedule]: true
            }));
            setActiveTab('timeline');
        }
    }, [providedSchedule, selectedCustomer]);

    // Grouped schedules by Sales Document Code for selected customer
    const groupedSalesOrders = useMemo(() => {
        if (!selectedCustomer) return [];

        const groupedMap = new Map<string, GroupedSalesOrder>();

        selectedCustomer.orders.forEach(order => {
            const code = order.salesDocumentCode || 'UNKNOWN-SALES-ORDER';
            if (!groupedMap.has(code)) {
                groupedMap.set(code, {
                    salesDocumentCode: code,
                    totalOrderedQuantity: 0,
                    totalProducedQuantity: 0,
                    totalDeliveredQuantity: 0,
                    totalRemainingQuantity: 0,
                    completionPercentage: 0,
                    schedules: []
                });
            }

            const group = groupedMap.get(code)!;
            group.schedules.push(order);
            group.totalOrderedQuantity += order.totalOrderedQuantity || 0;
            group.totalProducedQuantity += order.totalProducedQuantity || 0;
            group.totalDeliveredQuantity += order.totalDeliveredQuantity || 0;
            group.totalRemainingQuantity += order.remainingQuantity || 0;
        });

        groupedMap.forEach(group => {
            if (group.totalOrderedQuantity > 0) {
                group.completionPercentage = parseFloat(
                    ((group.totalDeliveredQuantity / group.totalOrderedQuantity) * 100).toFixed(2)
                );
            }
        });

        return Array.from(groupedMap.values());
    }, [selectedCustomer]);

    // Global counts of currently filtered list
    const globalTotals = useMemo(() => {
        let ordered = 0;
        let produced = 0;
        let delivered = 0;
        let remaining = 0;
        let ordersCount = 0;
        let deliveriesCount = 0;

        filteredData.forEach(r => {
            ordered += r.totalOrderedQuantity || 0;
            produced += r.totalProducedQuantity || 0;
            delivered += r.totalDeliveredQuantity || 0;
            remaining += r.totalRemainingQuantity || 0;
            ordersCount += r.orderCount || 0;
            deliveriesCount += r.deliveryCount || 0;
        });

        const percent = ordered > 0 ? (delivered / ordered) * 100 : 0;

        return {
            ordered,
            produced,
            delivered,
            remaining,
            ordersCount,
            deliveriesCount,
            percent: parseFloat(percent.toFixed(2))
        };
    }, [filteredData]);

    // Active customer-specific or global KPI values
    const activeTotals = useMemo(() => {
        if (selectedCustomer) {
            return {
                ordered: selectedCustomer.totalOrderedQuantity,
                produced: selectedCustomer.totalProducedQuantity,
                delivered: selectedCustomer.totalDeliveredQuantity,
                remaining: selectedCustomer.totalRemainingQuantity,
                ordersCount: selectedCustomer.orderCount,
                deliveriesCount: selectedCustomer.deliveryCount,
                percent: selectedCustomer.completionPercentage
            };
        }
        return globalTotals;
    }, [selectedCustomer, globalTotals]);

    // Search query for customer list
    const filteredCustomerList = useMemo(() => {
        if (!customerSearchText) return filteredData;
        const queryStr = customerSearchText.toLowerCase();
        return filteredData.filter(c =>
            c.customerName.toLowerCase().includes(queryStr) ||
            c.customer.toLowerCase().includes(queryStr)
        );
    }, [filteredData, customerSearchText]);

    // Data grid flat deliveries configuration
    const flattenedDeliveries = useMemo(() => {
        if (!selectedCustomer) return [];

        return selectedCustomer.orders.flatMap((order, orderIdx) =>
            order.data.map((delivery, deliveryIdx) => ({
                ...delivery,
                id: `${selectedCustomer.customer}-${orderIdx}-${deliveryIdx}`,
                salesDocumentCode: order.salesDocumentCode,
                orderNumber: order.orderNumber
            }))
        );
    }, [selectedCustomer]);

    // Excel exports
    const handleExportSelectedToExcel = () => {
        if (!selectedCustomer) return;

        const rows: any[] = [];
        selectedCustomer.orders.forEach(order => {
            order.data.forEach(delivery => {
                rows.push({
                    "Customer Code": selectedCustomer.customer,
                    "Customer Name": selectedCustomer.customerName,
                    "Sales Order": order.salesDocumentCode || "N/A",
                    "Production Schedule": order.orderNumber || "N/A",
                    "Product Code": delivery.product || "N/A",
                    "Product Name": delivery.productName || "N/A",
                    "Plant": delivery.plant || "N/A",
                    "Driver": delivery.driver || "N/A",
                    "Plate Number": delivery.plateNumber || "N/A",
                    "Ordered Qty": delivery.orderedQuantity || 0,
                    "Produced Qty": delivery.producedQuantity || 0,
                    "Delivered Qty": delivery.deliveredQuantity || 0,
                    "Remaining Qty": delivery.remainingQuantity || 0,
                    "Batch Start": delivery.batchStart ? dayjs(delivery.batchStart).format("YYYY-MM-DD HH:mm") : "N/A",
                    "Batch End": delivery.batchEnd ? dayjs(delivery.batchEnd).format("YYYY-MM-DD HH:mm") : "N/A",
                });
            });
        });

        if (rows.length === 0) {
            toast.error("No delivery data available to export");
            return;
        }

        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "History Trace");

        // Auto column width adjustment
        const colWidths = Object.keys(rows[0]).map(key => {
            let max = key.length;
            rows.forEach(row => {
                const len = String(row[key] || '').length;
                if (len > max) max = len;
            });
            return { wch: max + 2 };
        });
        ws['!cols'] = colWidths;

        XLSX.writeFile(wb, `${selectedCustomer.customerName.replace(/\s+/g, '_')}_Production_Trace.xlsx`);
        toast.success("Excel history downloaded successfully!");
    };

    const handleExportAllToExcel = () => {
        if (!filteredData || filteredData.length === 0) {
            toast.error("No data available to export");
            return;
        }

        const rows: any[] = [];
        filteredData.forEach(customerRecord => {
            customerRecord.orders.forEach(order => {
                order.data.forEach(delivery => {
                    rows.push({
                        "Customer Code": customerRecord.customer,
                        "Customer Name": customerRecord.customerName,
                        "Sales Order": order.salesDocumentCode || "N/A",
                        "Production Schedule": order.orderNumber || "N/A",
                        "Product Code": delivery.product || "N/A",
                        "Product Name": delivery.productName || "N/A",
                        "Plant": delivery.plant || "N/A",
                        "Driver": delivery.driver || "N/A",
                        "Plate Number": delivery.plateNumber || "N/A",
                        "Ordered Qty": delivery.orderedQuantity || 0,
                        "Produced Qty": delivery.producedQuantity || 0,
                        "Delivered Qty": delivery.deliveredQuantity || 0,
                        "Remaining Qty": delivery.remainingQuantity || 0,
                        "Batch Start": delivery.batchStart ? dayjs(delivery.batchStart).format("YYYY-MM-DD HH:mm") : "N/A",
                        "Batch End": delivery.batchEnd ? dayjs(delivery.batchEnd).format("YYYY-MM-DD HH:mm") : "N/A",
                    });
                });
            });
        });

        if (rows.length === 0) {
            toast.error("No delivery data available to export");
            return;
        }

        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Combined History Trace");

        const colWidths = Object.keys(rows[0]).map(key => {
            let max = key.length;
            rows.forEach(row => {
                const len = String(row[key] || '').length;
                if (len > max) max = len;
            });
            return { wch: max + 2 };
        });
        ws['!cols'] = colWidths;

        XLSX.writeFile(wb, "Combined_Production_Trace_Report.xlsx");
        toast.success("Combined trace report downloaded successfully!");
    };

    const toggleScheduleExpand = (orderNo: string) => {
        setExpandedSchedules(prev => ({
            ...prev,
            [orderNo]: !prev[orderNo]
        }));
    };

    const columns: GridColDef[] = [
        { field: 'salesDocumentCode', headerName: 'Sales Order', flex: 0.8, valueFormatter: (value) => value || 'N/A' },
        { field: 'orderNumber', headerName: 'Schedule #', flex: 0.8, valueFormatter: (value) => value || 'N/A' },
        { field: 'productName', headerName: 'Product', flex: 1.2, valueFormatter: (value) => value || 'N/A' },
        { field: 'project', headerName: 'Project', flex: 0.7, valueFormatter: (value) => value || 'N/A' },
        { field: 'site', headerName: 'Site', flex: 0.7, valueFormatter: (value) => value || 'N/A' },
        { field: 'orderedQuantity', headerName: 'Order Qty', width: 90, type: 'number' },
        { field: 'producedQuantity', headerName: 'Produced Qty', width: 100, type: 'number' },
        { field: 'deliveredQuantity', headerName: 'Delivered Qty', width: 100, type: 'number' },
        { field: 'remainingQuantity', headerName: 'Remaining Qty', width: 110, type: 'number' },
        { field: 'plant', headerName: 'Plant', flex: 0.5, valueFormatter: (value) => value || 'N/A' },
        { field: 'plateNumber', headerName: 'Plate #', flex: 0.6, valueFormatter: (value) => value || 'N/A' },
        { field: 'driver', headerName: 'Driver', flex: 0.6, valueFormatter: (value) => value || 'N/A' },
        {
            field: 'batchStart',
            headerName: 'Batch Start',
            flex: 0.9,
            renderCell: (params) => params.value ? dayjs(params.value).format("YYYY-MM-DD HH:mm") : 'N/A'
        },
    ];

    const showCustomerDetail = (cust: ApiCustomerRecord) => {
        setSelectedCustomer(cust);
        if (!isMdUp) {
            setMobileViewMode('detail');
        }
    };

    // Filter Badge counts
    const activeFilterCount = useMemo(() => {
        let count = 0;
        if (product) count++;
        if (customer) count++;
        if (machine) count++;
        if (startTime) count++;
        if (endTime) count++;
        if (plateNumber) count++;
        if (orderNumber) count++;
        return count;
    }, [product, customer, machine, startTime, endTime, plateNumber, orderNumber]);

    return (
        <Box sx={{
            height: 'calc(100vh - 80px)',
            backgroundColor: '#f8fafc',
            m: 0,
            p: isMdUp ? 2.5 : 1.5,
            display: 'flex',
            flexDirection: 'column',
            gap: isMdUp ? 2 : 1.2,
            overflow: 'hidden'
        }}>
            {/* Top Navigation Bar */}
            <Paper elevation={0} sx={{
                p: 1.5,
                borderRadius: '12px',
                border: '1px solid #eef2f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#ffffff'
            }}>
                <Stack direction="row" alignItems="center" spacing={1.5}>
                    {!isMdUp && mobileViewMode === 'detail' && (
                        <IconButton onClick={() => setMobileViewMode('list')} size="small" sx={{ p: 0.5 }}>
                            <ArrowBack sx={{ fontSize: 20 }} />
                        </IconButton>
                    )}
                    <Box>
                        <Typography variant="h6" fontWeight="800" sx={{ color: '#0f172a', letterSpacing: '-0.3px', lineHeight: 1.2 }}>
                            Customer Lifecycle Tracing
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500, fontSize: '0.78rem' }}>
                            Sales Orders to Concrete Productions & Deliveries
                        </Typography>
                    </Box>
                </Stack>

                <Stack direction="row" spacing={1.5} alignItems="center">
                    <Tooltip title="Filters">
                        <IconButton
                            onClick={() => setOpenFilter(true)}
                            sx={{
                                border: '1px solid #e2e8f0',
                                borderRadius: '10px',
                                p: 1,
                                backgroundColor: activeFilterCount > 0 ? 'rgba(37, 99, 235, 0.05)' : 'transparent',
                                borderColor: activeFilterCount > 0 ? '#3b82f6' : '#e2e8f0',
                                position: 'relative'
                            }}
                        >
                            <FilterAlt sx={{ color: activeFilterCount > 0 ? '#2563eb' : '#64748b', fontSize: 20 }} />
                            {activeFilterCount > 0 && (
                                <Box sx={{
                                    position: 'absolute',
                                    top: -4,
                                    right: -4,
                                    bgcolor: '#2563eb',
                                    color: 'white',
                                    borderRadius: '50%',
                                    width: 16,
                                    height: 16,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '9px',
                                    fontWeight: 'bold'
                                }}>
                                    {activeFilterCount}
                                </Box>
                            )}
                        </IconButton>
                    </Tooltip>

                    {filteredData.length > 0 && (
                        <Button
                            variant="outlined"
                            startIcon={<FileDownload sx={{ fontSize: 18 }} />}
                            onClick={handleExportAllToExcel}
                            size="medium"
                            sx={{
                                textTransform: 'none',
                                borderRadius: '10px',
                                borderColor: '#cbd5e1',
                                color: '#475569',
                                fontWeight: 600,
                                px: 2,
                                py: 0.65,
                                fontSize: '0.85rem',
                                '&:hover': {
                                    backgroundColor: '#f1f5f9',
                                    borderColor: '#94a3b8'
                                }
                            }}
                        >
                            Export All
                        </Button>
                    )}

                    <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
                    <IconButton
                        sx={{ border: '1px solid #e2e8f0', borderRadius: '10px', p: 1 }}
                        onClick={() => handleClose ? handleClose() : navigate('/schedule')}
                    >
                        <Close sx={{ color: '#64748b', fontSize: 20 }} />
                    </IconButton>
                </Stack>
            </Paper>

            {/* KPI Stat Widgets */}
            <Box sx={{
                display: 'flex',
                gap: 1.5,
                overflowX: 'auto',
                pb: 1,
                '&::-webkit-scrollbar': { display: 'none' },
                msOverflowStyle: 'none',
                scrollbarWidth: 'none',
                width: '100%',
                flexShrink: 0,
                ...(isMdUp ? {
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    overflowX: 'visible',
                    pb: 0
                } : {
                    '& > *': {
                        flex: '0 0 260px'
                    }
                })
            }}>
                <StatCard
                    title={selectedCustomer ? "Volume Ordered (Customer)" : "Total Volume Ordered"}
                    value={`${activeTotals.ordered.toLocaleString()} m³`}
                    subValue={`Across ${activeTotals.ordersCount} Production Schedules`}
                    icon={<ReceiptLong />}
                    gradient="linear-gradient(135deg, rgba(37, 99, 235, 0.08) 0%, rgba(37, 99, 235, 0.15) 100%)"
                    color="#2563eb"
                />
                <StatCard
                    title={selectedCustomer ? "Volume Produced (Customer)" : "Total Volume Produced"}
                    value={`${activeTotals.produced.toLocaleString()} m³`}
                    subValue="Concrete Batched at Plants"
                    icon={<Engineering />}
                    gradient="linear-gradient(135deg, rgba(147, 51, 234, 0.08) 0%, rgba(147, 51, 234, 0.15) 100%)"
                    color="#9333ea"
                />
                <StatCard
                    title={selectedCustomer ? "Volume Delivered (Customer)" : "Total Volume Delivered"}
                    value={`${activeTotals.delivered.toLocaleString()} m³`}
                    subValue={`In ${activeTotals.deliveriesCount} Delivery Tickets`}
                    icon={<LocalShipping />}
                    gradient="linear-gradient(135deg, rgba(22, 163, 74, 0.08) 0%, rgba(22, 163, 74, 0.15) 100%)"
                    color="#16a34a"
                />
                <StatCard
                    title={selectedCustomer ? "Remaining (Customer)" : "Remaining to Deliver"}
                    value={`${activeTotals.remaining.toLocaleString()} m³`}
                    subValue={selectedCustomer ? `Customer completion: ${activeTotals.percent}%` : `Global completion: ${activeTotals.percent}%`}
                    icon={<InfoOutlined />}
                    gradient="linear-gradient(135deg, rgba(234, 88, 12, 0.08) 0%, rgba(234, 88, 12, 0.15) 100%)"
                    color="#ea580c"
                />
            </Box>

            {/* Main Content Workspace */}
            <Box sx={{ flex: 1, display: 'flex', gap: 2, overflow: 'hidden' }}>
                {/* Master Customer List (Left side sidebar) */}
                {(!smallScreen || mobileViewMode === 'list') && (
                    <Paper elevation={0} sx={{
                        width: isMdUp ? 310 : '100%',
                        borderRadius: '12px',
                        border: '1px solid #eef2f6',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        background: '#ffffff'
                    }}>
                        <Box sx={{ p: 1.5, borderBottom: '1px solid #f1f5f9' }}>
                            <TextField
                                fullWidth
                                variant="outlined"
                                placeholder="Search customer..."
                                size="small"
                                value={customerSearchText}
                                onChange={(e) => setCustomerSearchText(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search sx={{ color: 'text.secondary', fontSize: 18 }} />
                                        </InputAdornment>
                                    ),
                                    endAdornment: customerSearchText && (
                                        <InputAdornment position="end">
                                            <IconButton size="small" onClick={() => setCustomerSearchText('')} sx={{ p: 0.2 }}>
                                                <Clear sx={{ fontSize: 16 }} />
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                    sx: { borderRadius: '8px', fontSize: '0.85rem' }
                                }}
                            />
                        </Box>

                        <Box sx={{ flex: 1, overflowY: 'auto', p: 1.5 }}>
                            {getOrderMgmtReportLoading ? (
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                                    <FadingBalls color={theme.palette.primary.main} />
                                    <Typography variant="caption" color="textSecondary">Loading customer records...</Typography>
                                </Box>
                            ) : getOrderMgmtReportError ? (
                                <Alert severity="error" sx={{ m: 1 }}>
                                    Failed to retrieve data.
                                </Alert>
                            ) : filteredCustomerList.length === 0 ? (
                                <Box sx={{ textAlign: 'center', py: 6, px: 2 }}>
                                    <Typography variant="body2" color="text.secondary" fontWeight={500} fontSize="0.85rem">
                                        No customers match your criteria.
                                    </Typography>
                                </Box>
                            ) : (
                                <Stack spacing={1.2}>
                                    {filteredCustomerList.map((cust) => {
                                        const isSelected = selectedCustomer?.customer === cust.customer;
                                        return (
                                            <Box
                                                component={motion.div}
                                                whileHover={{ scale: 1.01 }}
                                                whileTap={{ scale: 0.99 }}
                                                key={cust.customer}
                                                onClick={() => showCustomerDetail(cust)}
                                                sx={{
                                                    p: 1.5,
                                                    borderRadius: '10px',
                                                    cursor: 'pointer',
                                                    border: '1px solid',
                                                    borderColor: isSelected ? '#3b82f6' : '#e2e8f0',
                                                    backgroundColor: isSelected ? 'rgba(59, 130, 246, 0.04)' : '#ffffff',
                                                    transition: 'all 0.2s',
                                                    position: 'relative',
                                                    '&:hover': {
                                                        borderColor: isSelected ? '#3b82f6' : '#cbd5e1',
                                                        backgroundColor: isSelected ? 'rgba(59, 130, 246, 0.04)' : '#f8fafc'
                                                    }
                                                }}
                                            >
                                                {isSelected && (
                                                    <Box sx={{
                                                        position: 'absolute',
                                                        left: 0,
                                                        top: 10,
                                                        bottom: 10,
                                                        width: 4,
                                                        borderRadius: '0 3px 3px 0',
                                                        backgroundColor: '#3b82f6'
                                                    }} />
                                                )}
                                                <Stack spacing={0.8}>
                                                    <Typography variant="body2" fontWeight="700" sx={{ color: '#0f172a', lineHeight: 1.2, fontSize: '0.85rem' }}>
                                                        {cust.customerName}
                                                    </Typography>
                                                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.72rem' }}>
                                                        ID: {cust.customer}
                                                    </Typography>

                                                    <Stack direction="row" spacing={1.2} alignItems="center" sx={{ mt: 0.4 }}>
                                                        <Chip size="small" label={`${cust.orderCount} Sched`} sx={{ fontSize: '10px', height: '20px', fontWeight: 600, bgcolor: '#f1f5f9', color: '#475569' }} />
                                                        <Chip size="small" label={`${cust.deliveryCount} Deliv`} sx={{ fontSize: '10px', height: '20px', fontWeight: 600, bgcolor: '#f1f5f9', color: '#475569' }} />
                                                        <Typography variant="caption" fontWeight="700" color="#16a34a" sx={{ ml: 'auto', fontSize: '0.78rem' }}>
                                                            {cust.completionPercentage}%
                                                        </Typography>
                                                    </Stack>
                                                    <LinearProgress
                                                        variant="determinate"
                                                        value={cust.completionPercentage}
                                                        sx={{
                                                            height: 5,
                                                            borderRadius: 2.5,
                                                            bgcolor: '#e2e8f0',
                                                            '& .MuiLinearProgress-bar': {
                                                                bgcolor: cust.completionPercentage >= 100 ? '#10b981' : '#3b82f6'
                                                            }
                                                        }}
                                                    />
                                                </Stack>
                                            </Box>
                                        );
                                    })}
                                </Stack>
                            )}
                        </Box>
                    </Paper>
                )}

                {/* Detail Tracing Dashboard (Right side) */}
                {(!smallScreen || mobileViewMode === 'detail') && (
                    <Paper elevation={0} sx={{
                        flex: 1,
                        borderRadius: '12px',
                        border: '1px solid #eef2f6',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        background: '#ffffff'
                    }}>
                        {!selectedCustomer ? (
                            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 4 }}>
                                <TimelineIcon sx={{ fontSize: 50, color: 'text.secondary', opacity: 0.3, mb: 1.5 }} />
                                <Typography variant="subtitle1" fontWeight="700" color="text.secondary">
                                    No Customer Selected
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, textAlign: 'center', maxWidth: 360 }}>
                                    Please select a customer from the sidebar on the left or change filters to view their lifecycle history.
                                </Typography>
                            </Box>
                        ) : (
                            <>
                                {/* Selected Customer Header Banner */}
                                <Box sx={{ p: 1.8, borderBottom: '1px solid #f1f5f9', background: 'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)' }}>
                                    <Grid container spacing={1.5} alignItems="center" justifyContent="space-between">
                                        <Grid item xs={12} sm={8}>
                                            <Stack spacing={0.4}>
                                                <Stack direction="row" spacing={1.5} alignItems="center">
                                                    <Typography variant="h6" sx={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
                                                        {selectedCustomer.customerName}
                                                    </Typography>
                                                    <Chip
                                                        label={selectedCustomer.customer}
                                                        size="small"
                                                        sx={{ fontWeight: 600, fontSize: '0.75rem', height: 20, bgcolor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}
                                                    />
                                                </Stack>
                                                <Stack direction="row" spacing={2.5} sx={{ mt: 0.4 }}>
                                                    <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', fontWeight: 500, fontSize: '0.78rem' }}>
                                                        <ReceiptLong sx={{ fontSize: 16 }} /> {selectedCustomer.orderCount} Production Orders
                                                    </Typography>
                                                    <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', fontWeight: 500, fontSize: '0.78rem' }}>
                                                        <LocalShipping sx={{ fontSize: 16 }} /> {selectedCustomer.deliveryCount} Completed Deliveries
                                                    </Typography>
                                                </Stack>
                                            </Stack>
                                        </Grid>

                                        <Grid item xs={12} sm={4} sx={{ display: 'flex', justifyContent: { xs: 'flex-start', sm: 'flex-end' }, gap: 1.5 }}>
                                            <Button
                                                variant="contained"
                                                color="success"
                                                size="medium"
                                                startIcon={<FileDownload sx={{ fontSize: 16 }} />}
                                                onClick={handleExportSelectedToExcel}
                                                sx={{
                                                    textTransform: 'none',
                                                    borderRadius: '10px',
                                                    boxShadow: 'none',
                                                    fontWeight: 600,
                                                    fontSize: '0.85rem',
                                                    py: 0.65,
                                                    px: 2,
                                                    bgcolor: '#10b981',
                                                    '&:hover': { bgcolor: '#059669', boxShadow: 'none' }
                                                }}
                                            >
                                                Export History
                                            </Button>
                                        </Grid>
                                    </Grid>

                                    {/* Tabs Navigation */}
                                    <Box sx={{ mt: 1.8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        {/* <Tabs
                                            value={activeTab}
                                            onChange={(_, val) => setActiveTab(val)}
                                            sx={{
                                                minHeight: 38,
                                                '& .MuiTab-root': {
                                                    textTransform: 'none',
                                                    fontWeight: 700,
                                                    fontSize: '0.85rem',
                                                    minHeight: 38,
                                                    px: 2,
                                                    borderRadius: '8px 8px 0 0',
                                                    color: '#64748b',
                                                    '&.Mui-selected': { color: '#2563eb' }
                                                },
                                                '& .MuiTabs-indicator': {
                                                    height: 3,
                                                    borderRadius: '3px 3px 0 0',
                                                    bgcolor: '#2563eb'
                                                }
                                            }}
                                        >
                                            <Tab value="timeline" icon={<TimelineIcon sx={{ fontSize: 18 }} />} iconPosition="start" label="Visual Lifecycle Flow" />
                                            <Tab value="grid" icon={<ViewList sx={{ fontSize: 18 }} />} iconPosition="start" label="Structured Grid Logs" />
                                        </Tabs> */}
                                        <div />
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: 220 }}>
                                            <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                                                Progress:
                                            </Typography>
                                            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <LinearProgress
                                                    variant="determinate"
                                                    value={selectedCustomer.completionPercentage}
                                                    sx={{
                                                        flex: 1,
                                                        height: 8,
                                                        borderRadius: 4,
                                                        bgcolor: '#e2e8f0',
                                                        '& .MuiLinearProgress-bar': {
                                                            bgcolor: selectedCustomer.completionPercentage >= 100 ? '#10b981' : '#3b82f6',
                                                            borderRadius: 4
                                                        }
                                                    }}
                                                />
                                                <Typography variant="caption" sx={{ fontWeight: 800, fontSize: '0.78rem', color: '#0f172a', minWidth: 35, textAlign: 'right' }}>
                                                    {Math.floor(selectedCustomer.completionPercentage)}%
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Box>

                                {/* Tab Contents Panel */}
                                <Box sx={{ flex: 1, overflowY: 'auto', p: isMdUp ? 2.5 : 1, bgcolor: activeTab === 'timeline' ? '#f8fafc' : '#ffffff' }}>
                                    {activeTab === 'timeline' ? (
                                        <Stack spacing={3} sx={{ position: 'relative', pl: isMdUp ? 1.5 : 0.5 }}>
                                            {
                                                groupedSalesOrders.map((soGroup, soIdx) => {
                                                    const voucherDef = soGroup?.schedules?.at(0)?.data?.at(0)?.salesVoucherDefinition
                                                    return (
                                                        <Box key={soGroup.salesDocumentCode} sx={{ position: 'relative' }}>
                                                            {/* Vertical link connector for Sales Order */}
                                                            {soIdx < groupedSalesOrders.length - 1 && (
                                                                <Box sx={{
                                                                    position: 'absolute',
                                                                    left: 17,
                                                                    top: 40,
                                                                    bottom: -30,
                                                                    width: 2,
                                                                    borderLeft: '2px dashed #cbd5e1',
                                                                    zIndex: 1
                                                                }} />
                                                            )}

                                                            {/* Sales Order Node */}
                                                            <Stack direction="row" spacing={2} alignItems="flex-start" sx={{ zIndex: 2, position: 'relative' }}>
                                                                <Box sx={{
                                                                    width: 36,
                                                                    height: 36,
                                                                    borderRadius: '50%',
                                                                    bgcolor: '#eff6ff',
                                                                    border: '2px solid #bfdbfe',
                                                                    color: '#1d4ed8',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    boxShadow: '0 2px 5px rgba(0, 0, 0, 0.05)',
                                                                    flexShrink: 0
                                                                }}>
                                                                    <ReceiptLong sx={{ fontSize: 18 }} />
                                                                </Box>

                                                                <Paper elevation={0} sx={{
                                                                    flex: 1,
                                                                    p: 1.8,
                                                                    borderRadius: '10px',
                                                                    border: '1px solid #cbd5e1',
                                                                    borderLeft: '4px solid #2563eb', // Clean Blue border indicator
                                                                    background: '#ffffff',
                                                                    boxShadow: '0 2px 8px 0 rgba(0,0,0,0.02)'
                                                                }}>
                                                                    <Grid container spacing={2} alignItems="center">
                                                                        <Grid item xs={12} sm={6}>
                                                                            <Stack direction="row" alignItems="center" spacing={0.8}>
                                                                                <Typography variant="caption" sx={{ color: '#2563eb', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.72rem' }}>
                                                                                    Customer Sales Order
                                                                                </Typography>
                                                                                <Tooltip title="View Reference Report">
                                                                                    <IconButton
                                                                                        size="small"
                                                                                        onClick={() => navigate(`/reports/reference?d1=106&d2=131&document=${soGroup.salesDocumentCode}`, { state: { from: location.pathname } })}
                                                                                        sx={{ p: 0.2, color: '#2563eb' }}
                                                                                    >
                                                                                        <Launch sx={{ fontSize: 13 }} />
                                                                                    </IconButton>
                                                                                </Tooltip>
                                                                            </Stack>
                                                                            <Typography
                                                                                variant="subtitle1"
                                                                                fontWeight="700"
                                                                                sx={{ color: '#1e293b', mt: 0.2, fontSize: '0.95rem', textDecoration: 'underline', cursor: 'pointer' }}
                                                                                onClick={() => {
                                                                                    if (previlagedDocumentCodes?.includes(String(voucherDef))) {
                                                                                        setDocumentIdToPreview(String(voucherDef))
                                                                                        setShowDocumentDetail(true)
                                                                                        addSearchParam('detailOpen', 'true')
                                                                                        addSearchParam('selectedDocument', soGroup.salesDocumentCode)
                                                                                        addSearchParam('type', 'L')
                                                                                    }
                                                                                }}
                                                                            >
                                                                                {
                                                                                    soGroup.salesDocumentCode
                                                                                }
                                                                            </Typography>
                                                                        </Grid>
                                                                        <Grid item xs={12} sm={6}>
                                                                            <Stack spacing={0.5} sx={{ alignItems: { sm: 'flex-end' } }}>
                                                                                <Typography variant="body2" fontWeight="700" sx={{ color: '#334155', fontSize: '0.85rem' }}>
                                                                                    Ordered: {soGroup.totalOrderedQuantity.toLocaleString()} m³
                                                                                </Typography>
                                                                                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.75rem' }}>
                                                                                    Delivered: {soGroup.totalDeliveredQuantity.toLocaleString()} m³ • Remaining: {(soGroup.totalOrderedQuantity - soGroup.totalDeliveredQuantity).toLocaleString()} m³ • Completion: {soGroup.completionPercentage}%
                                                                                </Typography>
                                                                                <Box sx={{ width: '100%', maxWidth: 180, mt: 0.3 }}>
                                                                                    <LinearProgress
                                                                                        variant="determinate"
                                                                                        value={soGroup.completionPercentage}
                                                                                        sx={{
                                                                                            height: 5,
                                                                                            borderRadius: 2.5,
                                                                                            bgcolor: '#e2e8f0',
                                                                                            '& .MuiLinearProgress-bar': { bgcolor: '#2563eb' }
                                                                                        }}
                                                                                    />
                                                                                </Box>
                                                                            </Stack>
                                                                        </Grid>
                                                                    </Grid>
                                                                </Paper>
                                                            </Stack>

                                                            {/* Production Schedules under this Sales Order */}
                                                            <Stack spacing={2} sx={{ mt: 2, pl: isMdUp ? 5 : 2.5, position: 'relative' }}>
                                                                {soGroup.schedules.map((schedule) => {
                                                                    const isScheduleHighlighted = schedule.orderNumber === providedSchedule;
                                                                    const isExpanded = !!expandedSchedules[schedule.orderNumber || ''];
                                                                    const sampleDeliv = schedule.data[0];

                                                                    return (
                                                                        <Box key={schedule.orderNumber} sx={{ position: 'relative' }}>
                                                                            {/* Connector lines to deliveries */}
                                                                            {isExpanded && schedule.data.length > 0 && (
                                                                                <Box sx={{
                                                                                    position: 'absolute',
                                                                                    left: 16,
                                                                                    top: 40,
                                                                                    bottom: 0,
                                                                                    width: 2,
                                                                                    borderLeft: '2px dashed #cbd5e1',
                                                                                    zIndex: 1
                                                                                }} />
                                                                            )}

                                                                            <Stack direction="row" spacing={2} alignItems="flex-start" sx={{ zIndex: 2, position: 'relative' }}>
                                                                                <Box sx={{
                                                                                    width: 32,
                                                                                    height: 32,
                                                                                    borderRadius: '50%',
                                                                                    bgcolor: '#f1f5f9',
                                                                                    border: '2px solid #cbd5e1',
                                                                                    color: '#475569',
                                                                                    display: 'flex',
                                                                                    alignItems: 'center',
                                                                                    justifyContent: 'center',
                                                                                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                                                                                    flexShrink: 0,
                                                                                    mt: 0.2
                                                                                }}>
                                                                                    <Engineering sx={{ fontSize: 16 }} />
                                                                                </Box>

                                                                                <Paper
                                                                                    elevation={0}
                                                                                    component={motion.div}
                                                                                    animate={isScheduleHighlighted ? { scale: [1, 1.01, 1] } : {}}
                                                                                    transition={{ repeat: Infinity, duration: 2 }}
                                                                                    sx={{
                                                                                        flex: 1,
                                                                                        p: 1.5,
                                                                                        borderRadius: '10px',
                                                                                        border: '1px solid #cbd5e1',
                                                                                        borderLeft: '4px solid #6366f1', // Indigo indicator
                                                                                        background: '#ffffff',
                                                                                        boxShadow: isScheduleHighlighted ? '0 0 10px rgba(99, 102, 241, 0.15)' : '0 1px 4px 0 rgba(0, 0, 0, 0.01)'
                                                                                    }}
                                                                                >
                                                                                    <Grid container spacing={2} alignItems="center">
                                                                                        <Grid item xs={12} sm={7}>
                                                                                            <Stack direction="row" alignItems="center" spacing={1}>
                                                                                                <Typography variant="caption" sx={{ color: '#6366f1', fontWeight: 800, fontSize: '0.72rem' }}>
                                                                                                    Production Schedule
                                                                                                </Typography>
                                                                                                {isScheduleHighlighted && (
                                                                                                    <Chip label="Selected" size="small" color="secondary" sx={{ height: 16, fontSize: '9px', fontWeight: 700 }} />
                                                                                                )}
                                                                                            </Stack>
                                                                                            <Typography variant="body1" fontWeight="700" sx={{ color: '#0f172a', mt: 0.2, fontSize: '0.9rem' }}>
                                                                                                {schedule.orderNumber}
                                                                                            </Typography>
                                                                                            {sampleDeliv && (
                                                                                                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500, mt: 0.2, display: 'flex', alignItems: 'center', gap: 0.5, fontSize: '0.75rem' }}>
                                                                                                    <LocationOn sx={{ fontSize: 14, color: '#64748b' }} /> {sampleDeliv.project || 'General Project'} / {sampleDeliv.site || 'Main Site'}
                                                                                                </Typography>
                                                                                            )}
                                                                                            {sampleDeliv?.productName && (
                                                                                                <Typography variant="caption" display="block" sx={{ color: 'text.secondary', fontWeight: 500, mt: 0.2, fontSize: '0.75rem' }}>
                                                                                                    Product: <strong>{sampleDeliv.productName}</strong>
                                                                                                </Typography>
                                                                                            )}
                                                                                        </Grid>

                                                                                        <Grid item xs={12} sm={5}>
                                                                                            <Stack spacing={0.8} sx={{ alignItems: { sm: 'flex-end' } }}>
                                                                                                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.75rem' }}>
                                                                                                    Scheduled: <strong>{(schedule.data?.[0]?.orderedQuantity ?? 0).toLocaleString()} m³</strong> • Delivered: <strong>{schedule.totalDeliveredQuantity.toLocaleString()} m³</strong> • Remaining: <strong>{schedule.remainingQuantity.toLocaleString()} m³</strong>
                                                                                                </Typography>
                                                                                                <Button
                                                                                                    size="small"
                                                                                                    variant="text"
                                                                                                    endIcon={<ExpandMore sx={{ fontSize: 16, transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />}
                                                                                                    onClick={() => toggleScheduleExpand(schedule.orderNumber || '')}
                                                                                                    sx={{
                                                                                                        textTransform: 'none',
                                                                                                        fontWeight: 700,
                                                                                                        fontSize: '0.75rem',
                                                                                                        py: 0.2,
                                                                                                        color: '#6366f1',
                                                                                                        '&:hover': { backgroundColor: 'rgba(99, 102, 241, 0.05)' }
                                                                                                    }}
                                                                                                >
                                                                                                    {schedule.data.length} Deliveries Note Logs
                                                                                                </Button>
                                                                                            </Stack>
                                                                                        </Grid>
                                                                                    </Grid>
                                                                                </Paper>
                                                                            </Stack>

                                                                            {/* Delivery tickets (collapsible list) */}
                                                                            <AnimatePresence>
                                                                                {isExpanded && schedule.data.length > 0 && (
                                                                                    <Box
                                                                                        component={motion.div}
                                                                                        initial={{ opacity: 0, height: 0 }}
                                                                                        animate={{ opacity: 1, height: 'auto' }}
                                                                                        exit={{ opacity: 0, height: 0 }}
                                                                                        sx={{ overflow: 'hidden', pl: isMdUp ? 5 : 2.5, mt: 1.5 }}
                                                                                    >
                                                                                        <Stack spacing={1.5}>
                                                                                            {schedule.data.map((delivery, dIdx) => (
                                                                                                <Stack
                                                                                                    direction="row"
                                                                                                    spacing={2} key={dIdx}
                                                                                                    alignItems="center"
                                                                                                    sx={{ cursor: 'pointer' }}
                                                                                                    onDoubleClick={() => {
                                                                                                        if (previlagedDocumentCodes?.includes(String(delivery?.deliveryVoucherDefinition))) {
                                                                                                            setDocumentIdToPreview(String(delivery?.deliveryVoucherDefinition))
                                                                                                            setShowDocumentDetail(true)
                                                                                                            addSearchParam('detailOpen', 'true')
                                                                                                            addSearchParam('selectedDocument', delivery?.deliveryVoucherCode || '')
                                                                                                            addSearchParam('type', 'L')
                                                                                                        }
                                                                                                    }}
                                                                                                >
                                                                                                    <Box sx={{
                                                                                                        width: 10,
                                                                                                        height: 10,
                                                                                                        borderRadius: '50%',
                                                                                                        bgcolor: '#10b981',
                                                                                                        border: '2px solid #ffffff',
                                                                                                        boxShadow: '0 0 0 2px #bbf7d0',
                                                                                                        zIndex: 2,
                                                                                                        flexShrink: 0
                                                                                                    }} />

                                                                                                    <Paper elevation={0} sx={{
                                                                                                        flex: 1,
                                                                                                        p: 1.2,
                                                                                                        borderRadius: '8px',
                                                                                                        border: '1px solid #cbd5e1',
                                                                                                        borderLeft: '4px solid #10b981', // Success green border
                                                                                                        background: '#ffffff',
                                                                                                        display: 'flex',
                                                                                                        flexWrap: 'wrap',
                                                                                                        alignItems: 'center',
                                                                                                        justifyContent: 'space-between',
                                                                                                        gap: 2
                                                                                                    }}>
                                                                                                        <Stack direction="row" alignItems="center" spacing={1.5}>
                                                                                                            <LocalShipping sx={{ color: '#16a34a', fontSize: 16 }} />
                                                                                                            <Box>
                                                                                                                <Typography variant="body2" fontWeight="700" sx={{ color: '#1e293b', fontSize: '0.82rem' }}>
                                                                                                                    Truck: {delivery.plateNumber || 'N/A'}
                                                                                                                </Typography>
                                                                                                                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: '0.72rem', display: 'block' }}>
                                                                                                                    Driver: {delivery.driver || 'N/A'} • Plant: {delivery.plant || 'N/A'}
                                                                                                                </Typography>
                                                                                                            </Box>
                                                                                                        </Stack>

                                                                                                        <Stack direction="row" alignItems="center" spacing={2} sx={{ ml: 'auto' }}>
                                                                                                            {delivery.batchStart && (
                                                                                                                <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500, fontSize: '0.72rem' }}>
                                                                                                                    Batch: {dayjs.utc(delivery.batchStart).format("YYYY/MM/DD")} : {dayjs.utc(delivery.batchStart).format("HH:mm")}{delivery.batchEnd ? ` - ${dayjs.utc(delivery.batchEnd).format("HH:mm")}` : ''}
                                                                                                                </Typography>
                                                                                                            )}
                                                                                                            <Chip
                                                                                                                label={`${delivery.deliveredQuantity} m³`}
                                                                                                                size="small"
                                                                                                                color="success"
                                                                                                                sx={{ fontWeight: 800, fontSize: '10px', height: 20, bgcolor: '#10b981', color: '#ffffff' }}
                                                                                                            />
                                                                                                            {
                                                                                                                delivery.deliveryVoucherCode && (
                                                                                                                    <Tooltip title="Ready Mix Batch Report">
                                                                                                                        <IconButton onClick={() => {
                                                                                                                            setDeliveryDocumentCode(delivery.deliveryVoucherCode || '')
                                                                                                                            setOpenReadyMixBatchReportModal(true)
                                                                                                                        }}>
                                                                                                                            <ArrowRight />
                                                                                                                        </IconButton>
                                                                                                                    </Tooltip>
                                                                                                                )
                                                                                                            }
                                                                                                        </Stack>
                                                                                                    </Paper>
                                                                                                </Stack>
                                                                                            ))}
                                                                                        </Stack>
                                                                                    </Box>
                                                                                )}
                                                                            </AnimatePresence>
                                                                        </Box>
                                                                    );
                                                                })}
                                                            </Stack>
                                                        </Box>
                                                    )
                                                })

                                            }
                                        </Stack>
                                    ) : (
                                        // Grid Structured View
                                        <Box sx={{ width: '100%', height: 'calc(100vh - 280px)' }}>
                                            <StyledDataGrid
                                                rows={flattenedDeliveries}
                                                columns={columns}
                                                getRowClassName={(params) => params.row.orderNumber === providedSchedule ? 'row-style--highlighted' : ''}
                                                density="compact"
                                                disableRowSelectionOnClick
                                                hideFooter
                                                autoHeight
                                                sx={{
                                                    border: 'none',
                                                    '& .row-style--highlighted': {
                                                        bgcolor: 'rgba(168, 85, 247, 0.08)',
                                                        '&:hover': {
                                                            bgcolor: 'rgba(168, 85, 247, 0.12)',
                                                        }
                                                    }
                                                }}
                                            />
                                        </Box>
                                    )}
                                </Box>
                            </>
                        )}
                    </Paper>
                )}
            </Box>

            {/* Right-anchored Filter Drawer */}
            <Drawer anchor="right" open={openFilter} onClose={() => setOpenFilter(false)} sx={{ zIndex: 1300 }}>
                <Box sx={{ width: { xs: '100vw', sm: 400 }, height: '100%', display: 'flex', flexDirection: 'column' }}>
                    {/* Drawer Header */}
                    <Box sx={{ p: 2, borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
                        <Stack spacing={0.4}>
                            <Typography variant="subtitle1" fontWeight="800" sx={{ color: '#0f172a' }}>
                                Filter & Trace Logs
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500, fontSize: '0.78rem' }}>
                                Refine lifecycle history results
                            </Typography>
                        </Stack>
                        <IconButton onClick={() => setOpenFilter(false)} sx={{ border: '1px solid #e2e8f0', borderRadius: '10px', p: 0.6 }}>
                            <Close sx={{ fontSize: 20 }} />
                        </IconButton>
                    </Box>

                    {/* Drawer Fields */}
                    <Box sx={{ flex: 1, overflowY: 'auto', p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        {/* Customer Autocomplete */}
                        <Autocomplete
                            options={consigneeList || []}
                            renderInput={(params) => <TextField {...params} size="small" label="Customer Entity" placeholder="Type customer code..." />}
                            value={customer}
                            inputValue={customerInputValue}
                            onInputChange={(_, val) => setCustomerInputValue(val)}
                            filterOptions={customerFilterOptions}
                            onChange={(_, val) => {
                                removePrams('customer');
                                setCustomer(val);
                                if (val?.OrganizationCode) {
                                    addSearchParam('customer', val.OrganizationCode);
                                }
                            }}
                            getOptionLabel={(option: any) => `${option.OrganizationCode || ''}`}
                            renderOption={(props, option, { inputValue }) => {
                                const nameMatches = match(option.name, inputValue, { insideWords: true });
                                const nameParts = parse(option.name, nameMatches);
                                const codeMatches = match(option.OrganizationCode, inputValue, { insideWords: true });
                                const codeParts = parse(option.OrganizationCode, codeMatches);
                                return (
                                    <Box component="li" sx={{ display: 'flex', flexDirection: 'column', py: 0.8 }} {...props}>
                                        <Typography variant="body2" fontWeight="700" fontSize="0.85rem">
                                            {nameParts.map((part, idx) => (
                                                <span key={idx} style={{ color: part.highlight ? theme.palette.primary.main : 'inherit' }}>
                                                    {part.text}
                                                </span>
                                            ))}
                                        </Typography>
                                        <Typography variant="caption" color="textSecondary" fontSize="0.72rem">
                                            {codeParts.map((part, idx) => (
                                                <span key={idx} style={{ color: part.highlight ? theme.palette.primary.main : 'inherit' }}>
                                                    {part.text}
                                                </span>
                                            ))}
                                        </Typography>
                                    </Box>
                                );
                            }}
                        />

                        {/* Product Autocomplete */}
                        <Autocomplete
                            options={products || []}
                            renderInput={(params) => <TextField {...params} size="small" label="Concrete Product" placeholder="Select concrete item..." />}
                            open={openProduct}
                            loading={productsLoading}
                            onOpen={() => setOpenProduct(true)}
                            onClose={() => setOpenProduct(false)}
                            value={product}
                            inputValue={proudctInputValue}
                            onInputChange={(_, val) => setProductInputValue(val)}
                            filterOptions={articleFilterOptions}
                            onChange={(_, val) => setProduct(val)}
                            getOptionLabel={(option: any) => `${option.ArticleName}`}
                            renderOption={(props, option, { inputValue }) => {
                                const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
                                const nameParts = parse(option.ArticleName, nameMatches);
                                const codeMatches = match(option.ArticleCode, inputValue, { insideWords: true });
                                const codeParts = parse(option.ArticleCode, codeMatches);
                                return (
                                    <Box component="li" sx={{ display: "flex", justifyContent: 'space-between', width: '100%' }} {...props}>
                                        <Typography variant="caption" fontWeight="600" sx={{ flexGrow: 1, fontSize: '0.85rem' }}>
                                            {nameParts.map((part, idx) => (
                                                <span key={idx} style={{ color: part.highlight ? theme.palette.primary.main : 'inherit' }}>
                                                    {part.text}
                                                </span>
                                            ))}
                                        </Typography>
                                        <Typography variant="caption" color="textSecondary" sx={{ ml: 2, fontSize: '0.72rem' }}>
                                            {codeParts.map((part, idx) => (
                                                <span key={idx} style={{ color: part.highlight ? theme.palette.primary.main : 'inherit' }}>
                                                    {part.text}
                                                </span>
                                            ))}
                                        </Typography>
                                    </Box>
                                );
                            }}
                        />

                        {/* Machine Autocomplete */}
                        <Autocomplete
                            options={productionMachines || []}
                            renderInput={(params) => <TextField {...params} size="small" label="Production Machine" placeholder="Select batching machine..." />}
                            getOptionLabel={(option: any) => `${option?.name || ''}`}
                            value={machine}
                            inputValue={machineInputValue}
                            onInputChange={(_, val) => setMachineInputValue(val)}
                            isOptionEqualToValue={(option, val) => option?.id === val?.id}
                            onChange={(_, val) => setMachine(val)}
                        />

                        {/* Dates */}
                        <DateTimePicker
                            label="Batch Start Date & Time"
                            value={startTime}
                            onChange={(val) => setStartTime(val)}
                            slotProps={{ textField: { size: 'small', fullWidth: true } }}
                        />

                        <DateTimePicker
                            label="Batch End Date & Time"
                            value={endTime}
                            onChange={(val) => setEndTime(val)}
                            slotProps={{ textField: { size: 'small', fullWidth: true } }}
                        />

                        {/* Order Number Textbox */}
                        <TextField
                            label="Sales Order / Schedule #"
                            placeholder="e.g. CSVM... or PRS..."
                            value={orderNumber}
                            onChange={(e) => setOrderNumber(e.target.value)}
                            size="small"
                        />

                        {/* Plate Number Textbox */}
                        <TextField
                            label="Truck Plate Number"
                            placeholder="e.g. 3-A34952"
                            value={plateNumber}
                            onChange={(e) => setPlateNumber(e.target.value)}
                            size="small"
                        />
                    </Box>

                    {/* Drawer Footer Actions */}
                    <Box sx={{ p: 2, borderTop: '1px solid #f1f5f9', bgcolor: '#f8fafc', display: 'flex', gap: 2 }}>
                        <Button
                            variant="outlined"
                            color="inherit"
                            fullWidth
                            startIcon={<RestartAlt />}
                            onClick={handleResetFilters}
                            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, fontSize: '0.85rem' }}
                        >
                            Reset
                        </Button>
                        <Button
                            variant="contained"
                            fullWidth
                            onClick={() => {
                                refetch();
                                setOpenFilter(false);
                            }}
                            sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 700, fontSize: '0.85rem', boxShadow: 'none', '&:hover': { boxShadow: 'none' } }}
                        >
                            Apply Filters
                        </Button>
                    </Box>
                </Box>
            </Drawer>
            <Drawer
                anchor="right"
                open={showDocumentDetail}
                onClose={handlePreviewClose}
            >
                <DrawerHeader />
                <DocumentPreview3
                    handlePreviewClose={handlePreviewClose}
                    origin={'reference'}
                    type={'L'}
                    providedDocumentDef={documentIdToPreview}
                />

            </Drawer>
            <Dialog
                fullScreen
                open={openReadyMixBatchReportModal}
                onClose={() => setOpenReadyMixBatchReportModal(false)}
                TransitionComponent={Transition}
            >
                <ReadyMixBatchReport
                    documentCode={deliverDocumentCode}
                    onClose={() => setOpenReadyMixBatchReportModal(false)}
                />
            </Dialog>
        </Box>
    );
}
