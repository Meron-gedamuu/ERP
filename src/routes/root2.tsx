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
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useLocation,Outlet, NavLink, useNavigate} from 'react-router-dom';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Logout from '@mui/icons-material/Logout';
import PasswordIcon from '@mui/icons-material/Password';
import sideNavs from '../Utils/sideNavigations';
import ListItemIcon from '@mui/material/ListItemIcon';
import Collapse from '@mui/material/Collapse';
import PasswordChangeForm from '../components/changePasswordForm';
import DefaultDrawer   from '@mui/material/Drawer' 
import { useMutation, useQuery } from '@tanstack/react-query';
import getConsigneesForDocumentBrowser from '../api/consignees/getConsigneesForDocumentBrowser';
import { Autocomplete, Avatar, Divider, Skeleton, Stack, TextField, Tooltip } from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import getUserDetail from '../api/User/getUserDetail';
import capitalizeFirstLetter from '../Utils/capitalizeFirstLetter';
import { useContext } from 'react';
import { BranchContext } from '../components/context/branchContext';
import logout from '../api/User/logoutUser';
import { groupedDocuments } from '../Utils/sampleDocuments';
import { SettingsOutlined } from '@mui/icons-material';
export const drawerWidth = 210;
export const drawerStateContext = React.createContext({open:false})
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
  width: `calc(${theme.spacing(6)} + 1px)`,
  [theme.breakpoints.up('sm')]: {
    width: `calc(${theme.spacing(6.5)} + 0px)`,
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
  zIndex: theme.zIndex.drawer + 2,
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
  const {setActiveBranch,setCompanyDetail,setUserDetail,userDetail:userDetailContext,companyDetail} = useContext(BranchContext)
  const {data:companyInfo,isLoading} = useQuery({
    queryKey:['companyInfo'],
    queryFn:()=>getConsigneesForDocumentBrowser({gslType:0}),
    enabled:!Boolean(companyDetail)
  })
  const {data:userDetail,isLoading:userDetailLoading} = useQuery({
    queryKey:['userDetail'],
    queryFn:()=>getUserDetail({userCode:localStorage.getItem('code') as string}),
    enabled:!Boolean(userDetailContext)
  })
  const [branchSelectionOff,setBranchSelectionOff] = React.useState(true)
  const location = useLocation()
  const theme = useTheme();
  const [open, setOpen] = React.useState(false);
  const [expand,setExpand] = React.useState<{[key:string]:any}>({
    consignee:false,
    report:false,
    document:false,
    warehouse:false,
  })
  const [expandChild,setExpandChild] = React.useState<{[key:string]:any}>(
    groupedDocuments?.reduce((acc:any,cv:any)=>({
      ...acc,
      [cv?.module]:false
    }),{})
  )
  const handleChildExpand = (name:string) => {
    setExpandChild(()=>({...expandChild,[name]:!expandChild[name]}));
  };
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
  const closeExpanded = ()=>{
    setExpand({
    consignee:false,
    report:false,
    document:false,
    warehouse:false,
    })
  }
  const [branch,setBranch] = React.useState<any>(null)
  const [branchInputValue,setBranchInputValue] = React.useState('')
  const handleDrawerOpen = () => {
    setOpen(!open);
    closeExpanded()
  };
 const logoutMutation = useMutation({
  mutationKey:['logout'],
  mutationFn:logout
 })

const navigate = useNavigate()
const [openDrawer,setOPenDrawer] = React.useState(false)
React.useEffect(()=>{
  if(Array.isArray(userDetailContext?.organizationunitdefinition) && userDetailContext?.organizationunitdefinition?.length>0){
    setBranch(userDetailContext?.organizationunitdefinition[0])
    if(userDetailContext?.organizationunitdefinition?.length>1){
      setBranchSelectionOff(false)
    }
  }
  if(setActiveBranch){
    setActiveBranch(userDetailContext?.organizationunitdefinition?.at(0)?.code)
  }
},[userDetailContext])
React.useEffect(()=>{
  if(Array.isArray(userDetail) && userDetail?.length > 0){
    if(setUserDetail){
      setUserDetail(userDetail?.at(0))
    }
   }
},[userDetail])
React.useEffect(()=>{
  if(branch?.code){
    if(setActiveBranch){
    setActiveBranch(branch?.code)
    }
  }
},[branch])
React.useEffect(()=>{
  if(Array.isArray(companyInfo) && companyInfo?.length > 0) {
    if(setCompanyDetail){
      setCompanyDetail(companyInfo?.at(0))
    }
  }
},[companyInfo])
  return (
  <>
    {
      
         openDrawer&&(
          <DefaultDrawer
          anchor='right'
          open={openDrawer}
          hideBackdrop
          onClose={()=>{
            setOPenDrawer(false)
          }}
         
          >
          <PasswordChangeForm closeForm={()=>{
            setOPenDrawer(false)
          }}/>
          </DefaultDrawer>
         )
      
  }
    <Box sx={{ display: 'flex',}}>
      <CssBaseline />
              <AppBar sx={{background:'#f7f7fe',}} position="fixed" open={open}>
              <Toolbar
                variant='dense'
              sx={{justifyContent:'space-between',}}

                >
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
                 {/* <Avatar src='/logo_small.png'/> */}
                 <Typography sx={{color:'#3f3844',fontWeight:'bold',ml:2}} variant="subtitle1" noWrap component="div">
                 {
                  isLoading?
                  <Skeleton animation="wave" width={120}/>
                  :
                  companyDetail?.name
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
          disableClearable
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
                 <Box sx={{display:'flex',alignItems:'center',gap:1}}>
                <Tooltip
                title="Settings"
                >
                <IconButton
                onClick={()=>navigate('/settings')}
                >
                  <SettingsOutlined/>
                </IconButton>
                </Tooltip>
               <IconButton
                onClick={handleAccountMenuClick}
                size='small'
               >
                 <Avatar 
                  sx={{
                    bgcolor:theme.palette.primary.main,
                    // width: 24, height: 24
                    }}>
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
                  (`${userDetail?.at(0)?.firstName?capitalizeFirstLetter(userDetail?.at(0)?.firstName):''} ${userDetail?.at(0)?.lastName?capitalizeFirstLetter(userDetail?.at(0)?.lastName):''}`)
                }
               </Typography>
              
                <Typography>
                {
                  userDetailLoading?
                  <Skeleton/>:
                  (`${userDetail?.at(0)?.roledesc?capitalizeFirstLetter(userDetail?.at(0)?.roledesc):''}`)
                }
               </Typography>
                 </Box>
              <Divider/>
              <MenuItem
              onClick={()=>{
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
              localStorage.clear();
              logoutMutation.mutate();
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
      <Drawer variant="permanent" open={open}>
        <Box 
        sx={{background:'#1C1D22',height:'100vh',}}>
        <DrawerHeader 
        sx={{
          mt:1,
          mb:1,
        }}
        >
         <Stack
         direction={'row'}
         alignItems={'center'}
         justifyContent={'space-between'}
         sx={{
          width:'100%',
          pl:2,
          background:'#051A35',
        }}
         >
          <Typography
          sx={{color:'white'}}
          variant='h6'
          >
            4loop Inventory
          </Typography>
         <IconButton sx={{color:'white'}} onClick={handleDrawerOpen}>
            {open ? <ChevronLeftIcon  /> : <ChevronRightIcon />}
          </IconButton>
         </Stack>
        </DrawerHeader>   
      
        <Stack 
        spacing={1.5}
        sx={{
           width: '100%', maxWidth: 300,color:"white",pl:2,background:'#1C1D22',
          }}
        component="nav"
        
        >
         {
      sideNavs?.filter((s)=>!s?.hidden)?.map((nav)=>(
        <React.Fragment key={nav.name}>
        <NavLink 
         to={nav.path==='*'? `${location.pathname}${location?.search?location.search:''}` : nav.path }
         style={({isActive})=>{
          return {
              color:'white',
              textDecoration:'none',  
              background:(isActive&&!(nav.path==='*'))?theme.palette.primary.main:'',
              padding:(isActive&&!(nav.path==='*'))?theme.spacing(.8):0,
              borderRadius:(isActive&&!(nav.path==='*'))?'2px':'',
             
          }
         }}
         end={false}
         >
        <Box
        sx={{
          display:'flex',
          alignItems:'center',
          gap:1,
          cursor:'pointer',
        }}
        onClick={nav.path==="*"?()=>{
          handleExpand(nav.name)
          setOpen(true)
        }:()=>{return}}
        >
        <Box sx={{display:'flex',gap:1.8,alignItems:'center',flexGrow:1,}}>
        {nav.icon}
        <Typography 
        variant='caption'
        sx={{
          whiteSpace:'nowrap',
          overflow:'hidden',
          textOverflow:'elipsis',
          width:'100%'
        }}
        >
          {nav.description}
          </Typography>
        </Box>
        {
        <Box sx={{mr:2,}}>
          {
            (nav?.children?.length>0)?expand[nav.name] ? <ArrowDropUpIcon fontSize='small' /> : <ArrowDropDownIcon fontSize='small' /> : null
          }
        </Box>
        }
        </Box>
        
        </NavLink>
        {
          nav.path === '*' &&(
            <Collapse in={expand[nav.name]} timeout="auto" unmountOnExit>
              <Stack spacing={2.5} component={'div'}  >
              {
              nav?.children?.filter((n:any)=>n.hidden===false).map((child:any)=>(
              <React.Fragment
              key={child.name}
              >
                <NavLink 
                key={child.name}
                to={child.path==='*'? `${location.pathname}${location?.search?location.search:''}` : child.path }
                style={({isActive})=>{
                  return {
                      color:'white',
                      textDecoration:'none',
                      borderRadius:isActive?'4px':'',
                      background:(isActive&&!(child.path==='*'))?theme.palette.primary.main:'',
                      padding:(isActive&&!(child.path==='*'))?theme.spacing(.8):0,
                      whiteSpace:'nowrap',
                      overflow:'hidden',
                      textOverflow:'elipsis',
                      width:'100%'
                  }
                 }}
                 end={false}
                >
              <Box
              sx={{
                display:'flex',
                alignItems:'center',
                gap:1,
                cursor:'pointer',
                pl:2
              }}
              onClick={child.path==="*"?()=>{
                handleChildExpand(child.name)
                setOpen(true)
              }:()=>{return}}
              >
               <Box sx={{display:'flex',gap:1.8,alignItems:'center',flexGrow:1,}}>
                {child.icon}
              <Typography variant='caption'>
                {child.description}
              </Typography>
                </Box>
                <Box sx={{mr:2,}}>
          {
            (child?.children?.length>0) ? expandChild[child.name] ? <ArrowDropUpIcon fontSize='small' /> : <ArrowDropDownIcon fontSize='small' /> : null
          }
        </Box>
              </Box>
              </NavLink>
                {
                  child?.path === '*' && (
                    <Collapse in={expandChild[child?.name]} timeout="auto" unmountOnExit>
                    {/* child collapse */}
                    <Stack spacing={2.5} component={'div'}>
                     {
                          child?.children?.filter((n:any)=>n.hidden===false).map((grandChild:any)=>(
                            <NavLink
                            key={grandChild.name}
                            // to={grandChild.path === '*'? {pathname:location?.pathname} : grandChild.path}
                            to={grandChild.path==='*'? `${location.pathname}${location?.search?location.search:''}` : grandChild.path }
                            style={({isActive})=>{
                              return {
                                  color:'white',
                                  textDecoration:'none',
                                  background:isActive?theme.palette.primary.main:'',
                                  padding:isActive?theme.spacing(.8):0,
                                  borderRadius:isActive?'4px':'',
                              }
                             }}
                             end={false}
                            >
                               <Box 
                                sx={{
                                  display:'flex',
                                  gap:1.8,
                                  alignItems:'center',
                                  pl:4
                                  }}>
                                  {grandChild.icon}
                                <Typography variant='caption'>
                                  {grandChild.description}
                                </Typography>
                                </Box>
                            </NavLink>
                          ))
                        }
                     </Stack>
                    </Collapse>
                  )
                }
              </React.Fragment>
              ))
              }
              </Stack>
        
          </Collapse>
          )
        }
      </React.Fragment>
      ))
      }
        </Stack>
        </Box>
      </Drawer>
      <Box component="main" sx={{ flexGrow: 1}}>
          <DrawerHeader />
      <drawerStateContext.Provider value={{open}}>
        <Outlet/>
        </drawerStateContext.Provider>

      </Box>
      
    </Box>
  </>
  );
}
