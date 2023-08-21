import * as React from 'react';
import { styled, useTheme, Theme, CSSObject } from '@mui/material/styles';
import MuiDrawer from '@mui/material/Drawer';
import MuiAppBar, { AppBarProps as MuiAppBarProps } from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import SettingsIcon from '@mui/icons-material/Settings';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ReceiptIcon from '@mui/icons-material/Receipt';
import { useLocation,Outlet, NavLink} from 'react-router-dom';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Logout from '@mui/icons-material/Logout';
import PasswordIcon from '@mui/icons-material/Password';
// list
import sideNavs from '../Utils/sideNavigations';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Collapse from '@mui/material/Collapse';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
export const sampleVouchers = [
  {
    name:'Goods Recieving',
    voucherDef:125
  },
  
  {
    name:'Store Issue Voucher',
    voucherDef:118
  },
  {
    name:'Stock Adjustment',
    voucherDef:121
  }, {
    name:'Store Transfer',
    voucherDef:128
  }
]
const drawerWidth = 240;
const openedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
});

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up('sm')]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  padding: theme.spacing(0, 1),
  // necessary for content to be below app bar
  ...theme.mixins.toolbar,
}));

interface AppBarProps extends MuiAppBarProps {
  open?: boolean;
}

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})<AppBarProps>(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(['width', 'margin'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    ...(open && {
      ...openedMixin(theme),
      '& .MuiDrawer-paper': openedMixin(theme),
    }),
    ...(!open && {
      ...closedMixin(theme),
      '& .MuiDrawer-paper': closedMixin(theme),
    }),
  }),
);

export default function Root() {
  const location = useLocation()
  const theme = useTheme();
  const [open, setOpen] = React.useState(true);
  const [expand,setExpand] = React.useState(false)
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const openAccontMenu = Boolean(anchorEl);
  const handleAccountMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleAccountMenuClose = () => {
    setAnchorEl(null);
  };
  const handleExpand = () => {
    setExpand(!expand);
  };
  const [showToolbar,setShowToolbar] = React.useState<boolean>(true)
  const smallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const handleDrawerOpen = () => {
    setOpen(!open);
  };
  const hideToolbar = ()=>{
    setShowToolbar(false)
  }
  // const handleDrawerClose = () => {
  //   setOpen(false);
  // };
  React.useEffect(()=>{
    setShowToolbar(location.pathname==='/'?true:false)
  },[location])

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
          {
            showToolbar&&(
              <AppBar sx={{background:'white'}} position="fixed" open={open}>
              <Toolbar>
              <Box sx={{display:'flex',flexGrow:1,alignItems:'center'}}>
              <IconButton
                 aria-label="open drawer"
                 onClick={handleDrawerOpen}
                 edge="start"
                 sx={{ mr: 2, ...(open && { display: 'none' }) }}
               >
                 <MenuIcon />
               </IconButton>
                 <Box sx={{display:'flex',alignItems:'center'}}>
                 <Typography sx={{color:'#3f3844',fontWeight:'bold',ml:2}} variant="h5" noWrap component="div">
                 Company name here
               </Typography>
                
                 </Box>
               </Box>
             
              <Box sx={{display:'flex',alignItems:'center',gap:2}}>
               {/* {
                 !smallScreen&&(
                   <Box sx={{display:'flex',ml:2}}>
                <Typography sx={{color:'#3f3844',fontWeight:'bold',ml:2}} noWrap component="div">
                 dummy data 1
               </Typography>
               <Typography sx={{color:'#3f3844',fontWeight:'bold',ml:2}}  noWrap component="div">
               dummy data 2
               </Typography>
                </Box>
                 )
               } */}
                 <Box>
                 {/* <IconButton
                 onClick={hideToolbar}
                 >
                 <SettingsIcon/>
               </IconButton> */}
               <IconButton
                onClick={handleAccountMenuClick}

               >
                 <AccountCircleIcon />
                 </IconButton>

                 </Box>
               
              </Box>
              <Menu
              anchorEl={anchorEl}
              open={openAccontMenu}
              onClose={handleAccountMenuClose}
              onClick={handleAccountMenuClose}
              >
              <MenuItem>
              <ListItemIcon>
                <PasswordIcon fontSize='small'/>
              </ListItemIcon>
              Change Password
              </MenuItem>
              <MenuItem>
               <ListItemIcon>
                <Logout fontSize='small'/>
               </ListItemIcon>
               Logout
              </MenuItem>
              </Menu>
             </Toolbar>
        </AppBar>
            )
          }
      <Drawer variant="permanent" open={open}>
        <Box sx={{background:'#1C1D22',height:'100vh'}}>
        <DrawerHeader>
        {/* <Button sx={{mr:6,fontSize:'small',height:'32px',borderRadius:'20px'}} startIcon = {<AddIcon />} >New </Button> */}
          <IconButton sx={{color:'white'}} onClick={handleDrawerOpen}>
            {open ? <ChevronLeftIcon fontSize='large' /> : <ChevronRightIcon fontSize='large'/>}
          </IconButton>
        </DrawerHeader>
        <List
      sx={{ width: '100%', maxWidth: 360, bgcolor: '#1C1D22',color:"white" }}
      component="nav"
    >
      {
      sideNavs.map((nav)=>(
        <>
        <NavLink 
         to={nav.path==='*'?location.pathname:nav.path}
         style={({isActive})=>{
          return {
              color:(isActive&&!(nav.path==='*'))?theme.palette.primary.main:'white',
              textDecoration:'none'
          }
         }}
         >
        <ListItemButton onClick={nav.path==="*"?handleExpand:()=>{return}}>
        <ListItemIcon sx={{color:'white'}}>
          {nav.icon}
        </ListItemIcon>
        <ListItemText primary={nav.description}/>
        {
        nav.path==='*'?expand ? <ExpandLess /> : <ExpandMore />:null
        }
      </ListItemButton>
        </NavLink>
        {
          nav.path==='*'&&(
            <Collapse in={expand} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {
              sampleVouchers.map((voucher)=>(
                <NavLink 
                to={`/v/${voucher.voucherDef}/create`}
                style={({isActive})=>{
                  return {
                      color:isActive?theme.palette.primary.main:'white',
                      textDecoration:'none',
                      minWidth:360
                  }
                 }}
                >
              <ListItemButton sx={{ pl: 3 }}>
              <ListItemIcon sx={{color:'white'}}>
                  <ReceiptIcon color='inherit'/>
                </ListItemIcon>
                <ListItemText primary={`${voucher.name}`} />
              </ListItemButton>
              </NavLink>
              ))
              }
            </List>
          </Collapse>
          )
        }
      </>
      ))
      }
      
    </List>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 1}}>
        {
          showToolbar&&(<DrawerHeader />)
        }
      
        <Outlet/>
      </Box>
    </Box>
  );
}
