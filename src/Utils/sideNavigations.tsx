
import StoreIcon from '@mui/icons-material/Store';
import InventoryIcon from '@mui/icons-material/Inventory';
import WorkIcon from '@mui/icons-material/Work';
import AssessmentIcon from '@mui/icons-material/Assessment';
import CorporateFareIcon from '@mui/icons-material/CorporateFare';
import BadgeIcon from '@mui/icons-material/Badge';
import DashboardIcon from '@mui/icons-material/Dashboard';
import GroupsIcon from '@mui/icons-material/Groups';
const sideNavs = [
    {
        description:"Dashboard",
        icon:<DashboardIcon color='inherit'/>,
        path:'/'
    },
    {
        description:"Suppliers",
        icon:<CorporateFareIcon color='inherit'/>,
        path:'/suppliers'
    },
    {
        description:"Customers",
        icon:<GroupsIcon color='inherit'/>,
        path:'/'
    },
    {
        description:"Item",
        icon:<InventoryIcon color='inherit'/>,
        path:'/items'
    },
    {
        description:"Employee",
        icon:<BadgeIcon color='inherit'/>,
        path:'/employee'
    },
    {
        description:"Store",
        icon:<StoreIcon color='inherit'/>,
        path:'/stores'
    },
    {
        description:"Documents",
        icon:<WorkIcon color='inherit'/>,
        path:'*'
    },
    {
        description:"Reports",
        icon:<AssessmentIcon color='inherit'/>,
        path:'/reports'
    },
]
export default sideNavs