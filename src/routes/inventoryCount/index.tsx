import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import getStores from "../../api/Warehouse/store/getStores";
import { forwardRef, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import { Box, Button, FormControlLabel, IconButton, Modal, Paper, Snackbar, Stack, Switch, Typography, useMediaQuery, CircularProgress, LinearProgress } from "@mui/material";
import { useVirtualizer } from '@tanstack/react-virtual';
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useTheme } from '@mui/material'
import getPeriodByType from "../../api/common/getPeriodByType";
import dayjs, { Dayjs } from "dayjs";
import VisibilityIcon from '@mui/icons-material/Visibility';
import { DataGrid, GridColDef, GridRowModel, GridRowSelectionModel, GridToolbar, } from '@mui/x-data-grid';
import Alert, { AlertProps } from '@mui/material/Alert';
import getBalanceInfo from "../../api/count/getBalanceInfo";
import axios from '../../api/axios'
import BASE_URL from "../../api/apiConfig";
import { BranchContext } from "../../components/context/branchContext";
import CommitIcon from '@mui/icons-material/Commit';
import commitCount from "../../api/count/commitCount";
import CustomAlert from "../../components/common/alert";
import RemoveIcon from '@mui/icons-material/Remove';
import deleteCount from "../../api/count/deleteCount";
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Slide from '@mui/material/Slide';
import { TransitionProps } from '@mui/material/transitions';
import { styled } from '@mui/material/styles';
import SalesExtenssion from "./salesExtInfn";
import { DatePicker } from "@mui/x-date-pickers";
import utc from 'dayjs/plugin/utc'
import getConfiguration from "../../api/common/getConfigurationSetting";
import { json, useNavigate } from "react-router-dom";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import type { Column } from "react-data-grid";
import GslTypeSelect from "../../components/report/gslTypeSelect";
import { AnimatePresence, motion } from "motion/react";
import { FilterAlt, FilterAltOff, GridOn, Print, Upload, ViewList } from "@mui/icons-material";
import getCategories from "../../api/Warehouse/category/getCategories";
import getLookups from "../../api/common/getLookups";
import ExcelImportModal from "./excelImportModal";
import CountItemCard from "./countItemCard";
import CountPrintPreviewModal, { getItemStatus } from "./countPrintPreviewModal";
import toast from "react-hot-toast";
import UnresolvedErrorMessage from "./unresolvedErrorMessage";
dayjs.extend(utc)
const Transition = forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});
const StyledDataGrid = styled(DataGrid)(({ theme }) => ({
  border: 0,
  color: theme.palette.mode === 'light' ? 'rgba(0,0,0,.85)' : 'rgba(255,255,255,0.85)',
  fontFamily: [
    '-apple-system',
    'BlinkMacSystemFont',
    '"Segoe UI"',
    'Roboto',
    '"Helvetica Neue"',
    'Arial',
    'sans-serif',
    '"Apple Color Emoji"',
    '"Segoe UI Emoji"',
    '"Segoe UI Symbol"',
  ].join(','),
  WebkitFontSmoothing: 'auto',
  letterSpacing: 'normal',
  '& .MuiDataGrid-columnsContainer': {
    backgroundColor: theme.palette.mode === 'light' ? '#fafafa' : '#1d1d1d',
  },

  '& .MuiDataGrid-columnHeader, .MuiDataGrid-cell': {
    borderRight: `1px solid ${theme.palette.mode === 'light' ? '#cbcbca' : '#303030'
      }`,
    borderLeft: `1px solid ${theme.palette.mode === 'light' ? '#cbcbca' : '#303030'
      }`,
    borderTop: `1px solid ${theme.palette.mode === 'light' ? '#cbcbca' : '#303030'
      }`,
  },
  '& .MuiDataGrid-columnsContainer, .MuiDataGrid-cell': {
    borderBottom: `1px solid ${theme.palette.mode === 'light' ? '#cbcbca' : '#303030'
      }`,
    borderTop: `1px solid ${theme.palette.mode === 'light' ? '#cbcbca' : '#303030'
      }`,
  },

  '& .row-style--CLOSED': {
    color: 'red',
  },
  '& .row-style--OPEN': {
    color: 'green',
  },

}));
const getInitialColumns = (salesMode: boolean, salesType: 'return' | 'sales') => {
  const initialColumns: GridColDef[] = [
    {
      field: 'article',
      headerName: 'Item Code',
      width: 150,
    },
    {
      field: 'name',
      headerName: 'Item Name',
      flex: 1,

    },
    {
      field: 'categoryName',
      headerName: 'Category',
      flex: 1,

    },
    {
      field: 'uomDescription',
      headerName: 'UOM',
      width: 150,
    },
    {
      field: 'balance',
      headerName: 'Balance',
      type: 'number',
      width: 150
    },
    {
      field: 'totalCount',
      headerName: salesMode ? (salesType === 'return' ? 'Sales Return' : 'Sales') : 'Count',
      type: 'number',
      editable: true,
      width: 150,
      preProcessEditCellProps: (params) => {
        const value = Number(params.props.value);
        const exceedsBalance = Boolean(salesMode) && !Number.isNaN(value) && value > Number(params.row.balance);
        return { ...params.props, error: exceedsBalance };
      },
    },
    {
      field: 'diffrence',
      headerName: salesMode ? (salesType === 'sales' ? 'Sales Return' : 'Sales') : 'Difference',
      width: 150,
      valueGetter: (_, row) => {
        return salesMode ? Math.abs(Number(row.totalCount) - Number(row.balance)) : Number(row.totalCount) - Number(row.balance)
      },
    },
    {
      field: 'wac',
      headerName: salesMode ? 'Price' : 'Cost',
      editable: true,
      width: 150,
      type: 'number',
    },
    {
      field: 'batch',
      headerName: 'Status',
      editable: false,
      width: 150,
      valueGetter: (_, row) => {
        return row.batch === 'CLOSED' ? row.batch : row.remark ? 'OPEN' : '-'
      },
    },
  ]
  return initialColumns
}
export default function InventoryCount() {
  const [store, setStore] = useState<any>(null)
  const [period, setPeriod] = useState<any>(null)
  const userDocuments = JSON.parse(localStorage.getItem('userDocuments') as string)
  const navigate = useNavigate();
  const [enableSalesCreationWithoutExtns, setEnableSalesCreationWithoutExtns] = useState(false)
  const [defaultGslType, setDefaultGslType] = useState<1 | 2>(1)
  const userAllowedCountActivites = userDocuments?.find((ud: any) => ud?.voucherDefinition === '109')?.ActivityDefn?.map((ad: any) => ad?.objectstateCode)
  const userHasCountPreparePrevilage = userAllowedCountActivites?.includes("OSD000000043")
  const userHasCommitPrevilage = userAllowedCountActivites?.includes("OSD000000101")
  const userHasRemoveCountPrevilage = userAllowedCountActivites?.includes("OSD000000049")
  const userAllowedSalesActivites = userDocuments?.find((ud: any) => ud?.voucherDefinition === '106')?.ActivityDefn?.map((ad: any) => ad?.objectstateCode)
  const userHasSalesPreparePrevilage = userAllowedSalesActivites?.includes("OSD000000102")
  const userAllowedSalesReturnActivites = userDocuments?.find((ud: any) => ud?.voucherDefinition === '104')?.ActivityDefn?.map((ad: any) => ad?.objectstateCode)
  const userHasSalesReturnEntryPrevilage = userAllowedSalesReturnActivites?.includes("OSD000000043")
  const [salesMode, setSalesMode] = useState<boolean | undefined>(((userHasSalesPreparePrevilage || userHasSalesReturnEntryPrevilage) && !userHasCountPreparePrevilage) ? true : (!userHasSalesPreparePrevilage && userHasCountPreparePrevilage) ? false : undefined);
  const [salesType, setSalesType] = useState<'sales' | 'return'>('return')
  const [includeCost, setIncludeCost] = useState(false)
  const [hideFilter, setHideFilter] = useState(false)
  const [type, setType] = useState<1 | 2>(defaultGslType)
  const [openPeriod, setOpenPeriod] = useState(false)
  const [openModal, setOPenModal] = useState(true)
  const [openSalesExt, setOpenSalesExt] = useState(false)
  const handleOpenSalesExt = () => setOpenSalesExt(true)
  const [importModalOpen, setImportModalOpen] = useState(false)
  const [printPreviewOpen, setPrintPreviewOpen] = useState(false)
  const [excelFile, setExcelFile] = useState<File | null>(null)
  const handleCloseSalesExt = () => setOpenSalesExt(false)
  const [priceType, setPriceType] = useState<any>(null)
  // console.log('pricetype', priceType)
  const [priceTypeInputValue, setPriceTypeInputValue] = useState('')
  const defaultDate = dayjs()
  const [date, setDate] = useState<Dayjs | null>(defaultDate)
  const handleClose = () => {
    setOPenModal(false);

  };
  const [showUnresolvedError, setShowUnresolvedError] = useState(false)
  const [unresolvedError, setUnresolvedError] = useState<{ code: string; voucherDefinition: string | number; }[]>([]);
  const [category, setcategory] = useState<any>(null)
  const [categoryInputValue, setcategoryInputValue] = useState('')
  const handlecategoryChange = (event: any, newValue: any) => {
    setcategory(newValue)
  }
  const handlecategoryInputValueChange = (event: any, newInputValue: any) => {
    setcategoryInputValue(newInputValue);
  }
  const [countType, setCountType] = useState<any>(null)
  const [countTypeInputValue, setCountTypeInputValue] = useState('')
  const handleCountTypeChange = (event: any, newValue: any) => {
    setCountType(newValue)
  }
  const handleCountTypeInputValueChange = (event: any, newInputValue: any) => {
    setCountTypeInputValue(newInputValue);
  }
  const { data: categories } = useQuery({
    queryKey: ['category', type],
    queryFn: () => getCategories({ component: 'CoMP000000060', reference: String(type) }),
    enabled: Boolean(type)
  })
  const { data: stockBalanceTypes } = useQuery({
    queryKey: ['get_stock_balance_type'],
    queryFn: () => getLookups('Stock Balance Type', 'CoMP000000017'),
    enabled: !salesMode
  })
  const { data: salesCreationSetting, isFetching: salesCreationSettingFetching, } = useQuery({
    queryKey: ['sales_creation_settings'],
    queryFn: () => getConfiguration({ reference: '104', attribute: 'Enable Sales Creation Without Extns' }),
  })
  const { data: defaultGslTypeSetting, isFetching: defaultGslTypeFetching, } = useQuery({
    queryKey: ['default_gsl_type'],
    queryFn: () => getConfiguration({ reference: 'inventory_count', attribute: 'Default Gsl Type' }),
  })
  const [columns, setColumns] = useState<GridColDef[]>([])
  const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>([]);
  const handleRowSelection = (newRowSelectionModel: GridRowSelectionModel) => {
    setRowSelectionModel(newRowSelectionModel)
  }
  const [periodInputValue, setPeriodInputValue] = useState('')
  const [storeInputValue, setStoreInputValue] = useState('')
  const queryClient = useQueryClient()
  const theme = useTheme()
  const { activeBranch } = useContext(BranchContext)
  const { data: stores, isLoading: storesLoading } = useQuery({
    queryFn: () => getStores(activeBranch),
    queryKey: ['store', activeBranch],
  })
  const { data: periods, isLoading: periodLoading } = useQuery({
    queryFn: getPeriodByType,
    queryKey: ['period'],
    enabled: openPeriod
  })
  const { data: configuration } = useQuery({
    queryKey: ['configuration_settings'],
    queryFn: () => getConfiguration({ reference: '106', attribute: 'With holding Type' }),
    enabled: Boolean(activeBranch)
  })
  const withHoldingType: 'NotApplicable' | 'Payable' | 'Receivable' = configuration?.at(0)?.currentValue
  const { data: balanceInfo, refetch, isFetching } = useQuery({
    queryKey: ['balanceInfo', salesMode],
    queryFn: () => getBalanceInfo({
      period: dayjs.utc(date).format('YYYY-MM-DD'),
      store: store?.code,
      salesMode: salesMode as boolean,
      priceType: priceType?.specialization || undefined,
      wac: includeCost,
      gslType: type,
      category: category?.code ? `${category?.code}` : undefined,
    }),
    enabled: false
  })
  const [snackbar, setSnackbar] = useState<Pick<
    AlertProps,
    'children' | 'severity'
  > | null>(null);
  const handleCloseSnackbar = () => setSnackbar(null);
  const processRowUpdate = useCallback(
    async (newRow: GridRowModel) => {
      if (salesMode && Number(newRow?.totalCount) > Number(newRow?.balance)) {
        throw {
          response: {
            data: {
              message: 'Count cannot be greater than system balance'
            }
          }
        }
      }
      const data: any = {
        ...newRow,
        store: store?.code,
        type: salesMode ? priceType?.specialization : countType?.code,
        period: dayjs.utc(date).format('YYYY-MM-DD'),
        // count: [{ quantity: Array.isArray(newRow?.count) ? newRow?.count?.at(0)?.quantity : newRow?.count, uom: newRow?.uom }],
        count: [{ quantity: newRow?.totalCount, uom: newRow?.uom }],
        code: newRow?.code
      }
      // console.log(data)
      if (priceType) {
        data.type = priceType.specialization
      }
      console.log('price type', priceType)
      await axios.put(`${BASE_URL}article/inventorycount`, data);
      setSnackbar({ children: 'successfully saved', severity: 'success' });
      queryClient.invalidateQueries({ queryKey: ['balanceInfo'] })
      return data;
    },
    [date, store, salesMode, priceType],
  );
  const handleProcessRowUpdateError = useCallback((error: any) => {
    setSnackbar({ children: error.response.data.message, severity: 'error' });
  }, [date, store]);
  const { smallScreen, mediumScreen } = useSmallScreen();
  const [viewMode, setViewMode] = useState<'card' | 'table'>(smallScreen || mediumScreen ? 'card' : 'table')

  const [searchTerm, setSearchTerm] = useState('')
  const cardParentRef = useRef<HTMLDivElement>(null)

  const cardColumns = smallScreen ? 1 : mediumScreen ? 2 : 3;

  const preparedItems = useMemo(() => {
    if (!balanceInfo || !Array.isArray(balanceInfo)) return [];
    return (balanceInfo as any[]).map((item: any) => {
      const defaultUomBalance = {
        uomCode: item?.uom,
        uomDesc: item?.uomDescription,
        qty: item?.conversion && item?.conversion?.length > 0
          ? item?.conversion?.reduce((acc: number, cv: any) => (acc + (cv?.remaining || 0)), 0)
          : item?.balance
      };
      const conversionBalance = item?.conversion?.map((cv: any) => ({
        uomCode: cv?.uomCode,
        uomDesc: cv?.uom,
        qty: cv?.balance
      })) || [];

      const conversionDefinition = Array.isArray(item?.conversion_definition) && item?.conversion_definition?.length > 0
        ? item?.conversion_definition?.map((convDef: any) => ({
          sourceUom: convDef?.fromUom || convDef?.fromUOM,
          targetUom: convDef?.toUom || convDef?.toUOM,
          conversionFactor: Number(convDef?.toQty || convDef?.conversionFactor || 0)
        }))
        : undefined;

      return {
        ...item,
        conversionDefinition,
        computedBalance: [defaultUomBalance, ...conversionBalance],
        computedCount: item?.count?.map((c: any) => ({
          uomCode: c?.uom,
          uomDesc: c?.uomName,
          qty: c?.quantity
        })) || []
      };
    });
  }, [balanceInfo]);

  const countedItems = useMemo(() => {
    return preparedItems.filter((item: any) => {
      const status = getItemStatus(item);
      return status === 'OPEN' || status === 'CLOSED';
    });
  }, [preparedItems]);

  const filteredItems = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return preparedItems;
    return preparedItems.filter((item: any) => {
      return (
        item.article?.toLowerCase().includes(term) ||
        item.name?.toLowerCase().includes(term) ||
        item.categoryName?.toLowerCase().includes(term)
      );
    });
  }, [preparedItems, searchTerm]);

  const cardRowCount = Math.ceil(filteredItems.length / cardColumns);

  const cardVirtualizer = useVirtualizer({
    count: cardRowCount,
    getScrollElement: () => cardParentRef.current,
    estimateSize: () => 220,
    overscan: 10,
    getItemKey: (index) => index,
  });

  const [removeNotificationSnackbarOpen, setRemoveNotificationSnackbarOpen] = useState(false)
  const [removeNotificationSeverity, setRemoveNotficationSeverity] = useState<'error' | 'success' | undefined>()
  const handleRemoveNotificationSnackbarClose = () => {
    setRemoveNotificationSnackbarOpen(false)
  }
  const { mutate: commit, error: commitError, isPending: commitPending } = useMutation({
    mutationFn: commitCount,
    mutationKey: ['commit_count'],
    onSuccess: () => {
      toast.success('Count successfully committed')
      setRowSelectionModel([])
      queryClient.invalidateQueries({ queryKey: ['balanceInfo'], type: 'all' })
      handleCloseSalesExt();
    },
    onError: (e) => {
      let unResolveError = null
      try {
        unResolveError = JSON.parse(e.message)
      } catch {
        unResolveError = null
      }
      if (unResolveError && unResolveError?.type && unResolveError?.type === 'unresolved') {
        if (enableSalesCreationWithoutExtns) {
          setUnresolvedError(unResolveError?.unresolved)
          setShowUnresolvedError(true)
        }
        return;
      }
      toast.error(e.message)
    },
  })
  const { mutate: remove, error: removeError, isPending: removePending } = useMutation({
    mutationFn: deleteCount,
    mutationKey: ['remove_count'],
    onSuccess: () => {
      setRemoveNotficationSeverity('success')
      setRowSelectionModel([])
      queryClient.invalidateQueries({ queryKey: ['balanceInfo'], type: 'all' })
      refetch();
    },
    onError: () => {
      setRemoveNotficationSeverity('error')
    },
    onSettled: () => {
      setRemoveNotificationSnackbarOpen(true)
    }
  })
  const handleCommit = (providedPriceType?: string, extenssion?: any[], withholdingAmount?: number) => {
    const payload: any = {
      orgUnitDef: activeBranch,
      period: dayjs.utc(date).format('YYYY-MM-DD'),
      store: store?.code,
      userId: localStorage.getItem('code'),
      count: !salesMode,
      type: salesMode ? priceType?.specialization : countType?.code,
    }
    if (!salesMode) {
      payload.article = rowSelectionModel
    }
    if (salesMode) {
      payload.sales = salesType === 'return' ? false : true
    }
    if (providedPriceType) {
      payload.type = providedPriceType
    }
    if (salesMode && extenssion) {
      payload.voucher_extension = extenssion
    }
    if (salesMode && typeof withholdingAmount === 'number' && withHoldingType !== 'NotApplicable') {
      payload.witholding = withholdingAmount
      payload.withHoldingType = withHoldingType
    }
    if (commitPending) {
      return;
    }
    commit(payload)
  }
  const handleRemove = () => {
    const removePayload = {
      article: rowSelectionModel,
      orgUnitDef: activeBranch,
      period: dayjs.utc(date).format('YYYY-MM-DD'),
      store: store?.code,
      userId: localStorage.getItem('code')
    }
    if (removePending) {
      return;
    }
    remove(removePayload)
  }
  useEffect(() => {
    if (Array.isArray(stores) && stores.length > 0) {
      if (stores.length === 1) {
        setStore(stores[0])
        return;
      }
      const defaultStore = stores?.find((s: any) => s?.abbriviation === 'isDefault')
      if (defaultStore) {
        setStore(defaultStore)
        return;
      }
    }
    setStore(null)
  }, [stores])
  useEffect(() => {
    if (Array.isArray(balanceInfo) && balanceInfo?.length > 0) {
      const b = balanceInfo[0] as any
      const store = b?.store
      const storeDetail = stores?.find((s: any) => s?.code === store)
      if (store?.code !== storeDetail?.code) {
        setStore(storeDetail)
      }
    }
  }, [balanceInfo, stores])
  useEffect(() => {
    const specialization = store?.specializationType
    const defaultSpecialization = specialization?.find((s: any) => s?.isDefault)
    if (defaultSpecialization) {
      setPriceType(defaultSpecialization)
      return;
    }
    setPriceType(null)
  }, [store])
  useEffect(() => {
    if (!includeCost) {
      setColumns((columns) => columns?.filter((col) => col?.field !== 'wac'));
      return;
    }
    setColumns(getInitialColumns(salesMode as boolean, salesType))
  }, [includeCost])
  useEffect(() => {
    setColumns(getInitialColumns(salesMode as boolean, salesType))
  }, [salesMode, salesType])
  useEffect(() => {
    if (stockBalanceTypes && Array.isArray(stockBalanceTypes) && stockBalanceTypes?.length > 0) {
      const defaultCountType = stockBalanceTypes?.find((s: any) => s?.isDefault)
      if (defaultCountType) {
        setCountType(defaultCountType)
        return;
      }
      setCountType(stockBalanceTypes[0])
      return;
    }
    setCountType(null)
  }, [stockBalanceTypes])
  // useEffect(() => {
  //   if (stores && Array.isArray(stores) && stores?.length === 1) {
  //     const defaultStore = stores[0]
  //     if (defaultStore) {
  //       setStore(defaultStore)
  //       return;
  //     }
  //   }
  //   setStore(null)
  // }, [stores])
  useEffect(() => {
    if (Array.isArray(salesCreationSetting) && salesCreationSetting.length > 0) {
      const conf = salesCreationSetting[0]
      if (conf?.currentValue === 'True') {
        setEnableSalesCreationWithoutExtns(true)
      }
      else {
        setEnableSalesCreationWithoutExtns(false)
      }
    }
  }, [salesCreationSetting])
  useEffect(() => {
    if (Array.isArray(defaultGslTypeSetting) && defaultGslTypeSetting.length > 0) {
      const conf = defaultGslTypeSetting[0]
      if (conf?.currentValue === '2') {
        setType(2)
      }
      else {
        setType(1)
      }
    }
  }, [defaultGslTypeSetting])
  return (
    <>
      {
        openModal && (userHasSalesPreparePrevilage && userHasCountPreparePrevilage) ?
          (
            <Dialog
              open={openModal}
              TransitionComponent={Transition}
              keepMounted
              onClose={() => {
                setOPenModal(false)
                navigate(-1)
              }}
              aria-describedby="count-dialog"
            >
              <DialogTitle>{"Select Your Action"}</DialogTitle>
              <DialogContent>
                <DialogContentText id="count-dialog">
                  Please choose an action to proceed: You can either perform an inventory count or generate sales from sales return data
                </DialogContentText>
              </DialogContent>
              <DialogActions>
                <Button
                  onClick={() => {
                    setSalesMode(false)
                    handleClose();
                  }}
                >
                  Count
                </Button>
                <Button
                  onClick={() => {
                    setSalesMode(true)
                    handleClose();
                  }}
                >
                  Sales
                </Button>
              </DialogActions>
            </Dialog>
          ) :
          (
            <>
              <Stack
                sx={{
                  p: 1,
                  background: '#ebedef',
                  height: 'calc(100vh - 65px)',
                  overflow: 'hidden',
                }}
                spacing={1}
              >
                <Paper
                  sx={{
                    p: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                  variant='outlined'
                >
                  <Typography>
                    {
                      salesMode ? (salesType === 'return' ? 'Sales Return' : 'Sales') : 'Inventory Count'
                    }
                  </Typography>
                  <Stack
                    direction={'row'}
                    alignItems={'center'}
                    spacing={2}
                  >

                    <Typography>
                      {
                        salesMode ? 'Sales Mode' : 'Count Mode'
                      }
                    </Typography>
                    {
                      salesMode && (
                        <Switch
                          checked={salesType === 'sales'}
                          onChange={() => {
                            if (salesType === 'sales') {
                              setSalesType('return')
                              return;
                            }
                            setSalesType('sales')
                          }}
                          size="small"
                        />
                      )
                    }
                  </Stack>
                </Paper>

                <Paper
                  sx={{
                    p: hideFilter ? 2 : 1,
                    position: 'relative'
                  }}
                  variant="outlined"
                >
                  <AnimatePresence>
                    {
                      !hideFilter && (
                        <motion.div
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -30 }}
                          transition={{ duration: 0.4, ease: "easeOut" }}
                          key={'box'}
                        >

                          <Stack
                            spacing={1}
                          >
                            <Grid
                              container
                              spacing={1}
                            >
                              <Grid
                                item
                                xs={12}
                                sm={4}
                                md={3}
                              >
                                <Autocomplete
                                  options={stores ? stores?.filter((s: any) => s.parentId === activeBranch) : []}
                                  value={store}
                                  disabled={stores && Array.isArray(stores) && stores?.length === 1}
                                  loading={storesLoading}
                                  onChange={(_, newValue: any) => setStore(newValue)}
                                  inputValue={storeInputValue}
                                  onInputChange={(_, newValue: string) => setStoreInputValue(newValue)}
                                  renderInput={(params) => <TextField {...params} label="Store" />}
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
                              <Grid
                                item
                                xs={12}
                                sm={4}
                                md={3}
                              >
                                <GslTypeSelect type={type} onChange={(e) => setType(e.target.value as 1 | 2)} />
                              </Grid>
                              {
                                salesMode && (
                                  <Grid item xs={12} sm={4} md={3}>
                                    <Autocomplete
                                      value={priceType}
                                      onChange={(e, newValue: any) => setPriceType(newValue)}
                                      inputValue={priceTypeInputValue}
                                      onInputChange={(e, newValue: string) => setPriceTypeInputValue(newValue)}
                                      options={store ? store?.specializationType : []}
                                      getOptionLabel={(option: any) => option?.specializationDescription}
                                      renderInput={(params) => <TextField {...params} label="Price Type" />}
                                      disabled={store?.specializationType?.length === 1}
                                    />
                                  </Grid>
                                )
                              }
                              <Grid item xs={12} sm={4} md={3}>
                                <Autocomplete
                                  options={categories ? categories : []}
                                  value={category}
                                  onChange={handlecategoryChange}
                                  inputValue={categoryInputValue}
                                  onInputChange={handlecategoryInputValueChange}
                                  renderInput={(params) => <TextField {...params} label="Category" />}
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
                              <Grid item xs={12} sm={4} md={3}>
                                <Autocomplete
                                  sx={{ width: '100%' }}
                                  value={period}
                                  open={openPeriod}
                                  loading={periodLoading}
                                  onClose={() => setOpenPeriod(false)}
                                  onOpen={() => setOpenPeriod(true)}
                                  onChange={(e, newValue: any) => {
                                    setPeriod(newValue)
                                    setDate(dayjs.utc(newValue?.end))
                                  }}
                                  // filterOptions={periodFilterOptions}
                                  inputValue={periodInputValue}
                                  onInputChange={(e, newValue: string) => setPeriodInputValue(newValue)}
                                  options={
                                    periods ? periods?.filter((obj: any, index: any, self: any) =>
                                      index === self.findIndex((t: any) => t.periodName === obj.periodName))
                                      : []
                                  }
                                  getOptionLabel={(option: any) => option?.periodName}
                                  renderInput={(params) => <TextField {...params} label="Period" />}
                                  renderOption={(props, option, { inputValue }) => {
                                    const startMatches = match(option.start, inputValue, { insideWords: true });
                                    const startParts = parse(option.start, startMatches);
                                    const endMatches = match(option.end, inputValue, { insideWords: true });
                                    const endParts = parse(option.end, endMatches);
                                    const nameMatches = match(option.periodName, inputValue, { insideWords: true });
                                    const nameParts = parse(option.periodName, nameMatches);
                                    return (
                                      <Box component='li' sx={{ display: "flex" }} {...props} >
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
                                      </Box>

                                    );
                                  }}
                                />
                              </Grid>
                              <Grid item xs={12} sm={4} md={3}>
                                <DatePicker
                                  value={date}
                                  onChange={(value) => setDate(value)}
                                  sx={{
                                    width: '100%'
                                  }}
                                />
                              </Grid>
                              {
                                !salesMode && (
                                  <Grid item xs={12} sm={4} md={3}>
                                    <Autocomplete
                                      options={stockBalanceTypes ? stockBalanceTypes : []}
                                      value={countType}
                                      onChange={handleCountTypeChange}
                                      inputValue={countTypeInputValue}
                                      onInputChange={handleCountTypeInputValueChange}
                                      renderInput={(params) => <TextField {...params} label="Inventory Count Type" />}
                                      getOptionLabel={(option: any) => option?.description}

                                    />
                                  </Grid>
                                )
                              }
                            </Grid>
                            <Divider />
                            <Grid
                              container
                              spacing={.5}
                            >
                              <Grid item xs={12}>
                                <Stack spacing={2} direction={'row'} alignItems={'center'} flexWrap={'wrap'} useFlexGap>
                                  <FormControlLabel
                                    control={
                                      <Switch
                                        checked={includeCost}
                                        onChange={(e) => setIncludeCost(e.target.checked)}
                                        size="small"
                                      />
                                    }
                                    labelPlacement="start"
                                    label={`Include ${salesMode ? 'Price' : 'Cost'} ?`}


                                  />
                                  <Divider orientation="vertical" flexItem />
                                  <Button
                                    size="small"
                                    onClick={() => refetch()}
                                    sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography variant="body1">
                                      Show
                                    </Typography>
                                    <VisibilityIcon fontSize="small" />
                                  </Button>
                                  <Divider orientation="vertical" flexItem />
                                  <Stack spacing={.5} direction={'row'} alignItems={'center'}>
                                    <IconButton
                                      onClick={() => setViewMode('table')}
                                      color={viewMode === 'table' ? 'primary' : 'default'}
                                    >
                                      {
                                        <GridOn />
                                      }
                                    </IconButton>
                                    <IconButton
                                      onClick={() => setViewMode('card')}
                                      color={viewMode === 'card' ? 'primary' : 'default'}
                                    >
                                      {
                                        <ViewList />
                                      }
                                    </IconButton>
                                  </Stack>
                                  {
                                    rowSelectionModel?.length > 0 && (
                                      <Divider orientation="vertical" flexItem />
                                    )
                                  }
                                  {
                                    rowSelectionModel?.length > 0 && (
                                      <Stack
                                        spacing={1}
                                        direction={'row'}
                                        alignItems={'center'}
                                      >
                                        {
                                          userHasCommitPrevilage &&
                                          (
                                            <Button
                                              disabled={commitPending}
                                              onClick={() => handleCommit()}
                                              size="small"
                                              sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                              <Typography variant="body2">
                                                Commit
                                              </Typography>
                                              <CommitIcon fontSize="small" />
                                            </Button>
                                          )

                                        }
                                        <Divider orientation="vertical" flexItem />

                                        {
                                          userHasRemoveCountPrevilage && (
                                            <Button
                                              disabled={removePending}
                                              onClick={handleRemove}
                                              color="error"
                                              size="small"
                                              sx={{ display: 'flex', alignItems: 'center', gap: .5 }}
                                            >
                                              <Typography variant="body2">
                                                Remove
                                              </Typography>
                                              <RemoveIcon fontSize="small" />
                                            </Button>
                                          )
                                        }

                                      </Stack>
                                    )
                                  }
                                  {
                                    !salesMode && (
                                      <Button
                                        component="label"
                                        sx={{ display: 'flex', alignItems: 'center', gap: .5 }}
                                      >
                                        <Typography variant="body2">
                                          Import From Excel
                                        </Typography>
                                        <Upload fontSize="small" />
                                        <input
                                          type="file"
                                          hidden
                                          accept=".xlsx, .xls"
                                          onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                              setExcelFile(file);
                                              setImportModalOpen(true);
                                            }
                                            e.target.value = '';
                                          }}
                                        />
                                      </Button>
                                    )
                                  }
                                  {
                                    salesMode && userHasSalesPreparePrevilage && Array.isArray(balanceInfo) && balanceInfo?.length > 0 && (
                                      <Button
                                        disabled={commitPending}
                                        onClick={() => {
                                          if (enableSalesCreationWithoutExtns) {
                                            handleCommit();
                                            return;
                                          }
                                          handleOpenSalesExt();
                                        }}
                                        sx={{ display: 'flex', alignItems: 'center', gap: .5 }}
                                      >
                                        <Typography variant="body2">
                                          Create Sales
                                        </Typography>
                                        <MonetizationOnIcon fontSize="small" />
                                      </Button>
                                    )
                                  }
                                  {
                                    countedItems.length > 0 && (
                                      <>
                                        <Divider orientation="vertical" flexItem />
                                        <Button
                                          size="small"
                                          onClick={() => setPrintPreviewOpen(true)}
                                          sx={{ display: 'flex', alignItems: 'center', gap: .5 }}
                                        >
                                          <Typography variant="body2">
                                            Print Preview
                                          </Typography>
                                          <Print fontSize="small" />
                                        </Button>
                                      </>
                                    )
                                  }

                                </Stack>
                              </Grid>
                            </Grid>
                          </Stack>
                        </motion.div>
                      )
                    }
                  </AnimatePresence>
                  <IconButton
                    sx={{
                      position: 'absolute',
                      bottom: 0,
                      right: 0,
                    }}
                    onClick={() => setHideFilter(!hideFilter)}
                    size="small"
                  >
                    {
                      hideFilter ? <FilterAltOff fontSize="small" /> : <FilterAlt fontSize="small" />
                    }
                  </IconButton>
                </Paper>
                <Paper
                  sx={{
                    height: `calc(100vh - ${hideFilter ? '170px' : '310px'})`,
                    width: '100%'
                  }}
                  variant="outlined"
                >
                  {
                    viewMode === 'table' ? (
                      <StyledDataGrid
                        density="compact"
                        disableColumnFilter
                        disableColumnSelector
                        disableDensitySelector
                        disableRowSelectionOnClick
                        rowSelection={!salesMode && (userHasCommitPrevilage || userHasRemoveCountPrevilage)}
                        checkboxSelection={!salesMode && (userHasCommitPrevilage || userHasRemoveCountPrevilage)}
                        rows={balanceInfo && store && date
                          ?
                          balanceInfo as any
                          :
                          []
                        }
                        loading={isFetching}
                        columns={columns}
                        getRowId={(row) => row?.article}
                        processRowUpdate={processRowUpdate}
                        onProcessRowUpdateError={handleProcessRowUpdateError}
                        slots={{ toolbar: GridToolbar }}
                        rowSelectionModel={rowSelectionModel}
                        onRowSelectionModelChange={handleRowSelection}
                        slotProps={{
                          toolbar: {
                            showQuickFilter: true,
                            printOptions: {
                              disableToolbarButton: true
                            },
                            csvOptions: {
                              utf8WithBom: true,
                              fileName: `${period ? period?.periodName : "today's"} count`
                            }

                          }
                        }}
                        isRowSelectable={(params) => params.row?.batch !== 'CLOSED' && Boolean(params.row?.remark)}
                        isCellEditable={(params) => params.row.batch !== 'CLOSED' && (userHasCountPreparePrevilage || userHasSalesReturnEntryPrevilage)}
                        getRowClassName={(params) => `row-style--${params?.row.batch === 'CLOSED' ? params?.row.batch : params?.row.remark ? 'OPEN' : '-'}`}
                      />
                    )
                      :
                      (
                        <Box sx={{ height: `calc(100vh - ${hideFilter ? '170px' : '310px'})`, display: 'flex', flexDirection: 'column', bgcolor: '#f4f6f8', overflow: 'hidden' }}>
                          {/* Search bar */}
                          <Box sx={{ p: 1.5, pb: 1, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper', display: 'flex', gap: 1, alignItems: 'center' }}>
                            <TextField
                              size="small"
                              placeholder="Search by category, name, or code..."
                              value={searchTerm}
                              onChange={(e) => setSearchTerm(e.target.value)}
                              fullWidth
                              variant="outlined"
                              sx={{
                                "& .MuiOutlinedInput-root": {
                                  borderRadius: 2,
                                  bgcolor: 'background.default'
                                }
                              }}
                            />
                          </Box>

                          {/* Linear progress bar at the top during queries */}
                          {isFetching && <LinearProgress sx={{ height: 3, width: '100%' }} />}

                          {/* Virtual list wrapper */}
                          <Box
                            ref={cardParentRef}
                            sx={{
                              flex: 1,
                              overflowY: 'auto',
                              overflowX: 'hidden',
                              p: 1.5,
                              position: 'relative',
                              WebkitOverflowScrolling: 'touch',
                            }}
                          >
                            {isFetching && filteredItems.length === 0 ? (
                              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80%' }}>
                                <CircularProgress />
                              </Box>
                            ) : filteredItems.length === 0 ? (
                              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80%' }}>
                                <Typography color="text.secondary">No items found</Typography>
                              </Box>
                            ) : (
                              <Box
                                style={{
                                  height: `${cardVirtualizer.getTotalSize()}px`,
                                  width: '100%',
                                  position: 'relative',
                                }}
                                sx={{ pb: 2 }}
                              >
                                {cardVirtualizer.getVirtualItems().map((virtualRow) => {
                                  const startIndex = virtualRow.index * cardColumns;
                                  const rowItems = filteredItems.slice(startIndex, startIndex + cardColumns);

                                  return (
                                    <div
                                      key={String(virtualRow.key)}
                                      data-index={virtualRow.index}
                                      ref={cardVirtualizer.measureElement}
                                      style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        transform: `translateY(${virtualRow.start}px)`,
                                        display: 'flex',
                                        gap: '12px',
                                        paddingBottom: '16px',
                                        boxSizing: 'border-box',
                                        willChange: 'transform'
                                      }}
                                    >
                                      {rowItems.map((item: any) => (
                                        <Box key={item.article} sx={{ flex: 1, minWidth: 0 }}>
                                          <CountItemCard
                                            itemCode={item.article}
                                            itemName={item.name}
                                            category={item.categoryName}
                                            status={item?.batch === 'CLOSED' ? item?.batch : item?.remark ? 'OPEN' : '-'}
                                            balance={item.computedBalance}
                                            count={item.computedCount}
                                            type={priceType ? priceType.specialization : countType?.code}
                                            batch={item?.batch}
                                            store={store?.code}
                                            period={dayjs.utc(date).format('YYYY-MM-DD')}
                                            wac={item?.wac ? String(item?.wac) : "0"}
                                            code={item?.code}
                                            salesMode={salesMode as boolean}
                                            conversionDefinition={item?.conversionDefinition}
                                            restrictCountEnteryBeyondSystemValue={salesMode}
                                          />
                                        </Box>
                                      ))}
                                      {/* Fill extra empty columns with spacer elements */}
                                      {rowItems.length < cardColumns &&
                                        Array.from({ length: cardColumns - rowItems.length }).map((_, idx) => (
                                          <Box key={`spacer-${idx}`} sx={{ flex: 1 }} />
                                        ))
                                      }
                                    </div>
                                  );
                                })}
                              </Box>
                            )}
                          </Box>
                        </Box>
                      )
                  }
                </Paper>
              </Stack>

              {!!snackbar && (
                <Snackbar
                  open
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                  onClose={handleCloseSnackbar}
                  autoHideDuration={6000}
                >
                  <Alert {...snackbar} onClose={handleCloseSnackbar} />
                </Snackbar>
              )}

              {
                removeNotificationSnackbarOpen && (
                  <CustomAlert
                    open={removeNotificationSnackbarOpen}
                    handleSnackBarClose={handleRemoveNotificationSnackbarClose}
                    severity={removeNotificationSeverity}
                    errorMessage={removeError?.message}
                    successMessage="Successfuly Removed"
                  />
                )
              }
            </>

          )
      }
      {
        openSalesExt && (
          <Modal
            open={openSalesExt}
          >
            <Box
              sx={{
                position: 'absolute',
                left: smallScreen ? 2 : 200,
                width: smallScreen ? '100%' : '60%',
                bgcolor: 'background.paper',
                p: 2,
                pl: 3,
                pr: 8,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
              }}
            >
              <SalesExtenssion
                handleClose={handleCloseSalesExt}
                priceTypes={store ? store?.specializationType : []}
                onSave={handleCommit}
                savePending={commitPending}
                withholdingType={withHoldingType}
                error={commitError?.message}
              />
            </Box>
          </Modal>
        )
      }
      {
        importModalOpen && (
          <ExcelImportModal
            open={importModalOpen}
            onClose={() => {
              setImportModalOpen(false);
              setExcelFile(null);
            }}
            file={excelFile}
            store={store}
            date={date}
            countType={countType}
            onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: ['balanceInfo'] });
              refetch();
            }}
          />
        )
      }
      {
        printPreviewOpen && (
          <CountPrintPreviewModal
            open={printPreviewOpen}
            onClose={() => setPrintPreviewOpen(false)}
            store={store}
            date={date}
            period={period}
            salesMode={salesMode}
            salesType={salesType}
            countType={countType}
            items={countedItems}
          />
        )
      }
      {
        showUnresolvedError && (
          <Modal
            open={showUnresolvedError}
            onClose={() => {
              setShowUnresolvedError(false)
            }}

          >
            <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 500, bgcolor: 'background.paper', borderRadius: 4, boxShadow: 24, p: 4 }}>
              <UnresolvedErrorMessage
                errorMessage={unresolvedError}
                setErrorDismissed={() => {
                  setShowUnresolvedError(false)
                  setUnresolvedError([])
                }}
              />
            </Box>
          </Modal>
        )
      }
    </>
  )
}
