
import StoreIcon from '@mui/icons-material/Store';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import WorkIcon from '@mui/icons-material/WorkOutlineOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import CorporateFareOutlinedIcon from '@mui/icons-material/CorporateFareOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import DashboardIcon from '@mui/icons-material/DashboardOutlined';
import GroupsIcon from '@mui/icons-material/GroupsOutlined';
import ReceiptIcon from '@mui/icons-material/ReceiptOutlined';
import WarehouseIcon from '@mui/icons-material/WarehouseOutlined';
import { groupedDocuments } from './sampleDocuments';
import AssignmentIndOutlinedIcon from '@mui/icons-material/AssignmentIndOutlined';
import { Tooltip } from '@mui/material';
import SummarizeOutlinedIcon from '@mui/icons-material/SummarizeOutlined';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ViewListOutlinedIcon from '@mui/icons-material/ViewListOutlined';
import GradingIcon from '@mui/icons-material/GradingOutlined';
import CategoryIcon from '@mui/icons-material/Category';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
const access = JSON.parse(localStorage.getItem('access') as string)
const hasStockReportAccess = access?.find((acc:any)=>acc.description === 'Stock Management Report')
const hasDocumentReportAccess = access?.find((acc:any)=>acc.description === 'Voucher Report')
const hasCountPrevilage = access?.find((acc:any)=>acc.description === 'Item Stock Balance Tab')
const userDocuments = JSON.parse(localStorage.getItem('userDocuments') as string)
const orderEanbled = userDocuments?.find((d:any)=>d?.voucherDefinition === '102')
const hasItemGeneralTab = access?.find((acc:any)=>acc.description === 'Item General Tab')
const hasSupplierGeneralAccess = access?.find((acc:any)=>acc.description === 'Supplier General Tab')
const hasCustomerGeneralAccess = access?.find((acc:any)=>acc.description === 'Customer General Tab')
const hasEmployeeGeneralAccess = access?.find((acc:any)=>acc.description === 'Employee General Tab')
const hasCategoryAccess = access?.find((acc:any)=>acc.description === 'Item Category')
const sideNavs = [
    {
        description:"Dashboard",
        icon:<Tooltip placement='right' title="Dashboard"><DashboardIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'/',
        children:[],
        name:'dashboard',
        dataToPass:null,
        hidden:false
    },
    {
        description:"Warehouse",
        icon:<Tooltip placement='right' title="Warehouse"><WarehouseIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'*',
        name:'warehouse',
        dataToPass:null,
        hidden:!(hasCategoryAccess || hasItemGeneralTab),
        children:[
            {
                description:"Item",
                icon:<Tooltip placement='right' title="item"><Inventory2OutlinedIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/items',
                name:'item',
                hidden:!hasItemGeneralTab,
                dataToPass:null,
            },
            {
                description:"Category",
                icon:<Tooltip placement='right' title="Category"><CategoryIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/category',
                name:'category',
                hidden:!hasCategoryAccess,
                dataToPass:null,
            }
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
        icon:<Tooltip placement='right' title="Consignees"><AssignmentIndOutlinedIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'*',
        name:'consignee',
        dataToPass:null,
        hidden:!(hasEmployeeGeneralAccess || hasCustomerGeneralAccess || hasSupplierGeneralAccess),
        children:[
            {
                description:"Suppliers",
                icon:<Tooltip placement='right' title="supplier"><CorporateFareOutlinedIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/suppliers',
                name:'supplier',
                hidden:!hasSupplierGeneralAccess,
                dataToPass:null,
            },
            {
                description:"Customers",
                icon:<Tooltip placement='right' title="customer"><GroupsIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/customers',
                name:'customer',
                hidden:!hasCustomerGeneralAccess,
                dataToPass:null,
            },
            {
                description:"Users",
                icon:<Tooltip placement='right' title="Users"><BadgeOutlinedIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/users',
                name:'users',
                hidden:!hasEmployeeGeneralAccess,
                dataToPass:null,
            },
        ]
    },
    
    {
        description:"Document Center",
        icon:<Tooltip placement='right' title="document"><WorkIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'*',
        name:'document',
        dataToPass:null,
        children:groupedDocuments?.map((module:any)=>(
          {
            description:module?.moduleDescription,
            path:'*',
            name:module?.module,
            dataToPass:null,
            hidden:false,
            children:module?.documents?.map((sv:any)=>(
                {
                    description:sv.name,
                    // icon:<Tooltip placement='right' title={sv.name}><ReceiptIcon fontSize='small' color='inherit'/></Tooltip>,
                    path:`/document/${sv.name.replace(/\s/g, '-')}/view?dateCriteria=daily`,
                    name:sv.name,
                    hidden:false,
                    dataToPass:sv.voucherDef,
                }
            ))
          }
        )
        )
    }, 
    {
        description:'Orders',
        icon:<Tooltip title="Orders"><GradingIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'/orders',
        name:'orders',
        children:[],
        hidden:!orderEanbled
    },
    
    {
        description:"Reports",
        icon:<Tooltip placement='right' title="report"><AssessmentOutlinedIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'*',
        name:'report',
        dataToPass:null,
        hidden:!Boolean(hasStockReportAccess) && !Boolean(hasDocumentReportAccess),
        children:[
            {
                description:"Stock Reports",
                icon:<Tooltip placement='right' title="Stock Report"><SummarizeOutlinedIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/stockReports?type=stockBalance',
                name:'stockReport',
                hidden:!Boolean(hasStockReportAccess),
                dataToPass:null,
            },
            {
                description:"Document Reports",
                icon:<Tooltip placement='right' title="Document Report"><TableChartOutlinedIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/documentReports',
                name:'documentReport',
                hidden:!Boolean(hasDocumentReportAccess),
                dataToPass:null,
            },
            {
                description:"Sales Report",
                icon:<Tooltip placement='right' title="Document Report"><MonetizationOnIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/salesReport',
                name:'salesReport',
                hidden:!Boolean(hasDocumentReportAccess),
                // hidden:true,
                dataToPass:null,
            },
        ],
    },
    {
        description:"Reports_2",
        icon:<Tooltip placement='right' title="report"><AssessmentOutlinedIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'/reports',
        name:'report2',
        dataToPass:null,
        // hidden:!Boolean(hasStockReportAccess) && !Boolean(hasDocumentReportAccess),
        hidden:true,
    },
    {
        description:"Inventory Count",
        icon:<Tooltip placement='right' title="Inventory Count"><ViewListOutlinedIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'/count',
        children:[],
        name:'count',
        hidden:!Boolean(hasCountPrevilage),
        dataToPass:null,
    }
]
export default sideNavs