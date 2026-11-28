
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import WorkIcon from '@mui/icons-material/WorkOutlineOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import CorporateFareOutlinedIcon from '@mui/icons-material/CorporateFareOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import DashboardIcon from '@mui/icons-material/DashboardOutlined';
import GroupsIcon from '@mui/icons-material/GroupsOutlined';
import WarehouseIcon from '@mui/icons-material/WarehouseOutlined';
import { groupedDocuments } from './sampleDocuments';
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined';
import { Tooltip } from '@mui/material';
import ViewListOutlinedIcon from '@mui/icons-material/ViewListOutlined';
import GradingIcon from '@mui/icons-material/GradingOutlined';
import CategoryIcon from '@mui/icons-material/Category';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import FastfoodIcon from '@mui/icons-material/Fastfood';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { CalendarMonth, Diversity1, PunchClock, DeviceHub, PointOfSale, ReceiptLong, AccessTime, ListAlt, SafetyCheck, Rule, Restaurant as RestaurantIcon, TableRestaurant as TableIcon, Newspaper, Receipt, LocalShipping, Fingerprint, Scale, Summarize, Public, MoreTime, AlarmOn, WorkHistory, AddTask, GroupWork, WavingHand, Article, Diversity3, Factory, Tv, LocationCity, Domain, DomainAdd, AddHomeWork } from '@mui/icons-material';
const access = JSON.parse(localStorage.getItem('access') as string)
const hasStockReportAccess = access?.find((acc: any) => acc.description === 'Stock Management Report')
const hasDocumentReportAccess = access?.find((acc: any) => acc.description === 'Voucher Report')
const hasCountPrevilage = access?.find((acc: any) => acc.description === 'Item Stock Balance Tab')
const userDocuments = JSON.parse(localStorage.getItem('userDocuments') as string)
const orderEanbled = userDocuments?.find((d: any) => d?.voucherDefinition === '102')
const deliveryEanbled = userDocuments?.find((d: any) => d?.voucherDefinition === '131')
const proformaEnabled = userDocuments?.find((d: any) => d?.voucherDefinition === '103')
const salesEnabled = userDocuments?.find((d: any) => d?.voucherDefinition === '106')
const hasItemGeneralTab = access?.find((acc: any) => acc.description === 'Item General Tab')
const hasSupplierGeneralAccess = access?.find((acc: any) => acc.description === 'Supplier General Tab')
const hasCustomerGeneralAccess = access?.find((acc: any) => acc.description === 'Customer General Tab')
const hasTenantGeneralAccess = access?.find((acc: any) => acc.description === 'Tenant Access')
const hasEmployeeGeneralAccess = access?.find((acc: any) => acc.description === 'Employee General Tab')
const hasCategoryAccess = access?.find((acc: any) => acc.description === 'Item Category')
const hasProductGeneralTab = access?.find((acc: any) => acc.description === 'Product General Tab')
const hasProductCategoryAccess = access?.find((acc: any) => acc.description === 'Product Category')
const hasRmsDeviceAccess = access?.find((acc: any) => acc.description === 'RMS Device')
const hasOrderPrinterDeviceAccess = access?.find((acc: any) => acc.description === 'Order Printer')
const hasKdsDeviceAccess = true
const hasRestaurantTableMgmtAccess = access?.find((acc: any) => acc.description === 'Table Management')
const hasHrSessionAccess = access?.find((acc: any) => acc.description === 'Session')
const hasHrItemsAccess = access?.find((acc: any) => acc.description === 'Hr Items')
const hasHrShiftAccess = access?.find((acc: any) => acc.description === 'Shift')
const hasHrRulesAccess = access?.find((acc: any) => acc.description === 'Hr Rules')
const hasAttendanceLogAccess = access?.find((acc: any) => acc.description === 'Attendance Log')
const hasAttendanceAnalysisSummaryAccess = access?.find((acc: any) => acc.description === 'Attendance Analysis Detail')
const hasAttendanceAnalysisAccess = access?.find((acc: any) => acc.description === 'Attendance Analysis Summary')
const hasAttendanceMachineAccess = access?.find((acc: any) => acc.description === 'Attendance Machine')
const hasWeighBridgeAccess = access?.find((acc: any) => acc.description === 'Weigh Bridge')
const canMantainItem = access?.find((acc: any) => acc.description === 'Item Balance')
const canMantainProduct = access?.find((acc: any) => acc.description === 'Product Balance')
const canMantainProperty = access?.find((acc: any) => acc.description === 'New Property')
const hasPropertyAccess = access?.find((acc: any) => acc.description === 'Property Access')
const canMantainPropertyCategory = access?.find((acc: any) => acc.description === 'Property Category')
const canMantainTenant = access?.find((acc: any) => acc.description === 'New Tenant')
const hasScheduleAccess = access?.find((acc: any) => acc.description === 'Service General Tab')
const sideNavs = [
    {
        description: "Dashboard",
        icon: <Tooltip placement='right' title="Dashboard"><DashboardIcon fontSize='small' color='inherit' /></Tooltip>,
        path: '/',
        children: [],
        name: 'dashboard',
        dataToPass: null,
        hidden: false
    },
    {
        description: "Common Masters",
        icon: <Tooltip placement='right' title="Common Masters"><Public fontSize='small' color='inherit' /></Tooltip>,
        path: '*',
        name: 'common_masters',
        dataToPass: null,
        hidden: !(hasCategoryAccess || hasItemGeneralTab),
        children: [
            {
                description: "UOM",
                icon: <Tooltip placement='right' title="item"><Scale fontSize='small' color='inherit' /></Tooltip>,
                path: '/uom',
                name: 'uom',
                hidden: false,
                dataToPass: null,
            },
        ]
    },
    {
        description: "Warehouse",
        icon: <Tooltip placement='right' title="Warehouse"><WarehouseIcon fontSize='small' color='inherit' /></Tooltip>,
        path: '*',
        name: 'warehouse',
        dataToPass: null,
        hidden: !(hasCategoryAccess || hasItemGeneralTab),
        children: [
            {
                description: "Items",
                icon: <Tooltip placement='right' title="item"><Inventory2OutlinedIcon fontSize='small' color='inherit' /></Tooltip>,
                path: '/items',
                name: 'item',
                hidden: !hasItemGeneralTab,
                dataToPass: null,
                addNewPath: `/items/newItem`,
                hasNewPrevilage: canMantainItem,
            },
            {
                description: "Category",
                icon: <Tooltip placement='right' title="Category"><CategoryIcon fontSize='small' color='inherit' /></Tooltip>,
                path: 'items/category',
                name: 'item_category',
                hidden: !hasCategoryAccess,
                dataToPass: null,

            },
            {
                description: "Sets",
                icon: <Tooltip placement='right' title="Sets"><GroupWork fontSize='small' color='inherit' /></Tooltip>,
                path: 'sets',
                name: 'sets',
                hidden: !hasCategoryAccess,
                dataToPass: null,
                addNewPath: `/sets/newSet`,
                hasNewPrevilage: canMantainProduct,
            },

            {
                description: "Set Category",
                icon: <Tooltip placement='right' title="Category"><CategoryIcon fontSize='small' color='inherit' /></Tooltip>,
                path: 'set/category',
                name: 'set_category',
                hiddelsen: false,
                dataToPass: null,

            },
        ]
    },
    {
        description: 'Property',
        icon: <Tooltip placement='right' title="Properties"><LocationCity fontSize='small' color='inherit' /></Tooltip>,
        path: '*',
        name: 'property',
        dataToPass: null,
        hidden: !(hasPropertyAccess || canMantainPropertyCategory),
        children: [
            {
                description: "Properties",
                icon: <Tooltip placement='right' title="Properties"><Domain fontSize='small' color='inherit' /></Tooltip>,
                path: 'properties',
                name: 'properties',
                hidden: !hasPropertyAccess,
                dataToPass: null,
                addNewPath: `/properties/newProperty`,
                hasNewPrevilage: canMantainProperty,
            },
            {
                description: "Category",
                icon: <Tooltip placement='right' title="property categories"><DomainAdd fontSize='small' color='inherit' /></Tooltip>,
                path: 'properties/category',
                name: 'properties',
                hidden: !canMantainPropertyCategory,
                dataToPass: null,
            }
        ]
    },
    {
        description: "Production",
        icon: <Tooltip placement='right' title="Production"><Factory fontSize='small' color='inherit' /></Tooltip>,
        path: '*',
        name: 'production',
        dataToPass: null,
        hidden: !(hasProductCategoryAccess || hasProductGeneralTab),
        children: [
            {
                description: "Products",
                icon: <Tooltip placement='right' title="Products"><Inventory2OutlinedIcon fontSize='small' color='inherit' /></Tooltip>,
                path: '/products',
                name: 'products',
                dataToPass: null,
                hidden: !hasProductGeneralTab,
                addNewPath: `/products/newProduct`,
                hasNewPrevilage: canMantainProduct,
            },
            {
                description: "Category",
                icon: <Tooltip placement='right' title="Category"><CategoryIcon fontSize='small' color='inherit' /></Tooltip>,
                path: '/products/category',
                name: 'product_category',
                hidden: !hasProductCategoryAccess,
                dataToPass: null,

            }
        ]
    },
    {
        description: "Device",
        icon: <Tooltip placement='right' title="Device"><DeviceHub fontSize='small' color='inherit' /></Tooltip>,
        path: '*',
        name: 'device',
        dataToPass: null,
        hidden: !(hasRmsDeviceAccess || hasOrderPrinterDeviceAccess),
        children: [
            {
                description: "RMS Device",
                icon: <Tooltip placement='right' title="RMS Device"><PointOfSale fontSize='small' color='inherit' /></Tooltip>,
                path: '/device/rms',
                name: 'rms_device',
                dataToPass: null,
                hidden: !hasRmsDeviceAccess,
            },
            {
                description: "Order Printer",
                icon: <Tooltip placement='right' title="Order Printer"><ReceiptLong fontSize='small' color='inherit' /></Tooltip>,
                path: '/device/order-printer',
                name: 'order_printer',
                hidden: !hasOrderPrinterDeviceAccess,
                dataToPass: null,
            },
            {
                description: "KDS",
                icon: <Tooltip placement='right' title="KDS"><Tv fontSize='small' color='inherit' /></Tooltip>,
                path: '/device/kds',
                name: 'kds',
                hidden: !hasKdsDeviceAccess,
                dataToPass: null,
            },
            {
                description: "Attendance Machine",
                icon: <Tooltip placement='right' title="Attendance Machine"><Fingerprint fontSize='small' color='inherit' /></Tooltip>,
                path: '/device/attendance-machine',
                name: 'attendance_machine',
                hidden: !hasAttendanceMachineAccess,
                dataToPass: null,
            }
        ]
    },
    {
        description: "Restaurant Setup",
        icon: <Tooltip placement='right' title="Restaurant"><RestaurantIcon fontSize='small' color='inherit' /></Tooltip>,
        path: '*',
        name: 'restaurant',
        dataToPass: null,
        hidden: !(hasRestaurantTableMgmtAccess),
        children: [
            {
                description: "Table Management",
                icon: <Tooltip placement='right' title="Table Management"><TableIcon fontSize='small' color='inherit' /></Tooltip>,
                path: '/restaurant/tables',
                name: 'restaurant_tables',
                hidden: !hasRestaurantTableMgmtAccess,
                dataToPass: null,
            },
        ]
    },
    {
        description: "Hr Setup",
        icon: <Tooltip placement='right' title="Hr setup"><Diversity1 fontSize='small' color='inherit' /></Tooltip>,
        path: '*',
        name: 'hr_setup',
        dataToPass: null,
        hidden: !(hasHrSessionAccess || hasHrItemsAccess || hasHrShiftAccess || hasHrRulesAccess || hasAttendanceLogAccess || hasAttendanceAnalysisSummaryAccess || hasAttendanceAnalysisAccess),
        // hiddend:false,
        children: [
            {
                description: "Hr Items",
                icon: <Tooltip placement='right' title="Hr Items"><Diversity3 fontSize='small' color='inherit' /></Tooltip>,
                path: '/hr/hrItems',
                name: 'hr_items',
                dataToPass: null,
                hidden: !hasHrItemsAccess,
            },
            {
                description: "Session",
                icon: <Tooltip placement='right' title="Session"><PunchClock fontSize='small' color='inherit' /></Tooltip>,
                path: '/hr/session',
                name: 'session',
                dataToPass: null,
                hidden: !hasHrSessionAccess,
            },
            {
                description: "Shift",
                icon: <Tooltip placement='right' title="Shift"><CalendarMonth fontSize='small' color='inherit' /></Tooltip>,
                path: '/hr/shift',
                name: 'shift',
                hidden: !hasHrShiftAccess,
                dataToPass: null,
            },
            {
                description: "Hr Rules",
                icon: <Tooltip placement='right' title="Shift"><Rule fontSize='small' color='inherit' /></Tooltip>,
                path: '/hr/hrRules',
                name: 'hr_rules',
                hidden: !hasHrRulesAccess,
                // hidden:false,
                dataToPass: null,
            },
            {
                description: "Attendance Sheet",
                icon: <Tooltip placement='right' title="attendacne sheet"><ListAlt fontSize='small' color='inherit' /></Tooltip>,
                path: '*',
                name: 'attendanceSheet',
                hidden: !(hasAttendanceLogAccess || hasAttendanceAnalysisSummaryAccess || hasAttendanceAnalysisAccess),
                // hidden:false,
                dataToPass: null,
                children: [
                    {
                        description: "Attendance Log",
                        icon: <Tooltip placement='right' title="Log"><AccessTime fontSize='small' color='inherit' /></Tooltip>,
                        path: '/hr/attendance/attendanceLog',
                        name: 'attendanceLog',
                        hidden: !hasAttendanceLogAccess,
                        // hidden:false,
                        dataToPass: null,
                        hasNewPrevilage: false,
                    },
                    {
                        description: "Analysis Detail",
                        icon: <Tooltip placement='right' title="Log"><SafetyCheck fontSize='small' color='inherit' /></Tooltip>,
                        path: '/hr/attendance/attendanceAnalysis',
                        name: 'attendanceAnalysis',
                        hidden: !hasAttendanceAnalysisAccess,
                        // hidden:false,
                        dataToPass: null,
                        hasNewPrevilage: false,
                    },
                    {
                        description: "Analysis Summary",
                        icon: <Tooltip placement='right' title="Summary"><Summarize fontSize='small' color='inherit' /></Tooltip>,
                        path: '/hr/attendance/attendanceAnalysisSummary',
                        name: 'attendanceAnalysisSummary',
                        hidden: !hasAttendanceAnalysisSummaryAccess,
                        // hidden:false,
                        dataToPass: null,
                    },
                    // {
                    //     description: "Leave",
                    //     icon: <Tooltip placement='right' title="Leave"><WavingHand fontSize='small' color='inherit' /></Tooltip>,
                    //     path: '*',
                    //     name: 'leave',
                    //     hidden: false,
                    //     dataToPass: null,
                    //     children: [
                    //         {
                    //             description: "Leave Definition",
                    //             icon: <Tooltip placement='right' title="Leave Definition"><Article fontSize='small' color='inherit' /></Tooltip>,
                    //             path: "/hr/attendance/leave/leaveDefinition",
                    //             name: "leave definition",
                    //             hidden: false,
                    //             dataToPass: null,
                    //         },
                    //         {
                    //             description: "Leave Request",
                    //             icon: <Tooltip placement='right' title="Leave Request"><Article fontSize='small' color='inherit' /></Tooltip>,
                    //             path: "/hr/attendance/leave/leaveRequest",
                    //             name: "leave request",
                    //             hidden: false,
                    //             dataToPass: null,
                    //         },

                    //     ]
                    // },
                    {
                        description: "Overtime",
                        icon: <Tooltip placement='right' title="Overtime"><MoreTime fontSize='small' color='inherit' /></Tooltip>,
                        path: '*',
                        name: 'ot',
                        hidden: false,
                        dataToPass: null,
                        children: [
                            {
                                description: "Ot Managment",
                                icon: <Tooltip placement='right' title="Ot Mgmt"><AlarmOn fontSize='small' color='inherit' /></Tooltip>,
                                path: "/hr/attendance/ot/mgmt",
                                name: "ot managment",
                                hidden: false,
                                dataToPass: null,
                            },
                            // {
                            //     description: "Ot Approval",
                            //     icon: <Tooltip placement='right' title="Ot Report"><AddTask fontSize='small' color='inherit' /></Tooltip>,
                            //     path: "/hr/attendance/ot/approval",
                            //     name: "ot approval",
                            //     hidden: false,
                            //     dataToPass: null,
                            // },
                            {
                                description: "Ot Report",
                                icon: <Tooltip placement='right' title="Ot Report"><WorkHistory fontSize='small' color='inherit' /></Tooltip>,
                                path: "/hr/attendance/ot/report",
                                name: "ot report",
                                hidden: false,
                                dataToPass: null,
                            }
                        ]
                    }

                ]
            },

        ]
    },

    {
        description: "Consignees",
        icon: <Tooltip placement='right' title="Consignees"><AssignmentIndOutlinedIcon fontSize='small' color='inherit' /></Tooltip>,
        path: '*',
        name: 'consignee',
        dataToPass: null,
        hidden: !(hasEmployeeGeneralAccess || hasCustomerGeneralAccess || hasSupplierGeneralAccess),
        children: [
            {
                description: "Suppliers",
                icon: <Tooltip placement='right' title="supplier"><CorporateFareOutlinedIcon fontSize='small' color='inherit' /></Tooltip>,
                path: '/suppliers',
                name: 'supplier',
                hidden: !hasSupplierGeneralAccess,
                dataToPass: null,
                addNewPath: '/suppliers/new',
                hasNewPrevilage: true,
            },
            {
                description: "Customers",
                icon: <Tooltip placement='right' title="customer"><GroupsIcon fontSize='small' color='inherit' /></Tooltip>,
                path: '/customers',
                name: 'customer',
                hidden: !hasCustomerGeneralAccess,
                dataToPass: null,
                addNewPath: '/customers/new',
                hasNewPrevilage: true,
            },
            {
                description: "Employees",
                icon: <Tooltip placement='right' title="Employees"><BadgeOutlinedIcon fontSize='small' color='inherit' /></Tooltip>,
                path: '/employees',
                name: 'employees',
                hidden: !hasEmployeeGeneralAccess,
                dataToPass: null,
                addNewPath: `/employees/new`,
                hasNewPrevilage: true,
            },
            {
                description: "Tenants",
                icon: <Tooltip placement='right' title="Tenants"><AddHomeWork fontSize='small' color='inherit' /></Tooltip>,
                path: '/tenants',
                name: 'tenants',
                hidden: !hasTenantGeneralAccess,
                dataToPass: null,
                addNewPath: `/tenants/new`,
                hasNewPrevilage: canMantainTenant,
            },
        ]
    },
    {
        description: proformaEnabled?.name,
        icon: <Tooltip title="Proforma "><Newspaper fontSize='small' color='inherit' /></Tooltip>,
        path: `/document/${proformaEnabled?.name?.replace(/\s/g, '-')}/view?dateCriteria=${proformaEnabled?.documentFilterCriteria?.toLowerCase() || 'showall'}&type=${proformaEnabled?.isLineitem ? 'L' : 'NL'}`,
        name: proformaEnabled?.name,
        children: [],
        hidden: !proformaEnabled,
        hasNewPrevilage: proformaEnabled?.ActivityDefn?.map((ad: any) => ad?.objectstateCode)?.includes('OSD000000043'),
        addNewPath: `/document/${proformaEnabled?.name?.replace(/\s/g, '-')}/new`,
    },
    {
        description: salesEnabled?.name,
        icon: <Tooltip title="Sales"><Receipt fontSize='small' color='inherit' /></Tooltip>,
        path: `/document/${salesEnabled?.name?.replace(/\s/g, '-')}/view?dateCriteria=${salesEnabled?.documentFilterCriteria?.toLowerCase() || 'daily'}&type=${salesEnabled?.isLineitem ? 'L' : 'NL'}`,
        name: salesEnabled?.name,
        children: [],
        hidden: !salesEnabled,
        hasNewPrevilage: salesEnabled?.ActivityDefn?.map((ad: any) => ad?.objectstateCode)?.includes('OSD000000043'),
        addNewPath: `/document/${salesEnabled?.name?.replace(/\s/g, '-')}/new`,
    },
    {
        description: deliveryEanbled?.name,
        icon: <Tooltip title="Delivery"><LocalShipping fontSize='small' color='inherit' /></Tooltip>,
        path: `/document/${deliveryEanbled?.name?.replace(/\s/g, '-')}/view?dateCriteria=${deliveryEanbled?.documentFilterCriteria?.toLowerCase() || 'daily'}&type=${deliveryEanbled?.isLineitem ? 'L' : 'NL'}`,
        name: deliveryEanbled?.name,
        children: [],
        hidden: !deliveryEanbled,
        hasNewPrevilage: deliveryEanbled?.ActivityDefn?.map((ad: any) => ad?.objectstateCode)?.includes('OSD000000043'),
        addNewPath: `/document/${deliveryEanbled?.name?.replace(/\s/g, '-')}/new`,
    },
    {
        description: 'Weigh Bridge',
        icon: <Tooltip title="Weigh Bridge"><Scale fontSize='small' color='inherit' /></Tooltip>,
        path: '/weightBridge',
        name: "Weigh Bridge",
        children: [],
        hidden: !hasWeighBridgeAccess,
        hasNewPrevilage: false
    },

    {
        description: "Document Center",
        icon: <Tooltip placement='right' title="document"><WorkIcon fontSize='small' color='inherit' /></Tooltip>,
        path: '*',
        name: 'document',
        dataToPass: null,
        hidden: !(groupedDocuments?.length > 0),
        children: groupedDocuments?.map((module: any) => (
            {
                description: module?.moduleDescription,
                path: '*',
                name: module?.module,
                dataToPass: null,
                hidden: false,
                children: module?.documents?.map((sv: any, index: number) => (
                    {
                        description: sv.name,
                        path: `/document/${sv?.name?.replace(/\s/g, '-')}/view?dateCriteria=${sv?.documentFilterCriteria?.toLowerCase() || 'daily'}&type=${sv?.isLineitem ? 'L' : 'NL'}`,
                        addNewPath: sv?.isLineitem ? `/document/${sv.name?.replace(/\s/g, '-')}/new` : `/document/${sv.name?.replace(/\s/g, '-')}/newNL`,
                        name: sv.name,
                        hidden: false,
                        dataToPass: sv.voucherDef,
                        hasNewPrevilage: sv?.vouch11erDefinition === '109' ? false : sv?.ActivityDefn?.map((ad: any) => ad?.objectstateCode)?.includes("OSD000000043"),
                    }
                ))
            }
        )
        )
    },
    {
        description: orderEanbled?.name,
        icon: <Tooltip title="Orders"><GradingIcon fontSize='small' color='inherit' /></Tooltip>,
        path: '/orders',
        name: orderEanbled?.name,
        children: [],
        hidden: !orderEanbled
    },
    {
        description: "Reports",
        icon: <Tooltip placement='right' title="report"><AssessmentOutlinedIcon fontSize='small' color='inherit' /></Tooltip>,
        path: '/reports',
        name: 'report2',
        dataToPass: null,
        hidden: !hasStockReportAccess && !hasDocumentReportAccess,
    },
    {
        description: "Inventory Count",
        icon: <Tooltip placement='right' title="Inventory Count"><ViewListOutlinedIcon fontSize='small' color='inherit' /></Tooltip>,
        path: '/count',
        children: [],
        name: 'count',
        hidden: !hasCountPrevilage,
        dataToPass: null,
    },
    {
        description: "Production Schedule",
        icon: <Tooltip placement='right' title="Production Schedule"><ScheduleIcon fontSize='small' color='inherit' /></Tooltip>,
        path: '/schedule',
        children: [],
        name: 'schedule',
        hidden: !hasScheduleAccess,
        dataToPass: null,
    },
]
export const userAcceses = {
    hasItemGeneralTab,
    hasProductCategoryAccess,
    hasAttendanceAnalysisAccess,
    hasStockReportAccess,
    hasDocumentReportAccess,
    hasCountPrevilage,
    hasAttendanceAnalysisSummaryAccess,
    hasAttendanceLogAccess,
    hasEmployeeGeneralAccess,
    hasCustomerGeneralAccess,
    hasSupplierGeneralAccess,
    hasProductGeneralTab,
    hasAttendanceMachineAccess,
    hasCategoryAccess,
    hasHrRulesAccess,
    hasRmsDeviceAccess,
    hasOrderPrinterDeviceAccess,
    hasHrSessionAccess,
    hasHrShiftAccess,
    hasRestaurantTableMgmtAccess,
    hasScheduleAccess

}
export default sideNavs