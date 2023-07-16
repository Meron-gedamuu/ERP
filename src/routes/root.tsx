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
import Button from '@mui/material/Button'
import AddIcon from '@mui/icons-material/Add';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import TreeView from '@mui/lab/TreeView';
import TreeItem, { TreeItemProps, treeItemClasses } from '@mui/lab/TreeItem';
import Typography from '@mui/material/Typography';
import StoreIcon from '@mui/icons-material/Store';
import InventoryIcon from '@mui/icons-material/Inventory';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowRightIcon from '@mui/icons-material/ArrowRight';
import { SvgIconProps } from '@mui/material/SvgIcon';
import WorkIcon from '@mui/icons-material/Work';
import AssessmentIcon from '@mui/icons-material/Assessment';
import ReceiptIcon from '@mui/icons-material/Receipt';
import CorporateFareIcon from '@mui/icons-material/CorporateFare';
import BadgeIcon from '@mui/icons-material/Badge';
import DashboardIcon from '@mui/icons-material/Dashboard';
import { useLocation,useNavigate,Outlet} from 'react-router-dom';
// list
import List from '@mui/material/List';
import Stack from '@mui/material/Stack'
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Collapse from '@mui/material/Collapse';
import InboxIcon from '@mui/icons-material/MoveToInbox';
import DraftsIcon from '@mui/icons-material/Drafts';
import SendIcon from '@mui/icons-material/Send';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import StarBorder from '@mui/icons-material/StarBorder';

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

declare module 'react' {
    interface CSSProperties {
      '--tree-view-color'?: string;
      '--tree-view-bg-color'?: string;
    }
  }
  
  type StyledTreeItemProps = TreeItemProps & {
    bgColor?: string;
    color?: string;
    labelIcon: React.ElementType<SvgIconProps>;
    labelInfo?: string;
    labelText: string;
  };
  
  const StyledTreeItemRoot = styled(TreeItem)(({ theme }) => ({
    color: theme.palette.text.secondary,
    [`& .${treeItemClasses.content}`]: {
      // color: theme.palette.text.secondary,
      color:'white',
      borderTopRightRadius: theme.spacing(2),
      borderBottomRightRadius: theme.spacing(2),
      paddingRight: theme.spacing(1),
      fontWeight: theme.typography.fontWeightMedium,
      '&.Mui-expanded': {
        fontWeight: theme.typography.fontWeightRegular,
      },
      '&:hover': {
        backgroundColor: theme.palette.action.hover,
      },

      '&.Mui-focused, &.Mui-selected, &.Mui-selected.Mui-focused': {
        backGroundColor:theme.palette.primary.main,
        color:theme.palette.primary.main
      }
      ,
      [`& .${treeItemClasses.label}`]: {
        fontWeight: 'inherit',
        color: 'inherit',
      },
    },
    [`& .${treeItemClasses.group}`]: {
      marginLeft: 0,
      [`& .${treeItemClasses.content}`]: {
        paddingLeft: theme.spacing(2),
      },
    },
  }));
  
 
  function StyledTreeItem(props: StyledTreeItemProps) {
    const {
      bgColor,
      color,
      labelIcon: LabelIcon,
      labelInfo,
      labelText,
      ...other
    } = props;
  
    return (
      <StyledTreeItemRoot
        sx={{mt:1,}}
        label={
          <Box sx={{ display: 'flex', alignItems: 'center',  pr: 0 }}>
            <Box component={LabelIcon} color="inherit" sx={{ mr: 2 }} />
            <Typography variant="body2" sx={{ fontWeight: 'inherit', flexGrow: 1 }}>
              {labelText}
            </Typography>
            {/* <Typography variant="caption" color="inherit">
              {labelInfo}
            </Typography> */}
          </Box>
        }
        style={{
          '--tree-view-color': color,
          '--tree-view-bg-color': bgColor,
        }}
        {...other}
      />
    );
  }

  function NavTreeView({open}:{open:boolean}) {
    const [selectedNode,setSelectedNode] = React.useState<string|undefined>()
    const {pathname} = useLocation()
    const navigate = useNavigate()
    const theme = useTheme()
    console.log(pathname)
     React.useEffect(()=>{
        if(selectedNode) {
            if(selectedNode==='home'){
                navigate(`/`)
                return
            }
            else if(selectedNode==='reports'){
              navigate(`/reports`)
              return
            }
            else if(selectedNode==='item'){
              navigate(`/items`)
              return
            }
            else if(selectedNode==='7'){
              navigate(`v/${selectedNode}/create`)
              return
            }
            else if(selectedNode==='1'){
              navigate(`/suppliers`)
              return
            }
            navigate('/')
        }
        
     },[selectedNode])
    
    return (
    <Box
    sx={{
      display:'flex',
      flexDirection:'column',
    }}
    >
      
      <TreeView
        aria-label="gmail"
        // defaultExpanded={['5']}
        defaultCollapseIcon={<ArrowDropDownIcon />}
        defaultExpandIcon={<ArrowRightIcon />}
        defaultEndIcon={<div style={{ width: 24 }} />}
        sx={{width:"95%"}}
        // sx={{ height: 264, flexGrow: 1, maxWidth: 800, overflowY: 'auto' }}
        onNodeSelect={(e:React.SyntheticEvent,nodeid:string)=>setSelectedNode(nodeid)}
      >
        <StyledTreeItem
        
        // color={pathname==='/'?theme.palette.primary.main:''}
        // bgColor={pathname==='/'?theme.palette.primary.main:''}
        nodeId="home" labelText="Dashboard" labelIcon={DashboardIcon} />
        <StyledTreeItem  nodeId="1" labelText="All Mail" labelIcon={CorporateFareIcon} />
        <StyledTreeItem nodeId="item" labelText="All Mail" labelIcon={InventoryIcon} />
            {/* employee */}
        <StyledTreeItem nodeId="3" labelText="All Mail" labelIcon={BadgeIcon}/>
        {/* supplier */}
        <StyledTreeItem nodeId="4" labelText="All Mail" labelIcon={StoreIcon}/>
        <StyledTreeItem nodeId="5" labelText="Categories" labelIcon={WorkIcon}>
          
          <StyledTreeItem
            nodeId="7"
            labelText="Social"
            labelIcon={ReceiptIcon}
            color="#3c8039"
            bgColor="#e6f4ea"
            // color="#1a73e8"
            // bgColor="#e8f0fe"
          />
          
          <StyledTreeItem
            nodeId="8"
            labelText="Updates"
            labelIcon={ReceiptIcon}
            labelInfo="2,294"
            color="#3c8039"
            bgColor="#e6f4ea"        />
          <StyledTreeItem
            nodeId="9"
            labelText="Forums"
            labelIcon={ReceiptIcon}
            labelInfo="3,566"
            color="#3c8039"
            bgColor="#e6f4ea"
            // color="#a250f5"
            // bgColor="#f3e8fd"
          />
          <StyledTreeItem
            nodeId="10"
            labelText="Promotions"
            labelIcon={ReceiptIcon}
            labelInfo="733"
            color="#3c8039"
            bgColor="#e6f4ea"
          />
        </StyledTreeItem>
        <StyledTreeItem nodeId="reports" labelText="History" labelIcon={AssessmentIcon} />
      </TreeView>
      
    {/* {
      open&&(
        <Box sx={{position:'absolute',bottom:'10px',textAlign:'center',margin:1}}>
        <Typography color={'white'}>
           from for loop ict solutions
         </Typography>
        </Box>
      )
    } */}
    </Box>
    );
  }  
export default function Root() {
  const location = useLocation()
  const theme = useTheme();
  const [open, setOpen] = React.useState(true);
  const [expand,setExpand] = React.useState(false)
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
               {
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
               }
                 <Box>
                 <IconButton
                 onClick={hideToolbar}
                 >
                 <SettingsIcon/>
               </IconButton>
               <IconButton>
                 <AccountCircleIcon />
                 </IconButton>
                 </Box>
               
              </Box>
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
        {/* <NavTreeView open={open}/> */}
        {/* <NestedList/> */}
        <List
      sx={{ width: '100%', maxWidth: 360, bgcolor: '#1C1D22',color:"white" }}
      component="nav"
      aria-labelledby="nested-list-subheader"
    >
      <ListItemButton>
        <ListItemIcon sx={{color:'white'}}>
          <SendIcon color='inherit'/>
        </ListItemIcon>
        <ListItemText primary="Sent mail" />
      </ListItemButton>
      <ListItemButton>
      <ListItemIcon sx={{color:'white'}}>
          <DraftsIcon color='inherit'/>
        </ListItemIcon>
        <ListItemText primary="Drafts" />
      </ListItemButton>
      <ListItemButton onClick={handleExpand}>
          
          
      <ListItemIcon sx={{color:'white'}}>
          <InboxIcon color='inherit'/>
        </ListItemIcon>
          
        <ListItemText primary="Inbox" />
        {expand ? <ExpandLess /> : <ExpandMore />}
      </ListItemButton>
      <Collapse in={expand} timeout="auto" unmountOnExit>
        <List component="div" disablePadding>
          <ListItemButton sx={{ pl: 4 }}>
          <ListItemIcon sx={{color:'white'}}>
              <StarBorder color='inherit'/>
            </ListItemIcon>
            <ListItemText primary="Starred" />
          </ListItemButton>
        </List>
      </Collapse>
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
