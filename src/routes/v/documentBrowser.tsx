import * as React from 'react';
import { GridRowSelectionModel, } from '@mui/x-data-grid';
import Box from '@mui/material/Box'
import Select, { SelectChangeEvent } from '@mui/material/Select'
import { Autocomplete, FormControl, FormControlLabel, InputLabel, MenuItem, Stack, TextField, Tooltip, IconButton, Divider, createFilterOptions, Typography, Button, Drawer, Modal, Paper, Dialog, useMediaQuery, DialogActions, DialogContent, DialogTitle, DialogContentText, Pagination, Checkbox, Chip, Switch, ToggleButtonGroup, ToggleButton, Collapse } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import Grid from '@mui/material/Grid'
import { useTheme, alpha } from '@mui/material/styles'
import AddIcon from '@mui/icons-material/Add';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import useDate from '../../Utils/hooks/useDate';
import dateCriteria from '../../Utils/dateCriteria';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import getDocuments from '../../api/document/getDocuments';
import dayjs from 'dayjs';
import Menu from '@mui/material/Menu';
import { sampleDocuments } from '../../Utils/sampleDocuments';
import updateVoucherState from '../../api/document/upateDocumentState';
import CustomAlert from '../../components/common/alert';
import getStores from '../../api/Warehouse/store/getStores';
import getItems from '../../api/Warehouse/item/getItems';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import getUsers from '../../api/User/getUsersForLogin';
import getDocumentPrivelages from '../../api/document/getDocumentPrivielages';
import getDocumentStates from '../../api/document/getDocumentStateList';
import { DrawerHeader, } from '../root';
import CloseIcon from '@mui/icons-material/Close';
import useReactRouterQuery from '../../Utils/hooks/useQuery';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import TuneIcon from '@mui/icons-material/Tune';
import FilterListIcon from '@mui/icons-material/FilterList';
import { BranchContext } from '../../components/context/branchContext';
import getConsigneeOfDocumentDef from '../../api/document/getConsigneeOfADocumentDef';
import utc from 'dayjs/plugin/utc'
import getFieldFormat from '../../api/consignees/getFieldFormat';
import { FadingBalls } from 'react-cssfx-loading';
import DocumentPreview3 from '../../components/V/preview/documentPreview3';
import HandshakeIcon from '@mui/icons-material/Handshake';
import BASE_URL from '../../api/apiConfig';
import { Check, Refresh } from '@mui/icons-material';
import Slide from '@mui/material/Slide';
import { TransitionProps } from '@mui/material/transitions';
import ManualConsumption from '../../components/V/manualConsumption';
dayjs.extend(utc)
const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});
// Grid columns
import getDocumentReferenceInfo from '../../api/document/getDocumentReferenceInfo';
import MainDocumentForm from './documentPrepareForm';
import NonLineItemDocumentForm from './nonLIneItemDocumentPrepareForm';
import getConfiguration from '../../api/common/getConfigurationSetting';
import CustomDataGrid from '../../components/common/customDatagrid';
import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import PlanASalesImport from '../../components/V/planASalesImport';
import ConsumptionAnomalies from '../../components/V/consumptionAnomalies';
import DocumentCardView from '../../components/V/documentCardView';
import ProductionCalendarView from '../../components/V/productionCalendarView';
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined';
// Module augmentation for Custom Toolbar props
declare module '@mui/x-data-grid' {
  interface ToolbarPropsOverrides {
    codeSearchValue: string;
    onCodeSearchChange: (value: string) => void;
    onCodeSearch: () => void;
    showLoggedinUserDocuments: boolean;
    clearLoggedInUser: () => void;
  }
}
const columnHelper = createColumnHelper();
export default function DocumentBrowser() {
  const query = useReactRouterQuery()
  const documentType = query.get('type')
  const queryClient = useQueryClient();
  const [columns2, setColumns2] = React.useState<ColumnDef<unknown, any>[]>([])
  const stateUpdateMutation = useMutation({
    mutationFn: updateVoucherState,
    onSuccess: (data, variables, context) => {
      const { ids } = variables as { ids: string[] }
      setRowSelectionModel(prev => prev.filter(id => !ids.includes(id as string)))
      setNotficationSeverity('success')
      setOpenVoidReason(false);
      setVoidActivityDefn('');
      setVoidReason('');
      queryClient.invalidateQueries({
        predicate: (query) => (
          query.queryKey[0] === 'document_list'
        )
      })
      queryClient.invalidateQueries({
        predicate: (query) => (
          query.queryKey[0] === 'document_info'
        )
      })
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'reference_info'
      })
    },
    onError: () => {
      setNotficationSeverity('error')
    },
    onSettled: () => {
      setNotificationSnackbarOpen(true)
      handleClose()
      handleContextMenuClose()
    }
  })
  const [openManualConsumption, setOpenManualConsumption] = React.useState(false);
  const handleClickOpenManualConsumption = () => {
    setOpenManualConsumption(true);
  };
  const handleCloseManualConsumption = () => {
    setOpenManualConsumption(false);
  };

  const [openPlanASalesImport, setOpenPlanASalesImport] = React.useState(false);
  const handleClickOpenPlanASalesImport = () => {
    setOpenPlanASalesImport(true);
  };
  const handleClosePlanASalesImport = () => {
    setOpenPlanASalesImport(false);
  };
  const [openAnomalies, setOpenAnomalies] = React.useState(false);
  const handleClickOpenAnomalies = () => {
    setOpenAnomalies(true);
  };
  const handleCloseAnomalies = () => {
    setOpenAnomalies(false);
  };
  const [referenceError, setReferenceError] = React.useState({
    error: false,
    errorMessage: 'Reference Error',
  })
  // const queryClient = useQueryClient();
  const [selectedRow, setSelectedRow] = React.useState<string>()
  const [contextMenu, setContextMenu] = React.useState<{
    mouseX: number;
    mouseY: number;
  } | null>(null);
  const handleContextMenu = (event: React.MouseEvent) => {
    // if(selectedDocument?.LastObjectState === 'OSD000000044'){
    //   return 
    // }
    event.preventDefault();
    setSelectedRow(String(event.currentTarget.getAttribute('data-id')));
    setContextMenu(
      contextMenu === null && selectedDocument?.LastObjectState !== 'OSD000000044'
        ? { mouseX: event.clientX - 2, mouseY: event.clientY - 4 }
        : null,
    );
  };

  const handleContextMenuClose = () => {
    setContextMenu(null);
  };
  const { activeBranch, userDetail } = React.useContext(BranchContext)
  const [branch, setBranch] = React.useState<any>([])
  const [branchsesForFilter, setBranchesForFilter] = React.useState<null | string[]>(null)
  const [branchInputValue, setBranchInputValue] = React.useState('')
  const [showDocumentDetail, setShowDocumentDetail] = React.useState(query.get('detailOpen') ? true : false)
  const handlePreviewClose = () => {
    setShowDocumentDetail(false)
    removePrams('detailOpen')
    removePrams('selectedDocument')
  }

  const [branchSelectionOff, setBranchSelectionOff] = React.useState(true)
  const handleDocumentEdit = (documentTitle: string, documentCode: string, isEditable: boolean) => {
    if (!isEditable) {
      setReferenceError({
        error: true,
        errorMessage: 'This document is currently referenced by other documents and cannot be edited directly. Please consider creating a new version or revising documents that reference this one.'
      })
      handleContextMenuClose()
      return;
    }
    if (documentType === 'NL') {
      navigate(`/document/${documentTitle}/${documentCode}/editNL`)
      return;
    }
    navigate(`/document/${documentTitle}/${documentCode}/edit`, { state: { documentViewState: location?.search } })
  }
  const handleContextMenuClick = (activityData: { stateCode: string, hasEffect: boolean, activityDef: string }) => {

    if (stateUpdateMutation.isPending) {
      return
    }
    if (selectedDocument?.LastObjectState === 'OSD000000044' || (selectedDocument?.LastObjectState === 'OSD000000045' && activityData?.stateCode === 'OSD000000051')) {
      return
    }
    if (activityData?.stateCode === 'OSD000000051' || activityData?.stateCode === 'OSD000000100') {
      handleDocumentEdit(
        title!,
        selectedRow!,
        Array.isArray(selectedDocument?.refering) && selectedDocument?.refering?.length > 0 ? selectedDocument?.refering?.every((ref: any) => ref?.isvoid) : true
      )
      return;
    }
    handleObjectstateClick({
      activityDefinition: activityData?.activityDef,
      hasIssuingEffect: activityData?.hasEffect,
      objectstateCode: activityData?.stateCode
    },
      selectedRow
    )
  }
  const enableCheckForAnomalies = false
  const [documentIdToPreview, setDocumentIdToPreview] = React.useState('')
  const { title } = useParams()
  const userDocuments = JSON.parse(localStorage.getItem('userDocuments') as string)
  const dId = sampleDocuments?.find((sample: any) => sample.name === title!.replace(/-/g, ' '))?.voucherDef
  const currentDocument = userDocuments?.find((ud: any) => ud?.voucherDefinition === dId)
  const isProductionDocument =
    currentDocument?.moduleDescription?.trim().toLowerCase() === 'production' ||
    title?.replace(/-/g, ' ').trim().toLowerCase().includes('production')
  const [showProductionCalendar, setShowProductionCalendar] = React.useState(false)
  const userAllowedActivites = currentDocument?.ActivityDefn?.map((ad: any) => ad?.objectstateCode)
  const userHasPreparePrevilage = userAllowedActivites?.includes("OSD000000043")
  const [code, setCode] = React.useState('')
  const [openAdvancedFilter, setOpenAdvancedFilter] = React.useState(false)
  const [notificationSnackbarOpen, setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity, setNotficationSeverity] = React.useState<'error' | 'success' | undefined>()
  const handleNotificationSnackbarClose = () => {
    setNotificationSnackbarOpen(false)
  }
  const supplierFilterOptions = createFilterOptions({
    stringify: (option: any) => option.name + option.code
  });
  const selectedDateCriteria = query.get('dateCriteria')
  const [dateCriterion, setDateCriterion] = React.useState<string>(selectedDateCriteria!);
  const [useTime, setUseTime] = React.useState(false)
  const handleUseTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUseTime(e.target.checked)
  }
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [anchorElReference, setAnchorElReference] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const openReference = Boolean(anchorElReference);
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClickReference = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorElReference(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  const handleCloseReference = () => {
    setAnchorElReference(null);
    setOpenReferenceDocumentForm(false)
    setReferenceDocumentId('')
  };
  const [consignee, setConsignee] = React.useState<any[]>([])
  const [otherConsignees, setOtherConsignees] = React.useState<{ [key: string]: any[] }>({})
  const [defaultConsigneeAssigned, setDefaultConsigneeAssigned] = React.useState(false)
  const [consigneeInputValue, setConsigneeInputValue] = React.useState('')
  const handleConsigneeChange = (e: any, newValue: any) => {

    setConsignee(newValue)
  }
  const handleConsigneeInputChange = (e: any, newValue: any) => {

    setConsigneeInputValue(newValue)
  }

  React.useEffect(() => {
    if (Array.isArray(userDetail?.organizationunitdefinition) && userDetail?.organizationunitdefinition?.length > 0) {
      setBranch(userDetail?.organizationunitdefinition?.filter((b: any) => b?.code === activeBranch))
      if (userDetail?.organizationunitdefinition?.length > 1) {
        setBranchSelectionOff(false)
      }
    }
  }, [userDetail, activeBranch])
  const {
    fromDate,
    toDate,
    handleFromDate,
    handleToDate
  } = useDate(dateCriterion, useTime)
  const [openSourceStores, setOpenSourceStores] = React.useState(false)
  const [openDestinationStores, setOpenDestinationStores] = React.useState(false)
  const { data: stores, isLoading: storesLoading } = useQuery({
    queryKey: ['store', activeBranch],
    queryFn: () => getStores(activeBranch),
    enabled: openSourceStores || openDestinationStores,
  })
  const [sourceStore, setSourceStore] = React.useState<any>(null)
  const [sourceStoreInputValue, setStoreInputValue] = React.useState('')
  const handleSourceStoreChange = (event: any, newValue: any) => {
    setSourceStore(newValue)
  }
  const [restrictConsigneeSelectionByPermission, setRestrictConsigneeSelectionByPermission] = React.useState(false);
  const [showOnlyYours, setShowOnlyYours] = React.useState(false);
  const [destinationStore, setDestinationStore] = React.useState<any>(null)
  const [destinationStoreInputValue, setDestinatinStoreInputValue] = React.useState('')
  const [openConsignees, setOpenConsignees] = React.useState(false)
  const handleDestinationStoreChange = (event: any, newValue: any) => {
    setDestinationStore(newValue)
  }
  const [openUsers, setOpenUsers] = React.useState(false)
  const [enableDataImportForPeachtree, setEnableDataImportForPeachtree] = React.useState(false)
  const { data: forLoopUsers, isLoading: usersLoading } = useQuery({
    queryKey: ['4loop_users'],
    queryFn: getUsers,
    enabled: openUsers
  })
  const { data: consignees, isLoading: consigneesLoading } = useQuery({
    queryKey: ['get_consignees', dId, showOnlyYours, restrictConsigneeSelectionByPermission],
    queryFn: () => getConsigneeOfDocumentDef(dId),
    enabled: (openConsignees || openAdvancedFilter || (showOnlyYours && restrictConsigneeSelectionByPermission)) && Boolean(dId)
  })
  const consigneeList: any[] = React.useMemo(() => {
    if (!consignees) return [];
    const list = Array.isArray(consignees) ? consignees : [consignees];
    return [...list].sort((a: any, b: any) => (a?.index ?? 0) - (b?.index ?? 0));
  }, [consignees]);
  const firstConsignee = consigneeList[0];
  const otherConsigneeGroups = consigneeList.slice(1);
  const { data: importSetting, isFetching: importSettingFetching, } = useQuery({
    queryKey: ['import_settings', dId],
    queryFn: () => getConfiguration({ reference: String(dId), attribute: 'Print Consignee Code' }),
    enabled: Boolean(activeBranch) && Boolean(dId)
  })
  const { data: abgkSetting, isFetching: abgkSettingFetching, } = useQuery({
    queryKey: ['abgk_settings', dId],
    queryFn: () => getConfiguration({ reference: String(dId), attribute: 'Show Vehicle And Month As A Filter Criteria' }),
    enabled: Boolean(activeBranch) && Boolean(dId)
  })
  const [showVehicleAndMonthFilters, setShowVehicleAndMonthFilters] = React.useState(false)
  const { data: consigneeRestrictionSetting, isLoading: restrictConsigneeSelectionByPermissionFetching } = useQuery({
    queryKey: ['restrict_consignee_selection_by_permission', dId],
    queryFn: () => getConfiguration({ reference: String(dId), attribute: 'Default Additional Charge Check' }),
    enabled: Boolean(activeBranch) && Boolean(dId)
  })
  const [user, setUser] = React.useState<any>(null)
  const [userInputValue, setUserInputValue] = React.useState('')
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const addSearchParam = (name: string, value: string) => {
    params.set(name, value);
    setSearchParams(params);
  };
  const removePrams = (name: string,) => {
    params.delete(name);
    setSearchParams(params);
  };
  const theme = useTheme()
  const smallScreen = useMediaQuery(theme.breakpoints.down('md'));
  const [viewMode, setViewMode] = React.useState<'grid' | 'card'>(() => {
    const saved = localStorage.getItem('document_browser_view_mode');
    if (saved === 'grid' || saved === 'card') return saved;
    return window.innerWidth < 900 ? 'card' : 'grid';
  });

  const handleViewModeChange = (mode: 'grid' | 'card') => {
    setViewMode(mode);
    localStorage.setItem('document_browser_view_mode', mode);
  };

  React.useEffect(() => {
    const saved = localStorage.getItem('document_browser_view_mode');
    if (!saved) {
      setViewMode(smallScreen ? 'card' : 'grid');
    }
  }, [smallScreen]);
  const [showMobileControls, setShowMobileControls] = React.useState<boolean>(true);
  const handleDateCriterialChange = (e: SelectChangeEvent) => {
    setDateCriterion(e.target.value)
    addSearchParam('dateCriteria', e.target.value)
  }
  const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(2000)
  const [tempPageSize, setTempPageSize] = React.useState(pageSize.toString())
  React.useEffect(() => {
    setTempPageSize(pageSize.toString());
  }, [pageSize]);
  const handleCustomPageSizeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(tempPageSize);
    if (!isNaN(val) && val > 0) {
      setPageSize(val);
      setPage(1);
    }
  };
  const [hasNonDateFilters, setHasNonDateFilters] = React.useState(false);
  const handlePaginationChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
    // addSearchParam('page', value.toString())
  };
  const [selectedDocumentsDiscountSum, setSelectedDocumentsDiscountSum] = React.useState(0);
  const { data: documentReferenceInfo, isFetching: documentReferenceInfoLoading } = useQuery({
    queryKey: ['reference_info', openReference],
    queryFn: () => getDocumentReferenceInfo(rowSelectionModel.length > 0 ? rowSelectionModel.join(',') : ''),
    enabled: openReference && rowSelectionModel.length > 0
  })
  const [openReferenceDocumentForm, setOpenReferenceDocumentForm] = React.useState(false)
  const [referenceDocumentId, setReferenceDocumentId] = React.useState('')
  const [referenceDocumentType, setReferenceDocumentType] = React.useState('')
  const [referenceDocumentTitle, setReferenceDocumentTitle] = React.useState('');
  const [openVoidReason, setOpenVoidReason] = React.useState(false)
  const [voidReason, setVoidReason] = React.useState('');
  const [voidActivityDefn, setVoidActivityDefn] = React.useState('');
  const handleCloseReferenceDocumentForm = (clearSelected?: boolean) => {
    handleCloseReference();
    setOpenReferenceDocumentForm(false)
    setReferenceDocumentId('')
    setReferenceDocumentTitle('')
    if (clearSelected) {
      setRowSelectionModel([])
    }
  }
  const handleObjectstateClick = (
    os: {
      objectstateCode: string;
      hasIssuingEffect: boolean;
      activityDefinition: string;
      activityRemark?: string;
    },
    documentToUpdate?: string
  ) => {
    if (rowSelectionModel?.length === 0 && !(documentToUpdate)) {
      return
    }

    const updateData = documentToUpdate ?
      {
        ids: [documentToUpdate],
        isvoid: os?.objectstateCode === 'OSD000000044' ? true : false,
        isissued: os.hasIssuingEffect,
        objectstate: os?.objectstateCode,
        // user:os.userId,
        user: localStorage.getItem('code') as string,
        activitiyDefinition: os.activityDefinition,
        activityRemark: os.activityRemark || '',
        orgUnitDef: activeBranch,
      }
      :

      {
        ids: rowSelectionModel,
        isvoid: os?.objectstateCode === 'OSD000000044' ? true : false,
        isissued: os.hasIssuingEffect,
        objectstate: os?.objectstateCode,
        user: localStorage.getItem('code'),
        activitiyDefinition: os.activityDefinition,
        activityRemark: os.activityRemark || '',
        orgUnitDef: activeBranch,
      }
    stateUpdateMutation.mutate(updateData)
  }

  const { data: activityPrevilages, isLoading: activityPrevilagesLoading } = useQuery({
    queryKey: ['documentPrevilages', dId],
    queryFn: () => getDocumentPrivelages({ voucherDef: String(dId), loggedInUserCode: localStorage.getItem('code') as string }),
    enabled: Boolean(dId)
  })

  const [openStates, setOpenStates] = React.useState(false)
  const { data: documetnSates, isLoading: statesLoading } = useQuery({
    queryKey: ['document_states', dId],
    queryFn: () => getDocumentStates(String(dId)),
    enabled: openStates
  })
  const [state, setState] = React.useState<any>(null);
  const [stateInputValue, setStateInputvalue] = React.useState('');
  const [openVehicles, setOpenVehicles] = React.useState(false);
  const [vehicle, setVehicle] = React.useState<any>(null);
  const [vehicleInputValue, setVehicleInputValue] = React.useState('');
  const { data: vehicles, isLoading: vehiclesLoading } = useQuery({
    queryKey: ['vehicles', activeBranch, 36],
    queryFn: () => getItems({ branch: activeBranch, type: 36 }),
    enabled: openVehicles && Boolean(activeBranch),
  });
  const vehicleFilterOptions = createFilterOptions({
    stringify: (option: any) => `${option?.ArticleName || ''} ${option?.ArticleCode || ''}`,
  });
  const monthOptions = [
    'Meskerem',
    'Tikimt',
    'Hidar',
    'Tahsas',
    'Tir',
    'Yekatit',
    'Megabit',
    'Miazia',
    'Ginbot',
    'Sene',
  ];
  const [month, setMonth] = React.useState<string | null>(null);
  const [monthInputValue, setMonthInputValue] = React.useState('');
  const [filteredActivities, setFilteredActiviteis] = React.useState<any[]>([])
  const { data: fieldFormat, isLoading: fieldFormatLoading } = useQuery({
    queryKey: ['get_fieldFormat', dId],
    queryFn: () => getFieldFormat(String(dId)),
    enabled: Boolean(dId)
  })
  const { data: documents, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['document_list', dId, activeBranch, page, pageSize, hasNonDateFilters, defaultConsigneeAssigned, restrictConsigneeSelectionByPermission, showOnlyYours],
    queryFn: () => {
      const otherConsigneeTypes: string[] = [];
      const otherConsigneeCodes: string[] = [];
      otherConsigneeGroups.forEach((group: any) => {
        const key = group?.requiredGslCode;
        const selected = otherConsignees[key];
        if (key && Array.isArray(selected) && selected.length > 0) {
          const codes = selected.map((c: any) => c?.code).filter(Boolean).join(',');
          if (codes) {
            otherConsigneeTypes.push(key);
            otherConsigneeCodes.push(codes);
          }
        }
      });

      return getDocuments({
        voucherDefnition: String(dId),
        code,
        issuedDate: selectedDateCriteria === 'showall' ? undefined : dayjs(fromDate)?.isValid() ? dayjs(fromDate)?.format(useTime ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD') : undefined,
        issueDateEnd: selectedDateCriteria === 'showall' ? undefined : dayjs(toDate)?.isValid() ? dayjs(toDate)?.format(useTime ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD') : undefined,
        Source: sourceStore?.code,
        Destination: destinationStore?.code,
        ObjectStateDescription: state?.objectstateDefCode,
        consignee: consignee?.map((c: any) => c?.code)?.join(','),
        otherConsignee: otherConsigneeCodes.length > 0 ? otherConsigneeCodes.join(',') : undefined,
        otherConsigneeType: otherConsigneeTypes.length > 0 ? otherConsigneeTypes.join(',') : undefined,
        vehicle: showVehicleAndMonthFilters ? vehicle?.ArticleCode : undefined,
        month: showVehicleAndMonthFilters ? (month || undefined) : undefined,
        branch: !branchsesForFilter ? activeBranch : branch?.length > 0 ? branch?.map((b: any) => b?.code)?.join(',') : userDetail?.organizationunitdefinition?.map((b: any) => b?.code)?.join(','),
        pageSize: hasNonDateFilters ? undefined : pageSize,
        page: hasNonDateFilters ? undefined : page,
      });
    },
    enabled: !restrictConsigneeSelectionByPermissionFetching && (restrictConsigneeSelectionByPermission && showOnlyYours ? defaultConsigneeAssigned : true) && (selectedDateCriteria === 'showall' || selectedDateCriteria === 'daily' || selectedDateCriteria === 'weekly' || selectedDateCriteria === 'monthly' || selectedDateCriteria === 'annually') && Boolean(activeBranch),
  })
  React.useEffect(() => {
    setConsignee([])
    setOtherConsignees({})
  }, [dId])
  React.useEffect(() => {
    if (fromDate === null) {
      removePrams('fromDate')
      return;
    }
    addSearchParam('fromDate', dayjs(fromDate).format(useTime ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD'))
  }, [fromDate, useTime])
  React.useEffect(() => {
    if (toDate === null) {
      removePrams('toDate')
      return;
    }
    addSearchParam('toDate', dayjs(toDate).format(useTime ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD'))
  }, [toDate, useTime])
  const selectedDocument = documents?.data?.find((document: any) => document?.voucherCode === selectedRow)
  React.useEffect(() => {
    if (Array.isArray(fieldFormat) && fieldFormat?.length > 0) {
      const cols2: ColumnDef<unknown, any>[] = fieldFormat.map((format: any) => ({
        accessorKey: format?.fieldComponent,
        header: format?.caption,
        cell: ({ getValue }) => {
          if (format?.fieldComponent === 'IssuedDate') {
            return dayjs(getValue<string>()).utc().format('YYYY-MM-DD HH:mm:ss')
          }
          if (format?.fieldComponent === 'referring' || format?.fieldComponent === 'referenced') {
            const codes = getValue()?.map((r: any) => r?.code) as string[]
            return (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, alignItems: 'center' }}>
                {codes.map((code, idx) => (
                  <span key={code}>
                    <span
                      onClick={(e) => {
                        e.stopPropagation()
                        setDocumentIdToPreview(String(dId))
                        setShowDocumentDetail(true)
                        addSearchParam('detailOpen', 'true')
                        addSearchParam('selectedDocument', code.trim())
                      }}
                      style={{
                        color: 'inherit',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                        fontSize: 'inherit',
                      }}
                    >
                      {code.trim()}
                    </span>
                    {idx < codes.length - 1 && <span style={{ color: 'inherit' }}>,&nbsp;</span>}
                  </span>
                ))}
              </Box>
            )
          }
          return getValue<string>()
        },
      }))
      if (dId == '209') {
        setColumns2([...cols2,
        columnHelper.display({
          id: 'actions',
          cell: (props: any) => (
            <IconButton
              onClick={() => {
                window.open(`${BASE_URL}render/agreement/${props.row.original?.voucherCode}`, '_blank', 'noopener,noreferrer')
              }}
            >
              <HandshakeIcon color="primary" />
            </IconButton>
          ),
        })
        ])
        return;
      }
      setColumns2(cols2)
    }
  }, [fieldFormat, dId])
  React.useEffect(() => {
    const detailOpen = query.get('detailOpen')
    if (detailOpen) {
      setShowDocumentDetail(true)
    }
  }, [query])
  React.useEffect(() => {
    if (Array.isArray(documents?.data) && documents?.data?.length > 0) {
      if (rowSelectionModel?.length === 0) {
        setSelectedDocumentsDiscountSum(0)
        return;
      }
      const selectedDocuments = documents?.data?.filter((document: any) => rowSelectionModel?.includes(document?.voucherCode))
      const selectedDocumentsDiscountSum = selectedDocuments?.reduce((acc: number, cv: any) => acc + cv?.discount, 0)
      setSelectedDocumentsDiscountSum(selectedDocumentsDiscountSum)
    }
  }, [documents, rowSelectionModel])
  React.useEffect(() => {
    if (Array.isArray(activityPrevilages?.activity)) {
      const activitiesToFilter = [
        'View', 'PREPARED', 'Substitute', 'Edit', 'QUICK EDIT', 'Delete Attachment', 'Expired', "Expire", "Print", "Assign Shipment", "VIEWPRICE", "YOURS ONLY"
      ]
      const actionableActivities = activityPrevilages?.activity?.filter((ra: any) => !activitiesToFilter.includes(ra?.ADdescription) && ra?.remark !== 'nonaction')
      setFilteredActiviteis(actionableActivities)
    }
  }, [activityPrevilages])
  React.useEffect(() => {
    if (Array.isArray(activityPrevilages?.activity)) {
      const yoursOnlyPrevilage = activityPrevilages?.activity?.find((ra: any) => ra?.objectstate === 'YOURS ONLY')
      if (yoursOnlyPrevilage) {
        setShowOnlyYours(true)
      }
      else {
        setShowOnlyYours(false)
      }
    }
  }, [activityPrevilages])
  React.useEffect(() => {
    if (Array.isArray(importSetting) && importSetting.length > 0) {
      const conf = importSetting[0]
      if (conf?.currentValue === 'True') {
        setEnableDataImportForPeachtree(true)
      }
      else {
        setEnableDataImportForPeachtree(false)
      }
    }
  }, [importSetting])

  React.useEffect(() => {
    if (Array.isArray(abgkSetting) && abgkSetting.length > 0) {
      const conf = abgkSetting[0]
      if (conf?.currentValue === 'True') {
        setShowVehicleAndMonthFilters(true)
      }
      else {
        setShowVehicleAndMonthFilters(false)
      }
    }
  }, [abgkSetting])

  React.useEffect(() => {
    if (Array.isArray(consigneeRestrictionSetting) && consigneeRestrictionSetting.length > 0) {
      const conf = consigneeRestrictionSetting[0]
      if (conf?.currentValue === 'True') {
        setRestrictConsigneeSelectionByPermission(true)
      }
      else {
        setRestrictConsigneeSelectionByPermission(false)
      }
    }
  }, [consigneeRestrictionSetting])
  React.useEffect(() => {
    if (firstConsignee && firstConsignee?.gslType === 14 && firstConsignee?.consignee?.length > 0) {
      const yourConsignee = firstConsignee?.consignee?.find((c: any) => c?.code === localStorage.getItem('personCode'))
      if (yourConsignee && restrictConsigneeSelectionByPermission && showOnlyYours) {
        setConsignee([yourConsignee])
        setDefaultConsigneeAssigned(true)
      }
    }
    else {
      setConsignee([])
      setDefaultConsigneeAssigned(false)
    }
  }, [firstConsignee, restrictConsigneeSelectionByPermission, showOnlyYours])
  return (
    <Stack>
      {
        (fieldFormatLoading || importSettingFetching || restrictConsigneeSelectionByPermissionFetching) ? (
          <Box
            sx={{
              alignSelf: 'center'
            }}
          >
            <FadingBalls color='black' />
          </Box>
        ) :
          (
            <Stack
              spacing={.5}
              sx={{ p: 1, }}

            >
              <Paper
                sx={{
                  display: 'flex',
                  alignItems: smallScreen ? 'stretch' : 'center',
                  flexDirection: smallScreen ? 'column' : 'row',
                  justifyContent: 'space-between',
                  p: 1,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: smallScreen ? '100%' : 'auto',
                  }}
                >
                  <Typography sx={{ fontWeight: 600 }}>
                    {
                      sampleDocuments?.find((sv: any) => sv.voucherDef.toString() === String(dId))?.name
                    }
                  </Typography>
                  {smallScreen && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {rowSelectionModel.length > 0 && !showMobileControls && (
                        <Chip
                          size="small"
                          color="primary"
                          label={`${rowSelectionModel.length} selected`}
                          sx={{ height: 22, fontSize: '0.725rem', fontWeight: 600 }}
                        />
                      )}
                      <Tooltip title={showMobileControls ? "Hide controls & search" : "Show controls & search"}>
                        <IconButton
                          size="small"
                          onClick={() => setShowMobileControls((prev) => !prev)}
                          sx={{
                            border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                            borderRadius: 1,
                            p: 0.5,
                            color: showMobileControls ? theme.palette.primary.main : theme.palette.text.secondary,
                            bgcolor: showMobileControls ? alpha(theme.palette.primary.main, 0.08) : 'transparent',
                          }}
                        >
                          {showMobileControls ? <KeyboardArrowUpIcon fontSize="small" /> : <TuneIcon fontSize="small" />}
                        </IconButton>
                      </Tooltip>
                    </Box>
                  )}
                </Box>
                <Collapse in={!smallScreen || showMobileControls} timeout={200} sx={{ width: smallScreen ? '100%' : 'auto' }}>
                  <Stack
                    direction={'row'}
                    spacing={1}
                    alignItems={smallScreen ? 'flex-start' : 'center'}
                    sx={{ mt: smallScreen ? 1 : 0 }}
                    flexWrap={smallScreen ? 'wrap' : 'nowrap'}
                    rowGap={smallScreen ? 1 : 0}
                  >
                    <Button
                      id="bulk-button"
                      disabled={!(rowSelectionModel.length > 0)}
                      aria-controls={open ? 'bulk-menu' : undefined}
                      aria-haspopup="true"
                      aria-expanded={open ? 'true' : undefined}
                      onClick={handleClick}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: .5,
                      }}
                      size="small"
                    >
                      <Typography variant='body2'>
                        Bulk Actions
                      </Typography>
                      <KeyboardArrowDownIcon />
                    </Button>
                    <Divider flexItem orientation='vertical' />
                    <Button
                      id="references-button"
                      disabled={!(rowSelectionModel.length > 0)}
                      aria-controls={openReference ? 'references-menu' : undefined}
                      aria-haspopup="true"
                      aria-expanded={openReference ? 'true' : undefined}
                      onClick={handleClickReference}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: .5,
                      }}
                      size="small"
                    >
                      <Typography variant='body2'>
                        References
                      </Typography>
                      <KeyboardArrowDownIcon />
                    </Button>
                    <Divider flexItem orientation='vertical' />
                    <Button
                      onClick={() => refetch()}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: .5,

                      }}
                      size="small"
                    >
                      <Refresh fontSize='small' />
                      <Typography variant='body2'>
                        Refresh
                      </Typography>
                    </Button>
                    <Divider flexItem orientation='vertical' />
                    <Tooltip title="Show Advanced Filter Options">
                      <Button
                        onClick={() => setOpenAdvancedFilter(true)}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: .5,

                        }}
                        size="small"
                      >
                        <FilterListIcon fontSize='small' />
                        <Typography variant='body2'>
                          Search Options
                        </Typography>
                      </Button>
                    </Tooltip>
                    <Divider flexItem orientation='vertical' />
                    {
                      (dId !== '109' || dId !== '161') && userHasPreparePrevilage && (
                        <Button
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: .5
                          }}
                          onClick={() => {
                            documentType === 'NL' ? navigate(`/document/${title}/newNL`) : navigate(`/document/${title}/new`, { state: { documentViewState: location?.search } })
                          }}
                          size='small'
                        >
                          <AddIcon fontSize='small' />
                          <Typography variant='body2'>
                            New Document
                          </Typography>
                        </Button>
                      )
                    }
                    {
                      dId === '161' && (
                        <Button
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: .5
                          }}
                          onClick={handleClickOpenManualConsumption}
                          size='small'
                        >
                          <AddIcon fontSize='small' />
                          <Typography variant='body2'>
                            Manual
                          </Typography>
                        </Button>
                      )
                    }
                    {
                      enableDataImportForPeachtree && userHasPreparePrevilage && (
                        <Button
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: .5
                          }}
                          onClick={handleClickOpenPlanASalesImport}
                          size='small'
                        >
                          <AddIcon fontSize='small' />
                          <Typography variant='body2'>
                            {
                              `Import ${title?.replace(/-/g, ' ')}`
                            }
                          </Typography>
                        </Button>
                      )
                    }
                    {
                      dId === '120' && enableCheckForAnomalies && (
                        <Button
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: .5
                          }}
                          onClick={handleClickOpenAnomalies}
                          size='small'
                        >
                          <Check fontSize='small' />
                          <Typography variant='body2'>
                            Check For Anomalies
                          </Typography>
                        </Button>
                      )
                    }
                  </Stack>
                </Collapse>
              </Paper>
              <Box>
                <Menu
                  id="bulk-menu"
                  anchorEl={anchorEl}
                  open={open}
                  onClose={handleClose}
                  MenuListProps={{
                    'aria-labelledby': 'bulk-button',
                  }}
                  slotProps={{
                    paper: {
                      sx: {
                        p: .5,
                        mt: .5,
                        width: 250,
                      }
                    }
                  }}
                >
                  {
                    activityPrevilagesLoading ? (
                      <FadingBalls color='black' />
                    ) :
                      (
                        filteredActivities?.map((os: any) => (
                          <MenuItem
                            key={os.activityDefinition} onClick={() => {
                              if (os?.objectstateCode === 'OSD000000044') {
                                setVoidActivityDefn(os?.activityDefinition)
                                setOpenVoidReason(true)
                                return
                              }
                              handleObjectstateClick({
                                objectstateCode: os?.objectstateCode,
                                activityDefinition: os?.activityDefinition,
                                hasIssuingEffect: os?.hasIssuingEffect
                              })
                            }}
                            sx={{
                              textTransform: "capitalize",
                              '&:hover': {

                                background: theme.palette.primary.main,
                                color: 'white'
                              }
                            }}
                          >
                            <span>
                              {os.objectstate?.toLowerCase()}
                            </span>
                          </MenuItem>
                        ))
                      )
                  }
                </Menu>
                <Menu
                  id="references-menu"
                  anchorEl={anchorElReference}
                  open={openReference}
                  onClose={handleCloseReference}
                  MenuListProps={{
                    'aria-labelledby': 'references-button',
                  }}
                  slotProps={{
                    paper: {
                      sx: {
                        p: .5,
                        mt: .5,
                        width: 250,
                        display: 'flex',
                        flexDirection: 'column',
                      }
                    }
                  }}
                >
                  {
                    documentReferenceInfoLoading ? (
                      <FadingBalls color='black' />
                    )
                      :
                      (
                        documentReferenceInfo?.filter((ref: any) => (ref?.isFullyConsumed === 'false' || ref?.isFullyConsumed === false))?.map((ref: any) => (
                          <MenuItem
                            key={ref.id}
                            onClick={() => {
                              setReferenceDocumentId(ref?.voucherDefinition)
                              setReferenceDocumentTitle(ref?.name)
                              setReferenceDocumentType(ref?.isLineitem ? 'L' : 'NL')
                              setOpenReferenceDocumentForm(true)
                            }}
                            sx={{
                              textTransform: "capitalize",
                              '&:hover': {
                                background: theme.palette.primary.main,
                                color: 'white'
                              }
                            }}
                          >
                            {ref.name}
                          </MenuItem>
                        ))

                      )
                  }
                </Menu>
              </Box>
              {/* <Box
                sx={{
                  height: 'calc(100vh - 195px)',
                  background: 'white'
                }}
              >
                <StyledDataGrid
                  disableColumnFilter
                  disableColumnSelector
                  disableDensitySelector
                  disableRowSelectionOnClick
                  checkboxSelection
                  density='compact'
                  hideFooter
                  onRowSelectionModelChange={(newRowSelectionModel) => {
                    setRowSelectionModel(newRowSelectionModel);
                  }}
                  onRowDoubleClick={(params) => {
                    setIsVoid(params.row.IsVoid)
                    setShowDocumentDetail(true)
                    setIsissued(params.row.IsIssued)
                    addSearchParam('detailOpen', `${true}`)
                    addSearchParam('selectedDocument', `${params.row.voucherCode}`)
                    setDocumentToPreview(params.row.voucherCode)
                    setDocumentIdToPreview(params.row.voucherDefinition)
                  }}
                  slotProps={
                    {
                      row: {
                        onContextMenu: handleContextMenu,
                        style: {
                          cursor: 'context-menu',
                        },
                      },
                      toolbar: {
                        codeSearchValue: codeSearchInput,
                        onCodeSearchChange: (value: string) => {
                          setCodeSearchInput(value);
                          // If user clears the search field, reset the code filter and refetch
                          if (value === '' && code !== '') {
                            setCode('');
                            // Check if any other non-date filters are active
                            const hasOtherConsignees = Object.values(otherConsignees).some((val: any) => Array.isArray(val) && val.length > 0);
                            const hasFilters = Boolean(
                              (consignee && consignee.length > 0) ||
                              hasOtherConsignees ||
                              sourceStore ||
                              destinationStore ||
                              user ||
                              state
                            );
                            setHasNonDateFilters(hasFilters);

                            // Reset page to 1 when clearing filter
                            if (!hasFilters) {
                              setPage(1);
                              removePrams('page');
                            }
                            refetch();
                          }
                        },
                        onCodeSearch: () => {
                          setCode(codeSearchInput);
                          // Check if any non-date filters are active
                          const hasOtherConsignees = Object.values(otherConsignees).some((val: any) => Array.isArray(val) && val.length > 0);
                          const hasFilters = Boolean(
                            codeSearchInput ||
                            (consignee && consignee.length > 0) ||
                            hasOtherConsignees ||
                            sourceStore ||
                            destinationStore ||
                            user ||
                            state
                          );
                          setHasNonDateFilters(hasFilters);

                          // Reset page to 1 when applying filters
                          if (hasFilters) {
                            setPage(1);
                            removePrams('page');
                          }
                          refetch();
                        },
                        clearLoggedInUser: () => {
                          setShowLoggedUserDocuments(false)
                        },
                        showLoggedinUserDocuments: showLoggedUserDocuments
                      }
                    }
                  }
                  slots={{ toolbar: CustomToolbar }}
                  rowSelectionModel={rowSelectionModel}
                  rows={Array.isArray(documents?.data) ? documents?.data : []}
                  // rows={Array.isArray(documents) ? documents : []}
                  columns={columns}
                  loading={isLoading || isRefetching || stateUpdateMutation.isPending}
                  getRowId={(row: any) => row?.voucherCode}
                  isRowSelectable={(params) => params.row?.LastObjectStateDesc !== 'VOID'}
                  getRowClassName={(params) => `row-style--${params.row.LastObjectStateDesc?.replace(/\s+/g, '')}`}
                /> 

              </Box> */}
              {isProductionDocument && (
                <Collapse in={showProductionCalendar} unmountOnExit>
                  <Box sx={{ mb: 1.5 }}>
                    <ProductionCalendarView
                      branch={activeBranch}
                      onClose={() => setShowProductionCalendar(false)}
                    />
                  </Box>
                </Collapse>
              )}
              {viewMode === 'grid' ? (
                <CustomDataGrid
                  columns={columns2}
                  data={Array.isArray(documents?.data) ? documents?.data : []}
                  loading={isLoading || isRefetching || stateUpdateMutation.isPending}
                  getRowId={(row: any) => row.voucherCode}
                  isRowSelectable={(row: any) => row?.LastObjectStateDesc !== 'VOID'}
                  selectedRowIds={rowSelectionModel as string[]}
                  onRowDoubleClick={(row: any) => {
                    setShowDocumentDetail(true)
                    addSearchParam('detailOpen', `${true}`)
                    addSearchParam('selectedDocument', `${row.voucherCode}`)
                    setDocumentIdToPreview(row.voucherDefinition)
                  }}
                  getRowSx={(row: any) => ({
                    color: row?.color ? row?.color?.toLowerCase() : 'inherit',
                    textDecoration: row?.LastObjectStateDesc === 'VOID' ? 'line-through' : 'none'
                  })}
                  height={smallScreen ? (showMobileControls ? 'calc(100vh - 310px)' : 'calc(100vh - 75px)') : 'calc(100vh - 195px)'}
                  onSelectionChange={(selectedIds) => {
                    setRowSelectionModel(selectedIds);
                  }}
                  viewMode={viewMode}
                  onViewModeChange={handleViewModeChange}
                  showToolbar={!smallScreen || showMobileControls}
                  toolbarActions={
                    isProductionDocument ? (
                      <Tooltip title={showProductionCalendar ? "Collapse Calendar View" : "Expand Calendar View"}>
                        <IconButton
                          size="small"
                          onClick={() => setShowProductionCalendar((prev) => !prev)}
                          color={showProductionCalendar ? 'primary' : 'default'}
                          sx={{
                            height: 36,
                            width: 36,
                            border: (theme) => `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                            borderRadius: 3,
                            ...(showProductionCalendar
                              ? {
                                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.08),
                                  borderColor: 'primary.main',
                                }
                              : {}),
                          }}
                        >
                          <CalendarMonthOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    ) : undefined
                  }
                />
              ) : (
                <DocumentCardView
                  data={Array.isArray(documents?.data) ? documents?.data : []}
                  fieldFormat={fieldFormat}
                  loading={isLoading || isRefetching || stateUpdateMutation.isPending}
                  getRowId={(row: any) => row.voucherCode}
                  isRowSelectable={(row: any) => row?.LastObjectStateDesc !== 'VOID'}
                  selectedRowIds={rowSelectionModel as string[]}
                  onSelectionChange={(selectedIds) => {
                    setRowSelectionModel(selectedIds);
                  }}
                  onDocumentClick={(row: any) => {
                    setShowDocumentDetail(true);
                    addSearchParam('detailOpen', `${true}`);
                    addSearchParam('selectedDocument', `${row.voucherCode}`);
                    setDocumentIdToPreview(row.voucherDefinition);
                  }}
                  getRowSx={(row: any) => ({
                    color: row?.color ? row?.color?.toLowerCase() : 'inherit',
                    textDecoration: row?.LastObjectStateDesc === 'VOID' ? 'line-through' : 'none',
                  })}
                  height={smallScreen ? (showMobileControls ? 'calc(100vh - 310px)' : 'calc(100vh - 75px)') : 'calc(100vh - 195px)'}
                  dId={dId}
                  viewMode={viewMode}
                  onViewModeChange={handleViewModeChange}
                  showToolbar={!smallScreen || showMobileControls}
                  filteredActivities={filteredActivities}
                  onActivityClick={(activityData, docId) => {
                    setSelectedRow(docId);
                    const targetDoc = documents?.data?.find((d: any) => d?.voucherCode === docId);
                    if (stateUpdateMutation.isPending) return;
                    if (targetDoc?.LastObjectState === 'OSD000000044' || (targetDoc?.LastObjectState === 'OSD000000045' && activityData?.stateCode === 'OSD000000051')) {
                      return;
                    }
                    if (activityData?.stateCode === 'OSD000000044') {
                      setVoidActivityDefn(activityData?.activityDef);
                      setOpenVoidReason(true);
                      return;
                    }
                    if (activityData?.stateCode === 'OSD000000051' || activityData?.stateCode === 'OSD000000100') {
                      handleDocumentEdit(
                        title!,
                        docId,
                        Array.isArray(targetDoc?.refering) && targetDoc?.refering?.length > 0 ? targetDoc?.refering?.every((ref: any) => ref?.isvoid) : true
                      );
                      return;
                    }
                    handleObjectstateClick({
                      activityDefinition: activityData?.activityDef,
                      hasIssuingEffect: activityData?.hasEffect,
                      objectstateCode: activityData?.stateCode
                    }, docId);
                  }}
                  onDocumentEdit={(doc: any) => {
                    handleDocumentEdit(
                      title!,
                      doc.voucherCode,
                      Array.isArray(doc?.refering) && doc?.refering?.length > 0 ? doc?.refering?.every((ref: any) => ref?.isvoid) : true
                    );
                  }}
                  onVoidDocument={(doc: any) => {
                    setSelectedRow(doc.voucherCode);
                    const voidActivity = filteredActivities?.find((a: any) => a?.objectstateCode === 'OSD000000044');
                    setVoidActivityDefn(voidActivity?.activityDefinition || '');
                    setOpenVoidReason(true);
                  }}
                  onPreviewReference={(code: string) => {
                    setDocumentIdToPreview(String(dId));
                    setShowDocumentDetail(true);
                    addSearchParam('detailOpen', 'true');
                    addSearchParam('selectedDocument', code.trim());
                  }}
                />
              )}
              <Paper
                variant="outlined"
                sx={{
                  p: 1.5,
                  px: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  flexWrap: 'wrap',
                  borderRadius: 3,
                  borderColor: 'divider',
                  backgroundColor: (theme) => theme.palette.background.paper,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                }}
              >
                {/* Left: Row Count Info */}
                {Array.isArray(documents?.data) && documents?.data?.length > 0 && (
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                    Showing <b>{(page - 1) * pageSize + 1}</b> to <b>{Math.min(page * pageSize, Number(documents?.totalCount))}</b> of <b>{documents?.totalCount}</b> records
                    {rowSelectionModel?.length > 0 && (
                      <>
                        {' '}(<b>{rowSelectionModel.length}</b> selected)
                      </>
                    )}
                  </Typography>
                )}

                {/* Center: Pagination */}
                {Array.isArray(documents?.data) && documents?.data?.length > 0 && (
                  <Pagination
                    count={Math.ceil(Number(documents?.totalCount) / pageSize)}
                    page={page}
                    onChange={handlePaginationChange}
                    color="primary"
                    size="medium"
                    showFirstButton
                    showLastButton
                    sx={{
                      alignSelf: 'center',
                      '& .MuiPaginationItem-root': {
                        fontWeight: 600,
                        borderRadius: 2,
                      }
                    }}
                  />
                )}

                {/* Right: Page Size Selector */}
                {Array.isArray(documents?.data) && documents?.data?.length > 0 && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                    {/* Numeric Input for Custom Value */}
                    <Box
                      component="form"
                      onSubmit={handleCustomPageSizeSubmit}
                      sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                    >
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
                        Rows per page:
                      </Typography>
                      <TextField
                        size="small"
                        type="number"
                        value={tempPageSize}
                        onChange={(e) => setTempPageSize(e.target.value)}
                        inputProps={{
                          min: 1,
                          max: 100000,
                          enterKeyHint: 'go',
                          style: {
                            fontWeight: 700,
                            textAlign: 'center',
                            width: '55px',
                            padding: '6px 8px',
                            fontSize: '0.85rem'
                          }
                        }}
                        sx={{
                          width: '85px',
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            backgroundColor: (theme) => alpha(theme.palette.action.hover, 0.4),
                            '& fieldset': {
                              borderColor: 'transparent',
                            },
                            '&:hover fieldset': {
                              borderColor: 'divider',
                            },
                            '&.Mui-focused fieldset': {
                              borderColor: 'primary.main',
                            },
                          },
                        }}
                      />
                    </Box>

                    {/* Presets */}
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {[1000, 2000, 3000, 4000, 5000].map((size) => {
                        const active = pageSize === size;
                        return (
                          <Chip
                            key={size}
                            label={`${size}`}
                            onClick={() => {
                              setPageSize(size);
                              setPage(1);
                            }}
                            variant={active ? "filled" : "outlined"}
                            color={active ? "primary" : "default"}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              fontSize: '0.75rem',
                              borderRadius: 1.5,
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                              ...(active ? {
                                boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
                              } : {
                                '&:hover': {
                                  backgroundColor: (theme) => alpha(theme.palette.action.hover, 0.8),
                                }
                              })
                            }}
                          />
                        );
                      })}
                    </Box>
                  </Box>
                )}
              </Paper>
              <Menu
                open={contextMenu !== null}
                onClose={handleContextMenuClose}
                anchorReference="anchorPosition"
                anchorPosition={
                  contextMenu !== null
                    ? { top: contextMenu.mouseY, left: contextMenu.mouseX }
                    : undefined
                }
                slotProps={{
                  paper: {
                    sx: {
                      width: 250,
                    }
                  },
                  root: {
                    onContextMenu: (e) => {
                      e.preventDefault();
                      handleContextMenuClose();
                    },
                  },
                }}
              >
                {
                  activityPrevilagesLoading ? (
                    <FadingBalls color='black' />
                  ) :
                    (
                      filteredActivities?.map((roleActivity: any) => (
                        <MenuItem key={roleActivity?.activityDefinition} onClick={() => {
                          if (roleActivity?.objectstateCode === 'OSD000000044') {
                            setVoidActivityDefn(roleActivity?.activityDefinition)
                            setOpenVoidReason(true);
                            return;
                          }
                          handleContextMenuClick({
                            stateCode: roleActivity?.objectstateCode,
                            activityDef: roleActivity?.activityDefinition,
                            hasEffect: roleActivity?.hasIssuingEffect,

                          })
                        }}>
                          {
                            roleActivity?.ADdescription
                          }
                        </MenuItem>
                      ))
                    )
                }
              </Menu>
              <Modal
                open={openAdvancedFilter}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    left: smallScreen ? 1 : 100,
                    top: 2,
                    width: smallScreen ? '100%' : '85%',
                    bgcolor: 'background.paper',
                    p: smallScreen ? 2 : 2,
                    pl: smallScreen ? 1 : 3,
                    pr: smallScreen ? 1 : 8,
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 2,
                    gap: 1,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <Typography variant='h6' fontWeight={'lighter'}>
                      {
                        `Search ${title?.replace(/-/g, ' ')}`
                      }
                    </Typography>

                    <IconButton
                      aria-label="close"
                      onClick={() => setOpenAdvancedFilter(false)}
                    >
                      <CloseIcon color="error" fontSize='small' />
                    </IconButton>
                  </Box>
                  <Divider sx={{ mb: 1 }} />
                  <Grid container spacing={2} columnSpacing={5} >
                    <Grid item xs={12} sm={4.5}>
                      <FormControl fullWidth>
                        <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
                        <Select
                          labelId="demo-simple-select-label"
                          id="demo-simple-select"
                          value={dateCriterion}
                          label="Date criteria"
                          onChange={handleDateCriterialChange}

                        >
                          {
                            dateCriteria.map((Dc, index) => {
                              return (
                                <MenuItem key={Dc.id} value={Dc.id}>{Dc.label}</MenuItem>
                              )

                            })
                          }

                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={1.5} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={useTime}
                            onChange={handleUseTimeChange}
                            size="small"
                          />
                        }
                        label={<Typography variant="body2">Time</Typography>}
                      />
                    </Grid>
                    <Grid item xs={12} sm={dateCriterion === 'atdo' ? (useTime ? 12 : 6) : 6}>
                      {dateCriterion === 'atdo' ? (
                        <Stack direction={'row'} spacing={1} flexWrap='wrap'>
                          <DatePicker
                            slotProps={{ textField: { size: 'small', sx: { minWidth: 150 } } }}
                            label="Date"
                            value={fromDate}
                            onChange={(newValue) => {
                              // Update both fromDate and toDate to the selected day,
                              // but with a 6:00 - 5:59 (next day) shift
                              const base = dayjs(newValue)
                              const newFrom = base.hour(6).minute(0).second(0)
                              const newTo = useTime ? base.add(1, 'day').hour(5).minute(59).second(59) : base.hour(6).minute(0).second(0)
                              handleFromDate(newFrom)
                              handleToDate(newTo)
                              addSearchParam('fromDate', newFrom.format(useTime ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD'))
                              addSearchParam('toDate', newTo.format(useTime ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD'))
                            }}
                          />
                          {useTime && (
                            <>
                              <TimePicker
                                ampm={false}
                                slotProps={{ textField: { size: 'small', sx: { minWidth: 130 } } }}
                                label="From Time"
                                value={fromDate}
                                onChange={(newValue) => {
                                  const updated = dayjs(fromDate).hour(dayjs(newValue).hour()).minute(dayjs(newValue).minute()).second(0)
                                  handleFromDate(updated)
                                  addSearchParam('fromDate', updated.format('YYYY-MM-DD HH:mm'))
                                }}
                                disabled={!fromDate}
                              />
                              <TimePicker
                                ampm={false}
                                slotProps={{ textField: { size: 'small', sx: { minWidth: 130 } } }}
                                label="To Time"
                                value={toDate}
                                onChange={(newValue) => {
                                  const base = fromDate ?? dayjs()
                                  const updated = dayjs(base).hour(dayjs(newValue).hour()).minute(dayjs(newValue).minute()).second(0)
                                  handleToDate(updated)
                                  addSearchParam('toDate', updated.format('YYYY-MM-DD HH:mm'))
                                }}
                                disabled={!fromDate}
                              />
                            </>
                          )}
                        </Stack>
                      ) : (
                        <Stack direction={'row'} spacing={1}>
                          {useTime ? (
                            <>
                              <DateTimePicker
                                ampm={false}
                                slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                label="From"
                                value={fromDate}
                                onChange={(newValue) => {
                                  handleFromDate(newValue)
                                  addSearchParam('fromDate', dayjs(newValue).format('YYYY-MM-DD HH:mm'))
                                }}
                                disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                              />
                              <DateTimePicker
                                ampm={false}
                                slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                label="To"
                                value={toDate}
                                onChange={(newValue) => {
                                  handleToDate(newValue)
                                  addSearchParam('toDate', dayjs(newValue).format('YYYY-MM-DD HH:mm'))
                                }}
                                disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                              />
                            </>
                          ) : (
                            <>
                              <DatePicker
                                slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                label="From"
                                value={fromDate}
                                onChange={(newValue) => {
                                  handleFromDate(newValue)
                                  addSearchParam('fromDate', dayjs(newValue).format('YYYY-MM-DD'))
                                }}
                                disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                              />
                              <DatePicker
                                slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                label="To"
                                value={toDate}
                                onChange={(newValue) => {
                                  handleToDate(newValue)
                                  addSearchParam('toDate', dayjs(newValue).format('YYYY-MM-DD'))
                                }}
                                disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                              />
                            </>
                          )}
                        </Stack>
                      )}
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <>
                        <TextField
                          fullWidth
                          value={code}
                          onChange={(e) => setCode(e.target.value)}
                          label='Code' />

                      </>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Autocomplete
                        multiple
                        disableCloseOnSelect
                        disabled={restrictConsigneeSelectionByPermission && showOnlyYours && firstConsignee?.gslType === 14}
                        loading={consigneesLoading}
                        open={openConsignees}
                        onOpen={() => setOpenConsignees(true)}
                        onClose={() => setOpenConsignees(false)}
                        options={firstConsignee?.consignee ? firstConsignee?.consignee : []}
                        getOptionLabel={(option: any) => option?.name}
                        renderInput={(params) => <TextField {...params} label={firstConsignee?.gslName ? firstConsignee?.gslName : 'Consignee'} />}
                        value={consignee}
                        inputValue={consigneeInputValue}
                        onInputChange={handleConsigneeInputChange}
                        filterOptions={supplierFilterOptions}
                        onChange={handleConsigneeChange}
                        renderOption={(props, option, { selected, inputValue }) => {
                          const { key, ...restProps } = props as any;
                          const nameMatches = match(option?.name, inputValue, { insideWords: true });
                          const nameParts = parse(option?.name, nameMatches);
                          const codeMatches = match(option?.code, inputValue, { insideWords: true });
                          const codeParts = parse(option?.code, codeMatches);
                          return (
                            <Box key={option.code} component='li' sx={{ display: "flex" }} {...restProps} >
                              <Checkbox
                                style={{ marginRight: 8 }}
                                checked={selected}
                              />
                              <li style={{ flexGrow: 1 }}>
                                <div>
                                  {nameParts.map((part: any, index: number) => (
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

                              <li>
                                <div>
                                  {codeParts.map((part: any, index: number) => (
                                    <span
                                      key={index}
                                      style={{
                                        fontWeight: part.highlight ? 700 : 400,
                                        color: part.highlight ? theme.palette.primary.main : 'inherit',
                                      }}
                                    >
                                      {part.text}
                                    </span>
                                  ))}
                                </div>
                              </li>

                            </Box>

                          );
                        }}
                      />
                    </Grid>
                    {otherConsigneeGroups.map((group: any, idx: number) => {
                      const gslKey = group?.requiredGslCode || String(idx + 1);
                      return (
                        <Grid item xs={12} sm={6} key={gslKey}>
                          <Autocomplete
                            multiple
                            disableCloseOnSelect
                            loading={consigneesLoading}
                            options={group?.consignee ? group?.consignee : []}
                            getOptionLabel={(option: any) => option?.name}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                label={group?.gslName ? group?.gslName : 'Consignee'}
                              />
                            )}
                            value={otherConsignees[gslKey] || []}
                            filterOptions={supplierFilterOptions}
                            onChange={(e: any, newValue: any) => {
                              setOtherConsignees((prev) => ({
                                ...prev,
                                [gslKey]: newValue,
                              }));
                            }}
                            renderOption={(props, option, { selected, inputValue }) => {
                              const { key, ...restProps } = props as any;
                              const nameMatches = match(option?.name, inputValue, { insideWords: true });
                              const nameParts = parse(option?.name, nameMatches);
                              const codeMatches = match(option?.code, inputValue, { insideWords: true });
                              const codeParts = parse(option?.code, codeMatches);
                              return (
                                <Box key={option.code} component='li' sx={{ display: "flex" }} {...restProps} >
                                  <Checkbox
                                    style={{ marginRight: 8 }}
                                    checked={selected}
                                  />
                                  <li style={{ flexGrow: 1 }}>
                                    <div>
                                      {nameParts.map((part: any, index: number) => (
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

                                  <li>
                                    <div>
                                      {codeParts.map((part: any, index: number) => (
                                        <span
                                          key={index}
                                          style={{
                                            fontWeight: part.highlight ? 700 : 400,
                                            color: part.highlight ? theme.palette.primary.main : 'inherit',
                                          }}
                                        >
                                          {part.text}
                                        </span>
                                      ))}
                                    </div>
                                  </li>
                                </Box>
                              );
                            }}
                          />
                        </Grid>
                      );
                    })}
                    <Grid item xs={12} sm={6}>
                      <Autocomplete
                        options={stores ? stores : []}
                        value={sourceStore}
                        open={openSourceStores}
                        onOpen={() => setOpenSourceStores(true)}
                        onClose={() => setOpenSourceStores(false)}
                        loading={storesLoading}
                        onChange={handleSourceStoreChange}
                        inputValue={sourceStoreInputValue}
                        onInputChange={(e: any, newValue: any) => {
                          setStoreInputValue(newValue)
                        }}
                        renderInput={(params) => <TextField {...params} label="Source Store" />}
                        getOptionLabel={(option: any) => option?.description}
                        renderOption={(props, option, { inputValue }) => {
                          const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                          const descriptionParts = parse(option.description, descriptionMatches);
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
                                      {part.text.toUpperCase()}
                                    </span>
                                  ))}
                                </div>
                              </li>
                            </Box>

                          );
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Autocomplete
                        options={stores ? stores : []}
                        value={destinationStore}
                        open={openDestinationStores}
                        onOpen={() => setOpenDestinationStores(true)}
                        onClose={() => setOpenDestinationStores(false)}
                        loading={storesLoading}
                        onChange={handleDestinationStoreChange}
                        inputValue={destinationStoreInputValue}
                        onInputChange={(e: any, newValue: any) => {
                          setDestinatinStoreInputValue(newValue)
                        }}
                        renderInput={(params) => <TextField {...params} label="Destination Store" />}
                        getOptionLabel={(option: any) => option?.description}
                        renderOption={(props, option, { inputValue }) => {
                          const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                          const descriptionParts = parse(option.description, descriptionMatches);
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
                                      {part.text.toUpperCase()}
                                    </span>
                                  ))}
                                </div>
                              </li>
                            </Box>

                          );
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Autocomplete
                        multiple
                        disabled={branchSelectionOff}
                        value={branch}
                        onChange={(event: any, newValue: any) => {
                          setBranch(newValue);
                          setBranchesForFilter(newValue?.map((b: any) => b?.code))
                        }}
                        inputValue={branchInputValue}
                        onInputChange={(event, newInputValue) => {
                          setBranchInputValue(newInputValue);
                        }}
                        options={userDetail?.organizationunitdefinition ? userDetail?.organizationunitdefinition : []}
                        getOptionLabel={(option: any) => option?.branchdesc}
                        renderInput={(params) => <TextField {...params} label="Branch" size='small' />}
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

                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Autocomplete
                        open={openUsers}
                        onOpen={() => setOpenUsers(true)}
                        onClose={() => setOpenUsers(false)}
                        loading={usersLoading}
                        value={user}
                        onChange={(e: any, newValue: any) => {
                          setUser(newValue)
                        }}
                        inputValue={userInputValue}
                        onInputChange={(e: any, newValue: any) => {
                          setUserInputValue(newValue)
                        }}

                        options={forLoopUsers ? forLoopUsers : []}
                        getOptionLabel={(option: any) => option?.userName}
                        renderInput={(params) => <TextField {...params} label="Users" />}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      {/* <FormControl fullWidth>
              <InputLabel id="demo-simple-select-label">State</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={state}
                label="State"
                onChange={handleStateChange}
              >
                  <MenuItem value="">none</MenuItem>
                  {
                      documetnSates?.map((state:any)=>(
                          <MenuItem key = {state?.objectstateDefCode} value={state?.ObjectState}>
                              {state?.ObjectState}
                          </MenuItem>
                      ))
                  }
                
              </Select>
            </FormControl> */}
                      <Autocomplete
                        open={openStates}
                        onOpen={() => setOpenStates(true)}
                        onClose={() => setOpenStates(false)}
                        loading={statesLoading}
                        value={state}
                        onChange={(e: any, newValue: any) => {
                          setState(newValue)
                        }}
                        inputValue={stateInputValue}
                        onInputChange={(e: any, newValue: any) => {
                          setStateInputvalue(newValue)
                        }}
                        options={documetnSates ? documetnSates : []}
                        getOptionLabel={(option: any) => option?.ObjectState}
                        renderInput={(params) => <TextField {...params} label="State" />}
                      />
                    </Grid>
                    {showVehicleAndMonthFilters && (
                      <>
                        <Grid item xs={12} sm={6}>
                          <Autocomplete
                            open={openVehicles}
                            onOpen={() => setOpenVehicles(true)}
                            onClose={() => setOpenVehicles(false)}
                            loading={vehiclesLoading}
                            value={vehicle}
                            onChange={(_e: any, newValue: any) => {
                              setVehicle(newValue);
                            }}
                            inputValue={vehicleInputValue}
                            onInputChange={(_e: any, newValue: any) => {
                              setVehicleInputValue(newValue);
                            }}
                            options={Array.isArray(vehicles) ? vehicles : []}
                            filterOptions={vehicleFilterOptions}
                            getOptionLabel={(option: any) => option?.ArticleName || ''}
                            isOptionEqualToValue={(option: any, value: any) => option?.ArticleCode === value?.ArticleCode}
                            renderInput={(params) => <TextField {...params} label="Vehicle" />}
                            renderOption={(props, option, { inputValue }) => {
                              const { key, ...restProps } = props as any;
                              const nameMatches = match(option?.ArticleName || '', inputValue, { insideWords: true });
                              const nameParts = parse(option?.ArticleName || '', nameMatches);
                              const codeMatches = match(option?.ArticleCode || '', inputValue, { insideWords: true });
                              const codeParts = parse(option?.ArticleCode || '', codeMatches);
                              return (
                                <Box key={option.ArticleCode} component='li' sx={{ display: "flex" }} {...restProps}>
                                  <li style={{ flexGrow: 1 }}>
                                    <div>
                                      {nameParts.map((part: any, index: number) => (
                                        <span
                                          key={index}
                                          style={{
                                            fontWeight: part.highlight ? 700 : 400,
                                            color: part.highlight ? theme.palette.primary.main : 'inherit',
                                          }}
                                        >
                                          {part.text}
                                        </span>
                                      ))}
                                    </div>
                                  </li>
                                  <li>
                                    <div>
                                      {codeParts.map((part: any, index: number) => (
                                        <span
                                          key={index}
                                          style={{
                                            fontWeight: part.highlight ? 700 : 400,
                                            color: part.highlight ? theme.palette.primary.main : 'inherit',
                                          }}
                                        >
                                          {part.text}
                                        </span>
                                      ))}
                                    </div>
                                  </li>
                                </Box>
                              );
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <Autocomplete
                            options={monthOptions}
                            value={month}
                            onChange={(_e: any, newValue: string | null) => {
                              setMonth(newValue);
                            }}
                            inputValue={monthInputValue}
                            onInputChange={(_e: any, newValue: string) => {
                              setMonthInputValue(newValue);
                            }}
                            renderInput={(params) => <TextField {...params} label="Month" />}
                          />
                        </Grid>
                      </>
                    )}
                  </Grid>

                  <Divider sx={{ m: 2, }} />
                  <Stack direction={'row'} gap={1} sx={{ alignSelf: 'center', mb: 2 }}>
                    <Button
                      onClick={() => {
                        // Check if any non-date filters are active
                        const hasOtherConsignees = Object.values(otherConsignees).some((val: any) => Array.isArray(val) && val.length > 0);
                        const hasFilters = Boolean(
                          code ||
                          (consignee && consignee.length > 0) ||
                          hasOtherConsignees ||
                          sourceStore ||
                          destinationStore ||
                          user ||
                          state ||
                          vehicle ||
                          month
                        );
                        setHasNonDateFilters(hasFilters);

                        // Reset page to 1 when applying filters
                        if (hasFilters) {
                          setPage(1);
                          removePrams('page');
                        }

                        refetch()
                        setOpenAdvancedFilter(false)
                      }}
                      size='small'>
                      Search
                    </Button>
                    <Button
                      onClick={() => setOpenAdvancedFilter(false)}
                      size='small'
                      variant='text'
                      sx={{ color: 'black' }}
                    >
                      Cancel
                    </Button>
                  </Stack>

                </Box>
              </Modal>

              {
                <Drawer
                  anchor="right"
                  open={showDocumentDetail}
                  onClose={handlePreviewClose}
                >
                  <DrawerHeader />
                  <DocumentPreview3
                    handlePreviewClose={handlePreviewClose}
                    origin={'documentBrowser'}
                    type={documentType === 'NL' ? 'NL' : 'L'}
                    providedDocumentDef={documentIdToPreview}
                  />

                </Drawer>
              }
            </Stack>
          )
      }
      {
        notificationSnackbarOpen && (
          <CustomAlert
            successMessage='Document successfully updated'
            open={notificationSnackbarOpen}
            handleSnackBarClose={handleNotificationSnackbarClose}
            severity={notificationSeverity}
            errorMessage={stateUpdateMutation.error?.message as string}
          />
        )
      }
      {
        referenceError?.error && (
          <CustomAlert
            open={referenceError.error}
            handleSnackBarClose={() => setReferenceError({ error: false, errorMessage: '' })}
            severity={'error'}
            errorMessage={referenceError.errorMessage}
            hideDuration={6000}
            position={{
              veritcal: 'top',
              horizontal: 'right'
            }}
          />
        )
      }
      <Dialog
        fullScreen
        open={openManualConsumption}
        onClose={handleCloseManualConsumption}
        TransitionComponent={Transition}
      >
        <ManualConsumption
          onClose={handleCloseManualConsumption}
        />
      </Dialog>
      <Dialog
        fullScreen
        open={openAnomalies}
        onClose={handleCloseAnomalies}
        TransitionComponent={Transition}
      >
        <ConsumptionAnomalies
          onClose={handleCloseAnomalies}
        />
      </Dialog>
      <Dialog
        fullScreen
        open={openPlanASalesImport}
        onClose={handleClosePlanASalesImport}
        TransitionComponent={Transition}
      >
        <PlanASalesImport
          onClose={handleClosePlanASalesImport}
          documentDef={dId as string}
          documentTitle={(title?.replace(/-/g, ' ')) as string}
        />
      </Dialog>
      <Modal
        open={openReferenceDocumentForm}
        onClose={() => handleCloseReferenceDocumentForm(false)}
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '90vw',
            height: '90vh',
            bgcolor: 'background.paper',
            border: '2px solid #000',
            boxShadow: 24,
            p: 2,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {
            referenceDocumentType === 'L' ? (
              <MainDocumentForm
                providedDocumentId={referenceDocumentId}
                providedDocumentCode={rowSelectionModel?.length > 0 ? rowSelectionModel.join(',') : ''}
                mode='REFERENCE'
                onClose={handleCloseReferenceDocumentForm}
                customProvidedDiscount={selectedDocumentsDiscountSum}
                providedDocumentTitle={referenceDocumentTitle}
              />
            ) :
              (
                <NonLineItemDocumentForm
                  mode='REFERENCE'
                  providedDocumentId={referenceDocumentId}
                  providedDocumentCode={rowSelectionModel?.length > 0 ? rowSelectionModel.join(',') : ''}
                  onClose={handleCloseReferenceDocumentForm}
                  providedDocumentTitle={referenceDocumentTitle}
                />
              )
          }
        </Box>
      </Modal>

      <Dialog
        open={openVoidReason}
        onClose={() => setOpenVoidReason(false)}
      >
        {/* <DialogTitle>Void</DialogTitle> */}
        <DialogContent>
          <DialogContentText>
            {
              `Please enter your reason to void selected document(s)`
            }
          </DialogContentText>
          <form onSubmit={(e) => {
            e.preventDefault();
            handleObjectstateClick({
              activityDefinition: voidActivityDefn,
              hasIssuingEffect: false,
              objectstateCode: 'OSD000000044',
              activityRemark: voidReason,
            },
              selectedRow ? selectedRow : undefined
            )
          }} id="voidReason-form">
            <TextField
              autoFocus
              margin="dense"
              id="voidReason"
              name="voidReason"
              // label="Void Reason"
              fullWidth
              variant="standard"
              value={voidReason}
              onChange={(e) => setVoidReason(e.target.value)}
            />
          </form>
        </DialogContent>
        <DialogActions>
          <Button size='small' onClick={() => setOpenVoidReason(false)} variant='text' color='inherit'>Cancel</Button>
          <Button size='small' type="submit" form="voidReason-form" disabled={stateUpdateMutation.isPending}>
            Submit
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>

  );
}
