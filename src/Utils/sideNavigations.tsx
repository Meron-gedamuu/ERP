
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
        name:'dashboard',
        dataToPass:null
    },
    {
        description:"Warehouse",
        icon:<Tooltip placement='right' title="Warehouse"><WarehouseIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'*',
        name:'warehouse',
        dataToPass:null,
        children:[
            {
                description:"Item",
                icon:<Tooltip placement='right' title="item"><InventoryIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/items?activeTab=category',
                name:'item',
                hidden:false,
                dataToPass:null,
            },
            // {
            //     description:"Store",
            //     icon:<Tooltip placement='right' title="store"><StoreIcon fontSize='small' color='inherit'/></Tooltip>,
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
        dataToPass:null,
        children:[
            {
                description:"Suppliers",
                icon:<Tooltip placement='right' title="supplier"><CorporateFareIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/suppliers',
                name:'supplier',
                hidden:false,
                dataToPass:null,
            },
            {
                description:"Customers",
                icon:<Tooltip placement='right' title="customer"><GroupsIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/customers',
                name:'customer',
                hidden:false,
                dataToPass:null,
            },
            {
                description:"Users",
                icon:<Tooltip placement='right' title="Users"><BadgeIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/users',
                name:'users',
                hidden:false,
                dataToPass:null,
            },
        ]
    },
    
    {
        description:"Documents",
        icon:<Tooltip placement='right' title="document"><WorkIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'*',
        name:'document',
        dataToPass:null,
        children:sampleDocuments.map(sv=>(
            {
                description:sv.name,
                icon:<Tooltip placement='right' title={sv.name}><ReceiptIcon fontSize='small' color='inherit'/></Tooltip>,
                path:`/document/${sv.name.replace(/\s/g, '-')}/view?dateCriteria=daily`,
                name:sv.name,
                hidden:false,
                dataToPass:sv.voucherDef,
                
            }
        )
        )
    }, 
    {
        description:"Reports",
        icon:<Tooltip placement='right' title="report"><AssessmentIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'*',
        name:'report',
        dataToPass:null,
        children:[
            {
                description:"Stock Reports",
                icon:<Tooltip placement='right' title="Stock Report"><SummarizeIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/stockReports?type=stockBalance',
                name:'stockReport',
                hidden:!Boolean(hasStockReportAccess),
                dataToPass:null,
            },
            {
                description:"Document Reports",
                icon:<Tooltip placement='right' title="Document Report"><TableChartIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/documentReports',
                name:'documentReport',
                hidden:!Boolean(hasDocumentReportAccess),
                dataToPass:null,
            },
        ],
    },
    {
        description:"Inventory Count",
        icon:<Tooltip placement='right' title="Inventory Count"><GridOnIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'/count',
        children:[],
        name:'count',
        dataToPass:null,
    }
]
export default sideNavs