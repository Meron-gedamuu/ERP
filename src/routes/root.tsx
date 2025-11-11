import * as React from 'react';
import { styled, useTheme, Theme, CSSObject } from '@mui/material/styles';
import MuiDrawer from '@mui/material/Drawer';
import MuiAppBar, { AppBarProps as MuiAppBarProps } from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useLocation, Outlet, useNavigate, NavLink } from 'react-router-dom';
import Logout from '@mui/icons-material/Logout';
import sideNavs from '../Utils/sideNavigations';
import ListItemIcon from '@mui/material/ListItemIcon';
import Collapse from '@mui/material/Collapse';
import { useMutation, useQuery } from '@tanstack/react-query';
import getConsigneesForDocumentBrowser from '../api/consignees/getConsigneesForDocumentBrowser';
import { Autocomplete, Avatar, Button, CircularProgress, Divider, List, ListItemButton, ListItemText, Modal, Paper, Popover, Skeleton, Stack, TextField, Tooltip } from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import getUserDetail from '../api/User/getUserDetail';
import capitalizeFirstLetter from '../Utils/capitalizeFirstLetter';
import { useContext } from 'react';
import { BranchContext } from '../components/context/branchContext';
import logout from '../api/User/logoutUser';
import { groupedDocuments, sampleDocuments } from '../Utils/sampleDocuments';
import { SettingsOutlined, LightMode, DarkMode, Password } from '@mui/icons-material';
import { useThemeMode } from '../contexts/ThemeContext';
import { useMediaQuery } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import getGreeting from '../Utils/getGreetings';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import Badge, { badgeClasses } from '@mui/material/Badge';
import { socket } from '../api/socket'
import dayjs from 'dayjs';
import getNotifications from '../api/notification/getNotifications';
import NotificationContent from '../components/common/notificationContent';
import PasswordChangeForm from '../components/changePasswordForm';
import useSmallScreen from '../Utils/hooks/useSmallScreen';
export const drawerWidth = 240;
export const drawerStateContext = React.createContext({
  open: false,
  setOpen: (openState: boolean) => { return }
})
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
  shouldForwardProp: (prop) => prop !== 'open' && prop !== 'isMobile',
})<AppBarProps & { isMobile?: boolean }>(({ theme, open, isMobile }) => ({
  zIndex: theme.zIndex.drawer + 2,
  transition: theme.transitions.create(['width', 'margin'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  // Only apply margin and width changes on desktop
  ...(!isMobile && open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== 'open' && prop !== 'isMobile'
})<{ open?: boolean; isMobile?: boolean }>(
  ({ theme, open, isMobile }) => ({
    // On mobile, let Material-UI handle the temporary drawer behavior
    ...(isMobile ? {
      '& .MuiDrawer-paper': {
        width: drawerWidth,
        boxSizing: 'border-box',
      },
    } : {
      // On desktop, use the mini variant behavior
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
  }),
);
const NotificationBadge = styled(Badge)`
  & .${badgeClasses.badge} {
    top: -12px;
    right: -6px;
  }
`;
export default function Root() {
  const { setActiveBranch, setCompanyDetail, setUserDetail, userDetail: userDetailContext, companyDetail, activeBranch } = useContext(BranchContext)
  // const { mode, toggleTheme } = useThemeMode();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const {smallScreen} = useSmallScreen()
  // Determine if current host matches the intended production domain(s)
  const isEmbaskuDomain = (typeof window !== 'undefined') && [
    'endurance.4loopes.com',
    // 'test.4loopes.com',
    'localhost'
  ].includes(window.location.hostname);
  // Determine if current branch is one of the Embasku branches AND on the specified domain
  const isEmbasku = (
    activeBranch === 'OUD100007990' ||
    activeBranch === 'OUD100007984' ||
    activeBranch === 'OUD100007985'
  ) && isEmbaskuDomain
  const { data: companyInfo, isLoading } = useQuery({
    queryKey: ['companyInfo'],
    queryFn: () => getConsigneesForDocumentBrowser({ gslType: 0 }),
    enabled: !companyDetail
  })
  const { data: userDetail, isLoading: userDetailLoading } = useQuery({
    queryKey: ['userDetail'],
    queryFn: () => getUserDetail({ userCode: localStorage.getItem('code') as string }),
    enabled: !userDetailContext
  })
  const { data: notifications, isFetching: notificationsLoading } = useQuery({
    queryKey: ['get_notifications'],
    queryFn: () => getNotifications({
      user: localStorage.getItem('code') as string
    }),
    enabled: Boolean(localStorage.getItem('code'))
  })
  const [branchSelectionOff, setBranchSelectionOff] = React.useState(true)
  const location = useLocation()
  const [open, setOpen] = React.useState(false);
  const [hoveredNavItem, setHoveredNavItem] = React.useState('')
  const [expand, setExpand] = React.useState<{ [key: string]: any }>({
    consignee: false,
    report: false,
    document: false,
    warehouse: false,
  })
  const [expandChild, setExpandChild] = React.useState<{ [key: string]: any }>(
    groupedDocuments?.reduce((acc: any, cv: any) => ({
      ...acc,
      [cv?.module]: false
    }), {})
  )
  const handleChildExpand = (name: string) => {
    setExpandChild(() => ({ ...expandChild, [name]: !expandChild[name] }));
  };
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLButtonElement>(null);
  const openAccontMenu = Boolean(anchorEl);
  const accountMenuId = openAccontMenu ? 'account-menu-popover' : undefined;
  const handleAccountMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleAccountMenuClose = () => {
    setAnchorEl(null);
  };
  const handleExpand = (name: string) => {
    setExpand(() => ({ ...expand, [name]: !expand[name] }));
  };
  const closeExpanded = () => {
    setExpand({
      consignee: false,
      report: false,
      document: false,
      warehouse: false,
    })
  }
  const [branch, setBranch] = React.useState<any>(null)
  const [branchInputValue, setBranchInputValue] = React.useState('')
  const handleDrawerOpen = () => {
    setOpen(!open);
    closeExpanded()
  };
  const logoutMutation = useMutation({
    mutationKey: ['logout'],
    mutationFn: logout
  })
  const navigate = useNavigate()
  // Search quick command state
  const [openSearch, setOpenSearch] = React.useState(false);
  const [searchButtonEl, setSearchButtonEl] = React.useState<HTMLButtonElement | null>(null);

  // Calculate modal position based on search button
  const modalPosition = React.useMemo(() => {
    if (!searchButtonEl || !openSearch) return { top: 80, left: '50%', transform: 'translateX(-50%)' };

    const rect = searchButtonEl.getBoundingClientRect();
    const modalWidth = 400;
    const viewportWidth = window.innerWidth;

    // Position below the button with some spacing
    const top = rect.bottom + 8;

    // Try to center under the button, but adjust if it would go off-screen
    let left = rect.left + (rect.width / 2) - (modalWidth / 2);

    // Ensure modal doesn't go off the left edge
    if (left < 16) left = 16;

    // Ensure modal doesn't go off the right edge
    if (left + modalWidth > viewportWidth - 16) {
      left = viewportWidth - modalWidth - 16;
    }

    return { top, left, transform: 'none' };
  }, [searchButtonEl, openSearch]);
  const [searchText, setSearchText] = React.useState('');
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = React.useState(0);
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);

  type Candidate = { label: string; path: string };
  const getAddCandidates = React.useCallback((): Candidate[] => {
    const map = new Map<string, Candidate>(); // key by path to avoid duplicates
    const pushIf = (desc?: string, path?: string, hidden?: boolean) => {
      if (!hidden && desc && path && !map.has(path)) {
        map.set(path, { label: `Add ${desc}`, path });
      }
    };
    sideNavs?.forEach((nav: any) => {
      pushIf(nav?.description, nav?.addNewPath, nav?.hidden);
      if (Array.isArray(nav?.children)) {
        nav.children.forEach((child: any) => {
          pushIf(child?.description, child?.addNewPath, child?.hidden);
          if (Array.isArray(child?.children)) {
            child.children.forEach((g: any) => {
              pushIf(g?.description, g?.addNewPath, g?.hidden);
            });
          }
        });
      }
    });
    return Array.from(map.values());
  }, []);

  const getOpenCandidates = React.useCallback((): Candidate[] => {
    const map = new Map<string, Candidate>(); // key by path to avoid duplicates
    const pushIf = (desc?: string, path?: string, hidden?: boolean) => {
      if (!hidden && desc && path && path !== '*' && !map.has(path)) {
        map.set(path, { label: `Open ${desc}`, path });
      }
    };
    sideNavs?.forEach((nav: any) => {
      pushIf(nav?.description, nav?.path, nav?.hidden);
      if (Array.isArray(nav?.children)) {
        nav.children.forEach((child: any) => {
          pushIf(child?.description, child?.path, child?.hidden);
          if (Array.isArray(child?.children)) {
            child.children.forEach((g: any) => {
              pushIf(g?.description, g?.path, g?.hidden);
            });
          }
        });
      }
    });
    return Array.from(map.values());
  }, []);
  const allAddCandidates = React.useMemo(() => getAddCandidates(), [getAddCandidates]);
  const allOpenCandidates = React.useMemo(() => getOpenCandidates(), [getOpenCandidates]);
  const fuzzyScore = (query: string, target: string): number => {
    let score = 0;
    let ti = 0;
    let streak = 0;
    for (let qi = 0; qi < query.length; qi++) {
      const qc = query[qi];
      let found = false;
      while (ti < target.length) {
        if (target[ti] === qc) {
          found = true;
          score += 1 + streak; // contiguous bonus
          streak += 1;
          ti++;
          break;
        } else {
          streak = 0;
          ti++;
        }
      }
      if (!found) break;
    }
    return score;
  };
  const filteredSuggestions = React.useMemo(() => {
    if (!searchText) return [] as Candidate[];
    const q = searchText.toLowerCase().trim();
    // Accept patterns including: new/add/create/make/start (add intent) & open/view/go/goto/see (open intent)
    const match = q.match(/\b(new|add|create|make|start|open|view|go\s*to|go|see)\b\s*(.*)/);
    const verb = match?.[1] || '';
    const term = (match ? match[2] : q.replace(/\b(new|add|create|make|start|open|view|go\s*to|go|see)\b/g, ''))?.trim();

    let corpus: Candidate[];
    if (/^(open|view|go|go\s*to|see)$/.test(verb)) {
      corpus = allOpenCandidates;
    } else if (/^(new|add|create|make|start)$/.test(verb)) {
      corpus = allAddCandidates;
    } else {
      // No explicit verb: include both Add and Open candidates
      const map = new Map<string, Candidate>();
      [...allAddCandidates, ...allOpenCandidates].forEach((c) => {
        // key by label+path to allow both Add/Open to appear if paths differ
        const key = `${c.label}|${c.path}`;
        if (!map.has(key)) map.set(key, c);
      });
      corpus = Array.from(map.values());
    }

    // If no term after the verb, show all candidates for that verb
    if (!term) {
      return corpus.slice(0, 20);
    }

    // Normalize helper: strip leading verb (Add/Open) from label when comparing
    const coreLabel = (label: string) => label.replace(/^(add|open)\s+/i, '').toLowerCase();
    const tokens = term.split(/\s+/).filter(Boolean);

    // 1) Strict substring filter: require every token to appear in the core label
    const substringMatches = corpus.filter((c) => {
      const core = coreLabel(c.label);
      return tokens.every(t => core.includes(t));
    });

    if (substringMatches.length > 0) {
      // Sort by earliest index of first token, then by label length
      const firstToken = tokens[0];
      return substringMatches
        .sort((a, b) => {
          const ca = coreLabel(a.label), cb = coreLabel(b.label);
          const ia = ca.indexOf(firstToken), ib = cb.indexOf(firstToken);
          if (ia !== ib) return ia - ib;
          return ca.length - cb.length;
        })
        .slice(0, 20);
    }

    // 2) Fallback to fuzzy with stricter threshold to avoid spurious matches
    // Require score to be close to the query length and query length >= 3
    const minLen = 3;
    if (term.length < minLen) return [] as Candidate[];
    const withScores = corpus
      .map(c => ({ c, s: fuzzyScore(term, coreLabel(c.label)) }))
      .filter(({ s }) => s >= Math.max(2, Math.ceil(term.length * 0.8)))
      .sort((a, b) => b.s - a.s)
      .slice(0, 20)
      .map(({ c }) => c);
    return withScores;
  }, [searchText, allAddCandidates, allOpenCandidates]);

  // Reset selection when query or results change, or when opening
  React.useEffect(() => {
    setSelectedSuggestionIndex(0);
  }, [searchText, openSearch, filteredSuggestions.length]);

  // Focus the search input whenever the popover opens
  React.useEffect(() => {
    if (openSearch) {
      // Delay to ensure Popover content is mounted
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 0);
    }
  }, [openSearch]);

  const handleOpenSearch = (event: React.MouseEvent<HTMLButtonElement>) => {
    setSearchButtonEl(event.currentTarget);
    setOpenSearch(true);
    setSearchText('');
  };
  const handleCloseSearch = () => {
    setOpenSearch(false);
    setSearchText('');
    setSearchButtonEl(null);
  };
  const handleSuggestionClick = (path: string) => {
    // Close the modal immediately
    setOpenSearch(false);
    setSearchText('');
    setSelectedSuggestionIndex(0);
    setSearchButtonEl(null);

    // Navigate after the modal is closed
    navigate(path);
  };
  const [notificationAnchorEl, setNotificationAnchorEl] = React.useState<HTMLButtonElement | null>(null);

  const handleNotificationClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setNotificationAnchorEl(event.currentTarget);
  };

  const handleNotificationClose = () => {
    setNotificationAnchorEl(null);
  };

  const openNotification = Boolean(notificationAnchorEl);
  const notificationId = openNotification ? 'notification-popover' : undefined;
  const [openChangePasswordForm,setOpenChangePasswordForm] = React.useState(false)
  const handleCloseChangePasswordForm = ()=>{
    setOpenChangePasswordForm(false)
  }
  // Close quick search when route changes
  React.useEffect(() => {
    setOpenSearch(false);
    setSearchText('');
    setSelectedSuggestionIndex(0);
    setSearchButtonEl(null);
  }, [location.pathname]);
  React.useEffect(() => {
    if (Array.isArray(userDetailContext?.organizationunitdefinition) && userDetailContext?.organizationunitdefinition?.length > 0) {
      setBranch(userDetailContext?.organizationunitdefinition[0])
      if (userDetailContext?.organizationunitdefinition?.length > 1) {
        setBranchSelectionOff(false)
      }
    }
    if (setActiveBranch) {
      setActiveBranch(userDetailContext?.organizationunitdefinition?.at(0)?.code)
    }
  }, [userDetailContext])
  React.useEffect(() => {
    if (Array.isArray(userDetail) && userDetail?.length > 0) {
      if (setUserDetail) {
        setUserDetail(userDetail?.at(0))
      }
      socket.emit('register', userDetail?.at(0)?.usercode)
    }
  }, [userDetail, setUserDetail])
  React.useEffect(() => {
    if (branch?.code) {
      if (setActiveBranch) {
        setActiveBranch(branch?.code)
      }
    }
  }, [branch])
  React.useEffect(() => {
    if (Array.isArray(companyInfo) && companyInfo?.length > 0) {
      if (setCompanyDetail) {
        setCompanyDetail(companyInfo?.at(0))
      }
    }
  }, [companyInfo])
  // React.useEffect(()=>{
  //   socket.connect();
  //   if(Notification.permission !== 'granted' && Notification.permission !== 'denied'){
  //     Notification.requestPermission()
  //   }
  //   socket.on('notification',(message)=>{
  //     console.log('message recieved',message)
  //     const documentDetail = sampleDocuments?.find((sample:any)=>sample?.voucherDef == message?.reference)
  //     const date = message?.createdAt
  //     if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
  //       navigator.serviceWorker.controller.postMessage({
  //         type: "NEW_MESSAGE",
  //         payload: {
  //           title:`New ${documentDetail?.name}  Prepared`,
  //           body:message?.contentEn,
  //           url:`/document/${documentDetail.name.replace(/\s/g, '-')}/view?dateCriteria=atdo&fromDate=${date}&toDate=${date}&detailOpen=true&selectedDocument=${message?.document}&type=${documentDetail?.isLineitem ? 'L' : 'NL'}`
  //         },
  //       });
  //     }
  //   })
  //   return ()=>{
  //     socket.off('notification')
  //     socket.disconnect();
  //   }
  // },[])
  React.useEffect(() => {
    socket.connect();
    if (typeof Notification !== 'undefined') {
      if (Notification.permission !== 'granted' && Notification.permission !== 'denied') {
        Notification.requestPermission()
      }
    }
    else {
      console.warn("Notifications are not supported on this device or browser.");
    }
    socket.on('notification', (message) => {
      console.log('message recieved', message)
      const documentDetail = sampleDocuments?.find((sample: any) => sample?.voucherDef == message?.reference)
      const date = message?.createdAt
      if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          type: "NEW_MESSAGE",
          payload: {
            title: `New ${documentDetail?.name}  Prepared`,
            body: message?.contentEn,
            url: `/document/${documentDetail.name.replace(/\s/g, '-')}/view?dateCriteria=atdo&fromDate=${date}&toDate=${date}&detailOpen=true&selectedDocument=${message?.document}&type=${documentDetail?.isLineitem ? 'L' : 'NL'}`
          },
        });
      }
    })
    return () => {
      socket.off('notification')
      socket.disconnect();
    }
  }, [])
  //  React.useEffect(() => {
  //   const handleKeyDown = (e: KeyboardEvent) => {
  //     if (e.key === "F3") {
  //       e.preventDefault(); // optional, prevents browser default behavior
  //       handleOpenSearch()
  //     }
  //   };

  //   window.addEventListener("keydown", handleKeyDown);
  //   return () => window.removeEventListener("keydown", handleKeyDown);
  // }, []);
  return (
    <>
      <Box sx={{ display: 'flex', }}>
        {/* <CssBaseline /> */}
        <AppBar position="fixed" open={open} isMobile={isMobile}>
          <Toolbar
            // variant='dense'
            sx={{ justifyContent: 'space-between', }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <IconButton
                aria-label="open drawer"
                onClick={handleDrawerOpen}
                edge="start"
                sx={{
                  mr: 2,
                  color: 'white',
                  // On mobile, always show the menu button. On desktop, hide when drawer is open
                  ...(open && !isMobile && { display: 'none' })
                }}
              >
                <MenuIcon fontSize='small' color='inherit' />
              </IconButton>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography 
                variant="subtitle1" 
                sx={{ 
                  color: 'white',
                  fontWeight: 'bold',
                  ml: isMobile ? 1 : 2,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  width: isMobile ? '80px' : '220px', // or any fixed width
                 }} 
                >
                  {
                    isLoading ?
                      <Skeleton animation="wave" width={isMobile ? 80 : 120} />
                      :
                      isEmbasku ? 'Embasku Trading plc' : companyDetail?.name || ''
                  }
                </Typography>
              </Box>
            </Box>
            <Box
              sx={{
                width: 200,
              }}
            >
              {/* {
                !isMobile && (
                  <Autocomplete
                disabled={branchSelectionOff}
                value={branch}
                onChange={(event: any, newValue: any) => {
                  setBranch(newValue);
                }}
                inputValue={branchInputValue}
                disableClearable
                onInputChange={(event, newInputValue) => {
                  setBranchInputValue(newInputValue);
                }}
                options={userDetail?.at(0)?.organizationunitdefinition ? userDetail?.at(0)?.organizationunitdefinition : []}
                getOptionLabel={(option: any) => option?.branchdesc}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Branch"
                    size='small'
                    sx={{
                      '& label': {
                        color: 'black'
                      },
                      '& label.Mui-focused': {
                        color: 'black',
                      },
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 0,
                        '& fieldset': {
                          borderColor: 'white',
                        },
                        '&:hover fieldset': {
                          borderColor: 'white',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: 'white',
                        },
                      },
                    }}
                  />
                )}
                renderOption={(props, option, { inputValue }) => {
                  const descriptionMatches = match(option.branchdesc, inputValue, { insideWords: true });
                  const descriptionParts = parse(option.branchdesc, descriptionMatches);
                  return (

                    <Box component='li' sx={{ display: "flex" }} {...props} >
                      <li style={{ flexGrow: 1 }}>
                        <div>
                          {descriptionParts?.map((part: any, index: number) => (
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
                )
              } */}
            </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Tooltip title="Quick create/search">
                  <IconButton
                    sx={{ color: 'white' }}
                    onClick={handleOpenSearch}
                    size={isMobile ? 'small' : 'medium'}
                  >
                    <SearchIcon color='inherit' />
                  </IconButton>
                </Tooltip>
                <Modal
                  open={openSearch}
                  onClose={handleCloseSearch}
                  sx={{
                    position: 'fixed',
                    zIndex: 1300,
                  }}
                >
                  <Box
                    sx={{
                      outline: 'none',
                      position: 'absolute',
                      ...modalPosition,
                    }}
                  >
                    <Paper
                      sx={{
                        borderRadius: '8px',
                        width: 400,
                        maxWidth: '90vw',
                        p: 2,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 1,
                        boxShadow: 3,
                      }}
                    >
                      <TextField
                        autoFocus
                        size='small'
                        placeholder="Try: new customer, add sales"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        inputRef={searchInputRef}
                        onKeyDown={(e) => {
                          const q = searchText.toLowerCase().trim();
                          const verbMatch = q.match(/\b(new|add|create|make|start|open|view|go\s*to|go|see)\b\s*(.*)/);
                          const verb = verbMatch?.[1] || '';
                          const term = (verbMatch ? verbMatch[2] : q.replace(/\b(new|add|create|make|start|open|view|go\s*to|go|see)\b/g, ''))?.trim();
                          const corpus = /^(open|view|go|go\s*to|see)$/.test(verb) ? allOpenCandidates : allAddCandidates;
                          const bestFallback = term
                            ? corpus
                              .map(c => ({ c, s: fuzzyScore(term, c.label.toLowerCase()) }))
                              .filter(({ s }) => s > 0)
                              .sort((a, b) => b.s - a.s)[0]?.c
                            : undefined;
                          if (filteredSuggestions.length === 0) {
                            if (e.key === 'Enter' && bestFallback) {
                              e.preventDefault();
                              handleSuggestionClick(bestFallback.path);
                              return;
                            }
                            if (e.key === 'Escape') handleCloseSearch();
                            return;
                          }
                          if (e.key === 'ArrowDown') {
                            e.preventDefault();
                            setSelectedSuggestionIndex((prev) => Math.min(prev + 1, filteredSuggestions.length - 1));
                          } else if (e.key === 'ArrowUp') {
                            e.preventDefault();
                            setSelectedSuggestionIndex((prev) => Math.max(prev - 1, 0));
                          } else if (e.key === 'Enter') {
                            e.preventDefault();
                            const chosen = filteredSuggestions[selectedSuggestionIndex] || filteredSuggestions[0];
                            if (chosen) handleSuggestionClick(chosen.path);
                          } else if (e.key === 'Escape') {
                            handleCloseSearch();
                          }
                        }}
                      />
                      <Typography variant="caption" color="text.secondary" sx={{ px: .5 }}>
                        Hint: Use verbs like <strong>new</strong>, <strong>add</strong>, <strong>open</strong>, or just type a name. Examples: "new customer", "add sales", "open products".
                      </Typography>
                      <List dense>
                        {filteredSuggestions.length === 0 && searchText.trim() !== '' ? (
                          <ListItemText primary="No matches" primaryTypographyProps={{ fontSize: 12 }} />
                        ) : (
                          filteredSuggestions.slice(0, 8).map((s, idx) => (
                            <ListItemButton
                              key={s.path}
                              selected={idx === selectedSuggestionIndex}
                              onMouseEnter={() => setSelectedSuggestionIndex(idx)}
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleSuggestionClick(s.path);
                              }}
                            >
                              <ListItemText primary={s.label} />
                            </ListItemButton>
                          ))
                        )}
                      </List>
                    </Paper>
                  </Box>
                </Modal>
                <IconButton
                  sx={{
                    color: 'white'
                  }}
                  onClick={handleNotificationClick}
                  size={isMobile ? 'small' : 'medium'}
                >
                  <NotificationsNoneIcon color='inherit' />
                  <NotificationBadge badgeContent={notifications?.length || 0} color="error" overlap="circular" />
                </IconButton>
                <Popover
                  id={notificationId}
                  open={openNotification}
                  anchorEl={notificationAnchorEl}
                  onClose={handleNotificationClose}
                  anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                  }}
                  slotProps={{
                    paper: {
                      sx: {
                        borderRadius: '8px',
                        height: 'calc(100vh - 100px)',
                        width: 340,
                        display: 'flex',
                        flexDirection: 'column',
                        p: 1,
                        gap: 1,
                        position: 'relative'
                      }
                    }
                  }}
                >
                  <Stack
                    direction={'row'}
                    alignItems={'center'}
                    justifyContent={'space-between'}
                  >
                    <Typography
                      variant='h6'
                    >
                      Notifications
                    </Typography>
                    {/* <Tooltip title="Mark all as seen">
                    <IconButton>
                      <DoneAll/>
                    </IconButton>
                  </Tooltip> */}
                  </Stack>
                  <Divider />
                  <NotificationContent
                    notifications={notifications}
                    isLoading={notificationsLoading}
                    onClose={handleNotificationClose}
                  />
                </Popover>
                {/* <Tooltip
                  title={mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                  placement='bottom'
                >
                  <IconButton
                    onClick={toggleTheme}
                    sx={{
                      color: 'white'
                    }}
                  >
                    {mode === 'dark' ? <LightMode color='inherit' /> : <DarkMode color='inherit' />}
                  </IconButton>
                </Tooltip> */}
                <Tooltip
                  title="Settings"
                  placement='bottom'
                >
                  <IconButton
                    onClick={() => navigate('/settings')}
                    sx={{
                      color: 'white'
                    }}
                    size={isMobile ? 'small' : 'medium'}
                  >
                    <SettingsOutlined color='inherit' />
                  </IconButton>
                </Tooltip>
                <IconButton
                  onClick={handleAccountMenuClick}
                  size='small'
                  sx={{
                    color: 'white'
                  }}
                  aria-describedby={accountMenuId}
                >
                  <Avatar
                    sx={{
                      bgcolor: theme.palette.primary.main,
                      color: 'white',
                      border: '1px solid white'
                    }}>
                    {userDetail?.at(0)?.firstName[0].toUpperCase()}
                  </Avatar>
                </IconButton>
                <Popover
                  id={accountMenuId}
                  anchorEl={anchorEl}
                  open={openAccontMenu}
                  onClose={handleAccountMenuClose}
                  anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                  }}
                >
                  <Stack
                    spacing={1}
                    sx={{
                      width: 340,
                      borderRadius: '8px',
                      p: 1,
                    }}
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
                      {/* <ListItemButton
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAccountMenuClose();
                          setTimeout(() => {
                            navigate('/accountSettings');
                          }, 100);
                        }}
                      >
                        <ListItemIcon>
                          <ManageAccountsOutlinedIcon fontSize='small' />
                        </ListItemIcon>
                        <ListItemText
                          primary="Account Settings"
                        />
                      </ListItemButton> */}
                      <ListItemButton
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAccountMenuClose()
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
                        <ListItemButton
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAccountMenuClose()
                          setOpenChangePasswordForm(true)
                        }}
                      >
                        <ListItemIcon>
                          <Password fontSize='small' />
                        </ListItemIcon>
                        <ListItemText
                          primary='Change Password'
                        />
                      </ListItemButton>
                    </List>
                  </Stack>
                </Popover>
              </Box>
          </Toolbar>
        </AppBar>
        {isMobile ? (
          <MuiDrawer
            variant="temporary"
            open={open}
            onClose={() => setOpen(false)}
            anchor="left"
            ModalProps={{
              keepMounted: true, // Better open performance on mobile
            }}
            sx={{
              '& .MuiDrawer-paper': {
                width: drawerWidth,
                boxSizing: 'border-box',
              },
            }}
          >
            <Box
              sx={{ height: '100vh', }}>
              <DrawerHeader
                sx={{
                  padding: '8px 16px',
                  minHeight: '64px',
                }}
              >
              
                    <img
                      src='/4loopLogo.svg'
                      alt="Logo"
                      style={{
                        maxWidth: '100%',
                        height: 'auto',
                        maxHeight: '48px',
                        width: 'auto'
                      }}
                    />
              </DrawerHeader>
              {/* Mobile-only Branch selector inside drawer */}
              {/* <Box sx={{ px: 2, pb: 1 }}>
                <Autocomplete
                  disabled={branchSelectionOff}
                  value={branch}
                  onChange={(event: any, newValue: any) => {
                    setBranch(newValue);
                  }}
                  inputValue={branchInputValue}
                  disableClearable
                  onInputChange={(event, newInputValue) => {
                    setBranchInputValue(newInputValue);
                  }}
                  options={userDetail?.at(0)?.organizationunitdefinition ? userDetail?.at(0)?.organizationunitdefinition : []}
                  getOptionLabel={(option: any) => option?.branchdesc}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Branch"
                      size='small'
                      fullWidth
                      sx={{
                        '& label': {
                          color: 'black'
                        },
                        '& label.Mui-focused': {
                          color: 'black',
                        },
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 0,
                          '& fieldset': {
                            borderColor: 'white',
                          },
                          '&:hover fieldset': {
                            borderColor: 'white',
                          },
                          '&.Mui-focused fieldset': {
                            borderColor: 'white',
                          },
                        },
                      }}
                    />
                  )}
                  renderOption={(props, option, { inputValue }) => {
                    const descriptionMatches = match(option.branchdesc, inputValue, { insideWords: true });
                    const descriptionParts = parse(option.branchdesc, descriptionMatches);
                    return (
                      <Box component='li' sx={{ display: 'flex' }} {...props} >
                        <li style={{ flexGrow: 1 }}>
                          <div>
                            {descriptionParts?.map((part: any, index: number) => (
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
              </Box> */}
              <List
                sx={{
                  '& .MuiListItemIcon-root': {
                    minWidth: 0,
                    marginRight: 2,
                  },
                }}
              >
                {
                  sideNavs?.filter((s) => !s?.hidden)?.map((nav) => (
                    <React.Fragment key={nav.name}>
                      <ListItemButton
                        LinkComponent={'a'}
                        onClick={() => {
                          if (nav.path === "*") {
                            handleExpand(nav.name)
                            setOpen(true)
                            return;
                          }
                          navigate(nav.path === '*' ? `${location.pathname}${location?.search ? location.search : ''}` : nav.path)
                          setOpen(false);
                          closeExpanded();
                        }}
                        sx={{
                          fontSize: 12,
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
                        // selected={nav?.path === location?.pathname}
                        selected={location?.pathname === '/' ? false : nav?.path?.includes(location?.pathname) || nav?.addNewPath?.includes(location?.pathname)}
                      >
                        <ListItemIcon>
                          {
                            nav?.icon
                          }
                        </ListItemIcon>
                        <ListItemText
                          primary={nav?.description}
                          primaryTypographyProps={{
                            fontSize: 14,
                          }}
                        />

                        {
                          (nav?.children?.length > 0) ?
                            (expand[nav.name] ? <ArrowDropUpIcon fontSize='small' /> : <ArrowDropDownIcon fontSize='small' />)
                            :
                            <>
                              {
                                ((nav?.hasNewPrevilage) || nav?.path?.includes(location?.pathname) || nav?.addNewPath?.includes(location?.pathname)) && (
                                  <IconButton
                                    size='small'
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(nav?.addNewPath as string)
                                    }}
                                  >
                                    <AddCircleOutlineOutlinedIcon
                                      fontSize='small'
                                      sx={{
                                        color: nav?.path?.includes(location?.pathname) || nav?.addNewPath?.includes(location?.pathname) ? 'white' : ''
                                      }}
                                    />
                                  </IconButton>
                                )
                              }
                            </>
                        }
                      </ListItemButton>
                      {
                        nav.path === '*' && (
                          <Collapse in={expand[nav.name]} timeout="auto" unmountOnExit>
                            <List
                              sx={{
                                marginLeft: 1,
                              }}
                            >
                              {
                                nav?.children?.filter((n: any) => n.hidden === false)?.map((child: any) => (
                                  <React.Fragment
                                    key={child?.name}
                                  >
                                    <ListItemButton
                                      onClick={() => {
                                        if (child?.path === '*') {
                                          handleChildExpand(child.name)
                                          setOpen(true)
                                          return;
                                        }
                                        navigate(child.path === '*' ? `${location.pathname}${location?.search ? location.search : ''}` : child.path)
                                        setOpen(false);
                                        closeExpanded();
                                      }}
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
                                      selected={child?.path === location?.pathname}
                                    >
                                      <ListItemIcon>
                                        {child?.icon}
                                      </ListItemIcon>
                                      <ListItemText
                                        primary={child?.description}
                                        primaryTypographyProps={{
                                          fontSize: 14,
                                        }}
                                      />
                                      {
                                        (child?.children?.length > 0) ? expandChild[child.name] ? <ArrowDropUpIcon fontSize='small' /> : <ArrowDropDownIcon fontSize='small' /> : null
                                      }
                                    </ListItemButton>
                                    {
                                      child?.path === '*' && (
                                        <Collapse in={expandChild[child?.name]} timeout="auto" unmountOnExit>
                                          <List
                                            sx={{
                                              ml: 1
                                            }}
                                          >
                                            {
                                              child?.children?.filter((n: any) => n.hidden === false).map((grandChild: any) => (
                                                <ListItemButton
                                                  key={grandChild?.path}
                                                  onClick={() => {
                                                    navigate(grandChild.path === '*' ? `${location.pathname}${location?.search ? location.search : ''}` : grandChild.path)
                                                    setOpen(false);
                                                    closeExpanded();
                                                  }}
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
                                                  selected={location?.pathname === '/' ? false : grandChild?.path?.includes(location?.pathname) || grandChild?.addNewPath?.includes(location?.pathname)}
                                                  onMouseEnter={(e) => {
                                                    setHoveredNavItem(grandChild?.name)
                                                  }}
                                                  onMouseLeave={(e) => {
                                                    setHoveredNavItem('')
                                                  }}
                                                >
                                                  <ListItemIcon>
                                                    {grandChild.icon}
                                                  </ListItemIcon>
                                                  <ListItemText
                                                    primary={grandChild.description}
                                                    primaryTypographyProps={{
                                                      fontSize: 14,
                                                      whiteSpace: 'nowrap',
                                                      overflow: 'hidden',
                                                      textOverflow: 'elipsis',
                                                    }}
                                                  />
                                                  {
                                                    ((grandChild?.hasNewPrevilage && hoveredNavItem === grandChild?.name) || grandChild?.path?.includes(location?.pathname) || grandChild?.addNewPath?.includes(location?.pathname)) && (
                                                      <IconButton
                                                        size='small'
                                                        onClick={(e) => {
                                                          e.stopPropagation();
                                                          navigate(grandChild?.addNewPath)
                                                        }}
                                                      >
                                                        <AddCircleOutlineOutlinedIcon
                                                          fontSize='small'
                                                          sx={{
                                                            color: grandChild?.path?.includes(location?.pathname) || grandChild?.addNewPath?.includes(location?.pathname) ? 'white' : ''
                                                          }}
                                                        />
                                                      </IconButton>
                                                    )
                                                  }
                                                </ListItemButton>
                                              ))
                                            }
                                          </List>
                                        </Collapse>
                                      )
                                    }

                                  </React.Fragment>
                                ))
                              }
                            </List>
                          </Collapse>
                        )
                      }
                    </React.Fragment>
                  ))
                }
              </List>
            </Box>
          </MuiDrawer>
        ) : (
          <Drawer
            variant="permanent"
            open={open}
            isMobile={isMobile}
          >
            <Box
              sx={{ height: '100vh', }}>
              <DrawerHeader >
                <Stack
                  direction={'row'}
                  alignItems={'center'}
                  justifyContent={'space-between'}
                  sx={{
                    width: '100%',
                  }}
                >
                  {
                    open && (
                      <img
                        src='/4loopLogo.svg'
                        width={90}
                        height={80}
                      />
                    )
                  }
                  <IconButton
                    sx={{ color: 'black' }} onClick={handleDrawerOpen}>
                    <MenuOpenIcon />
                  </IconButton>
                </Stack>
              </DrawerHeader>
              <List
                sx={{
                  '& .MuiListItemIcon-root': {
                    minWidth: 0,
                    marginRight: 2,
                  },
                }}
              >
                {
                  sideNavs?.filter((s) => !s?.hidden)?.map((nav) => (
                    <React.Fragment key={nav.name}>
                      <ListItemButton
                        LinkComponent={'a'}
                        onClick={() => {
                          if (nav.path === "*") {
                            handleExpand(nav.name)
                            setOpen(true)
                            return;
                          }
                          navigate(nav.path === '*' ? `${location.pathname}${location?.search ? location.search : ''}` : nav.path)
                          setOpen(false);
                          closeExpanded();
                        }}
                        sx={{
                          fontSize: 12,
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
                        selected={location?.pathname === '/' ? false : nav?.path?.includes(location?.pathname) || nav?.addNewPath?.includes(location?.pathname)}
                      >
                        <ListItemIcon>
                          {
                            nav?.icon
                          }
                        </ListItemIcon>
                        <ListItemText
                          primary={nav?.description}
                          primaryTypographyProps={{
                            fontSize: 14,
                          }}
                        />

                        {
                          (nav?.children?.length > 0) ?
                            (expand[nav.name] ? <ArrowDropUpIcon fontSize='small' /> : <ArrowDropDownIcon fontSize='small' />)
                            :
                            <>
                              {
                                ((nav?.hasNewPrevilage) || nav?.path?.includes(location?.pathname) || nav?.addNewPath?.includes(location?.pathname)) && (
                                  <IconButton
                                    size='small'
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(nav?.addNewPath as string)
                                    }}
                                  >
                                    <AddCircleOutlineOutlinedIcon
                                      fontSize='small'
                                      sx={{
                                        color: nav?.path?.includes(location?.pathname) || nav?.addNewPath?.includes(location?.pathname) ? 'white' : ''
                                      }}
                                    />
                                  </IconButton>
                                )
                              }
                            </>
                        }
                      </ListItemButton>
                      {
                        nav.path === '*' && (
                          <Collapse in={expand[nav.name]} timeout="auto" unmountOnExit>
                            <List
                              sx={{
                                marginLeft: 1,
                              }}
                            >
                              {
                                nav?.children?.filter((n: any) => n.hidden === false)?.map((child: any) => (
                                  <React.Fragment
                                    key={child?.name}
                                  >
                                    <ListItemButton
                                      onClick={() => {
                                        if (child?.path === '*') {
                                          handleChildExpand(child.name)
                                          setOpen(true)
                                          return;
                                        }
                                        navigate(child.path === '*' ? `${location.pathname}${location?.search ? location.search : ''}` : child.path)
                                        setOpen(false);
                                        closeExpanded();
                                      }}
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
                                      selected={child?.path === location?.pathname}
                                    >
                                      <ListItemIcon>
                                        {child?.icon}
                                      </ListItemIcon>
                                      <ListItemText
                                        primary={child?.description}
                                        primaryTypographyProps={{
                                          fontSize: 14,
                                        }}
                                      />
                                      {
                                        (child?.children?.length > 0) ? expandChild[child.name] ? <ArrowDropUpIcon fontSize='small' /> : <ArrowDropDownIcon fontSize='small' /> : null
                                      }
                                    </ListItemButton>
                                    {
                                      child?.path === '*' && (
                                        <Collapse in={expandChild[child?.name]} timeout="auto" unmountOnExit>
                                          <List
                                            sx={{
                                              ml: 1
                                            }}
                                          >
                                            {
                                              child?.children?.filter((n: any) => n.hidden === false).map((grandChild: any) => (
                                                <ListItemButton
                                                  key={grandChild?.path}
                                                  onClick={() => {
                                                    navigate(grandChild.path === '*' ? `${location.pathname}${location?.search ? location.search : ''}` : grandChild.path)
                                                    setOpen(false);
                                                    closeExpanded();
                                                  }}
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
                                                  selected={location?.pathname === '/' ? false : grandChild?.path?.includes(location?.pathname) || grandChild?.addNewPath?.includes(location?.pathname)}
                                                  onMouseEnter={(e) => {
                                                    setHoveredNavItem(grandChild?.name)
                                                  }}
                                                  onMouseLeave={(e) => {
                                                    setHoveredNavItem('')
                                                  }}
                                                >
                                                  <ListItemIcon>
                                                    {grandChild.icon}
                                                  </ListItemIcon>
                                                  <ListItemText
                                                    primary={grandChild.description}
                                                    primaryTypographyProps={{
                                                      fontSize: 14,
                                                      whiteSpace: 'nowrap',
                                                      overflow: 'hidden',
                                                      textOverflow: 'elipsis',
                                                    }}
                                                  />
                                                  {
                                                    ((grandChild?.hasNewPrevilage && hoveredNavItem === grandChild?.name) || grandChild?.path?.includes(location?.pathname) || grandChild?.addNewPath?.includes(location?.pathname)) && (
                                                      <IconButton
                                                        size='small'
                                                        onClick={(e) => {
                                                          e.stopPropagation();
                                                          navigate(grandChild?.addNewPath)
                                                        }}
                                                      >
                                                        <AddCircleOutlineOutlinedIcon
                                                          fontSize='small'
                                                          sx={{
                                                            color: grandChild?.path?.includes(location?.pathname) || grandChild?.addNewPath?.includes(location?.pathname) ? 'white' : ''
                                                          }}
                                                        />
                                                      </IconButton>
                                                    )
                                                  }
                                                </ListItemButton>
                                              ))
                                            }
                                          </List>
                                        </Collapse>
                                      )
                                    }

                                  </React.Fragment>
                                ))
                              }
                            </List>
                          </Collapse>
                        )
                      }
                    </React.Fragment>
                  ))
                }
              </List>
            </Box>
          </Drawer>
        )}
        <Box component="main" sx={{ flexGrow: 1 }}>
          <DrawerHeader />
          <drawerStateContext.Provider value={{ open, setOpen }}>
            <Box
              sx={{
                width: isMobile
                  ? '100vw'
                  : `calc(100vw - ${open ? drawerWidth + 10 : 69}px)`,
              }}
            >
              <Outlet />
            </Box>
          </drawerStateContext.Provider>
        </Box>
      </Box>
      <Modal
        open={openChangePasswordForm}
        onClose = {handleCloseChangePasswordForm}
      >
        <Box
         sx={
          smallScreen ? {
          position:'absolute',
          top:'20%',
          left:5,
          right:5,
          width: '100%',
          background:'white',
          p:2,
          borderRadius:'8px',
          boxShadow:'0 2px 4px rgba(0,0,0,0.1)'
          } :  
          {
          position:'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%,-50%)',
          width: '500px',
          background:'white',
          p:2,
          borderRadius:'8px',
          boxShadow:'0 2px 4px rgba(0,0,0,0.1)'
         }
         }
          >
          <PasswordChangeForm closeForm={handleCloseChangePasswordForm}/>
        </Box>

      </Modal>
    </>
  );
}
