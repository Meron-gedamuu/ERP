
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
        icon:(color:boolean)=>(<Tooltip title="Dashboard"><DashboardIcon color={color?'primary':'inherit'}/></Tooltip>),
        path:'/',
        children:[],
        name:'dashboard'
    },
    {
        description:"Warehouse",
        icon:(color:boolean)=>(<Tooltip title="Warehouse"><WarehouseIcon color={color?'primary':'inherit'}/></Tooltip>),
        path:'*',
        name:'warehouse',
        children:[
            {
                description:"Item",
                icon:(color:boolean)=>(<Tooltip title="Item"><InventoryIcon color={color?'primary':'inherit'}/></Tooltip>),
                path:'/items?activeTab=category',
                name:'item',
                hidden:false
            },
            {
                description:"Period",
                icon:(color:boolean)=>(<Tooltip title="Period"><CalendarMonthIcon color={color?'primary':'inherit'}/></Tooltip>),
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
        icon:(color:boolean)=>(<Tooltip title="Consignees"><AssignmentIndIcon color={color?'primary':'inherit'}/></Tooltip>),
        path:'*',
        name:'consignee',
        children:[
            {
                description:"Suppliers",
                icon:(color:boolean)=>(<Tooltip title="supplier"><CorporateFareIcon color={color?'primary':'inherit'}/></Tooltip>),
                path:'/suppliers',
                name:'supplier',
                hidden:false
            },
            {
                description:"Customers",
                icon:(color:boolean)=>(<Tooltip title="Customers"><GroupsIcon color={color?'primary':'inherit'}/></Tooltip>),
                path:'/customers',
                name:'customer',
                hidden:false
            },
            {
                description:"Employees",
                icon:(color:boolean)=>(<Tooltip title="Employees"><BadgeIcon color={color?'primary':'inherit'}/></Tooltip>),
                path:'/employee',
                name:'employee',
                hidden:false
            },
        ]
    },
    
    {
        description:"Documents",
        icon:(color:boolean)=>(<Tooltip title="Documents"><WorkIcon color={color?'primary':'inherit'}/></Tooltip>),
        path:'*',
        name:'document',
        children:sampleDocuments.map(sv=>(
            {
                description:sv.name,
                icon:(color:boolean)=>(<Tooltip title={sv.name}><ReceiptIcon color={color?'primary':'inherit'}/></Tooltip>),
                path:`/d/${sv.voucherDef}/view`,
                name:sv.name,
                hidden:false
            }
        )
        )
    },
    {
        description:"Reports",
        icon:(color:boolean)=>(<Tooltip title="Reports"><AssessmentIcon color={color?'primary':'inherit'}/></Tooltip>),
        path:'*',
        name:'report',
        children:[
            {
                description:"Stock Reports",
                icon:(color:boolean)=>(<Tooltip title="Stock Reports"><SummarizeIcon color={color?'primary':'inherit'}/></Tooltip>),
                path:'/stockReports?type=stockBalance',
                name:'stockReport',
                hidden:!Boolean(hasStockReportAccess)
            },
            {
                description:"Document Reports",
                icon:(color:boolean)=>(<Tooltip title="Document Reports"><TableChartIcon color={color?'primary':'inherit'}/></Tooltip>),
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