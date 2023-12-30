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
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useLocation,Outlet, NavLink, useNavigate} from 'react-router-dom';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Logout from '@mui/icons-material/Logout';
import PasswordIcon from '@mui/icons-material/Password';
import Avatar from '@mui/material/Avatar';
// list
import sideNavs from '../Utils/sideNavigations';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Collapse from '@mui/material/Collapse';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import PasswordChangeForm from '../components/changePasswordForm';
import DefaultDrawer   from '@mui/material/Drawer' 
import { useQuery } from '@tanstack/react-query';
import getConsigneesForDocumentBrowser from '../api/consignees/getConsigneesForDocumentBrowser';
import { Autocomplete, Divider, Skeleton, Stack, TextField } from '@mui/material';
import getOrganizationDef from '../api/User/getOrganizationDef';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import getUserDetail from '../api/User/getUserDetail';
import capitalizeFirstLetter from '../Utils/capitalizeFirstLetter';
import { BranchContext } from '../components/context/branchContext';
import { useContext } from 'react';
export const drawerWidth = 222;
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
    width: `calc(${theme.spacing(6)} + 4px)`,
  },
});

export const DrawerHeader = styled('div')(({ theme }) => ({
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
  const {data:companyInfo,isLoading} = useQuery({
    queryKey:['companyInfo'],
    queryFn:()=>getConsigneesForDocumentBrowser({gslType:0}),
  })
  const {data:userDetail,isLoading:userDetailLoading} = useQuery({
    queryKey:['userDetail'],
    queryFn:()=>getUserDetail({userCode:localStorage.getItem('code') as string}),
  })
  const location = useLocation()
  const theme = useTheme();
  const [open, setOpen] = React.useState(false);
  const [expand,setExpand] = React.useState<{[key:string]:any}>({
    consignee:false,
    report:false,
    document:false,
    warehouse:false,
  })
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const openAccontMenu = Boolean(anchorEl);
  const handleAccountMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleAccountMenuClose = () => {
    setAnchorEl(null);
  };
  const handleExpand = (name:string) => {
    setExpand(()=>({...expand,[name]:!expand[name]}));
  };
  const [branchSelectionOff,setBranchSelectionOff] = React.useState(true)
  const [showToolbar,setShowToolbar] = React.useState<boolean>(true)
  const navigate = useNavigate()
  const [openDrawer,setOPenDrawer] = React.useState(false)
  // const smallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const handleDrawerOpen = () => {
    setOpen(!open);
  };

  const {setActiveBranch} = useContext(BranchContext)
  const [branch,setBranch] = React.useState<any>(null)
  const [branchInputValue,setBranchInputValue] = React.useState('')
  React.useEffect(()=>{
    if(Array.isArray(userDetail?.at(0)?.organizationunitdefinition) && userDetail?.at(0)?.organizationunitdefinition?.length>0){
      setBranch(userDetail?.at(0)?.organizationunitdefinition[0])
      if(userDetail?.at(0)?.organizationunitdefinition?.length>1){
        setBranchSelectionOff(false)
      }
    }
  },[userDetail])
  React.useEffect(()=>{
    localStorage.removeItem('branch')
    if(branch?.code){
      setActiveBranch(branch?.code)
      localStorage.setItem('branch',branch?.code)
      return
    }
    setActiveBranch(userDetail?.at(0)?.organizationunitdefinition?.at(0)?.code)
    localStorage.setItem('branch',userDetail?.at(0)?.organizationunitdefinition?.at(0)?.code)
  },[branch,userDetail])
  React.useEffect(()=>{
    setShowToolbar(location.pathname==='/'?true:false)
  },[location])
  return (
  <>
    {
      
         openDrawer&&(
          <DefaultDrawer
          anchor='right'
          open={openDrawer}
          hideBackdrop
          onClose={()=>{
            setShowToolbar(true)
            setOPenDrawer(false)
          }}
         
          >
          <PasswordChangeForm closeForm={()=>{
            setOPenDrawer(false)
            setShowToolbar(true)
          }}/>
          </DefaultDrawer>
         )
      
  }
    <Box sx={{ display: 'flex',}}>
      <CssBaseline />
          {
            true&&(
              <AppBar sx={{background:'#f7f7fe',}} position="fixed" open={open}>
              <Toolbar
              variant='dense'
              sx={{justifyContent:'space-between'}}>
              
              <Box sx={{display:'flex',alignItems:'center'}}>
              <IconButton
                 aria-label="open drawer"
                 onClick={handleDrawerOpen}
                 edge="start"
                 sx={{ mr: 2, ...(open && { display: 'none' }) }}
               >
                 <MenuIcon fontSize='small' />
               </IconButton>
                 <Box sx={{display:'flex',alignItems:'center'}}>
                 <Avatar src='/ykLogo.jpg'/>
                 <Typography sx={{color:'#3f3844',fontWeight:'bold',ml:2}} variant="subtitle1" noWrap component="div">
                 {
                  isLoading?
                  <Skeleton animation="wave" width={120}/>
                  :
                  companyInfo?.at(0)?.name
                 }
               </Typography>
                 
                 </Box>
               </Box>
               <Box
               sx={{width:200}}
               >
                 <Autocomplete
              disabled = {branchSelectionOff}
              value={branch}
              onChange={(event: any, newValue: any) => {
              setBranch(newValue);
            }}
          inputValue={branchInputValue}
          onInputChange={(event, newInputValue) => {
              setBranchInputValue(newInputValue);
            }}
          options={userDetail?.at(0)?.organizationunitdefinition?userDetail?.at(0)?.organizationunitdefinition:[]}
          getOptionLabel={(option:any)=>option?.branchdesc}
          renderInput={(params) => <TextField {...params} label="Branch" size='small' />}
          renderOption={(props, option, { inputValue })=>{
              const descriptionMatches = match(option.branchdesc, inputValue, { insideWords: true });
              const descriptionParts = parse(option.branchdesc, descriptionMatches);
              return (
                
                <Box component='li' sx={{display:"flex"}} {...props} >
                    <li style={{flexGrow:1}}>
                  <div>
                    {descriptionParts?.map((part:any, index:number) => (
                      <span
                        key={index}
                        style={{
                          fontWeight: part.highlight ? 700 : 400,
                          color: part.highlight ? theme.palette.primary.main : 'inherit',
                        }}
                      >
                        {part.text.toLowerCase()}
                      </span>
                    ))}
                  </div>
                </li>
                </Box>
                
              );
            }}
          />
                 </Box>
              <Box sx={{display:'flex',alignItems:'center',gap:2}}>
             
                 <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                
              
               <IconButton
                onClick={handleAccountMenuClick}

               >
                 <Avatar sx={{bgcolor:theme.palette.primary.main}}>
                 {userDetail?.at(0)?.firstName[0].toUpperCase()}
                 </Avatar>
                 </IconButton>

                 </Box>
               <Box>
              
               </Box>
              </Box>
              
              
              <Menu
              anchorEl={anchorEl}
              open={openAccontMenu}
              onClose={handleAccountMenuClose}
              onClick={handleAccountMenuClose}
              >
                 <Box sx={{textAlign:'center',p:1}}>
                 <Typography sx={{color:theme.palette.primary.main,fontWeight:'bolder'}}>
                {
                  userDetailLoading?
                  <Skeleton/>:
                  (`${userDetail[0]?.firstName?capitalizeFirstLetter(userDetail[0]?.firstName):''} ${userDetail[0]?.lastName?capitalizeFirstLetter(userDetail[0]?.lastName):''}`)
                }
               </Typography>
              
                <Typography>
                {
                  userDetailLoading?
                  <Skeleton/>:
                  (`${capitalizeFirstLetter(userDetail[0]?.roledesc)}`)
                }
               </Typography>
                 </Box>
              <Divider/>
              <MenuItem
              onClick={()=>{
                setShowToolbar(false)
                setOPenDrawer(true)
              }}
              >
              <ListItemIcon>
                <PasswordIcon fontSize='small'/>
              </ListItemIcon>
              Change Password
              </MenuItem>
              <MenuItem
              onClick={()=>{
                localStorage.clear()
                navigate('/auth/signin')
               }}
              >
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
        <Box 
        sx={{background:'#1C1D22',height:'100vh',}}>
        <DrawerHeader sx={{mb:1}}>
        {/* <Button sx={{mr:6,fontSize:'small',height:'32px',borderRadius:'20px'}} startIcon = {<AddIcon />} >New </Button> */}
          <IconButton sx={{color:'white'}} onClick={handleDrawerOpen}>
            {open ? <ChevronLeftIcon  /> : <ChevronRightIcon />}
          </IconButton>
        </DrawerHeader>   
        {/* <List
        
      sx={{ width: '100%', maxWidth: 360,color:"white",}}
      component="nav"
    >
      {
      sideNavs.map((nav)=>(
        <React.Fragment key={nav.name}>
        <NavLink 
        
         to={nav.path==='*'?location.pathname:nav.path}
         style={({isActive})=>{
          return {
              color:(isActive&&!(nav.path==='*'))?theme.palette.primary.main:'white',
              textDecoration:'none'
          }
         }}
         >
        <ListItemButton 
        onClick={nav.path==="*"?()=>{handleExpand(nav.name)}:()=>{return}}>
        <ListItemIcon
        sx={{color:'white'}}>
          {nav.icon}
        </ListItemIcon>
        <ListItemText primary={nav.description}/>
        {
        (nav.children.length>0)?expand[nav.name] ? <ExpandLess /> : <ExpandMore />:null
        }
      </ListItemButton>
        </NavLink>
        {
          nav.path==='*'&&(
            <Collapse in={expand[nav.name]} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {
              nav.children?.filter((n)=>n.hidden===false).map((child)=>(
                <NavLink 
                key={child.name}
                to={child.path}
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
                  {child.icon}
                </ListItemIcon>
                <ListItemText primary={`${child.description}`} />
              </ListItemButton>
              </NavLink>
              ))
              }
            </List>
          </Collapse>
          )
        }
      </React.Fragment>
      ))
      }
      
    </List> */}
        <Stack 
        spacing={2.5}
        sx={{
           width: '100%', maxWidth: 300,color:"white",pl:2,background:'#1C1D22',
          }}
        component="nav"
        
        >
         {
      sideNavs.map((nav)=>(
        <React.Fragment key={nav.name}>
        <NavLink 
        
         to={nav.path==='*'?location.pathname:nav.path}
         style={({isActive})=>{
          return {
              color:(isActive&&!(nav.path==='*'))?theme.palette.primary.main:'white',
              textDecoration:'none'
          }
         }}
         >
        <Box
        sx={{
          display:'flex',
          alignItems:'center',
          gap:1,
          cursor:'pointer'
        }}
        onClick={nav.path==="*"?()=>{handleExpand(nav.name)}:()=>{return}}
        >
        <Box sx={{display:'flex',gap:1.8,alignItems:'center',flexGrow:1}}>
        {nav.icon}
        <Typography variant='body2'>{nav.description}</Typography>
        </Box>
        {
        <Box sx={{mr:2}}>
          {
            (nav.children.length>0)?expand[nav.name] ? <ExpandLess /> : <ExpandMore />:null
          }
        </Box>
        }
        </Box>
        {/* <ListItemButton 
        onClick={nav.path==="*"?()=>{handleExpand(nav.name)}:()=>{return}}>
        <ListItemIcon
        sx={{color:'white'}}>
          {nav.icon}
        </ListItemIcon>
        <ListItemText primary={nav.description}/>
        {
        (nav.children.length>0)?expand[nav.name] ? <ExpandLess /> : <ExpandMore />:null
        }
      </ListItemButton> */}
        </NavLink>
        {
          nav.path==='*'&&(
            <Collapse in={expand[nav.name]} timeout="auto" unmountOnExit>
              <Stack spacing={2.5} component={'div'}>
              {
              nav.children?.filter((n)=>n.hidden===false).map((child)=>(
                <NavLink 
                key={child.name}
                to={child.path}
                style={({isActive})=>{
                  return {
                      color:isActive?theme.palette.primary.main:'white',
                      textDecoration:'none',
                      minWidth:360
                  }
                 }}
                >
              <Box
              sx={{display:'flex',alignItems:'center',gap:1,cursor:'pointer',pl:1.2}}
              >
              {child.icon}
              <Typography variant='body2'>
                {child.description}
              </Typography>
              </Box>
              {/* <ListItemButton sx={{ pl: 3 }}>
              <ListItemIcon sx={{color:'white'}}>
                  {child.icon}
                </ListItemIcon>
                <ListItemText primary={`${child.description}`} />
              </ListItemButton> */}
              </NavLink>
              ))
              }
              </Stack>
            {/* <List component="div" disablePadding>
              {
              nav.children?.filter((n)=>n.hidden===false).map((child)=>(
                <NavLink 
                key={child.name}
                to={child.path}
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
                  {child.icon}
                </ListItemIcon>
                <ListItemText primary={`${child.description}`} />
              </ListItemButton>
              </NavLink>
              ))
              }
            </List> */}
          </Collapse>
          )
        }
      </React.Fragment>
      ))
      }
        </Stack>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 1}}>
        {
          true&&(<DrawerHeader />)
        }
      
        <Outlet/>
      </Box>
      
    </Box>
  </>
  );
}
