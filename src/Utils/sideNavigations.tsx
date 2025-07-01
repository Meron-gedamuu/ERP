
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
import SummarizeOutlinedIcon from '@mui/icons-material/SummarizeOutlined';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import ViewListOutlinedIcon from '@mui/icons-material/ViewListOutlined';
import GradingIcon from '@mui/icons-material/GradingOutlined';
import CategoryIcon from '@mui/icons-material/Category';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import FastfoodIcon from '@mui/icons-material/Fastfood';
import { CalendarMonth, Diversity1, PunchClock } from '@mui/icons-material';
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
const hasProductGeneralTab = access?.find((acc:any)=>acc.description === 'Product General Tab')
const hasProductCategoryAccess = access?.find((acc:any)=>acc.description === 'Product Category')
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
        ]
    },
    {
        description:"Menu",
        icon:<Tooltip placement='right' title="Menu"><RestaurantMenuIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'*',
        name:'menu',
        dataToPass:null,
        hidden:!(hasProductCategoryAccess || hasProductGeneralTab),
        children:[
            {
                description:"Products",
                icon:<Tooltip placement='right' title="Products"><FastfoodIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/products',
                name:'products',
                dataToPass:null,
                hidden:!hasProductGeneralTab,
            },
            {
                description:"Category",
                icon:<Tooltip placement='right' title="Category"><CategoryIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/products/category',
                name:'product_category',
                hidden:!hasProductCategoryAccess,
                // hidden:false,
                dataToPass:null,
            }
        ]
    },
    {
        description:"Hr Setup",
        icon:<Tooltip placement='right' title="Hr setup"><Diversity1 fontSize='small' color='inherit'/></Tooltip>,
        path:'*',
        name:'hr_setup',
        dataToPass:null,
        hidden:false,
        children:[
            {
                description:"Session",
                icon:<Tooltip placement='right' title="Session"><PunchClock fontSize='small' color='inherit'/></Tooltip>,
                path:'/hr/session',
                name:'session',
                dataToPass:null,
                hidden:false,
            },
            {
                description:"Shift",
                icon:<Tooltip placement='right' title="Shift"><CalendarMonth fontSize='small' color='inherit'/></Tooltip>,
                path:'/hr/shift',
                name:'shift',
                hidden:false,
                dataToPass:null,
            }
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
                description:"Employees",
                icon:<Tooltip placement='right' title="Employees"><BadgeOutlinedIcon fontSize='small' color='inherit'/></Tooltip>,
                path:'/employees',
                name:'employees',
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
            children:module?.documents?.map((sv:any,index:number)=>(
                {
                    description:sv.name,
                    path:`/document/${sv.name.replace(/\s/g, '-')}/view?dateCriteria=daily&type=${sv?.isLineitem ? 'L' : 'NL'}`,
                    addNewPath:sv?.isLineitem ? `/document/${sv.name.replace(/\s/g, '-')}/new` : `/document/${sv.name.replace(/\s/g, '-')}/newNL`,
                    name:sv.name,
                    hidden:false,
                    dataToPass:sv.voucherDef,
                    hasNewPrevilage: sv?.voucherDefinition === '109' ? false : sv?.ActivityDefn?.map((ad:any)=>ad?.objectstateCode)?.includes('OSD000000043'),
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
        // hidden:!Boolean(hasStockReportAccess) && !Boolean(hasDocumentReportAccess),
        hidden:true,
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
                
                dataToPass:null,
            },
        ],
    },
    {
        description:"Reports",
        icon:<Tooltip placement='right' title="report"><AssessmentOutlinedIcon fontSize='small' color='inherit'/></Tooltip>,
        path:'/reports',
        name:'report2',
        dataToPass:null,
        hidden:!Boolean(hasStockReportAccess) && !Boolean(hasDocumentReportAccess),
        // hidden:true,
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