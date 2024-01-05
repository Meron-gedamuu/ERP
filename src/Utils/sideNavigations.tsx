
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
        icon:<Tooltip placement='right' title="Dashboard"><DashboardIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'/',
        children:[],
        name:'dashboard'
    },
    {
        description:"Warehouse",
        icon:<Tooltip placement='right' title="Warehouse"><WarehouseIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'*',
        name:'warehouse',
        children:[
            {
                description:"Item",
                icon:<Tooltip placement='right' title="item"><InventoryIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/items?activeTab=category',
                name:'item',
                hidden:false
            },
            {
                description:"Store",
                icon:<Tooltip placement='right' title="store"><StoreIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/stores',
                name:'store',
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
        icon:<Tooltip placement='right' title="Consignees"><AssignmentIndIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'*',
        name:'consignee',
        children:[
            {
                description:"Suppliers",
                icon:<Tooltip placement='right' title="supplier"><CorporateFareIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/suppliers',
                name:'supplier',
                hidden:false
            },
            {
                description:"Customers",
                icon:<Tooltip placement='right' title="customer"><GroupsIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/customers',
                name:'customer',
                hidden:false
            },
            {
                description:"Employees",
                icon:<Tooltip placement='right' title="employee"><BadgeIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/employee',
                name:'employee',
                hidden:false
            },
        ]
    },
    
    {
        description:"Documents",
        icon:<Tooltip placement='right' title="document"><WorkIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'*',
        name:'document',
        children:sampleDocuments.map(sv=>(
            {
                description:sv.name,
                icon:<Tooltip placement='right' title={sv.name}><ReceiptIcon fontSize='small' color='inherit'/></Tooltip>,
                path:`/d/${sv.voucherDef}/view`,
                name:sv.name,
                hidden:false
            }
        )
        )
    },
    {
        description:"Reports",
        icon:<Tooltip placement='right' title="report"><AssessmentIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'*',
        name:'report',
        children:[
            {
                description:"Stock Reports",
                icon:<Tooltip placement='right' title="Stock Report"><SummarizeIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/stockReports?type=stockBalance',
                name:'stockReport',
                hidden:!Boolean(hasStockReportAccess)
            },
            {
                description:"Document Reports",
                icon:<Tooltip placement='right' title="Document Report"><TableChartIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/documentReports',
                name:'documentReport',
                hidden:!Boolean(hasDocumentReportAccess)
            },
        ],
    },
    {
        description:"Inventory Count",
        icon:(color:boolean)=>(<Tooltip title="Inventory Count"><GridOnIcon color={color?'primary':'inherit'}/></Tooltip>),
        path:'/count',
        children:[],
        name:'count'
    }
]
export default sideNavs