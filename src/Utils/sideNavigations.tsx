
import StoreIcon from '@mui/icons-material/Store';
import InventoryIcon from '@mui/icons-material/Inventory';
import WorkIcon from '@mui/icons-material/Work';
import AssessmentIcon from '@mui/icons-material/Assessment';
import CorporateFareIcon from '@mui/icons-material/CorporateFare';
import BadgeIcon from '@mui/icons-material/Badge';
import DashboardIcon from '@mui/icons-material/Dashboard';
import GroupsIcon from '@mui/icons-material/Groups';
import ReceiptIcon from '@mui/icons-material/Receipt';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import { sampleDocuments } from './sampleDocuments';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import { Tooltip } from '@mui/material';
import SummarizeIcon from '@mui/icons-material/Summarize';
import TableChartIcon from '@mui/icons-material/TableChart';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import GridOnIcon from '@mui/icons-material/GridOn';
const access = JSON.parse(localStorage.getItem('access') as string)
const hasStockReportAccess = access?.find((acc:any)=>acc.description === 'Voucher Report')
const hasDocumentReportAccess = access?.find((acc:any)=>acc.description === 'Stock Management Report')
const sideNavs = [
    {
        description:"Dashboard",
        icon:<Tooltip title="Dashboard"><DashboardIcon color='inherit'/></Tooltip>,
        path:'/',
        children:[],
        name:'dashboard'
    },
    {
        description:"Warehouse",
        icon:<Tooltip title="Warehouse"><WarehouseIcon color='inherit'/></Tooltip>,
        path:'*',
        name:'warehouse',
        children:[
            {
                description:"Item",
                icon:<Tooltip title="item"><InventoryIcon color='inherit'/></Tooltip>,
                path:'/items?activeTab=category',
                name:'item',
                hidden:false
            },
            {
                description:"Period",
                icon:<Tooltip title="period"><CalendarMonthIcon color='inherit'/></Tooltip>,
                path:'/period',
                name:'period',
                hidden:false
            },
            // {
            //     description:"Store",
            //     icon:<Tooltip title="store"><StoreIcon color='inherit'/></Tooltip>,
            //     path:'/stores',
            //     name:'store',
            //     hidden:false
            // },

        ]
    },
    {
        description:"Consignees",
        icon:<Tooltip title="Consignees"><AssignmentIndIcon color='inherit'/></Tooltip>,
        path:'*',
        name:'consignee',
        children:[
            {
                description:"Suppliers",
                icon:<Tooltip title="supplier"><CorporateFareIcon color='inherit'/></Tooltip>,
                path:'/suppliers',
                name:'supplier',
                hidden:false
            },
            {
                description:"Customers",
                icon:<Tooltip title="customer"><GroupsIcon color='inherit'/></Tooltip>,
                path:'/customers',
                name:'customer',
                hidden:false
            },
            {
                description:"Employees",
                icon:<Tooltip title="employee"><BadgeIcon color='inherit'/></Tooltip>,
                path:'/employee',
                name:'employee',
                hidden:false
            },
        ]
    },
    
    {
        description:"Documents",
        icon:<Tooltip title="document"><WorkIcon color='inherit'/></Tooltip>,
        path:'*',
        name:'document',
        children:sampleDocuments.map(sv=>(
            {
                description:sv.name,
                icon:<Tooltip title={sv.name}><ReceiptIcon color='inherit'/></Tooltip>,
                path:`/d/${sv.voucherDef}/view`,
                name:sv.name,
                hidden:false
            }
        )
        )
    },
    {
        description:"Reports",
        icon:<Tooltip title="report"><AssessmentIcon color='inherit'/></Tooltip>,
        path:'*',
        name:'report',
        children:[
            {
                description:"Stock Reports",
                icon:<Tooltip title="Stock Report"><SummarizeIcon color='inherit'/></Tooltip>,
                path:'/stockReports?type=stockBalance',
                name:'stockReport',
                hidden:!Boolean(hasStockReportAccess)
            },
            {
                description:"Document Reports",
                icon:<Tooltip title="Document Report"><TableChartIcon color='inherit'/></Tooltip>,
                path:'/documentReports',
                name:'documentReport',
                hidden:!Boolean(hasDocumentReportAccess)
            },
        ],
    },
    {
        description:"Inventory Count",
        icon:<Tooltip title="Inventory Count"><GridOnIcon color='inherit'/></Tooltip>,
        path:'/count',
        children:[],
        name:'count'
    }
]
export default sideNavs