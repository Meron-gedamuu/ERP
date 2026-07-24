import * as React from 'react';
import { styled, useTheme } from '@mui/material/styles';
import MuiAppBar, { AppBarProps as MuiAppBarProps } from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import CssBaseline from '@mui/material/CssBaseline';
import IconButton from '@mui/material/IconButton';
import HomeIcon from '@mui/icons-material/Home';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import Menu from '@mui/material/Menu';
import Logout from '@mui/icons-material/Logout';
import ListItemIcon from '@mui/material/ListItemIcon';
import { useMutation, useQuery } from '@tanstack/react-query';
import getConsigneesForDocumentBrowser from '../../api/consignees/getConsigneesForDocumentBrowser';
import { Avatar, Collapse, Divider, Drawer, List, ListItemButton, ListItemText, Skeleton, Stack, Tooltip } from '@mui/material';
import getUserDetail from '../../api/User/getUserDetail';
import capitalizeFirstLetter from '../../Utils/capitalizeFirstLetter';
import { useContext } from 'react';
import { BranchContext } from '../../components/context/branchContext';
import logout from '../../api/User/logoutUser';
import getGreeting from '../../Utils/getGreetings';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import { Close, MenuOpen } from '@mui/icons-material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import SettingProvider, { SettingContext } from './settingContext';
export const drawerWidth = 210;
export const drawerStateContext = React.createContext({ open: false })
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
export default function SettingsRoot() {
  const { setCompanyDetail, setUserDetail, userDetail: userDetailContext, companyDetail } = useContext(BranchContext)
  const { allSettings } = useContext(SettingContext)
  const { data: companyInfo, isLoading } = useQuery({
    queryKey: ['companyInfo'],
    queryFn: () => getConsigneesForDocumentBrowser({ gslType: 0 }),
    enabled: !Boolean(companyDetail)
  })
  const { data: userDetail, isLoading: userDetailLoading } = useQuery({
    queryKey: ['userDetail'],
    queryFn: () => getUserDetail({ userCode: localStorage.getItem('code') as string }),
    enabled: !Boolean(userDetailContext)
  })
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const openAccontMenu = Boolean(anchorEl);
  const handleAccountMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleAccountMenuClose = () => {
    setAnchorEl(null);
  };
  const logoutMutation = useMutation({
    mutationKey: ['logout'],
    mutationFn: logout
  })

  const navigate = useNavigate()
  const [openSettingMenu, setOPenSettingMenu] = React.useState(false)

  const [expandReport, setExpandReport] = React.useState('')
  const handleOpen = (item: string) => {
    setExpandReport(item)
  }
  const { preference } = useParams()
  const location = useLocation()
  const activeSetting = allSettings?.find((setting) => setting?.description === preference)
  React.useEffect(() => {
    if (Array.isArray(userDetail) && userDetail?.length > 0) {
      if (setUserDetail) {
        setUserDetail(userDetail?.at(0))
      }
    }
  }, [userDetail])

  React.useEffect(() => {
    if (Array.isArray(companyInfo) && companyInfo?.length > 0) {
      if (setCompanyDetail) {
        setCompanyDetail(companyInfo?.at(0))
      }
    }
  }, [companyInfo])
  return (
    <>
      <Box sx={{ display: 'flex', }}>
        <CssBaseline />
        <AppBar sx={{ background: '#f7f7fe', }} position="fixed">
          <Toolbar
            variant='dense'
            sx={{ justifyContent: 'space-between', }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <IconButton
                aria-label="open drawer"
                edge="start"
                onClick={() => {
                  navigate('/')
                }}
              >
                <HomeIcon color='primary' />
              </IconButton>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {/* <Avatar src='/logo_small.png'/> */}
                <Typography sx={{ color: '#3f3844', fontWeight: 'bold', ml: 2 }} variant="subtitle1" noWrap component="div">
                  {
                    isLoading ?
                      <Skeleton animation="wave" width={120} />
                      :
                      companyDetail?.name
                  }
                </Typography>

              </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {
                preference && (
                  <Tooltip title="All Settings" placement="bottom">
                    <IconButton
                      onClick={() => {
                        setOPenSettingMenu(true)
                      }}
                    >
                      <MenuOpen />
                    </IconButton>
                  </Tooltip>
                )
              }
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <IconButton
                  onClick={handleAccountMenuClick}
                  size='small'
                >
                  <Avatar
                    sx={{
                      bgcolor: theme.palette.primary.main,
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
              slotProps={{
                paper: {
                  sx: {
                    width: 340,
                    borderRadius: '8px',
                    p: 1,
                  }
                }
              }}
            >
              <Stack
                spacing={1}
              >
                <Box>
                  {
                    userDetailLoading ?
                      <Skeleton />
                      :
                      (
                        <Stack
                          direction={'row'}
                          alignItems={'center'}
                          spacing={.5}
                        >
                          <Typography
                            fontWeight={'bold'}
                          >
                            {
                              `${getGreeting()},`
                            }
                          </Typography>
                          <Typography>
                            {
                              (`${userDetail?.at(0)?.firstName ? capitalizeFirstLetter(userDetail?.at(0)?.firstName) : ''} ${userDetail?.at(0)?.lastName ? capitalizeFirstLetter(userDetail?.at(0)?.lastName) : ''}`)
                            }
                          </Typography>
                        </Stack>
                      )
                  }
                  <Typography>
                    {
                      userDetailLoading ?
                        <Skeleton /> :
                        (`${userDetail?.at(0)?.roledesc ? capitalizeFirstLetter(userDetail?.at(0)?.roledesc) : ''}`)
                    }
                  </Typography>
                </Box>
                <Divider />
                <List
                  sx={{
                    '& .MuiListItemIcon-root': {
                      minWidth: 0,
                      marginRight: 2,
                    },
                    '& .MuiListItemButton-root': {
                      fontSize: 12,
                    },
                  }}
                >
                  <ListItemButton
                    onClick={() => {
                      navigate('/accountSettings')
                    }}
                  >
                    <ListItemIcon>
                      <ManageAccountsOutlinedIcon fontSize='small' />
                    </ListItemIcon>
                    <ListItemText
                      primary="Account Settings"
                    />
                  </ListItemButton>
                  <ListItemButton
                    onClick={() => {
                      localStorage.clear();
                      logoutMutation.mutate();
                      navigate('/auth/signin')
                    }}
                  >
                    <ListItemIcon>
                      <Logout fontSize='small' />
                    </ListItemIcon>
                    <ListItemText
                      primary='Logout'
                    />
                  </ListItemButton>
                </List>
              </Stack>
            </Menu>
          </Toolbar>
        </AppBar>
        <Box
          sx={{
            mt: 4,
            backgroundColor: '#ebedef',
            width: '100vw',
          }}
        >
          <Outlet />
        </Box>
      </Box>
      <Drawer
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 1,
            width: { sm: '100%', md: 400, }
          }
        }}
        open={openSettingMenu}
        onClose={() => {
          setOPenSettingMenu(false)
        }}
        anchor="right"
      >
        <DrawerHeader />
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography
            fontWeight={'bold'}
          >
            All Settings
          </Typography>
          <IconButton
            onClick={() => {
              setOPenSettingMenu(false)
            }}
          >
            <Close color='error' />
          </IconButton>
        </Stack>
        <Divider />
        <Box>
          <List
            sx={{
              '& .MuiListItemIcon-root': {
                minWidth: 0,
                marginRight: 1,
              },
              '& .MuiListItemButton-root': {
                fontSize: 12,
              },
            }}
          >
            {
              allSettings?.map((setting) => (
                <>
                  <ListItemButton
                    onClick={() => handleOpen(expandReport === setting?.description ? '' : setting?.description)}
                    key={setting?.description}
                  >
                    <ListItemText
                      primary={setting?.description}
                      primaryTypographyProps={{
                        color: setting?.description === activeSetting?.description ? theme.palette.primary.main : '',
                        fontSize: 14,
                      }}
                    />
                    {expandReport === setting?.description ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small" />}
                  </ListItemButton>
                  <Collapse in={expandReport === setting?.description} timeout="auto" unmountOnExit>
                    <List
                      sx={{
                        marginLeft: 2,
                      }}
                    >
                      {
                        setting?.children?.map((s, index: number) => (
                          <ListItemButton
                            key={`${s?.label}-${index}`}
                            onClick={() => {
                              setOPenSettingMenu(false);
                              setTimeout(() => {
                                navigate(`/settings/${setting?.description}/${s?.path}`)
                              }, 100);
                            }}
                            selected={location?.pathname?.includes(s.path)}
                            sx={{
                              '&.Mui-selected': {
                                color: 'white',
                                borderRadius: '8px',
                                m: .5,
                                background: theme.palette.primary.main,
                                '& .MuiListItemIcon-root': {
                                  color: 'white',
                                  marginRight: 1,
                                },
                                '&:hover': {
                                  color: 'white',
                                  background: theme.palette.primary.main
                                }
                              },
                            }}
                          >
                            <ListItemText
                              primary={s?.label}
                              primaryTypographyProps={{
                                fontSize: 14,
                                // color:r?.name === report?.name ? theme.palette.primary.main : ''
                              }}
                            />
                          </ListItemButton>
                        ))
                      }
                    </List>
                  </Collapse>

                </>
              ))
            }
          </List>

        </Box>
      </Drawer>
    </>
  );
}
