import * as React from 'react';
import { styled, useTheme, Theme, CSSObject } from '@mui/material/styles';
import MuiDrawer from '@mui/material/Drawer';
import MuiAppBar, { AppBarProps as MuiAppBarProps } from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useLocation, Outlet, useNavigate, NavLink, useSearchParams } from 'react-router-dom';
import Logout from '@mui/icons-material/Logout';
import sideNavs from '../Utils/sideNavigations';
import ListItemIcon from '@mui/material/ListItemIcon';
import Collapse from '@mui/material/Collapse';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import getConsigneesForDocumentBrowser from '../api/consignees/getConsigneesForDocumentBrowser';
import { Autocomplete, Avatar, Divider, List, ListItemButton, ListItemText, Modal, Paper, Popover, Skeleton, Stack, TextField, Tooltip } from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import getUserDetail from '../api/User/getUserDetail';
import capitalizeFirstLetter from '../Utils/capitalizeFirstLetter';
import { useContext } from 'react';
import { BranchContext } from '../components/context/branchContext';
import logout from '../api/User/logoutUser';
import { sampleDocuments } from '../Utils/sampleDocuments';
import { SettingsOutlined, LightMode, DarkMode, Password, AssuredWorkload, DateRange, QrCode } from '@mui/icons-material';
import { useThemeMode } from '../contexts/ThemeContext';
import getBrandingDetails from '../api/settings/branding/getBrandingDetails';
import { useMediaQuery } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import MenuOpenIcon from '@mui/icons-material/MenuOpen';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import getGreeting from '../Utils/getGreetings';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import Badge, { badgeClasses } from '@mui/material/Badge';
import { socket } from '../api/socket'
import getNotifications from '../api/notification/getNotifications';
import NotificationContent from '../components/common/notificationContent';
import PasswordChangeForm from '../components/changePasswordForm';
import useSmallScreen from '../Utils/hooks/useSmallScreen';
import { Chip } from '@mui/material';
import DocumentPreview3 from '../components/V/preview/documentPreview3';
import PaymentReferenceLookup from '../components/common/PaymentReferenceLookup';
import WarrantyLookup from '../components/common/WarrantyLookup';
import { CbeReceiptScannerDialog } from '../components/common/CbeReceiptScannerDialog';

export const drawerWidth = 240;
export const drawerStateContext = React.createContext({
  open: false,
  setOpen: (openState: boolean) => { return }
})

// --- Recursive Nav Item Component ---
interface SidebarNavItemProps {
  item: any;
  depth?: number;
  expanded: { [key: string]: boolean };
  // Updated: onToggle now needs to know the siblings to close them
  onToggle: (name: string, siblings: string[]) => void;
  siblings: string[]; // List of sibling names at this level
  openDrawer: boolean;
  setOpenDrawer: (open: boolean) => void;
  navigate: any;
  location: any;
  closeExpanded?: () => void;
}

const SidebarNavItem: React.FC<SidebarNavItemProps> = ({
  item,
  depth = 0,
  expanded,
  onToggle,
  siblings,
  openDrawer,
  setOpenDrawer,
  navigate,
  location,
  closeExpanded
}) => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [isHovered, setIsHovered] = React.useState(false);

  if (item.hidden) return null;

  const hasChildren = item.children && item.children.length > 0;
  const isExpanded = expanded[item.name];

  // Calculate indentation based on depth
  const paddingLeft = depth === 0 ? 2 : 2 + (depth * 2);

  const isSelected = location?.pathname === '/'
    ? false
    : item?.path?.includes(location?.pathname) || item?.addNewPath?.includes(location?.pathname);

  const handleItemClick = (e: React.MouseEvent) => {
    if (hasChildren || item.path === '*') {
      // Pass the current item name AND the list of siblings to the toggle function
      onToggle(item.name, siblings);
      if (!openDrawer) {
        setOpenDrawer(true);
      }
      return;
    }

    navigate(item.path);
    if (window.innerWidth < 900) {
      setOpenDrawer(false);
    }
    if (closeExpanded) closeExpanded();
  };

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(item.addNewPath);
  };

  const showAddButton = (item.hasNewPrevilage && isHovered)

  // Pre-calculate siblings for children (Level + 1)
  const childSiblings = hasChildren ? item.children.map((child: any) => child.name) : [];

  return (
    <>
      <ListItemButton
        onClick={handleItemClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        selected={isSelected}
        sx={{
          pl: paddingLeft,
          fontSize: 12,
          '&.Mui-selected': {
            color: 'white',
            borderRadius: '8px',
            m: 0.5,
            background: theme.palette.primary.main,
            '& .MuiListItemIcon-root': {
              color: 'white',
            },
            '&:hover': {
              color: 'white',
              background: theme.palette.primary.main
            }
          },
        }}
      >
        <ListItemIcon sx={{ minWidth: 40 }}>
          {item.icon}
        </ListItemIcon>

        <ListItemText
          primary={item.description}
          primaryTypographyProps={{
            fontSize: 14,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        />

        {hasChildren ? (
          isExpanded ? <ArrowDropUpIcon fontSize='small' /> : <ArrowDropDownIcon fontSize='small' />
        ) : (
          <>
            {showAddButton && item.addNewPath && (
              <IconButton
                size='small'
                onClick={handleAddClick}
              >
                <AddCircleOutlineOutlinedIcon
                  fontSize='small'
                  sx={{
                    color: isSelected ? 'white' : ''
                  }}
                />
              </IconButton>
            )}
          </>
        )}
      </ListItemButton>

      {hasChildren && (
        <Collapse in={isExpanded} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {item.children.map((child: any) => (
              <SidebarNavItem
                key={child.name}
                item={child}
                depth={depth + 1}
                expanded={expanded}
                onToggle={onToggle}
                siblings={childSiblings} // Pass the calculated siblings down
                openDrawer={openDrawer}
                setOpenDrawer={setOpenDrawer}
                navigate={navigate}
                location={location}
                closeExpanded={closeExpanded}
              />
            ))}
          </List>
        </Collapse>
      )}
    </>
  );
};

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
    ...(isMobile ? {
      '& .MuiDrawer-paper': {
        width: drawerWidth,
        boxSizing: 'border-box',
      },
    } : {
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
  const theme = useTheme();
  const queryClient = useQueryClient();
  const userLoggedIn = localStorage.getItem('code')
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { smallScreen } = useSmallScreen()
  const isEmbaskuDomain = (typeof window !== 'undefined') && [
    '72.62.21.78', '153.92.209.128', 'app.endurancealuminum.cloud',
    'endurance.technotrendset.net',
    'test.4loopes.com',
    "endurance.4loop.tech",
    'localhost',
    "imperial.4loop.tech",
  ].includes(window.location.hostname);
  const isEmbasku = (
    activeBranch === 'OUD100007990' ||
    activeBranch === 'OUD100007984' ||
    activeBranch === 'OUD100007985' ||
    activeBranch === 'OUD100007836'
  ) && isEmbaskuDomain

  const { data: companyInfo, isLoading } = useQuery({
    queryKey: ['companyInfo'],
    queryFn: () => getConsigneesForDocumentBrowser({ gslType: 0 }),
    enabled: !companyDetail
  })
  const { data: brandingDetails } = useQuery({
    queryKey: ['get_branding_detail'],
    queryFn: () => getBrandingDetails(),
    staleTime: Infinity,
    enabled: Boolean(userLoggedIn),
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
  const [searchParams, setSearchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const addSearchParam = (name: string, value: string) => {
    params.set(name, value);
    setSearchParams(params);
  };
  const removeSearchParam = (name: string) => {
    params.delete(name);
    setSearchParams(params);
  };
  const [branchSelectionOff, setBranchSelectionOff] = React.useState(true)
  const location = useLocation()
  const [open, setOpen] = React.useState(false);
  const [expandedItems, setExpandedItems] = React.useState<{ [key: string]: boolean }>({});
  // --- CHANGED: Logic to auto-close siblings ---
  const handleToggleExpand = (name: string, siblings: string[]) => {
    setExpandedItems((prev) => {
      const newState = { ...prev };

      // 1. Close all siblings at the same level
      siblings.forEach(siblingName => {
        if (siblingName !== name) {
          newState[siblingName] = false;
        }
      });

      // 2. Toggle the specific item clicked
      newState[name] = !prev[name];

      return newState;
    });
  };

  const closeExpanded = () => {
    // Optional: Logic to close expanded items
  }

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLButtonElement>(null);
  const openAccontMenu = Boolean(anchorEl);
  const accountMenuId = openAccontMenu ? 'account-menu-popover' : undefined;
  const handleAccountMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleAccountMenuClose = () => {
    setAnchorEl(null);
  };

  const [branch, setBranch] = React.useState<any>(null)
  const [branchInputValue, setBranchInputValue] = React.useState('')
  const handleDrawerOpen = () => {
    setOpen(!open);
  };
  const logoutMutation = useMutation({
    mutationKey: ['logout'],
    mutationFn: logout
  })
  const navigate = useNavigate()

  const [openSearch, setOpenSearch] = React.useState(false);
  const [searchButtonEl, setSearchButtonEl] = React.useState<HTMLButtonElement | null>(null);

  const modalPosition = React.useMemo(() => {
    const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 400;
    const top = searchButtonEl ? searchButtonEl.getBoundingClientRect().bottom + 8 : 64;

    if (isMobile || !searchButtonEl || !openSearch || viewportWidth < 500) {
      return {
        top,
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'calc(100vw - 24px)',
        maxWidth: 400,
      };
    }

    const rect = searchButtonEl.getBoundingClientRect();
    const modalWidth = Math.min(400, viewportWidth - 32);
    let left = rect.left + (rect.width / 2) - (modalWidth / 2);
    left = Math.max(16, Math.min(left, viewportWidth - modalWidth - 16));
    return { top, left, width: modalWidth, transform: 'none' };
  }, [searchButtonEl, openSearch, isMobile]);

  const [searchText, setSearchText] = React.useState('');
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = React.useState(0);
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);

  type Candidate = { label: string; path: string };

  const getAddCandidates = React.useCallback((): Candidate[] => {
    const map = new Map<string, Candidate>();
    const pushIf = (desc?: string, path?: string, hidden?: boolean) => {
      if (!hidden && desc && path && !map.has(path)) {
        map.set(path, { label: `Add ${desc}`, path });
      }
    };
    const recurse = (items: any[]) => {
      items.forEach(nav => {
        pushIf(nav?.description, nav?.addNewPath, nav?.hidden);
        if (Array.isArray(nav?.children)) recurse(nav.children);
      });
    }
    recurse(sideNavs);
    return Array.from(map.values());
  }, []);

  const getOpenCandidates = React.useCallback((): Candidate[] => {
    const map = new Map<string, Candidate>();
    const pushIf = (desc?: string, path?: string, hidden?: boolean) => {
      if (!hidden && desc && path && path !== '*' && !map.has(path)) {
        map.set(path, { label: `Open ${desc}`, path });
      }
    };
    const recurse = (items: any[]) => {
      items.forEach(nav => {
        pushIf(nav?.description, nav?.path, nav?.hidden);
        if (Array.isArray(nav?.children)) recurse(nav.children);
      });
    }
    recurse(sideNavs);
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
          score += 1 + streak;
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
    const match = q.match(/\b(new|add|create|make|start|open|view|go\s*to|go|see)\b\s*(.*)/);
    const verb = match?.[1] || '';
    const term = (match ? match[2] : q.replace(/\b(new|add|create|make|start|open|view|go\s*to|go|see)\b/g, ''))?.trim();

    let corpus: Candidate[];
    if (/^(open|view|go|go\s*to|see)$/.test(verb)) {
      corpus = allOpenCandidates;
    } else if (/^(new|add|create|make|start)$/.test(verb)) {
      corpus = allAddCandidates;
    } else {
      const map = new Map<string, Candidate>();
      [...allAddCandidates, ...allOpenCandidates].forEach((c) => {
        const key = `${c.label}|${c.path}`;
        if (!map.has(key)) map.set(key, c);
      });
      corpus = Array.from(map.values());
    }

    if (!term) {
      return corpus.slice(0, 20);
    }

    const coreLabel = (label: string) => label.replace(/^(add|open)\s+/i, '').toLowerCase();
    const tokens = term.split(/\s+/).filter(Boolean);

    const substringMatches = corpus.filter((c) => {
      const core = coreLabel(c.label);
      return tokens.every(t => core.includes(t));
    });

    if (substringMatches.length > 0) {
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

  React.useEffect(() => {
    setSelectedSuggestionIndex(0);
  }, [searchText, openSearch, filteredSuggestions.length]);

  React.useEffect(() => {
    if (openSearch) {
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
    setOpenSearch(false);
    setSearchText('');
    setSelectedSuggestionIndex(0);
    setSearchButtonEl(null);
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

  // --- Payment Reference Lookup ---
  const [payRefAnchorEl, setPayRefAnchorEl] = React.useState<HTMLButtonElement | null>(null);
  const openPayRef = Boolean(payRefAnchorEl);
  const handlePayRefClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setPayRefAnchorEl(event.currentTarget);
  };
  const handlePayRefClose = () => {
    setPayRefAnchorEl(null);
  };

  // --- Warranty Lookup ---
  const [warrantyAnchorEl, setWarrantyAnchorEl] = React.useState<HTMLButtonElement | null>(null);
  const openWarranty = Boolean(warrantyAnchorEl);
  const handleWarrantyClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setWarrantyAnchorEl(event.currentTarget);
  };
  const handleWarrantyClose = () => {
    setWarrantyAnchorEl(null);
  };

  const [payRefPreviewOpen, setPayRefPreviewOpen] = React.useState(false);
  const [payRefPreviewCode, setPayRefPreviewCode] = React.useState<string | undefined>(undefined);
  const [payRefPreviewType, setPayRefPreviewType] = React.useState<'L' | 'NL'>('L');

  const handlePayRefCardClick = (item: any) => {
    handlePayRefClose();
    setPayRefPreviewCode(item.voucher);
    setPayRefPreviewType(item.isLineitem ? 'L' : 'NL');
    setPayRefPreviewOpen(true);
    addSearchParam('detailOpen', 'true')
    addSearchParam('selectedDocument', item.voucher)
    addSearchParam('type', item.isLineitem ? 'L' : 'NL');
  };
  const handlePayRefPreviewClose = () => {
    setPayRefPreviewOpen(false);
    setPayRefPreviewCode(undefined);
    removeSearchParam('detailOpen')
    removeSearchParam('selectedDocument')
    removeSearchParam('type')
  };
  const [openChangePasswordForm, setOpenChangePasswordForm] = React.useState(false)
  const handleCloseChangePasswordForm = () => {
    setOpenChangePasswordForm(false)
  }
  const [openScanner, setOpenScanner] = React.useState(false);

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
        const companyDetail = companyInfo?.at(0)
        let companyCityAddress = null;
        if (companyDetail?.address?.length > 0) {
          const cityAddress = companyDetail?.address?.find((address: any) => address?.preference === 'PREFE000000455')
          if (cityAddress) {
            companyCityAddress = cityAddress?.value
          }
        }
        setCompanyDetail({ ...companyDetail, cityAddress: companyCityAddress })
      }
    }
  }, [companyInfo])

  React.useEffect(() => {
    const registerSocketUser = () => {
      const userCode = userDetail?.at(0)?.usercode
      if (userCode) {
        socket.emit('register', userCode)
      }
    }

    socket.connect();
    socket.on('connect', registerSocketUser);
    registerSocketUser();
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

      if (message && message.code) {
        queryClient.setQueryData(['get_notifications'], (prev: any) => {
          const existing = Array.isArray(prev) ? prev : [];
          if (existing.some((item: any) => String(item?.code) === String(message.code))) {
            return existing;
          }
          return [message, ...existing];
        });
      } else {
        queryClient.invalidateQueries({ queryKey: ['get_notifications'] });
      }

      // Play notification sound
      const playNotificationSound = () => {
        try {
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();

          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);

          oscillator.frequency.value = 800;
          oscillator.type = 'sine';

          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
          console.error('Error playing notification sound:', error);
        }
      };

      playNotificationSound();

      const documentDetail = sampleDocuments?.find((sample: any) => sample?.voucherDef == message?.reference)
      const date = message?.createdAt
      if (documentDetail?.name && "serviceWorker" in navigator && navigator.serviceWorker.controller) {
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
      socket.off('connect')
      socket.off('notification')
      socket.disconnect();
    }
  }, [])

  React.useEffect(() => {
    if (!open) {
      setExpandedItems({});
    }
  }, [open]);

  // --- DRAWER CONTENT ---

  // Calculate top-level siblings (names of all root nav items)
  const rootSiblings = sideNavs?.map(s => s.name) || [];

  const drawerContent = (
    <Box sx={{ height: '100vh', }}>
      <DrawerHeader sx={{ padding: '8px 16px', minHeight: '64px' }}>
        {!isMobile && brandingDetails?.mainLogoUrl && open && <img src={brandingDetails?.mainLogoUrl} width={90} height={80} style={{ objectFit: 'contain' }} />}
        {isMobile && brandingDetails?.mainLogoUrl && <img src={brandingDetails?.mainLogoUrl} style={{ maxWidth: '100%', maxHeight: '48px', objectFit: 'contain' }} />}
        {!isMobile && <IconButton sx={{ color: 'black', ml: 'auto' }} onClick={handleDrawerOpen}><MenuOpenIcon /></IconButton>}
      </DrawerHeader>
      {isMobile && (
        <Box sx={{ px: 2, pb: 1 }}>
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
                  '& label': { color: 'black' },
                  '& label.Mui-focused': { color: 'black', },
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 0,
                    '& fieldset': { borderColor: 'white', },
                    '&:hover fieldset': { borderColor: 'white', },
                    '&.Mui-focused fieldset': { borderColor: 'white', },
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
        </Box>
      )}

      <List
        sx={{
          '& .MuiListItemIcon-root': {
            minWidth: 0,
            marginRight: 2,
          },
        }}
      >
        {sideNavs?.filter((s) => !s?.hidden)?.map((nav) => (
          <SidebarNavItem
            key={nav.name}
            item={nav}
            depth={0}
            expanded={expandedItems}
            onToggle={handleToggleExpand}
            siblings={rootSiblings} // Pass top-level siblings here
            openDrawer={open}
            setOpenDrawer={setOpen}
            navigate={navigate}
            location={location}
            closeExpanded={closeExpanded}
          />
        ))}
      </List>
    </Box>
  );

  return (
    <>
      <Box sx={{ display: 'flex', }}>
        <AppBar position="fixed" open={open} isMobile={isMobile}>
          <Toolbar
            disableGutters
            sx={{
              justifyContent: 'space-between',
              px: { xs: 1, sm: 2 },
              minHeight: { xs: 56, sm: 64 },
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0, flexShrink: 1 }}>
              <IconButton
                aria-label="open drawer"
                onClick={handleDrawerOpen}
                edge="start"
                size={isMobile ? 'small' : 'medium'}
                sx={{
                  mr: isMobile ? 0.5 : 2,
                  p: isMobile ? 0.5 : 1,
                  color: 'white',
                  ...(open && !isMobile && { display: 'none' })
                }}
              >
                <MenuIcon fontSize='small' color='inherit' />
              </IconButton>
              <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
                <Typography
                  variant="subtitle1"
                  sx={{
                    color: 'white',
                    fontWeight: 'bold',
                    ml: isMobile ? 0.5 : 2,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: isMobile ? '90px' : '220px',
                    fontSize: isMobile ? '0.875rem' : '1rem',
                  }}
                >
                  {
                    isLoading ?
                      <Skeleton animation="wave" width={isMobile ? 60 : 120} />
                      :
                      isEmbasku ? 'Embaksu Trading Plc' : companyDetail?.name || ''
                  }
                </Typography>
              </Box>
            </Box>
            {!isMobile && (
              <Box sx={{ width: 200 }}>
                <Autocomplete
                  disabled={branchSelectionOff}
                  value={branch}
                  onChange={(event: any, newValue: any) => { setBranch(newValue); }}
                  inputValue={branchInputValue}
                  disableClearable
                  onInputChange={(event, newInputValue) => { setBranchInputValue(newInputValue); }}
                  options={userDetail?.at(0)?.organizationunitdefinition ? userDetail?.at(0)?.organizationunitdefinition : []}
                  getOptionLabel={(option: any) => option?.branchdesc}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Branch"
                      size='small'
                      sx={{
                        '& label': { color: 'black' },
                        '& label.Mui-focused': { color: 'black', },
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 0,
                          '& fieldset': { borderColor: 'white', },
                          '&:hover fieldset': { borderColor: 'white', },
                          '&.Mui-focused fieldset': { borderColor: 'white', },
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
              </Box>
            )}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: { xs: 0.25, sm: 0.5, md: 1 },
                flexShrink: 0,
              }}
            >
              <Tooltip title="Quick create/search">
                <IconButton
                  sx={{ color: 'white', p: isMobile ? 0.5 : 1 }}
                  onClick={handleOpenSearch}
                  size={isMobile ? 'small' : 'medium'}
                >
                  <SearchIcon color='inherit' fontSize={isMobile ? 'small' : 'medium'} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Check Existing Payment Reference Numbers">
                <IconButton
                  sx={{ color: 'white', p: isMobile ? 0.5 : 1 }}
                  size={isMobile ? 'small' : 'medium'}
                  onClick={handlePayRefClick}
                >
                  <AssuredWorkload color='inherit' fontSize={isMobile ? 'small' : 'medium'} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Check Waranty Period Validity">
                <IconButton
                  sx={{ color: 'white', p: isMobile ? 0.5 : 1 }}
                  size={isMobile ? 'small' : 'medium'}
                  onClick={handleWarrantyClick}
                >
                  <DateRange color='inherit' fontSize={isMobile ? 'small' : 'medium'} />
                </IconButton>
              </Tooltip>
              <Popover
                open={openPayRef}
                anchorEl={payRefAnchorEl}
                onClose={handlePayRefClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                  paper: {
                    sx: {
                      borderRadius: '12px',
                      width: 380,
                      maxWidth: '95vw',
                      p: 0,
                      overflow: 'hidden',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                    }
                  }
                }}
              >
                <PaymentReferenceLookup onCardClick={handlePayRefCardClick} />
              </Popover>
              <Popover
                open={openWarranty}
                anchorEl={warrantyAnchorEl}
                onClose={handleWarrantyClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                  paper: {
                    sx: {
                      borderRadius: '12px',
                      width: 380,
                      maxWidth: '95vw',
                      p: 0,
                      overflow: 'hidden',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                    }
                  }
                }}
              >
                <WarrantyLookup />
              </Popover>
              <MuiDrawer
                anchor="right"
                open={payRefPreviewOpen}
                onClose={handlePayRefPreviewClose}
              >
                <DrawerHeader />
                {payRefPreviewCode && (
                  <DocumentPreview3
                    handlePreviewClose={handlePayRefPreviewClose}
                    origin='reference'
                    type={payRefPreviewType}
                  // providedDocumentCode={payRefPreviewCode}
                  />
                )}
              </MuiDrawer>
              <Modal
                open={openSearch}
                onClose={handleCloseSearch}
                sx={{
                  position: 'fixed',
                  zIndex: 1300,
                }}
              >
                <Box sx={{ outline: 'none', position: 'absolute', boxSizing: 'border-box', ...modalPosition, }}>
                  <Paper sx={{ borderRadius: '8px', width: '100%', boxSizing: 'border-box', p: 2, display: 'flex', flexDirection: 'column', gap: 1, boxShadow: 3, }}>
                    <TextField
                      autoFocus
                      fullWidth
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
                    <List dense>
                      {filteredSuggestions.slice(0, 8).map((s, idx) => (
                        <ListItemButton
                          key={s.path}
                          selected={idx === selectedSuggestionIndex}
                          onMouseEnter={() => setSelectedSuggestionIndex(idx)}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleSuggestionClick(s.path)
                          }}
                        >
                          <ListItemText primary={s.label} />
                        </ListItemButton>
                      ))}
                    </List>
                  </Paper>
                </Box>
              </Modal>
              <IconButton
                sx={{ color: 'white', p: isMobile ? 0.5 : 1 }}
                onClick={handleNotificationClick}
                size={isMobile ? 'small' : 'medium'}
              >
                <NotificationsNoneIcon color='inherit' fontSize={isMobile ? 'small' : 'medium'} />
                <NotificationBadge max={999} badgeContent={notifications?.length || 0} color="error" overlap="circular" />
              </IconButton>
              <Popover
                id={notificationId}
                open={openNotification}
                anchorEl={notificationAnchorEl}
                onClose={handleNotificationClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right', }}
                transformOrigin={{ vertical: 'top', horizontal: 'right', }}
                slotProps={{
                  paper: {
                    sx: {
                      borderRadius: '8px',
                      height: 'calc(100vh - 100px)',
                      width: { xs: 300, sm: 340 },
                      maxWidth: '92vw',
                      display: 'flex',
                      flexDirection: 'column',
                      p: 1,
                      gap: 1,
                      position: 'relative'
                    }
                  }
                }}
              >
                <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                  <Typography variant='h6'>Notifications</Typography>
                </Stack>
                <Divider />
                <NotificationContent
                  notifications={notifications}
                  isLoading={notificationsLoading}
                  onClose={handleNotificationClose}
                />
              </Popover>
              <Tooltip title="Scan CBE receipt" placement='bottom'>
                <IconButton
                  onClick={() => setOpenScanner(true)}
                  sx={{ color: 'white', p: isMobile ? 0.5 : 1 }}
                  size={isMobile ? 'small' : 'medium'}
                >
                  <QrCode color='inherit' fontSize={isMobile ? 'small' : 'medium'} />
                </IconButton>
              </Tooltip>
              <Tooltip title="Settings" placement='bottom'>
                <IconButton
                  onClick={() => navigate('/settings')}
                  sx={{ color: 'white', p: isMobile ? 0.5 : 1 }}
                  size={isMobile ? 'small' : 'medium'}
                >
                  <SettingsOutlined color='inherit' fontSize={isMobile ? 'small' : 'medium'} />
                </IconButton>
              </Tooltip>
              <IconButton
                onClick={handleAccountMenuClick}
                size={isMobile ? 'small' : 'medium'}
                sx={{ color: 'white', p: isMobile ? 0.5 : 1 }}
                aria-describedby={accountMenuId}
              >
                <Avatar
                  sx={{
                    width: isMobile ? 28 : 36,
                    height: isMobile ? 28 : 36,
                    fontSize: isMobile ? '0.85rem' : '1.1rem',
                    bgcolor: theme.palette.primary.main,
                    color: 'white',
                    border: '1px solid white'
                  }}>
                  {userDetail?.at(0)?.firstName?.at(0)?.toUpperCase()}
                </Avatar>
              </IconButton>
              <Popover
                id={accountMenuId}
                anchorEl={anchorEl}
                open={openAccontMenu}
                onClose={handleAccountMenuClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right', }}
                transformOrigin={{ vertical: 'top', horizontal: 'right', }}
              >
                <Stack spacing={1} sx={{ width: { xs: 280, sm: 340 }, maxWidth: '92vw', borderRadius: '8px', p: 1 }}>
                  <Box>
                    {
                      userDetailLoading ? <Skeleton /> :
                        (
                          <Stack direction={'row'} alignItems={'center'} spacing={.5}>
                            <Typography fontWeight={'bold'}>{`${getGreeting()},`}</Typography>
                            <Typography>{(`${userDetail?.at(0)?.firstName ? capitalizeFirstLetter(userDetail?.at(0)?.firstName) : ''} ${userDetail?.at(0)?.lastName ? capitalizeFirstLetter(userDetail?.at(0)?.lastName) : ''}`)}</Typography>
                          </Stack>
                        )
                    }
                    <Typography>{userDetailLoading ? <Skeleton /> : (`${userDetail?.at(0)?.roledesc ? capitalizeFirstLetter(userDetail?.at(0)?.roledesc) : ''}`)}</Typography>
                  </Box>
                  <Divider />
                  <List sx={{ '& .MuiListItemIcon-root': { minWidth: 0, marginRight: 2 } }}>
                    <ListItemButton onClick={(e) => { e.stopPropagation(); handleAccountMenuClose(); localStorage.clear(); logoutMutation.mutate(); navigate('/auth/signin') }}>
                      <ListItemIcon><Logout fontSize='small' /></ListItemIcon>
                      <ListItemText primary='Logout' />
                    </ListItemButton>
                    <ListItemButton onClick={(e) => { e.stopPropagation(); handleAccountMenuClose(); setOpenChangePasswordForm(true) }}>
                      <ListItemIcon><Password fontSize='small' /></ListItemIcon>
                      <ListItemText primary='Change Password' />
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
            ModalProps={{ keepMounted: true }}
            sx={{
              '& .MuiDrawer-paper': {
                width: drawerWidth,
                boxSizing: 'border-box',
              },
            }}
          >
            {drawerContent}
          </MuiDrawer>
        ) : (
          <Drawer
            variant="permanent"
            open={open}
            isMobile={isMobile}
          >
            {drawerContent}
          </Drawer>
        )}
        <Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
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
        onClose={handleCloseChangePasswordForm}
      >
        <Box
          sx={
            smallScreen ? {
              position: 'absolute',
              top: '20%',
              left: 5,
              right: 5,
              width: '100%',
              background: 'white',
              p: 2,
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            } :
              {
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%,-50%)',
                width: '500px',
                background: 'white',
                p: 2,
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }
          }
        >
          <PasswordChangeForm closeForm={handleCloseChangePasswordForm} />
        </Box>
      </Modal>
      <CbeReceiptScannerDialog
        open={openScanner}
        onClose={() => setOpenScanner(false)}
      />
    </>
  );
}