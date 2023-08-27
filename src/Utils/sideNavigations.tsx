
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
import { sampleVouchers } from './sampleVouchers';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import { Tooltip } from '@mui/material';
import SummarizeIcon from '@mui/icons-material/Summarize';
import TableChartIcon from '@mui/icons-material/TableChart';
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
                path:'/items',
                name:'item'
            },
            {
                description:"Store",
                icon:<Tooltip title="store"><StoreIcon color='inherit'/></Tooltip>,
                path:'/stores',
                name:'store'
            },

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
                name:'supplier'
            },
            {
                description:"Customers",
                icon:<Tooltip title="customer"><GroupsIcon color='inherit'/></Tooltip>,
                path:'/customers',
                name:'customer'
            },
            {
                description:"Employees",
                icon:<Tooltip title="employee"><BadgeIcon color='inherit'/></Tooltip>,
                path:'/employee',
                name:'employee'
            },
        ]
    },
    
    {
        description:"Documents",
        icon:<Tooltip title="document"><WorkIcon color='inherit'/></Tooltip>,
        path:'*',
        name:'document',
        children:sampleVouchers.map(sv=>(
            {
                description:sv.name,
                icon:<ReceiptIcon color='inherit'/>,
                path:`/v/${sv.voucherDef}/create`,
                name:sv.name,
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
                path:'/stockReports',
                name:'stockReport'
            },
            {
                description:"Document Reports",
                icon:<Tooltip title="Document Report"><TableChartIcon color='inherit'/></Tooltip>,
                path:'/documentReports',
                name:'documentReport'
            },
        ],
    },
]
export default sideNavs