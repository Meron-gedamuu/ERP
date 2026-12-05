import { useTheme } from '@mui/material/styles'
import { Box, Divider, Typography, Stack, Button, SelectChangeEvent, Menu, MenuItem, Modal, IconButton, Grid, FormControl, InputLabel, Select, TextField, Autocomplete, Drawer, Paper, FormControlLabel, Switch, AlertProps, Snackbar, Alert, useMediaQuery, Tooltip, ToggleButtonGroup, ToggleButton } from '@mui/material'
import { useCallback, useContext, useEffect, useState } from 'react';
import AddIcon from '@mui/icons-material/Add'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import TableRowsIcon from '@mui/icons-material/TableRows';
import ViewAgendaIcon from '@mui/icons-material/ViewAgenda';
import { GridColDef, GridRowSelectionModel, GridRowModel, GridToolbarContainer, GridToolbarQuickFilter, GridToolbarExport, GridRow, GridRowProps } from '@mui/x-data-grid';
import ItemCardView from './itemCardView';
import getItemsForDocumentBrowser from '../../api/Warehouse/item/getItemsForDocumentBrowser';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import TuneIcon from '@mui/icons-material/Tune'
import React from 'react';
import useDate from '../../Utils/useDate';
import ArrowDropDownOutlinedIcon from '@mui/icons-material/ArrowDropDownOutlined';
import { sampleDocuments } from '../../Utils/sampleDocuments';
import CloseIcon from '@mui/icons-material/Close'
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import * as XLSX from 'xlsx';
import dateCriteria from '../../Utils/dateCriteria';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import getLookups from '../../api/common/getLookups';
import match from 'autosuggest-highlight/match';
import parse from 'autosuggest-highlight/parse';
import getArticleInfo from '../../api/Warehouse/item/getItemInfo';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useReactRouterQuery from '../../Utils/hooks/useQuery';
import ItemDetail from './itemDetail';
import { DrawerHeader } from '../root';
import { BranchContext } from '../../components/context/branchContext';
import { StyledDataGrid } from '../../components/common/styledDataGrid';
import { constructCategory, filterItemData } from './itemForm';
import axios from '../../api/axios';
import BASE_URL from '../../api/apiConfig';
import itemBulkUpdate from '../../api/Warehouse/item/itemBulkUpdate';
import groupArticles from '../../api/Warehouse/item/groupArticles';
import { FadingBalls } from 'react-cssfx-loading';
import Check from '@mui/icons-material/Check';
import Close from '@mui/icons-material/Close';
import toast from 'react-hot-toast';
import uploadItemsFromExcel from '../../api/Warehouse/item/uploadItemsFromExcel';
import getConfiguration from '../../api/common/getConfigurationSetting';
const renderEditingHeader = (label: string) => () => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
    <span>{label}</span>
    <EditOutlinedIcon color='primary' sx={{ fontSize: 16 }} />
  </Box>
)
function ItemGridToolbar({ viewMode, onViewModeChange }: { viewMode?: 'grid' | 'card'; onViewModeChange?: (mode: 'grid' | 'card') => void }) {
  return (
    <GridToolbarContainer sx={{ p: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
      <GridToolbarQuickFilter size="small" />
      <GridToolbarExport
        csvOptions={{ utf8WithBom: true, fileName: 'item list' }}
        printOptions={{ disableToolbarButton: true }}
      />
      {onViewModeChange && (
        <ToggleButtonGroup
          size="small"
          value={viewMode}
          exclusive
          onChange={(_, val) => val && onViewModeChange(val)}
          sx={{ height: 32 }}
        >
          <ToggleButton value="grid" aria-label="Grid View" sx={{ px: 1 }}>
            <Tooltip title="Grid View">
              <TableRowsIcon fontSize="small" />
            </Tooltip>
          </ToggleButton>
          <ToggleButton value="card" aria-label="Card View" sx={{ px: 1 }}>
            <Tooltip title="Card View">
              <ViewAgendaIcon fontSize="small" />
            </Tooltip>
          </ToggleButton>
        </ToggleButtonGroup>
      )}
    </GridToolbarContainer>
  );
}

const isValidColor = (color: any): boolean => {
  if (!color || typeof color !== 'string') return false;
  const trimmed = color.trim();
  if (!trimmed || trimmed.toLowerCase() === 'inherit' || trimmed.toLowerCase() === 'initial' || trimmed.toLowerCase() === 'unset') {
    return false;
  }
  if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('color', trimmed)) {
    return true;
  }
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(trimmed);
};

const ItemGridRow = React.forwardRef<HTMLDivElement, GridRowProps>((props, ref) => {
  const rowColor = isValidColor(props.row?.color) ? props.row.color : undefined;
  return (
    <GridRow
      ref={ref}
      {...props}
      style={{
        ...props.style,
        ...(rowColor ? { color: rowColor } : {}),
      }}
    />
  );
});
ItemGridRow.displayName = 'ItemGridRow';

const initialColumns = [
  { field: 'ArticleCode', headerName: 'Code', width: 100 },
  { field: 'ArticleName', headerName: 'Name', flex: 1 },
  {
    field: 'isActive', headerName: 'Is Active', flex: .5,
    renderCell: ({ row }: any) => (
      row?.isActive ? <Check color='success' fontSize='small' /> : <Close color='error' fontSize='small' />
    )
  },
  { field: 'preferenceDesc', headerName: 'Category', flex: 1 },
  { field: 'uomDesc', headerName: 'Default UOM', flex: 0.5 },
  { field: 'defaultPriceValue', headerName: 'Default Price', flex: 0.5 },
  { field: 'ObjectStateDefnDesc', headerName: 'State', flex: 0.5 },
]
export default function ItemList(props: { reference: number, description: string }) {
  const { reference, description } = props
  const queryClient = useQueryClient();
  const access = JSON.parse(localStorage.getItem('access') as string)
  const hasItemValueAccess = access?.find((acc: any) => acc.description === 'Item Price Tab')
  const hasProductValueAccess = access?.find((acc: any) => acc.description === 'Product Price Tab')
  const hasPropertyValueAccess = access?.find((acc: any) => acc.description === 'Property Value')
  const canMantainItem = access?.find((acc: any) => acc.description === 'Item Balance')
  const canMantainProduct = access?.find((acc: any) => acc.description === 'Product Balance')
  const canUpdateItem = access?.find((acc: any) => acc.description === 'Update Item')
  const canUpdateProduct = access?.find((acc: any) => acc.description === 'Update Product')
  const canUpdateProperty = access?.find((acc: any) => acc.description === 'Update Property')
  const [enablePriceUpdateOnRow, setEnablePriceUpdateRow] = useState(false)
  const [enableWeightUpdateOnRow, setEnableWeightUpdateOnRow] = useState(false)
  const [enableAreaUpdateOnRow, setEnableAreaUpdateOnRow] = useState(false)
  const [enableUnitAreaPriceUpdateOnRow, setEnableUnitAreaPriceUpdateOnRow] = useState(false)
  const [enableVolumeUpdateOnRow, setEnableVolumeUpdateOnRow] = useState(false)
  const [columns, setColumns] = React.useState<GridColDef[]>(initialColumns)
  const [excelData, setExcelData] = useState<any[]>([])
  const [excelModalOpen, setExcelModalOpen] = useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const [branch, setBranch] = React.useState<any[]>([])
  const [branchInputValue, setBranchInputValue] = React.useState('')
  const [branchSelectionOff, setBranchSelectionOff] = useState(true)
  const excelColumns: GridColDef[] = [
    { field: 'col1', headerName: 'Column 1', flex: 1 },
    { field: 'col2', headerName: 'Column 2', flex: 1 },
    { field: 'col3', headerName: 'Column 3', flex: 1 },
    { field: 'col4', headerName: 'Column 4', flex: 1 },
    { field: 'col5', headerName: 'Column 5', flex: 1 },
    { field: 'col6', headerName: 'Column 6', flex: 1 },
    { field: 'col7', headerName: 'Column 7', flex: 1 },
    { field: 'col8', headerName: 'Column 8', flex: 1 },
    {
      field: 'errors',
      headerName: 'Validation Errors',
      flex: 2,
      renderCell: (params) => (
        <Typography variant='caption' color='error'>
          {params.value}
        </Typography>
      )
    },
  ]
  const [excelFile, setExcelFile] = useState<File | null>(null)
  const [state, setState] = React.useState('');
  const [code, setCode] = useState('');
  const query = useReactRouterQuery()
  const { activeBranch, userDetail } = useContext(BranchContext)
  const [showItemDetail, setShowItemDetail] = React.useState(query.get('detailOpen') ? true : false);
  const handleDetailClose = () => {
    setShowItemDetail(false);
    removePrams('detailOpen');
    removePrams('selectedItem');
  }
  const selectedStartDate = query.get('startDate')
  const selectedEndDate = query.get('endDate')
  const selectedCode = query.get('code')
  const selectedState = query.get('state')
  const selectedUom = query.get('uom')
  const handleStateChange = (event: SelectChangeEvent) => {
    setState(event.target.value as string);
  };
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
  const [category, setcategory] = useState<any>(null)
  const [categoryInputValue, setcategoryInputValue] = useState('')
  const handlecategoryChange = (event: any, newValue: any) => {
    setcategory(newValue);
  }
  const handlecategoryInputValueChange = (event: any, newInputValue: any) => {
    setcategoryInputValue(newInputValue);
  }
  const { data: itemInfo, isLoading: itemInfoLoading } = useQuery({
    queryKey: ['item', reference],
    queryFn: () => getArticleInfo(activeBranch, reference),
    enabled: Boolean(activeBranch)
  })
  const { data: uoms, isLoading: uomsLoading } = useQuery({
    queryKey: ['uom'],
    queryFn: () => getLookups('Unit of Measurement', 'CoMP000000003'),
  })
  const [showWeight, setShowWeight] = useState(false)
  const [showArea, setShowArea] = useState(false)
  const [showVolume, setShowVolume] = useState(false);

  const { data: weightSetting, isFetching: weightSettingFetching, } = useQuery({
    queryKey: ['weight_setting'],
    queryFn: () => getConfiguration({ reference: String(reference), attribute: 'Show Weight In Document Browser' }),
    enabled: Boolean(activeBranch)
  })

  const { data: areaSetting, isFetching: areaSettingFetching, } = useQuery({
    queryKey: ['area_settings'],
    queryFn: () => getConfiguration({ reference: String(reference), attribute: 'Show Area In Document Browser' }),
    enabled: Boolean(activeBranch)
  })

  const { data: volumeSetting, isFetching: volumeSettingFetching, } = useQuery({
    queryKey: ['volume_settings'],
    queryFn: () => getConfiguration({ reference: String(reference), attribute: 'Show Volume In Document Browser' }),
    enabled: Boolean(activeBranch)
  })

  const settingsLoading = weightSettingFetching || areaSettingFetching || volumeSettingFetching
  const [uom, setUom] = React.useState<any>(null)
  const [uomInputValue, setUomInputValue] = React.useState('')
  const theme = useTheme()
  const [dateCriterion, setDateCriterion] = useState<string>('showall')
  const handleDateCriterialChange = (e: SelectChangeEvent) => {
    setDateCriterion(e.target.value)
  }
  const {
    fromDate,
    toDate,
    handleFromDate,
    handleToDate,
  } = useDate(dateCriterion)
  const { data: itemsForDB, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['items_for_DB', activeBranch, reference],
    queryFn: () => getItemsForDocumentBrowser(
      {
        category: category?.code,
        code,
        state,
        uom: uom?.code,
        startDate: selectedStartDate ? selectedStartDate : undefined,
        endDate: selectedEndDate ? selectedEndDate : undefined,
        branch: activeBranch,
        gslType: reference
      }
    ),
    enabled: Boolean(activeBranch)
  })
  const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
  const selectedItems = itemsForDB?.filter((item: any) => rowSelectionModel?.includes(item?.ArticleCode))
  const isEmbaskuDomain = (typeof window !== 'undefined') && [
    '72.62.21.78', '153.92.209.128', 'app.endurancealuminum.cloud',
    'test.4loopes.com',
    "endurance.4loop.tech",
    'endurance.technotrendset.net',
    '',
    'localhost',
  ].includes(window.location.hostname);
  const [bulkActionAnchorEl, setBulkActionAnchorEl] = React.useState<null | HTMLElement>(null);
  const openBulkAction = Boolean(bulkActionAnchorEl);
  const handleBulkActionClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setBulkActionAnchorEl(event.currentTarget);
  };
  const handleBulkActionClose = () => {
    setBulkActionAnchorEl(null);
  };
  const bulkActionMutation = useMutation({
    mutationFn: itemBulkUpdate,
    onSuccess: () => {
      toast.success('Items updated successfully', {
        duration: 2000,
        position: 'top-right'
      })
      setRowSelectionModel([])
      handleBulkActionClose()
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'items_for_DB' && query.queryKey[1] === activeBranch && query.queryKey[2] === reference
      })
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update items', {
        duration: 2000,
        position: 'top-right'
      })
    }
  })
  const uploadFromExcelMutation = useMutation({
    mutationFn: uploadItemsFromExcel,
    onSuccess: () => {
      setExcelModalOpen(false)
      toast.success('Items uploaded successfully', {
        duration: 2000,
        position: 'top-right'
      });
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'items_for_DB' && query.queryKey[1] === activeBranch && query.queryKey[2] === reference
      })
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to upload items', {
        duration: 2000,
        position: 'top-right'
      })
    }
  })
  const handleUploadFromExcel = () => {
    if (excelFile) {
      const formData = new FormData()
      formData.append('file', excelFile)
      formData.append('branch', branch?.map((b: any) => b?.code)?.join(','))
      uploadFromExcelMutation.mutate(formData)
    }
  }
  const [groupModalOpen, setGroupModalOpen] = useState(false)
  const [groupDescription, setGroupDescription] = useState('')
  const [groupType, setGroupType] = useState('FORMULATION')
  const [groupRemark, setGroupRemark] = useState('')
  const handleCloseGroupModal = () => {
    setGroupModalOpen(false)
    setGroupDescription('')
    setGroupType('FORMULATION')
    setGroupRemark('')
  }
  const groupArticlesMutation = useMutation({
    mutationFn: groupArticles,
    onSuccess: () => {
      toast.success('Items grouped successfully', {
        duration: 2000,
        position: 'top-right'
      })
      handleCloseGroupModal()
      setRowSelectionModel([])
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'items_for_DB' && query.queryKey[1] === activeBranch && query.queryKey[2] === reference
      })
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to group items', {
        duration: 2000,
        position: 'top-right'
      })
    }
  })
  const handleSaveGroup = () => {
    const articleCodes = (selectedItems || [])
      .map((item: any) => item?.ArticleCode)
      .filter(Boolean)
    if (!groupDescription.trim()) {
      toast.error('Please enter a description', {
        duration: 2000,
        position: 'top-right'
      })
      return
    }
    groupArticlesMutation.mutate({
      articleCodes,
      description: groupDescription.trim(),
      groupType,
      remark: groupRemark.trim(),
    })
  }
  const handleActiveStatusUpdate = (isActive: boolean) => {
    const bulkData = {
      codes: selectedItems?.map((item: any) => item?.ArticleCode),
      isActive,
    }
    bulkActionMutation.mutate(bulkData)
  }
  const [newTransactionAnchorEl, setNewTransactionAnchorEl] = React.useState<null | HTMLElement>(null);
  const openNewTransaction = Boolean(newTransactionAnchorEl);
  const handleNewTransactionClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setNewTransactionAnchorEl(event.currentTarget);
  };
  const handleNewTransactionClose = () => {
    setNewTransactionAnchorEl(null);
  };
  const [updateOnRowAnchorEl, setUpdateOnRowAnchorEl] = React.useState<null | HTMLElement>(null);
  const openUpdateOnRow = Boolean(updateOnRowAnchorEl);
  const handleUpdateOnRowClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setUpdateOnRowAnchorEl(event.currentTarget);
  };
  const handleUpdateOnRowClose = () => {
    setUpdateOnRowAnchorEl(null);
  };
  const canEnablePriceUpdateOnRow = reference === 1 ? hasItemValueAccess : reference === 2 ? hasProductValueAccess : hasPropertyValueAccess
  const enabledRowUpdateCount = [
    canEnablePriceUpdateOnRow && enablePriceUpdateOnRow,
    showWeight && enableWeightUpdateOnRow,
    showArea && enableAreaUpdateOnRow,
    showArea && enableUnitAreaPriceUpdateOnRow,
    showVolume && enableVolumeUpdateOnRow,
  ].filter(Boolean).length
  const [openSearch, setOpenSearch] = useState(false);
  const smallScreen = useMediaQuery(theme.breakpoints.down('md'));
  const [viewMode, setViewMode] = useState<'grid' | 'card'>(() => {
    const saved = localStorage.getItem('forloop_item_view_mode');
    if (saved === 'grid' || saved === 'card') return saved;
    return smallScreen ? 'card' : 'grid';
  });

  const handleViewModeChange = useCallback((mode: 'grid' | 'card') => {
    setViewMode(mode);
    localStorage.setItem('forloop_item_view_mode', mode);
  }, []);
  const navigate = useNavigate();
  const [snackbar, setSnackbar] = useState<Pick<
    AlertProps,
    'children' | 'severity'
  > | null>(null);
  const handleCloseSnackbar = () => setSnackbar(null);
  const processRowUpdate = useCallback(
    async (newRow: GridRowModel, oldRow?: GridRowModel) => {
      const weightChanged = oldRow && newRow?.weight !== oldRow?.weight
      const areaChanged = oldRow && newRow?.area !== oldRow?.area
      const unitPriceChanged = oldRow && newRow?.unitPrice !== oldRow?.unitPrice
      const volumeChanged = oldRow && newRow?.volume !== oldRow?.volume
      // If physical dimension fields changed, hit physical_dimension endpoint
      if (weightChanged || areaChanged || unitPriceChanged || volumeChanged) {
        const changedField = weightChanged ? 'weight' : areaChanged ? 'area' : unitPriceChanged ? 'unit area price' : 'volume'
        const payload = {
          description: `${newRow?.ArticleName || ''} ${changedField}`,
          article: newRow.ArticleCode,
          ...(weightChanged ? { weight: newRow?.weight } : {}),
          ...(areaChanged ? { area: newRow?.area } : {}),
          ...(unitPriceChanged ? { unitPrice: newRow?.unitPrice, branch: activeBranch } : {}),
          ...(volumeChanged ? { volume: newRow?.volume } : {}),
        }
        await axios.put(`${BASE_URL}article/physical_dimension`, payload);
        queryClient.setQueryData(['items_for_DB', activeBranch, reference], (old: any) => {
          if (!Array.isArray(old)) return old;
          return old.map((it: any) => it.ArticleCode === newRow.ArticleCode ? { ...it, ...newRow } : it);
        });
        setSnackbar({ children: 'successfully saved', severity: 'success' });
        return newRow;
      }
      // Otherwise assume price update
      const data = {
        article: newRow.ArticleCode,
        priceValue: newRow?.defaultPriceValue,
        branch: isEmbaskuDomain ? null : activeBranch
      }
      await axios.put(`${BASE_URL}article/value/bulk`, [data]);
      queryClient.setQueryData(['items_for_DB', activeBranch, reference], (old: any) => {
        if (!Array.isArray(old)) return old;
        return old.map((it: any) => it.ArticleCode === newRow.ArticleCode ? { ...it, ...newRow } : it);
      });
      setSnackbar({ children: 'successfully saved', severity: 'success' });
      return newRow;
    },
    [activeBranch, isEmbaskuDomain, queryClient, reference],
  );
  const handleProcessRowUpdateError = useCallback((error: any) => {
    setSnackbar({ children: error.response.data.message, severity: 'error' });
  }, []);
  useEffect(() => {
    if (fromDate) {
      addSearchParam('startDate', dayjs(fromDate)?.format('YYYY-MM-DD'))
    }
    else {
      removePrams('startDate')
    }
    if (toDate) {
      addSearchParam('endDate', dayjs(toDate)?.format('YYYY-MM-DD'))
    }
    else {
      removePrams('endDate')
    }
  }, [fromDate, toDate])
  useEffect(() => {
    if (selectedCode) {
      setCode(selectedCode)
    }
    if (selectedState) {
      setState(selectedState)
    }

  }, [selectedCode, selectedState])
  useEffect(() => {
    if (selectedUom) {
      const uomDetail = uoms?.find((uom: any) => uom?.id === selectedUom)
      setUom(uomDetail)
    }
  }, [uoms, selectedUom])
  useEffect(() => {
    // start from initial columns each time and apply toggles
    const nextCols: GridColDef[] = [...initialColumns]
    if (enablePriceUpdateOnRow) {
      const priceColumnIndex = nextCols.findIndex((col) => col.field === 'defaultPriceValue')
      if (priceColumnIndex !== -1) {
        nextCols.splice(priceColumnIndex, 1, {
          field: 'defaultPriceValue',
          headerName: 'Default Price',
          flex: 0.5,
          editable: true,
          type: 'number',
          headerClassName: 'column-header--editing',
          renderHeader: renderEditingHeader('Default Price'),
        })
      }
    }
    if (showWeight) {
      nextCols.push({
        field: 'weight',
        headerName: 'Weight',
        flex: 0.5,
        ...(enableWeightUpdateOnRow
          ? {
            editable: true,
            type: 'number',
            headerClassName: 'column-header--editing',
            renderHeader: renderEditingHeader('Weight'),
          }
          : {}),
      })
    }
    if (showArea) {
      nextCols.push(
        {
          field: 'area',
          headerName: 'Area',
          flex: 0.5,
          valueGetter: (value: any, row: any) => value ?? row?.physical_dimension?.area,
          ...(enableAreaUpdateOnRow
            ? {
              editable: true,
              type: 'number',
              headerClassName: 'column-header--editing',
              renderHeader: renderEditingHeader('Area'),
            }
            : {}),
        },
        {
          field: 'unitPrice',
          headerName: 'Unit Area Price',
          flex: 0.5,
          valueGetter: (value: any, row: any) => value ?? row?.unit_price ?? row?.physical_dimension?.unitPrice ?? row?.physical_dimension?.unit_price,
          ...(enableUnitAreaPriceUpdateOnRow
            ? {
              editable: true,
              type: 'number',
              headerClassName: 'column-header--editing',
              renderHeader: renderEditingHeader('Unit Area Price'),
            }
            : {}),
        }
      )
    }
    if (showVolume) {
      nextCols.push({
        field: 'volume',
        headerName: 'Volume',
        flex: 0.5,
        valueGetter: (value: any, row: any) => value ?? row?.physical_dimension?.volume,
        ...(enableVolumeUpdateOnRow
          ? {
            editable: true,
            type: 'number',
            headerClassName: 'column-header--editing',
            renderHeader: renderEditingHeader('Volume'),
          }
          : {}),
      })
    }
    setColumns(nextCols)
  }, [
    showWeight,
    showArea,
    showVolume,
    enablePriceUpdateOnRow,
    enableWeightUpdateOnRow,
    enableAreaUpdateOnRow,
    enableUnitAreaPriceUpdateOnRow,
    enableVolumeUpdateOnRow,
  ])

  useEffect(() => {
    document.title = `Items`
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setExcelFile(file)
      const reader = new FileReader()
      reader.onload = (evt) => {
        const bstr = evt.target?.result
        const wb = XLSX.read(bstr, { type: 'binary' })
        const wsname = wb.SheetNames[0]
        const ws = wb.Sheets[wsname]
        const data = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1 })
        processExcelData(data)
      }
      reader.readAsBinaryString(file)
      // Reset input so the same file can be uploaded again
      e.target.value = ''
    }
  }

  const processExcelData = (rows: any[]) => {
    if (rows.length === 0) {
      toast.error('The selected file is empty')
      return
    }

    const formattedData = rows.map((row, index) => {
      const errors: string[] = []

      // Heuristic to skip header row: if first row and any numeric col is not a number
      if (index === 0) {
        const col2Val = Number(row[1]);
        const col5Val = Number(row[4]);
        const col6Val = Number(row[5]);
        if (isNaN(col2Val) || isNaN(col5Val) || isNaN(col6Val)) {
          return {
            id: index,
            col1: row[0],
            col2: row[1],
            col3: row[2],
            col4: row[3],
            col5: row[4],
            col6: row[5],
            col7: row[6],
            col8: row[7],
            errors: '',
            isHeader: true
          }
        }
      }

      // Condition 1: 8 columns no more no less
      if (row.length !== 8) {
        errors.push(`Row has ${row.length} columns (expected 8)`)
      }

      // Condition 2: No empty values
      for (let i = 0; i < 8; i++) {
        const val = row[i]
        if (val === undefined || val === null || String(val).trim() === '') {
          errors.push(`Column ${i + 1} is empty`)
        }
      }

      // Condition 3: values on second and sixth columns must be of integers
      const col2 = row[1]
      const col6 = row[5]
      if (col2 !== undefined && col2 !== null && String(col2).trim() !== '') {
        const n = Number(col2)
        if (!Number.isInteger(n)) {
          errors.push(`Column 2 must be an integer`)
        }
      }
      if (col6 !== undefined && col6 !== null && String(col6).trim() !== '') {
        const n = Number(col6)
        if (!Number.isInteger(n)) {
          errors.push(`Column 6 must be an integer`)
        }
      }

      // Condition 4: values in the fifth column are for prices so they must be of a float
      const col5 = row[4]
      if (col5 !== undefined && col5 !== null && String(col5).trim() !== '') {
        const n = Number(col5)
        if (isNaN(n)) {
          errors.push(`Column 5 must be a valid number (float)`)
        }
      }

      return {
        id: index,
        col1: row[0],
        col2: row[1],
        col3: row[2],
        col4: row[3],
        col5: row[4],
        col6: row[5],
        col7: row[6],
        col8: row[7],
        errors: errors.join(', ')
      }
    })

    setExcelData(formattedData)
    setExcelModalOpen(true)
  }
  useEffect(() => {
    if (Array.isArray(userDetail?.organizationunitdefinition) && userDetail?.organizationunitdefinition?.length > 0) {
      setBranch(userDetail?.organizationunitdefinition?.filter((b: any) => b?.code === activeBranch))
      if (userDetail?.organizationunitdefinition?.length > 1) {
        setBranchSelectionOff(false)
      }
    }
  }, [userDetail, activeBranch])

  useEffect(() => {
    if (Array.isArray(weightSetting) && weightSetting.length > 0) {
      const setting = weightSetting[0]
      setShowWeight(setting?.currentValue === 'True');
    }
  }, [weightSetting])

  useEffect(() => {
    if (Array.isArray(areaSetting) && areaSetting.length > 0) {
      const setting = areaSetting[0]
      setShowArea(setting?.currentValue === 'True');
    }
  }, [areaSetting])

  useEffect(() => {
    if (Array.isArray(volumeSetting) && volumeSetting.length > 0) {
      const setting = volumeSetting[0]
      setShowVolume(setting?.currentValue === 'True');
    }
  }, [volumeSetting])

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        p: 1,
      }}
    >
      <Paper
        sx={{
          display: 'flex',
          alignItems: smallScreen ? 'flex-start' : 'center',
          flexDirection: smallScreen ? 'column' : 'row',
          justifyContent: 'space-between',
          p: 1,
        }}
      >
        {
          rowSelectionModel?.length > 0 ?
            (
              <Stack
                direction={'row'}
                spacing={1}
                alignItems={'center'}
              >
                <Button
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                  size='small'
                  color='inherit'
                  id="item-bulk-action"
                  aria-controls={openBulkAction ? 'item-bulk-action-menu' : undefined}
                  aria-haspopup="true"
                  aria-expanded={openBulkAction ? 'true' : undefined}
                  onClick={handleBulkActionClick}
                >

                  <Typography
                    variant='body2'
                  >
                    Bulk Actions
                  </Typography>
                  <ArrowDropDownOutlinedIcon fontSize='small' />
                </Button>
                <Menu
                  id="item-bulk-action-menu"
                  anchorEl={bulkActionAnchorEl}
                  open={openBulkAction}
                  onClose={handleBulkActionClose}
                  MenuListProps={{
                    'aria-labelledby': 'item-bulk-action',
                  }}
                  slotProps={{
                    paper: {
                      sx: {
                        minHeight: 120,
                        minWidth: 160,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }
                    }
                  }}
                >
                  {/* <MenuItem onClick={handleBulkActionClose}>Bulk Update</MenuItem> */}
                  {
                    bulkActionMutation.isPending ? (
                      <FadingBalls color='black' />
                    ) :
                      (
                        <>
                          <MenuItem onClick={() => handleActiveStatusUpdate(true)}>Mark as Active</MenuItem>
                          <MenuItem onClick={() => handleActiveStatusUpdate(false)}>Mark as Inactive</MenuItem>
                          <MenuItem
                            onClick={() => {
                              handleBulkActionClose();
                              const defaultName = selectedItems?.[0]?.ArticleName || '';
                              setGroupDescription(defaultName.slice(0, -3));
                              setGroupModalOpen(true);
                            }}
                          >
                            Group Items
                          </MenuItem>
                        </>
                      )
                  }
                </Menu>

                <Button
                  id="item-new-transaction"
                  aria-controls={openNewTransaction ? 'item-new-transaction-menu' : undefined}
                  aria-haspopup="true"
                  aria-expanded={openNewTransaction ? 'true' : undefined}
                  onClick={handleNewTransactionClick}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                  size='small'
                >

                  <Typography
                    variant='body2'
                  >
                    New Transaction
                  </Typography>
                  <ArrowDropDownOutlinedIcon fontSize='small' />
                </Button>
                <Menu
                  id="item-new-transaction-menu"
                  anchorEl={newTransactionAnchorEl}
                  open={openNewTransaction}
                  onClose={handleNewTransactionClose}
                  MenuListProps={{
                    'aria-labelledby': 'item-new-transaction',
                  }}
                >
                  {
                    sampleDocuments?.filter((s: any) => s?.isLineitem)?.map((sample: any) => (
                      <MenuItem onClick={() => {
                        navigate(`/document/${sample.name.replace(/\s/g, '-')}/new`, { state: { items: selectedItems } })
                      }}>
                        {
                          sample.name
                        }
                      </MenuItem>
                    ))
                  }
                </Menu>
              </Stack>
            )
            :
            (
              <Typography
                fontWeight='bold'
              // variant='h5'

              >
                {
                  description
                }
              </Typography>
            )
        }

        <Stack
          direction={'row'}
          spacing={1}
          alignItems={smallScreen ? 'flex-start' : 'center'}
          sx={{ mt: 1 }}
          flexWrap={smallScreen ? 'wrap' : 'nowrap'}
          rowGap={smallScreen ? 1 : 0}
        >
          <Button
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: .5,
            }}
            size='small'
            color={enabledRowUpdateCount > 0 ? 'primary' : 'inherit'}
            id="item-update-on-row"
            aria-controls={openUpdateOnRow ? 'item-update-on-row-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={openUpdateOnRow ? 'true' : undefined}
            onClick={handleUpdateOnRowClick}
          >
            <Typography variant='body2'>
              {enabledRowUpdateCount > 0 ? `Update on Row (${enabledRowUpdateCount})` : 'Update on Row'}
            </Typography>
            <ArrowDropDownOutlinedIcon fontSize='small' />
          </Button>
          <Menu
            id="item-update-on-row-menu"
            anchorEl={updateOnRowAnchorEl}
            open={openUpdateOnRow}
            onClose={handleUpdateOnRowClose}
            MenuListProps={{
              'aria-labelledby': 'item-update-on-row',
              dense: true,
            }}
            slotProps={{
              paper: {
                sx: {
                  minWidth: 220,
                }
              }
            }}
          >
            {
              canEnablePriceUpdateOnRow && (
                <MenuItem disableRipple sx={{ py: 0.25 }}>
                  <FormControlLabel
                    sx={{ width: '100%', mr: 0, justifyContent: 'space-between' }}
                    labelPlacement="start"
                    control={
                      <Switch
                        checked={enablePriceUpdateOnRow}
                        onChange={(e) => setEnablePriceUpdateRow(e.target.checked)}
                        size='small'
                      />
                    }
                    label="Price"
                    slotProps={{
                      typography: {
                        variant: 'body2'
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                </MenuItem>
              )
            }
            {
              showWeight && (
                <MenuItem disableRipple sx={{ py: 0.25 }}>
                  <FormControlLabel
                    sx={{ width: '100%', mr: 0, justifyContent: 'space-between' }}
                    labelPlacement="start"
                    control={
                      <Switch
                        checked={enableWeightUpdateOnRow}
                        onChange={(e) => setEnableWeightUpdateOnRow(e.target.checked)}
                        size='small'
                      />
                    }
                    label="Weight"
                    slotProps={{
                      typography: {
                        variant: 'body2'
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                </MenuItem>
              )
            }
            {
              showArea && (
                <MenuItem disableRipple sx={{ py: 0.25 }}>
                  <FormControlLabel
                    sx={{ width: '100%', mr: 0, justifyContent: 'space-between' }}
                    labelPlacement="start"
                    control={
                      <Switch
                        checked={enableAreaUpdateOnRow}
                        onChange={(e) => setEnableAreaUpdateOnRow(e.target.checked)}
                        size='small'
                      />
                    }
                    label="Area"
                    slotProps={{
                      typography: {
                        variant: 'body2'
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                </MenuItem>
              )
            }
            {
              showArea && (
                <MenuItem disableRipple sx={{ py: 0.25 }}>
                  <FormControlLabel
                    sx={{ width: '100%', mr: 0, justifyContent: 'space-between' }}
                    labelPlacement="start"
                    control={
                      <Switch
                        checked={enableUnitAreaPriceUpdateOnRow}
                        onChange={(e) => setEnableUnitAreaPriceUpdateOnRow(e.target.checked)}
                        size='small'
                      />
                    }
                    label="Unit Area Price"
                    slotProps={{
                      typography: {
                        variant: 'body2'
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                </MenuItem>
              )
            }
            {
              showVolume && (
                <MenuItem disableRipple sx={{ py: 0.25 }}>
                  <FormControlLabel
                    sx={{ width: '100%', mr: 0, justifyContent: 'space-between' }}
                    labelPlacement="start"
                    control={
                      <Switch
                        checked={enableVolumeUpdateOnRow}
                        onChange={(e) => setEnableVolumeUpdateOnRow(e.target.checked)}
                        size='small'
                      />
                    }
                    label="Volume"
                    slotProps={{
                      typography: {
                        variant: 'body2'
                      }
                    }}
                    onClick={(e) => e.stopPropagation()}
                  />
                </MenuItem>
              )
            }
          </Menu>
          <Button
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: .5,
            }}
            size='small'
            onClick={() => setOpenSearch(true)}
          >
            <TuneIcon fontSize='small' />
            <Typography
              variant='body2'
            >
              Search Options
            </Typography>
          </Button>
          <Button
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: .5,
            }}
            size='small'
            onClick={() => fileInputRef.current?.click()}
          >
            <CloudUploadIcon fontSize='small' />
            <Typography
              variant='body2'
            >
              Upload Excel
            </Typography>
          </Button>
          <input
            type="file"
            hidden
            ref={fileInputRef}
            accept=".xlsx, .xls"
            onChange={handleFileChange}
          />
          {
            (reference === 1 ? canMantainItem : reference === 2 ? canMantainProduct : reference === 4 ? true : false) && (
              <Button
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: .5,
                }}
                size='small'
                onClick={() => navigate(reference === 1 ? '/items/newItem' : reference === 2 ? '/products/newProduct' : '/properties/newProperty')}
              >
                <AddIcon fontSize='small' />
                <Typography
                  variant='body2'
                >
                  New
                </Typography>
              </Button>
            )
          }
        </Stack>
      </Paper>
      <Box
        sx={{
          width: '100%',
          background: 'white',
          height: 'calc(100vh - 133px)',
        }}
      >
        {viewMode === 'grid' ? (
          <StyledDataGrid
            density='compact'
            disableColumnFilter
            disableColumnSelector
            disableDensitySelector
            loading={isLoading || isRefetching || settingsLoading}
            columns={columns}
            rows={itemsForDB ? itemsForDB : []}
            getRowId={(row) => row.ArticleCode}
            processRowUpdate={processRowUpdate}
            onProcessRowUpdateError={handleProcessRowUpdateError}
            rowSelectionModel={rowSelectionModel}
            onRowSelectionModelChange={(newRowSelectionModel) => {
              setRowSelectionModel(newRowSelectionModel);
            }}
            onRowDoubleClick={(params) => {
              if (!enablePriceUpdateOnRow && !enableWeightUpdateOnRow && !enableAreaUpdateOnRow && !enableUnitAreaPriceUpdateOnRow && !enableVolumeUpdateOnRow) {
                setShowItemDetail(true)
                addSearchParam('detailOpen', `${true}`)
                addSearchParam('selectedItem', `${params.row.ArticleCode}`)
              }
            }}
            rowSelection
            checkboxSelection
            disableRowSelectionOnClick
            slots={{
              toolbar: ItemGridToolbar,
              row: ItemGridRow,
            }}
            slotProps={{
              toolbar: {
                viewMode,
                onViewModeChange: handleViewModeChange,
              } as any
            }}

          />
        ) : (
          <ItemCardView
            data={itemsForDB ? itemsForDB : []}
            loading={isLoading || isRefetching || settingsLoading}
            selectedRowIds={rowSelectionModel as string[]}
            onSelectionChange={(selectedIds) => {
              setRowSelectionModel(selectedIds);
            }}
            onItemClick={(item) => {
              setShowItemDetail(true);
              addSearchParam('detailOpen', `${true}`);
              addSearchParam('selectedItem', `${item.ArticleCode}`);
            }}
            onItemEdit={(item) => {
              const itemCode = item.ArticleCode;
              if (reference === 1 ? canUpdateItem : reference === 2 ? canUpdateProduct : reference === 4 ? canUpdateProperty : false) {
                navigate(reference === 1 ? `/items/editItem/${itemCode}` : reference === 2 ? `/products/editProduct/${itemCode}` : `/properties/editProperty/${itemCode}`);
              } else {
                toast.error(`You do not have permission to update ${reference === 1 ? 'Items' : reference === 2 ? 'Products' : 'Properties'}.`);
              }
            }
            }
            onToggleActiveStatus={(codes, isActive) => {
              bulkActionMutation.mutate({ codes, isActive });
            }}
            enablePriceUpdateOnRow={canEnablePriceUpdateOnRow && enablePriceUpdateOnRow}
            enableWeightUpdateOnRow={enableWeightUpdateOnRow}
            enableAreaUpdateOnRow={enableAreaUpdateOnRow}
            enableUnitAreaPriceUpdateOnRow={enableUnitAreaPriceUpdateOnRow}
            onProcessRowUpdate={processRowUpdate}
            height="100%"
            viewMode={viewMode}
            onViewModeChange={handleViewModeChange}
            reference={reference}
          />
        )}
      </Box>
      {
        openSearch && (
          <Modal
            open={openSearch}
          >
            <Box
              sx={{
                position: 'absolute',
                left: smallScreen ? 1 : 100,
                width: smallScreen ? '100%' : '85%',
                bgcolor: 'background.paper',
                p: 2,
                pl: 3,
                // pr:smallScreen ? 0 :8,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                borderRadius: 2,
              }}
            >
              <Stack
                direction={'row'}
                justifyContent={'space-between'}
                alignItems={'center'}
              >
                <Typography
                >
                  {
                    reference === 1 ? 'Search in Items' : 'Search in Products'
                  }
                </Typography>
                <IconButton
                  onClick={() => setOpenSearch(false)}
                >
                  <CloseIcon
                    fontSize="small"
                    color="error"
                  />
                </IconButton>
              </Stack>
              <Grid
                container
                spacing={1}
                sx={{
                  // p:1,
                }}
              >
                <Grid
                  item
                  sm={12}
                  md={6}
                  xs={12}
                >
                  <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
                    <Select
                      labelId="demo-simple-select-label"
                      id="demo-simple-select"
                      value={dateCriterion}
                      label="Date criteria"
                      onChange={handleDateCriterialChange}
                    // defaultValue={'showall'}
                    >
                      {


                        dateCriteria.map((Dc, index) => {
                          const modifiedDc = { ...Dc, dummy: `dummy ${index}` }
                          return (
                            <MenuItem key={modifiedDc.id} value={modifiedDc.id}>{modifiedDc.label}</MenuItem>
                          )

                        })
                      }

                    </Select>
                  </FormControl>
                </Grid>
                <Grid
                  item
                  sm={12}
                  md={6}
                  xs={12}
                >
                  <Stack direction={'row'} gap={1}>
                    <DatePicker
                      slotProps={{ textField: { size: 'small', fullWidth: true } }}
                      label={dateCriterion === 'atdo' ? 'Date' : "From"}
                      value={fromDate}
                      onChange={newValue => handleFromDate(newValue)}
                      disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                    />
                    <DatePicker
                      sx={{ display: dateCriterion === 'atdo' ? 'none' : '' }}
                      slotProps={{ textField: { size: 'small', fullWidth: true } }}
                      label="To"
                      value={toDate}
                      onChange={newValue => handleToDate(newValue)}
                      disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                    />

                  </Stack>
                </Grid>
                <Grid
                  item
                  sm={12}
                  md={6}
                  xs={12}
                >
                  <TextField
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    label="Code"
                    sx={{
                      width: '100%'
                    }}
                  />
                </Grid>
                <Grid
                  item
                  sm={12}
                  md={6}
                  xs={12}
                >
                  <Autocomplete
                    value={uom}
                    loading={uomsLoading}
                    // open={openUom}
                    // onOpen={() => {
                    //   setOpenUom(true);
                    // }}
                    // onClose={() => {
                    //   setOpenUom(false);
                    // }}
                    onChange={(event: any, newValue: any) => {
                      setUom(newValue);
                    }}
                    inputValue={uomInputValue}
                    onInputChange={(event, newInputValue) => {
                      setUomInputValue(newInputValue);
                    }}
                    options={uoms ? uoms : []}
                    getOptionLabel={(option: any) => option?.description}
                    renderInput={(params) => <TextField {...params} label="UOM" />}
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
                <Grid
                  item
                  sm={12}
                  md={6}
                  xs={12}
                >
                  <FormControl fullWidth>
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
                        itemInfo?.object_state_dfn_by_type?.map((state: any) => (
                          <MenuItem key={state?.id} value={state?.description}>
                            {state?.description}
                          </MenuItem>
                        ))
                      }

                    </Select>
                  </FormControl>
                </Grid>
                <Grid
                  item
                  sm={12}
                  md={6}
                  xs={12}
                >
                  <Autocomplete
                    options={
                      itemInfo ?
                        constructCategory(filterItemData(itemInfo, 'category'))?.sort((a: any, b: any) => -b.parentDesc.localeCompare(a.parentDesc))
                        :
                        []
                    }
                    groupBy={(option) => option?.parentDesc}
                    renderGroup={(params) => (
                      <div key={params.key} style={{ marginLeft: '8px' }}>
                        <div style={{ fontWeight: 'bold', padding: '5px' }}>{params.group}</div>
                        <ul style={{ paddingLeft: '20px', margin: 0, listStyle: 'none' }}>{params.children}</ul>
                      </div>
                    )}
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
              </Grid>
              <div />
              <Divider />
              <Stack
                sx={{ alignSelf: 'center' }}
                direction={'row'}
                alignItems={'center'}
                spacing={1}
              >
                <Button
                  onClick={() => {
                    refetch()
                    setOpenSearch(false)
                  }}
                  size='small'>
                  Search
                </Button>
                <Button
                  onClick={() => setOpenSearch(false)}
                  size='small'
                  variant='text'
                  sx={{ color: 'black' }}
                >
                  Cancel
                </Button>
              </Stack>
            </Box>
          </Modal>
        )
      }
      {
        groupModalOpen && (
          <Modal
            open={groupModalOpen}
            onClose={handleCloseGroupModal}
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: { xs: '90%', sm: 450 },
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                borderRadius: 2,
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6">Group Items</Typography>
                <IconButton onClick={handleCloseGroupModal} disabled={groupArticlesMutation.isPending}>
                  <CloseIcon color="error" />
                </IconButton>
              </Stack>
              <Divider />
              <Stack spacing={2}>
                <TextField
                  label="Description"
                  size="small"
                  fullWidth
                  required
                  value={groupDescription}
                  onChange={(e) => setGroupDescription(e.target.value)}
                />
                <FormControl size="small" fullWidth disabled>
                  <InputLabel id="group-type-select-label">Group Type</InputLabel>
                  <Select
                    labelId="group-type-select-label"
                    value={groupType}
                    label="Group Type"
                    onChange={(e) => setGroupType(e.target.value)}
                  >
                    <MenuItem value="FORMULATION">FORMULATION</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label="Remark"
                  size="small"
                  fullWidth
                  multiline
                  rows={3}
                  value={groupRemark}
                  onChange={(e) => setGroupRemark(e.target.value)}
                />
              </Stack>
              <Divider />
              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  color="inherit"
                  disabled={groupArticlesMutation.isPending}
                  onClick={handleCloseGroupModal}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  disabled={groupArticlesMutation.isPending || !groupDescription.trim()}
                  onClick={handleSaveGroup}
                >
                  {groupArticlesMutation.isPending ? 'Saving...' : 'Save'}
                </Button>
              </Stack>
            </Box>
          </Modal>
        )
      }
      {
        excelModalOpen && (
          <Modal
            open={excelModalOpen}
            onClose={() => setExcelModalOpen(false)}
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '95%',
                height: '85%',
                bgcolor: '#ebedef',
                boxShadow: 24,
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                borderRadius: 2,
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6">Excel Data Preview</Typography>
                <IconButton onClick={() => setExcelModalOpen(false)}>
                  <CloseIcon color="error" />
                </IconButton>
              </Stack>
              <Divider />
              <Box sx={{ background: 'white', borderRadius: 2, p: 1 }}>
                <Autocomplete
                  multiple
                  disabled={branchSelectionOff}
                  value={branch}
                  onChange={(e, newValue) => {
                    setBranch(newValue)
                  }}
                  inputValue={branchInputValue}
                  onInputChange={(e, newValue) => {
                    setBranchInputValue(newValue)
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
              </Box>
              <Box sx={{ flexGrow: 1, overflow: 'hidden', background: 'white', borderRadius: 2, p: 1 }}>
                <StyledDataGrid
                  rows={excelData}
                  columns={excelColumns}
                  density="compact"
                  getRowClassName={(params) => {
                    if (params.row.isHeader) return 'row-header';
                    if (params.row.errors) return 'row-error';
                    return '';
                  }}
                  sx={{
                    '& .row-error': {
                      backgroundColor: '#ffebee',
                      '&:hover': {
                        backgroundColor: '#ffcdd2',
                      },
                    },
                    '& .row-header': {
                      backgroundColor: '#f5f5f5',
                      fontWeight: 'bold',
                      '&:hover': {
                        backgroundColor: '#eeeeee',
                      },
                    },
                  }}
                />
              </Box>
              <Divider />
              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button
                  variant="contained"
                  onClick={() => {
                    handleUploadFromExcel()
                  }}
                  disabled={excelData.some(row => row.errors.length > 0) || uploadFromExcelMutation.isPending}
                >
                  {uploadFromExcelMutation.isPending ? 'Saving...' : 'Save'}
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  disabled={uploadFromExcelMutation.isPending}
                  onClick={() => {
                    setExcelModalOpen(false)
                    setExcelFile(null)
                  }}>
                  Cancel
                </Button>
              </Stack>
            </Box>
          </Modal>
        )
      }
      {
        groupModalOpen && (
          <Modal
            open={groupModalOpen}
            onClose={handleCloseGroupModal}
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: { xs: '90%', sm: 450 },
                bgcolor: 'background.paper',
                boxShadow: 24,
                p: 3,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                borderRadius: 2,
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6">Group Items</Typography>
                <IconButton onClick={handleCloseGroupModal} disabled={groupArticlesMutation.isPending}>
                  <CloseIcon color="error" />
                </IconButton>
              </Stack>
              <Divider />
              <Stack spacing={2}>
                <TextField
                  label="Description"
                  size="small"
                  fullWidth
                  required
                  value={groupDescription}
                  onChange={(e) => setGroupDescription(e.target.value)}
                />
                <FormControl size="small" fullWidth disabled>
                  <InputLabel id="group-type-select-label">Group Type</InputLabel>
                  <Select
                    labelId="group-type-select-label"
                    value={groupType}
                    label="Group Type"
                    onChange={(e) => setGroupType(e.target.value)}
                  >
                    <MenuItem value="FORMULATION">FORMULATION</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label="Remark"
                  size="small"
                  fullWidth
                  multiline
                  rows={3}
                  value={groupRemark}
                  onChange={(e) => setGroupRemark(e.target.value)}
                />
              </Stack>
              <Divider />
              <Stack direction="row" spacing={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  color="inherit"
                  disabled={groupArticlesMutation.isPending}
                  onClick={handleCloseGroupModal}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  disabled={groupArticlesMutation.isPending || !groupDescription.trim()}
                  onClick={handleSaveGroup}
                >
                  {groupArticlesMutation.isPending ? 'Saving...' : 'Save'}
                </Button>
              </Stack>
            </Box>
          </Modal>
        )
      }
      {
        <Drawer
          anchor="right"
          open={showItemDetail}
          onClose={handleDetailClose}

        >
          <DrawerHeader />
          <ItemDetail
            reference={reference}
            handleClose={handleDetailClose}
          />
        </Drawer>
      }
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
    </Box>

  )
}

