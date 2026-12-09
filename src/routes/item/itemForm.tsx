import * as React from 'react'
import { Box, TextField, Autocomplete, useMediaQuery, Divider, Button, IconButton, Chip, FormControl, OutlinedInput, MenuItem, ListItemText, Typography, Grid, Stack, CircularProgress, Fade, Paper, FormControlLabel, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Dialog, DialogContent } from '@mui/material'
import Checkbox from '@mui/material/Checkbox';
import { QueryClient } from '@tanstack/react-query';
import CloseIcon from '@mui/icons-material/Close';
import EditIcon from '@mui/icons-material/Edit';
import Select, { SelectChangeEvent } from '@mui/material/Select'
import getArticleInfo from '../../api/Warehouse/item/getItemInfo';
import { useQuery, useMutation } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { useTheme } from '@mui/material/styles';
import MuiAlert, { AlertProps } from '@mui/material/Alert';
import saveItemInfo from '../../api/Warehouse/item/saveItemBasicInfo';
import CustomAlert from '../../components/common/alert';
import updateItem from '../../api/Warehouse/item/updateItem';
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import {
  randomId,
} from '@mui/x-data-grid-generator';
import { serialDefValues, timeFactors } from '../../Utils/itemConstants';
import getItemDetail from '../../api/Warehouse/item/getItemDetail';
import { FadingBalls } from 'react-cssfx-loading';
import { useNavigate, useParams } from 'react-router-dom';
import getStores from '../../api/Warehouse/store/getStores';
import { BranchContext } from '../../components/context/branchContext';
import { drawerStateContext, drawerWidth } from '../root';
import ImageUploader from './imageUploader';
import Collapse from '@mui/material/Collapse';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import FormulationList from './formulation/formulationList';
import { IRawMaterialsRow } from './formulation/formulationForm';
import RelationList from './relation/relationList';
import UomConversionList from './uomConversion/uomConversionList';
import StockBegnnings from './stockBeggnings';
import ItemStockLevel from './stockLevel';
import ItemSerialInfo from './itemSerialInfo';
import CustomCollapse from '../../components/common/customCollapse';
import getOrganizationDef from '../../api/User/getOrganizationDef';
import { ImageType } from './itemDetail';
const access = JSON.parse(localStorage.getItem('access') as string)
const hasItemBalanceAccess = access?.find((acc: any) => acc.description === 'Item Stock Balance Tab')
const hasItemStockLevelAccess = access?.find((acc: any) => acc.description === 'Item Stock Level Tab')
const hasItemUomConversionAccess = access?.find((acc: any) => acc.description === 'Item Stock Level Tab')
export interface InventoryInfo {
  id: string;
  storeCode: string;
  storeName: string;
  balance: string;
  period?: string
}
export interface StockLeveRow {
  id: string;
  storeCode: string;
  storeName: string;
  minValue: string;
  maxValue: string;
  eoq: string;
  leadTime: string;
}
export interface SerialRow {
  id: string;
  serialCode: string;
  serialDescription: string;
  isMandatory: 'true' | 'false';
}
export type FlexiblePriceType = 'ACTUAL_PRICE' | 'DISCOUNT_PERCENT' | 'DISCOUNT_AMOUNT';
export interface FlexiblePriceEntry {
  value: number;
  flexiblePrice: {
    priceType: FlexiblePriceType;
    minQuantity: number;
    maxQuantity: number;
  };
  branch: string;
  description: 'flexiblePrice';
  remark: '';
  isDefault: false;
  currency: string;
  priority: number;
}
const FLEXIBLE_PRICE_TYPE_OPTIONS: { value: FlexiblePriceType; label: string }[] = [
  { value: 'ACTUAL_PRICE', label: 'Actual Price' },
  { value: 'DISCOUNT_PERCENT', label: 'Discount Percent' },
  { value: 'DISCOUNT_AMOUNT', label: 'Discount Amount' },
];
export function filterItemData(data: any, itemToFilter: 'uom' | 'category') {
  if (itemToFilter === 'uom') {
    return data?.lookup_by_type?.filter((obj: any, index: any, self: any) =>
      index === self.findIndex((t: any) => t.description === obj.description))
  }
  return data?.Preference_by_compand_refer?.filter((obj: any, index: any, self: any) =>
    index === self.findIndex((t: any) => t.description === obj.description))
}
export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
  props,
  ref,
) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});
export function constructCategory(categories: any[] = []) {
  const output: any[] = []
  categories?.forEach((cat: any) => {
    let parentDescription = 'Orphan Category'
    if (cat.parent) {
      const parentDetail = categories.find((category: any) => category.code === cat?.parent)
      if (parentDetail) {
        parentDescription = parentDetail?.description
      }
      output.push(
        { ...cat, parentDesc: parentDescription }
      )
    }
  })
  return output
}
const queryClient = new QueryClient()
const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
export const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
}
interface ItemFormProps {
  mode: 'EDIT' | 'CREATE',
  reference: number
  description: string
}
export interface IFormulationData {
  id: string,
  description: string,
  totalCost: number,
  rawMaterials: IRawMaterialsRow[],
  remark?: string,
  portion: number,
  formulationCode?: string,
  productCode?: string
  category?: any
  parentItem?: any,
}
export default function ItemForm(props: ItemFormProps) {
  const { mode, reference, description } = props
  const { code } = useParams()
  const navigate = useNavigate();
  const isEmbaskuDomain = (typeof window !== 'undefined') && [
    '72.62.21.78', '153.92.209.128', 'app.endurancealuminum.cloud',
    'endurance.technotrendset.net',
    "endurance.4loop.tech",
    "imperial.4loop.tech",
  ].includes(window.location.hostname);
  const { activeBranch } = React.useContext(BranchContext)
  const [enableSerial, setEnableSerial] = React.useState(false)
  const [enableStockLevel, setEnableStockLevel] = React.useState(false)
  const [enableInventoryInfo, setEnableInventoryInfo] = React.useState(false)
  const [enableConversionDef, setEnableConversionDef] = React.useState(false)
  const [enableFormulation, setEnableFormulation] = React.useState(false)
  const [enableRelation, setEnableRelation] = React.useState(false)
  const [branch, setBranch] = React.useState<any>([])
  const [branchInputValue, setBranchInputValue] = React.useState('')
  const [conversionData, setConversionData] = React.useState<any>([])
  const [defaultPrice, setDefaultPrice] = React.useState('')
  const [weight, setWeight] = React.useState('')
  const [height, setHeight] = React.useState('')
  const [volume, setVolume] = React.useState('')
  const [width, setWidth] = React.useState('')
  const [length, setLength] = React.useState('')
  const [area, setArea] = React.useState('')
  const [unitPrice, setUnitPrice] = React.useState('')
  const [color, setColor] = React.useState('')
  const [formulationData, setFormulationData] = React.useState<IFormulationData[]>([])
  const { data: itemInfo, isFetching: itemInfoLoading, refetch: refetchItemInfo, error } = useQuery({
    queryKey: ['item', activeBranch, reference],
    queryFn: () => getArticleInfo(activeBranch, reference),
    enabled: Boolean(activeBranch)
  })
  const [uoms, setUoms] = React.useState([])
  const { data: ItemDetail, isLoading: itemDetailLoading } = useQuery({
    queryKey: ['item_detail', code, activeBranch],
    queryFn: () => getItemDetail(code as string, isEmbaskuDomain ? undefined : activeBranch),
    enabled: Boolean(code)
  })
  const { data: branches } = useQuery({
    queryKey: ['branches'],
    queryFn: () => getOrganizationDef('LKUP000000491')
  })
  const { open: navDrawerOpened } = React.useContext(drawerStateContext)
  const [inventoryInfo, setInventoryInfo] = React.useState<InventoryInfo[]>([])
  const [stockLevelRow, setStockLevelRow] = React.useState<StockLeveRow[]>([])
  const [serialDefRows, setSerialDefRows] = React.useState<SerialRow[]>(
    [{
      id: randomId(),
      serialCode: '',
      serialDescription: '',
      isMandatory: 'false',
    }]
  )

  const { data: stores, isLoading: storesLoading } = useQuery({
    queryFn: () => getStores(activeBranch),
    queryKey: ['store', activeBranch, enableStockLevel, enableInventoryInfo],
    enabled: Boolean(activeBranch) && (enableStockLevel || enableInventoryInfo)
  })
  const [filteredStores, setFilteredStores] = React.useState([])
  const theme = useTheme()
  const smallScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const [validationErrors, setValidationErros] = React.useState<{ name: string, errorDescription: string }[]>([])
  const [showValidationErrors, setShowValidationErrors] = React.useState(false)
  const errorBoxRef = React.useRef<HTMLDivElement | null>(null)
  const [selectedStates, setSelctedStates] = React.useState<string[]>([])
  const [name, setName] = React.useState('')
  const [uom, setUom] = React.useState<any | null>(null)
  const [uomInputValue, setUomInputValue] = React.useState('')
  const [tax, setTax] = React.useState<any | null>(null)
  const [taxInputValue, setTaxInputValue] = React.useState('')
  const [category, setCategory] = React.useState<any | null>(null)
  const [categoryInputValue, setCategoryInputValue] = React.useState('')
  const [factor, setFactor] = React.useState('')
  const [beggningCost, setBeggningCost] = React.useState('0')
  const [useOnlyActiveBranch, setUseOnlyActiveBranch] = React.useState(false)
  const [assignSelectedBranchesToValue, setAssignSelectedBranchesToValue] = React.useState(isEmbaskuDomain ? false : true)
  const [lifeTime, setLifeTime] = React.useState<string>('')
  const [price, setPrice] = React.useState<string>('')
  const [flexiblePrices, setFlexiblePrices] = React.useState<FlexiblePriceEntry[]>([])
  const [openFlexiblePriceModal, setOpenFlexiblePriceModal] = React.useState(false)
  const [flexiblePriceType, setFlexiblePriceType] = React.useState<FlexiblePriceType>('ACTUAL_PRICE')
  const [flexibleMinQty, setFlexibleMinQty] = React.useState('')
  const [flexibleMaxQty, setFlexibleMaxQty] = React.useState('')
  const [flexibleValue, setFlexibleValue] = React.useState('')
  const [editingFlexiblePriceIndex, setEditingFlexiblePriceIndex] = React.useState<number | null>(null)
  const [editingFlexiblePriceDraft, setEditingFlexiblePriceDraft] = React.useState<{
    priceType: FlexiblePriceType;
    minQuantity: string;
    maxQuantity: string;
    value: string;
  } | null>(null)
  const resetFlexiblePriceModal = () => {
    setFlexiblePriceType('ACTUAL_PRICE')
    setFlexibleMinQty('')
    setFlexibleMaxQty('')
    setFlexibleValue('')
  }
  const handleCloseFlexiblePriceModal = () => {
    setOpenFlexiblePriceModal(false)
    resetFlexiblePriceModal()
  }
  const isModalQtyRangeInvalid =
    flexibleMinQty !== '' &&
    flexibleMaxQty !== '' &&
    Number(flexibleMaxQty) <= Number(flexibleMinQty)
  const isInlineQtyRangeInvalid =
    editingFlexiblePriceDraft !== null &&
    editingFlexiblePriceDraft.minQuantity !== '' &&
    editingFlexiblePriceDraft.maxQuantity !== '' &&
    Number(editingFlexiblePriceDraft.maxQuantity) <= Number(editingFlexiblePriceDraft.minQuantity)
  const handleSaveFlexiblePrice = (e: React.FormEvent) => {
    e.preventDefault()
    if (flexibleMinQty === '' || flexibleMaxQty === '' || flexibleValue === '') {
      return
    }
    if (Number(flexibleMaxQty) <= Number(flexibleMinQty)) {
      return
    }
    const existingItemCurrency =
      ItemDetail?.value?.find((pv: any) => pv?.isDefault)?.currency ||
      ItemDetail?.value?.[0]?.currency ||
      'Curr000000001'
    const newEntry: FlexiblePriceEntry = {
      value: Number(flexibleValue),
      flexiblePrice: {
        priceType: flexiblePriceType,
        minQuantity: Number(flexibleMinQty),
        maxQuantity: Number(flexibleMaxQty),
      },
      branch: activeBranch || '',
      description: 'flexiblePrice',
      remark: '',
      isDefault: false,
      currency: existingItemCurrency,
      priority: flexiblePrices.length + 1,
    }
    setFlexiblePrices((prev) => [...prev, newEntry])
    handleCloseFlexiblePriceModal()
  }
  const handleStartEditFlexiblePrice = (index: number, entry: FlexiblePriceEntry) => {
    setEditingFlexiblePriceIndex(index)
    setEditingFlexiblePriceDraft({
      priceType: entry.flexiblePrice.priceType,
      minQuantity: String(entry.flexiblePrice.minQuantity),
      maxQuantity: String(entry.flexiblePrice.maxQuantity),
      value: String(entry.value),
    })
  }
  const handleCancelInlineFlexiblePrice = () => {
    setEditingFlexiblePriceIndex(null)
    setEditingFlexiblePriceDraft(null)
  }
  const handleSaveInlineFlexiblePrice = () => {
    if (editingFlexiblePriceIndex === null || !editingFlexiblePriceDraft) {
      return
    }
    if (
      editingFlexiblePriceDraft.minQuantity === '' ||
      editingFlexiblePriceDraft.maxQuantity === '' ||
      editingFlexiblePriceDraft.value === ''
    ) {
      return
    }
    if (Number(editingFlexiblePriceDraft.maxQuantity) <= Number(editingFlexiblePriceDraft.minQuantity)) {
      return
    }
    setFlexiblePrices((prev) =>
      prev.map((entry, idx) =>
        idx === editingFlexiblePriceIndex
          ? {
            ...entry,
            value: Number(editingFlexiblePriceDraft.value),
            flexiblePrice: {
              priceType: editingFlexiblePriceDraft.priceType,
              minQuantity: Number(editingFlexiblePriceDraft.minQuantity),
              maxQuantity: Number(editingFlexiblePriceDraft.maxQuantity),
            },
          }
          : entry
      )
    )
    handleCancelInlineFlexiblePrice()
  }
  const handleStateChange = (event: SelectChangeEvent<typeof selectedStates>) => {
    const {
      target: { value },
    } = event;
    setSelctedStates(
      typeof value === 'string' ? value.split(',') : value,
    );
  };
  const clearFields = () => {
    setUom(null)
    setUomInputValue('')
    setName(''),
      setCategory(null)
    setTax(null)
    setCategoryInputValue('')
    setTaxInputValue('')
    setSelctedStates([])
    setBranch([])
    setLifeTime('')
    setFactor('')
    setPrice('')
    setInventoryInfo([])
    setEnableInventoryInfo(false)
    setStockLevelRow(([]))
    setEnableStockLevel(false)
    setConversionData([])
    setEnableConversionDef(false)
    setDefaultPrice('')
    setWeight('')
    setHeight('')
    setWidth('')
    setLength('')
    setArea('')
    setUnitPrice('')
    setColor('')
    setSerialDefRows(
      [{
        id: randomId(),
        serialCode: '',
        serialDescription: '',
        isMandatory: 'false',
      }]
    )
    setFormulationData([])
    setFlexiblePrices([])
    resetFlexiblePriceModal()
    setOpenFlexiblePriceModal(false)
    handleCancelInlineFlexiblePrice()
  }
  const itemMutation = useMutation({
    //networkMode:'always',
    mutationFn: mode === 'EDIT' ? updateItem : saveItemInfo,
    // mutationFn:saveBasicItemInfo,
    onSuccess: () => {
      setNotficationSeverity('success')
      clearFields()
      queryClient.invalidateQueries({ queryKey: ['item', 'items_for_DB', 'allItems'] })
      refetchItemInfo()
      if (mode === 'EDIT') {
        navigate(-1)
      }
    },
    onError: () => {
      setNotficationSeverity('error')
    },
    onSettled: () => {
      setNotificationSnackbarOpen(true)
    }
  })

  const [itemCode, setItemCode] = React.useState('')
  const [notificationSnackbarOpen, setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity, setNotficationSeverity] = React.useState<'error' | 'success' | undefined>()
  const handleNotificationSnackbarClose = () => {
    setNotificationSnackbarOpen(false)
  }

  // image upload
  const [selectedImages, setSelectedImages] = React.useState<any>([]);
  const [activeImage, setActiveImage] = React.useState<ImageType | null>(null)
  const openImages = (acceptedImages: any) => {
    const newFiles = acceptedImages.map((file: any, index: number) => {
      return {
        file,
        preview: URL.createObjectURL(file),
      };
    });
    setSelectedImages((prevFiles: any) => [...prevFiles, ...newFiles]);
    setActiveImage(null)
  };
  // remove selected images
  const removeImage = (id: string) => {
    const updatedFiles = [...selectedImages];
    const index = updatedFiles.findIndex((file) => file.id === id);
    updatedFiles.splice(index, 1);
    setSelectedImages(updatedFiles);
  }
  const handleItemSave = () => {
    const factorDescription = timeFactors?.find((f) => f.value === factor)?.label
    const formData = new FormData();
    const selectedSerialDefValues = serialDefRows?.filter((serialDefRow) => Boolean(serialDefRow?.serialCode))
    formData.append('code', itemCode)
    formData.append('gslType', `${reference}`)
    formData.append('description', name)
    formData.append('preference', category?.code)
    formData.append('uom', uom?.code)
    formData.append('isActive', 'true')
    formData.append('tax', tax?.code)
    formData.append('organizationUnit', `${activeBranch}`)
    formData.append('objectStateDefinition', JSON.stringify(selectedStates))
    formData.append('user', localStorage.getItem('code') as string)
    formData.append('branch', JSON.stringify(branch?.map((branch: any) => branch?.code)))
    if (color) {
      formData.append('color', color)
    }
    if (weight || height || width || length || area || unitPrice || volume) {
      const weightValue = weight ? Number(weight) : 0
      const heightValue = height ? Number(height) : 0
      const volumeValue = volume ? Number(volume) : 0
      const widthValue = width ? Number(width) : 0
      const lengthValue = length ? Number(length) : 0
      const areaValue = area ? Number(area) : 0
      const unitPriceValue = unitPrice ? Number(unitPrice) : 0
      formData.append(
        'physicalDimension',
        JSON.stringify({ weight: weightValue, height: heightValue, width: widthValue, length: lengthValue, area: areaValue, unitPrice: unitPriceValue, volume: volume, volumeUnit: 'L' })
      )
    }
    if (selectedImages?.length > 0) {
      selectedImages?.forEach((image: any, index: number) => {
        formData.append('image', image?.file)
      })
    }
    if (formulationData.length > 0 && mode === 'CREATE') {
      formData.append('formulation', JSON.stringify(formulationData?.map((fd) => (
        {
          description: fd?.description,
          totalCost: fd?.totalCost,
          portion: fd.portion,
          item: fd?.rawMaterials?.map((rm) => (
            {
              article: rm.itemCode,
              quantity: rm?.qty,
              unitCost: rm?.unitCost,
              totalCost: rm?.totalCost,
              UOM: rm?.uomCode,
            }
          ))
        }
      ))))
    }
    if (defaultPrice || flexiblePrices.length > 0) {
      const valueData: any[] = defaultPrice
        ? (assignSelectedBranchesToValue ?
          branch.map((b: any) => (
            {
              value: defaultPrice,
              isDefault: true,
              currency: 'Curr000000001',
              priority: 1,
              remark: '4loop price',
              branch: b?.code,
            }
          ))
          :
          [
            {
              value: defaultPrice,
              isDefault: true,
              currency: 'Curr000000001',
              priority: 1,
              remark: '4loop price',
              branch: null,
            }
          ])
        : []
      if (flexiblePrices.length > 0) {
        const existingItemCurrency =
          ItemDetail?.value?.find((pv: any) => pv?.isDefault)?.currency ||
          ItemDetail?.value?.[0]?.currency ||
          'Curr000000001'
        const flexiblePriceValues = flexiblePrices.map((entry, index) => ({
          value: entry.value,
          isDefault: false,
          currency: entry.currency || existingItemCurrency,
          priority: index + 1,
          branch: activeBranch || entry.branch || '',
          remark: '',
          description: 'flexiblePrice',
          flexiblePrice: {
            priceType: entry.flexiblePrice.priceType,
            minQuantity: entry.flexiblePrice.minQuantity,
            maxQuantity: entry.flexiblePrice.maxQuantity,
          },
        }))
        valueData.push(...flexiblePriceValues)
      }
      formData.append('value', JSON.stringify(valueData))
    }
    if (lifeTime && factor) {
      formData.append('life_time', JSON.stringify({
        description: factorDescription,
        factor,
        value: Number(lifeTime)
      }))
    }
    if (selectedSerialDefValues?.length > 0) {
      formData.append('serial_definition', JSON.stringify(selectedSerialDefValues.map((row) => (
        {
          description: row.serialCode,
          isMandantory: row.isMandatory === 'true' ? true : false
        }
      ))))
    }
    if (stockLevelRow?.length > 0) {
      const stockLevels = stockLevelRow?.filter((row) => Number(row.maxValue) > 0 || Number(row.minValue) > 0)
      formData.append('stock', JSON.stringify(stockLevels?.map((stockLevel) => ({
        economicOrderQty: Number(stockLevel.eoq),
        leadTime: Number(stockLevel.leadTime),
        maxLevel: Number(stockLevel.maxValue),
        minLevel: Number(stockLevel.minValue),
        remark: "",
        store: stockLevel.storeCode
      }))))
    }
    if (inventoryInfo?.length > 0) {
      const beginningValue = inventoryInfo?.filter((info) => Number(info?.balance) > 0)
      formData.append('beginning', JSON.stringify(
        beginningValue?.map((beg) => ({
          store: beg.storeCode,
          quantity: Number(beg.balance),
          period: beg?.period ? beg?.period : new Date().toISOString(),
          value: beggningCost,
        }))
      ))
    }
    if (conversionData?.length > 0) {
      formData.append('conversion_data', JSON.stringify(
        conversionData?.map((data: any) => ({
          fromUom: data?.fromUnit?.code,
          fromQty: data?.fromQty,
          toUom: data?.toUnit?.code,
          toQty: data?.toQty,
          index: data?.index,
          consignee: data?.consignee || null
        }))
      ))
    }
    itemMutation.mutate(formData)
  }

  React.useEffect(() => {
    if (ItemDetail && mode === 'EDIT') {
      const itemBasicInfo = ItemDetail?.article_info
      const providedCode = itemBasicInfo?.code
      const providedName = itemBasicInfo?.name
      const providedUom = uoms?.find((uom: any) => uom?.code === itemBasicInfo?.uom)
      const providedCategory = itemInfo?.Preference_by_compand_refer?.find((cat: any) => cat?.code === itemBasicInfo?.preference)
      const providedDefaultValue = ItemDetail?.value?.find((value: any) => value?.isDefault)?.priceValue
      const providedStates = ItemDetail?.object_state?.map((os: any) => os?.objectStateDefinition)
      const providedTax = itemInfo?.tax_by_catagory?.find((tax: any) => tax?.code === itemBasicInfo?.taxCode)
      const providedBranchCodes = ItemDetail?.org?.map((o: any) => o?.organizationUnitDefinition)
      const providedBranches = itemInfo?.branch?.filter((branch: any) => providedBranchCodes?.includes(branch?.code))
      const providedUomConversions = ItemDetail?.conversion_definition
      const providedStockLevels = ItemDetail?.stock_level
      const providedSerialDefs = ItemDetail?.serial_definition
      const providedTimeFactor = ItemDetail?.life_time?.at(0)
      const providedDefaultPriceValue = ItemDetail?.value?.find((pv: any) => pv?.isDefault)
      const providedWeight = ItemDetail?.physical_dimension?.weight
      const providedHeight = ItemDetail?.physical_dimension?.height
      const providedWidth = ItemDetail?.physical_dimension?.width
      const providedLength = ItemDetail?.physical_dimension?.length
      const providedArea = ItemDetail?.physical_dimension?.area
      const providedUnitPrice = ItemDetail?.physical_dimension?.unitPrice ?? ItemDetail?.physical_dimension?.unit_price
      const providedColor = ItemDetail?.article_info?.color ?? ItemDetail?.color
      const providedBeggningBalance = ItemDetail?.beginning_balance
      const providedBeggningCost = ItemDetail?.beginning_cost
      const providedFormulationData = ItemDetail?.formulation
      if (Array.isArray(providedFormulationData) && providedFormulationData?.length > 0) {
        setFormulationData(
          providedFormulationData?.map((formula: any) => (
            {
              id: formula?.formulationCode,
              description: formula?.formulationDescription,
              totalCost: formula?.prodctCost,
              portion: formula?.portion || 1,
              category: { code: formula?.categoryCode, description: formula?.categoryDescription },
              parentItem: { ArticleCode: formula?.parentItemCode, ArticleName: formula?.parentItemDescription },
              rawMaterials: formula?.items?.map((rawMaterial: any) => (
                {
                  id: rawMaterial?.article,
                  itemCode: rawMaterial?.article,
                  itemName: rawMaterial?.articleName,
                  qty: rawMaterial?.quantity,
                  unitCost: rawMaterial?.unitCost,
                  totalCost: rawMaterial?.unitCost * rawMaterial?.quantity,
                  formulationCode: rawMaterial?.code,
                  uomCode: rawMaterial?.uom,
                  uomDesc: rawMaterial?.uomDescription || '',
                }
              ))
            }
          ))
        )
      }
      if (providedDefaultPriceValue) {
        setDefaultPrice(providedDefaultPriceValue?.priceValue || '')
      }
      if (providedWeight) {
        setWeight(providedWeight || '')
      }
      if (providedHeight) {
        setHeight(providedHeight || '')
      }
      if (providedWidth) {
        setWidth(providedWidth || '')
      }
      if (providedLength) {
        setLength(providedLength || '')
      }
      if (providedArea) {
        setArea(providedArea || '')
      }
      if (providedUnitPrice) {
        setUnitPrice(providedUnitPrice || '')
      }
      if (providedColor) {
        setColor(providedColor)
      }
      if (providedCode) {
        setItemCode(providedCode)
      }
      if (providedName) {
        setName(providedName)
      }
      if (providedUom) {
        setUom(providedUom)
      }
      if (providedStates) {
        setSelctedStates(providedStates)
      }
      if (providedTax) {
        setTax(providedTax)
      }
      if (providedCategory) {
        setCategory(providedCategory)
      }
      if (providedBranches) {
        setBranch(providedBranches)
      }
      if (providedDefaultValue) {
        setPrice(providedDefaultValue)
      }
      if (Array.isArray(providedUomConversions) && providedUomConversions?.length > 0) {
        const conversionData = providedUomConversions?.map((conversion: any, index: number) => {
          const fromUnit = uoms?.find((uom: any) => uom?.code === conversion?.fromUOM)
          const toUnit = uoms?.find((uom: any) => uom?.code === conversion?.toUOM)
          return {
            id: conversion?.code,
            index: conversion?.index,
            fromUnit,
            toUnit,
            fromQty: conversion?.fromQty,
            toQty: conversion?.toQty,
            consignee: conversion?.consignee,
            consigneeName: conversion?.consigneeName
          }
        })
        setEnableConversionDef(true)
        setConversionData(conversionData)
      }
      if (Array.isArray(providedStockLevels) && providedStockLevels?.length > 0) {
        setStockLevelRow(providedStockLevels?.map((stockLevel: any) => (
          {
            id: randomId(),
            storeCode: stockLevel?.orgCode,
            storeName: stockLevel?.description,
            minValue: stockLevel?.minLevel,
            maxValue: stockLevel?.maxLevel,
            eoq: stockLevel?.economicOrderQty,
            leadTime: stockLevel?.leadTime
          }
        )))
        setEnableStockLevel(true)
      }
      if (Array.isArray(providedBeggningBalance) && providedBeggningBalance?.length > 0) {
        setInventoryInfo(providedBeggningBalance?.map((beggning: any) => (
          {
            id: randomId(),
            storeCode: beggning?.store,
            storeName: beggning?.description,
            balance: beggning?.quantity,
            period: beggning?.period
          }
        )))
        setEnableInventoryInfo(true)
      }
      if (providedBeggningCost?.value) {
        setBeggningCost(providedBeggningCost?.value)
      }
      if (Array.isArray(providedSerialDefs) && providedSerialDefs?.length > 0) {
        setSerialDefRows(providedSerialDefs?.map((sDef: any) => {
          return {
            id: sDef?.id as string,
            serialCode: sDef?.description as string,
            serialDescription: serialDefValues?.find((value) => value?.value === sDef?.description)?.label as string,
            isMandatory: sDef?.isMandantory ? 'true' : 'false'
          }
        }))
        setEnableSerial(true)
      }
      if (providedTimeFactor) {
        setLifeTime(providedTimeFactor?.value)
        setFactor(providedTimeFactor?.factor)
      }
    }
  }, [ItemDetail, mode, itemInfo, uoms])

  React.useEffect(() => {
    if (Array.isArray(stores) && stores.length > 0) {
      // const filteredStores = stores?.filter((store:any)=>store?.parentId === activeBranch)
      if (mode === 'CREATE' || ItemDetail?.beginning_balance?.length === 0) {
        setInventoryInfo(stores?.map((store: any) => (
          {
            id: randomId(),
            storeCode: store?.code,
            storeName: store?.description,
            balance: '0',
          }
        )))
      }
      if (mode === 'CREATE') {
        setStockLevelRow(stores?.map((store: any) => (
          {
            id: randomId(),
            storeCode: store?.code,
            storeName: store?.description,
            minValue: '0',
            maxValue: '0',
            eoq: '0',
            leadTime: '0',
          }
        )))
      }
    }
  }, [stores, mode, ItemDetail])
  React.useEffect(() => {
    const providedCode = itemInfo?.new_article_code
    if (mode === 'CREATE') {
      setItemCode(providedCode)
    }
    if (Array.isArray(itemInfo?.lookup_by_type) && itemInfo?.lookup_by_type?.length > 0) {
      setUoms(itemInfo?.lookup_by_type)
    }
  }, [itemInfo])
  React.useEffect(() => {
    if (uom === null) {
      setConversionData([])
    }
  }, [uom])
  React.useEffect(() => {
    if (mode === 'CREATE' && !uom) {
      if (Array.isArray(uoms) && uoms.length > 0) {
        const defaultUom = uoms.find((uom: any) => uom.isDefault)
        if (defaultUom) {
          setUom(defaultUom)
        }
      }
    }
  }, [uoms, mode, uom])
  React.useEffect(() => {
    if (mode === 'CREATE') {
      if (Array.isArray(itemInfo?.tax_by_catagory) && itemInfo?.tax_by_catagory?.length > 0) {
        const vat = itemInfo?.tax_by_catagory?.find((tax: any) => tax?.code === 1)
        if (vat && !tax) {
          setTax(vat)
        }
      }
      if (Array.isArray(itemInfo?.object_state_dfn_by_type) && itemInfo?.object_state_dfn_by_type?.length > 0) {
        const firstEl = itemInfo?.object_state_dfn_by_type?.at(0)
        if (firstEl && !(selectedStates.length > 0)) {
          setSelctedStates([firstEl?.code])
        }
      }
      if (Array.isArray(itemInfo?.branch) && itemInfo?.branch?.length > 0) {
        const selectedBranch = itemInfo?.branch?.find((branch: any) => branch?.code === activeBranch)
        if (selectedBranch) {
          // setBranch([...branch,selectedBranch])
          setBranch(itemInfo?.branch)
        }
      }
    }
  }, [itemInfo])
  React.useEffect(() => {
    if (Array.isArray(itemInfo?.branch) && itemInfo?.branch?.length > 0) {
      if (useOnlyActiveBranch) {
        setBranch([itemInfo?.branch?.find((branch: any) => branch?.code === activeBranch)])
      }
      else {
        setBranch(itemInfo?.branch)
      }
    }
  }, [useOnlyActiveBranch, itemInfo])
  return (
    <Stack>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          mx: 1,
        }}
      >
        {
          itemInfoLoading || itemDetailLoading ? (
            <Box
              sx={{
                alignSelf: 'center',
                mt: 1,
              }}
            >
              <FadingBalls color='black' />
            </Box>
          )
            :
            (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: `calc(100vh - 124px)`,
                  overflowY: 'auto',
                }}
              >
                <Box
                  sx={
                    {
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      p: 1,
                    }}>
                  <Typography>
                    {
                      mode === 'EDIT' ? `Edit ${description}` : `New ${description}`
                    }
                  </Typography>
                  <IconButton
                    onClick={() => {
                      navigate(-1)
                    }}
                  >
                    <CloseIcon color='error' />
                  </IconButton>
                </Box>
                {
                  error ? (
                    <>
                      <Divider />
                      <Box
                        sx={{ alignSelf: 'center' }}
                      >
                        <Alert severity="error">
                          {error?.toString()}
                        </Alert>
                      </Box>
                    </>
                  )
                    :
                    (
                      <>
                        <div
                          ref={errorBoxRef}
                        >
                          {
                            validationErrors.length > 0 && showValidationErrors && (
                              <>
                                <Divider />
                                <Box
                                  sx={{
                                    p: 1,
                                    pl: 2,
                                    background: '#feedee',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between'
                                  }}
                                >
                                  <Stack spacing={.5}>
                                    {
                                      validationErrors?.map((validationError) => (
                                        <Typography key={validationError.name} variant='body2'>
                                          <strong>&bull;</strong>  {validationError.errorDescription}
                                        </Typography>
                                      ))
                                    }
                                  </Stack>
                                  <IconButton
                                    onClick={() => {
                                      setShowValidationErrors(false)
                                    }}
                                  >
                                    <CloseIcon fontSize='small' color='error' />
                                  </IconButton>
                                </Box>
                              </>
                            )
                          }
                        </div>
                        {
                          //  form for basic item info
                        }
                        <Stack
                          spacing={1}
                        >
                          <Stack
                            component={'form'}
                            onSubmit={(e) => {
                              e.preventDefault();
                              handleItemSave();
                            }}
                            sx={{
                              p: 2,
                              backgroundColor: '#f9f9fb',
                            }}
                          >
                            <Grid
                              container
                              spacing={1}
                              columnSpacing={8}

                            >
                              <Grid
                                item
                                xs={12}
                                sm={7}
                              >
                                {/* basic info area */}
                                <Box
                                  sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 1,
                                  }}
                                >
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                      Code
                                    </Typography>
                                    <TextField
                                      InputProps={{ readOnly: mode === 'EDIT' }}
                                      value={itemCode}
                                      onChange={(e) => setItemCode(e.target.value)}
                                      required
                                    />
                                  </Stack>
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                      Name
                                    </Typography>
                                    <TextField
                                      fullWidth
                                      value={name}
                                      onChange={(e) => setName(e.target.value)}
                                      required
                                    />
                                  </Stack>
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                      Unit
                                    </Typography>
                                    <Autocomplete
                                      value={uom}
                                      onChange={(event: any, newValue: any) => {
                                        setUom(newValue);
                                      }}
                                      inputValue={uomInputValue}
                                      onInputChange={(event, newInputValue) => {
                                        setUomInputValue(newInputValue);
                                      }}
                                      options={uoms ? uoms : []}
                                      isOptionEqualToValue={(option, value) => option.code === value.code}
                                      getOptionLabel={(option: any) => option?.description}
                                      renderInput={(params) => <TextField {...params} required />}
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
                                  </Stack>
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                      Category
                                    </Typography>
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
                                      onChange={(event: any, newValue: any) => {
                                        setCategory(newValue);
                                      }}
                                      inputValue={categoryInputValue}
                                      onInputChange={(event, newInputValue) => {
                                        setCategoryInputValue(newInputValue);
                                      }}
                                      renderInput={(params) => <TextField {...params} required />}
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
                                  </Stack>
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                      State
                                    </Typography>
                                    <FormControl
                                      fullWidth
                                      required
                                    >
                                      <Select
                                        labelId='statelabel'
                                        multiple
                                        onChange={handleStateChange}
                                        input={<OutlinedInput name="itemState" id="item-state" />}
                                        renderValue={(selected) => (
                                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                            {selected.map((value) => {
                                              const selectedOne = itemInfo?.object_state_dfn_by_type?.find((os: any) => os.code === value)
                                              // console.log(selectedOne)
                                              return (
                                                <Chip sx={{ color: `${selectedOne?.color}` }} key={selectedOne?.code} label={selectedOne?.description} />
                                              )
                                            }

                                            )}
                                          </Box>
                                        )}
                                        MenuProps={MenuProps}
                                        value={selectedStates}
                                      >
                                        {itemInfo?.object_state_dfn_by_type?.map((state: any) => (
                                          <MenuItem key={state.code} value={state.code}>
                                            <Checkbox checked={selectedStates.indexOf(state.code) > -1} />
                                            <ListItemText sx={{ color: `${state.color?.toLowerCase()}` }} primary={state?.description} />
                                          </MenuItem>
                                        ))}
                                      </Select>
                                    </FormControl>
                                  </Stack>

                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography
                                      variant='body2'
                                    >
                                      Branch
                                    </Typography>
                                    <Stack
                                      spacing={.5}
                                    >
                                      <Autocomplete
                                        multiple
                                        disableClearable
                                        disableCloseOnSelect
                                        value={branch}
                                        onChange={(event: any, newValue: any) => {
                                          setBranch(newValue);
                                        }}
                                        inputValue={branchInputValue}
                                        onInputChange={(event, newInputValue) => {
                                          setBranchInputValue(newInputValue);
                                        }}
                                        options={branches || []}
                                        getOptionLabel={(option: any) => option?.description}
                                        renderInput={(params) => <TextField {...params} size='small' />}
                                        renderOption={(props, option, { inputValue, selected }) => {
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
                                      {
                                        itemInfo?.branch?.length > 0 && (
                                          <FormControlLabel sx={{ color: theme.palette.primary.main }} control={<Checkbox value={useOnlyActiveBranch} onChange={(e) => setUseOnlyActiveBranch(e.target.checked)} size='small' />} label="Use only active branch" />
                                        )
                                      }
                                    </Stack>
                                  </Stack>
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                      Tax
                                    </Typography>
                                    <Autocomplete
                                      options={itemInfo ? itemInfo?.tax_by_catagory : []}
                                      value={tax}
                                      onChange={(event: any, newValue: any) => {
                                        setTax(newValue)
                                      }}
                                      inputValue={taxInputValue}
                                      onInputChange={(event, newInputValue) => {
                                        setTaxInputValue(newInputValue);
                                      }}
                                      renderInput={(params) => <TextField {...params} required />}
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
                                  </Stack>
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant='body2'>
                                      Default Value
                                    </Typography>
                                    <TextField
                                      value={defaultPrice}
                                      onChange={(e) => {
                                        const value = e.target.value;
                                        const sanitizedValue = value.replace(/[^0-9.]/g, '');   // accept only numbers
                                        setDefaultPrice(sanitizedValue)
                                      }}
                                      type="number"

                                    />
                                    <FormControlLabel sx={{ color: theme.palette.primary.main }} control={<Checkbox checked={assignSelectedBranchesToValue} value={assignSelectedBranchesToValue} onChange={(e) => setAssignSelectedBranchesToValue(e.target.checked)} size='small' />} label="Use the above value for selected branches" />
                                  </Stack>
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant='body2'>
                                      Weight
                                    </Typography>
                                    <TextField
                                      value={weight}
                                      onChange={(e) => {
                                        const value = e.target.value;
                                        const sanitizedValue = value.replace(/[^0-9.]/g, '');   // accept only numbers
                                        setWeight(sanitizedValue)
                                      }}
                                      type="number"

                                    />
                                  </Stack>
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant='body2'>
                                      Color
                                    </Typography>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                      <TextField
                                        type="color"
                                        value={color || '#000000'}
                                        onChange={(e) => setColor(e.target.value)}
                                        sx={{
                                          width: 56,
                                          minWidth: 56,
                                          '& .MuiOutlinedInput-root': {
                                            p: 0.5,
                                          },
                                          '& input': {
                                            p: 0,
                                            height: 38,
                                            cursor: 'pointer',
                                            border: 'none',
                                            background: 'none',
                                          }
                                        }}
                                      />
                                      <TextField
                                        fullWidth
                                        value={color}
                                        onChange={(e) => setColor(e.target.value)}
                                        placeholder="#000000"
                                      />
                                    </Box>
                                  </Stack>
                                </Box>
                              </Grid>
                              <Grid
                                item
                                xs={12}
                                sm={4}
                              >
                                <ImageUploader
                                  selectedImages={selectedImages}
                                  openImages={openImages}
                                  activeImage={activeImage}
                                  setActiveImage={setActiveImage}
                                  removeImage={removeImage}
                                  itemCode={mode === 'EDIT' && code ? code : undefined}
                                />
                              </Grid>
                              <Grid
                                item
                                xs={12}
                                sm={2}
                              >

                              </Grid>
                            </Grid>
                            <TrapFocus open disableAutoFocus disableEnforceFocus>
                              <Fade appear={false} in={true}>
                                <Paper
                                  role="dialog"
                                  aria-modal="false"
                                  aria-label="Cookie banner"
                                  square
                                  variant="outlined"
                                  tabIndex={-1}
                                  sx={{
                                    position: 'fixed',
                                    bottom: 0,
                                    left: navDrawerOpened ? drawerWidth : `calc(${theme.spacing(7)} + 1px)`,
                                    right: 0,
                                    m: 0,
                                    p: 2,
                                    borderWidth: 0,
                                    borderTopWidth: 1,
                                    height: 60,
                                  }}
                                >
                                  <Stack
                                    direction={{ xs: 'column', sm: 'row' }}
                                    justifyContent="space-between"
                                    gap={2}
                                  >

                                    <Stack
                                      gap={2}
                                      direction={{
                                        xs: 'row-reverse',
                                        sm: 'row',
                                      }}
                                      sx={{
                                        flexShrink: 0,
                                        alignSelf: { xs: 'flex-end', sm: 'center' },
                                      }}
                                    >
                                      <Button
                                        size="small"
                                        variant="contained"
                                        type='submit'
                                        sx={{ display: 'flex', alignItems: 'center', gap: .5 }}
                                      >
                                        <Typography variant='body2'>
                                          {
                                            itemMutation.isPending ? 'Saving' : 'Save'
                                          }
                                        </Typography>
                                        {
                                          itemMutation.isPending && (<CircularProgress size={'1rem'} color='inherit' />)
                                        }
                                      </Button>
                                      <Button
                                        sx={{
                                          color: 'black'
                                        }}
                                        variant="text" size="small"
                                        onClick={() => navigate(-1)}
                                      >
                                        Cancel
                                      </Button>
                                    </Stack>

                                  </Stack>
                                </Paper>
                              </Fade>
                            </TrapFocus>
                          </Stack>
                          {
                            true && (
                              <CustomCollapse
                                title='Setup Flexible Price'
                                defaultOpen={flexiblePrices.length > 0}
                              >
                                <Stack spacing={1}>
                                  <TableContainer>
                                    <Table size="small">
                                      <TableHead>
                                        <TableRow>
                                          <TableCell>Price Type</TableCell>
                                          <TableCell>Min Quantity</TableCell>
                                          <TableCell>Max Quantity</TableCell>
                                          <TableCell>Value</TableCell>
                                          <TableCell>Actions</TableCell>
                                        </TableRow>
                                      </TableHead>
                                      <TableBody>
                                        {flexiblePrices.map((entry, index) => {
                                          const isEditing = editingFlexiblePriceIndex === index && editingFlexiblePriceDraft !== null
                                          const priceTypeLabel =
                                            FLEXIBLE_PRICE_TYPE_OPTIONS.find(
                                              (opt) => opt.value === entry.flexiblePrice.priceType
                                            )?.label || entry.flexiblePrice.priceType
                                          return (
                                            <TableRow key={entry.priority}>
                                              <TableCell>
                                                {isEditing ? (
                                                  <FormControl fullWidth size="small">
                                                    <Select
                                                      value={editingFlexiblePriceDraft.priceType}
                                                      onChange={(e) =>
                                                        setEditingFlexiblePriceDraft((prev) =>
                                                          prev
                                                            ? { ...prev, priceType: e.target.value as FlexiblePriceType }
                                                            : prev
                                                        )
                                                      }
                                                    >
                                                      {FLEXIBLE_PRICE_TYPE_OPTIONS.map((option) => (
                                                        <MenuItem key={option.value} value={option.value}>
                                                          {option.label}
                                                        </MenuItem>
                                                      ))}
                                                    </Select>
                                                  </FormControl>
                                                ) : (
                                                  priceTypeLabel
                                                )}
                                              </TableCell>
                                              <TableCell>
                                                {isEditing ? (
                                                  <TextField
                                                    size="small"
                                                    type="number"
                                                    value={editingFlexiblePriceDraft.minQuantity}
                                                    onChange={(e) => {
                                                      const sanitizedValue = e.target.value.replace(/[^0-9.]/g, '')
                                                      setEditingFlexiblePriceDraft((prev) =>
                                                        prev ? { ...prev, minQuantity: sanitizedValue } : prev
                                                      )
                                                    }}
                                                  />
                                                ) : (
                                                  entry.flexiblePrice.minQuantity
                                                )}
                                              </TableCell>
                                              <TableCell>
                                                {isEditing ? (
                                                  <TextField
                                                    size="small"
                                                    type="number"
                                                    value={editingFlexiblePriceDraft.maxQuantity}
                                                    error={isInlineQtyRangeInvalid}
                                                    helperText={
                                                      isInlineQtyRangeInvalid
                                                        ? 'Max Qty must be greater than Min Qty'
                                                        : undefined
                                                    }
                                                    onChange={(e) => {
                                                      const sanitizedValue = e.target.value.replace(/[^0-9.]/g, '')
                                                      setEditingFlexiblePriceDraft((prev) =>
                                                        prev ? { ...prev, maxQuantity: sanitizedValue } : prev
                                                      )
                                                    }}
                                                  />
                                                ) : (
                                                  entry.flexiblePrice.maxQuantity
                                                )}
                                              </TableCell>
                                              <TableCell>
                                                {isEditing ? (
                                                  <TextField
                                                    size="small"
                                                    type="number"
                                                    value={editingFlexiblePriceDraft.value}
                                                    onChange={(e) => {
                                                      const sanitizedValue = e.target.value.replace(/[^0-9.]/g, '')
                                                      setEditingFlexiblePriceDraft((prev) =>
                                                        prev ? { ...prev, value: sanitizedValue } : prev
                                                      )
                                                    }}
                                                  />
                                                ) : (
                                                  entry.value
                                                )}
                                              </TableCell>
                                              <TableCell>
                                                {isEditing ? (
                                                  <Stack direction="row" spacing={0.5}>
                                                    <Button
                                                      size="small"
                                                      variant="contained"
                                                      onClick={handleSaveInlineFlexiblePrice}
                                                    >
                                                      Save
                                                    </Button>
                                                    <Button
                                                      size="small"
                                                      variant="text"
                                                      onClick={handleCancelInlineFlexiblePrice}
                                                    >
                                                      Cancel
                                                    </Button>
                                                  </Stack>
                                                ) : (
                                                  <IconButton
                                                    size="small"
                                                    aria-label="Edit flexible price"
                                                    onClick={() => handleStartEditFlexiblePrice(index, entry)}
                                                  >
                                                    <EditIcon fontSize="small" color="primary" />
                                                  </IconButton>
                                                )}
                                              </TableCell>
                                            </TableRow>
                                          )
                                        })}
                                      </TableBody>
                                    </Table>
                                  </TableContainer>
                                  <Button
                                    sx={{ alignSelf: 'flex-end' }}
                                    size="small"
                                    onClick={() => {
                                      resetFlexiblePriceModal()
                                      setOpenFlexiblePriceModal(true)
                                    }}
                                  >
                                    New Flexible Price
                                  </Button>
                                </Stack>
                              </CustomCollapse>
                            )
                          }
                          {
                            true && (
                              <CustomCollapse
                                title='Setup Physical Dimensions for this item'
                                defaultOpen={reference === 4}
                              >
                                <Stack spacing={1} sx={{ p: 1, }}>

                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant='body2'>
                                      Width
                                    </Typography>
                                    <TextField
                                      value={width}
                                      onChange={(e) => {
                                        const value = e.target.value;
                                        const sanitizedValue = value.replace(/[^0-9.]/g, '');   // accept only numbers
                                        setWidth(sanitizedValue)
                                      }}
                                      type="number"

                                    />
                                  </Stack>
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant='body2'>
                                      Length
                                    </Typography>
                                    <TextField
                                      value={length}
                                      onChange={(e) => {
                                        const value = e.target.value;
                                        const sanitizedValue = value.replace(/[^0-9.]/g, '');   // accept only numbers
                                        setLength(sanitizedValue)
                                      }}
                                      type="number"

                                    />
                                  </Stack>
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant='body2'>
                                      Height
                                    </Typography>
                                    <TextField
                                      value={height}
                                      onChange={(e) => {
                                        const value = e.target.value;
                                        const sanitizedValue = value.replace(/[^0-9.]/g, '');   // accept only numbers
                                        setHeight(sanitizedValue)
                                      }}
                                      type="number"

                                    />
                                  </Stack>
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant='body2'>
                                      {
                                        `Volume (L)`
                                      }
                                    </Typography>
                                    <TextField
                                      value={volume}
                                      onChange={(e) => {
                                        const value = e.target.value;
                                        const sanitizedValue = value.replace(/[^0-9.]/g, '');   // accept only numbers
                                        setVolume(sanitizedValue)
                                      }}
                                      type="number"
                                    />
                                  </Stack>
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant='body2'>
                                      Area
                                    </Typography>
                                    <TextField
                                      value={area}
                                      onChange={(e) => {
                                        const value = e.target.value;
                                        const sanitizedValue = value.replace(/[^0-9.]/g, '');   // accept only numbers
                                        setArea(sanitizedValue)
                                      }}
                                      type="number"
                                    />
                                  </Stack>
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant='body2'>
                                      Unit Price (per m²)
                                    </Typography>
                                    <TextField
                                      value={unitPrice}
                                      onChange={(e) => {
                                        const value = e.target.value;
                                        const sanitizedValue = value.replace(/[^0-9.]/g, '');   // accept only numbers
                                        setUnitPrice(sanitizedValue)
                                      }}
                                      type="number"

                                    />
                                  </Stack>
                                </Stack>
                              </CustomCollapse>
                            )
                          }
                          {
                            true && (
                              <CustomCollapse
                                title='Setup Formulas for this item'
                                defaultOpen={enableFormulation || formulationData.length > 0}
                              >
                                <FormulationList
                                  formulationData={formulationData}
                                  setFormulationData={setFormulationData}
                                  gslType={String(reference)}
                                  ArticleName={name}
                                />
                              </CustomCollapse>
                            )
                          }
                          {
                            true && (
                              <CustomCollapse
                                title='Setup Relations for this item'
                                defaultOpen={enableRelation}
                              >
                                <RelationList />
                              </CustomCollapse>
                            )
                          }
                          {
                            hasItemUomConversionAccess && (
                              <CustomCollapse
                                title='Enable UOM conversion for this item'
                                defaultOpen={enableConversionDef}
                              >
                                <UomConversionList
                                  conversionData={conversionData}
                                  setConversionData={setConversionData}
                                  defaultUom={uom}
                                  itemFormMode={mode}
                                  uoms={uoms}
                                />
                              </CustomCollapse>
                            )
                          }
                          {
                            hasItemBalanceAccess && (
                              <Box
                                sx={{
                                  p: 1,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 1,
                                  backgroundColor: '#f9f9fb',

                                }}
                              >
                                <Stack
                                  direction={'row'}
                                  alignItems={'center'}
                                  sx={{
                                    gap: 2
                                  }}

                                >
                                  <Typography variant='body1'>
                                    {
                                      'Add stock beginnings for this item'
                                    }
                                  </Typography>
                                  <IconButton
                                    aria-label="expand row"
                                    // size="small"
                                    onClick={() => setEnableInventoryInfo(!enableInventoryInfo)}
                                  >
                                    {enableInventoryInfo ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                                  </IconButton>
                                </Stack>
                                <Collapse
                                  in={enableInventoryInfo}
                                  unmountOnExit
                                >
                                  {
                                    storesLoading ? (
                                      <Typography variant='caption'>
                                        Loading...
                                      </Typography>
                                    ) :
                                      (
                                        <Grid
                                          container
                                        >
                                          <Grid
                                            item
                                            xs={12}
                                            sm={12}
                                          >
                                            <StockBegnnings
                                              inventoryInfo={inventoryInfo}
                                              beggningCost={beggningCost}
                                              setBeggningCost={setBeggningCost}
                                              setInventoryInfo={setInventoryInfo}
                                            />
                                          </Grid>
                                        </Grid>
                                      )
                                  }
                                </Collapse>
                              </Box>
                            )
                          }
                          {
                            hasItemStockLevelAccess && (
                              <Box
                                sx={{
                                  p: 1,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 1,
                                  backgroundColor: '#f9f9fb',

                                }}
                              >
                                <Stack
                                  direction={'row'}
                                  alignItems={'center'}
                                  sx={{
                                    gap: 2
                                  }}

                                >
                                  <Typography variant='body1'>
                                    {
                                      'Set Stock levels for this item'
                                    }
                                  </Typography>
                                  <IconButton
                                    aria-label="expand row"
                                    // size="small"
                                    onClick={() => setEnableStockLevel(!enableStockLevel)}
                                  >
                                    {enableStockLevel ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                                  </IconButton>
                                </Stack>
                                <Collapse in={enableStockLevel} timeout="auto" unmountOnExit>
                                  {
                                    storesLoading ? (
                                      <Typography variant='caption'>
                                        Loading...
                                      </Typography>
                                    ) :
                                      (
                                        <Grid
                                          container
                                          spacing={1}
                                        >
                                          <Grid
                                            item
                                            xs={12}
                                            sm={10}
                                          >
                                            <ItemStockLevel
                                              stockLevelRow={stockLevelRow}
                                              setStockLevelRow={setStockLevelRow}
                                            />
                                          </Grid>
                                        </Grid>
                                      )
                                  }
                                </Collapse>
                              </Box>
                            )
                          }
                          <Box
                            sx={{
                              p: 1,
                              display: 'flex',
                              flexDirection: 'column',
                              backgroundColor: '#f9f9fb',

                            }}
                          >
                            <Stack
                              direction={'row'}
                              alignItems={'center'}
                              sx={{
                                gap: 2
                              }}
                            >
                              <Typography variant='body1'>
                                Add serial information for this item
                              </Typography>
                              <IconButton
                                aria-label="expand row"
                                // size="small"
                                onClick={() => setEnableSerial(!enableSerial)}
                              >
                                {enableSerial ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                              </IconButton>
                            </Stack>
                            <Collapse in={enableSerial} timeout={'auto'} unmountOnExit>
                              <ItemSerialInfo
                                factor={factor}
                                setFactor={setFactor}
                                lifeTime={lifeTime}
                                setLifeTime={setLifeTime}
                                serialDefRows={serialDefRows}
                                setSerialDefRows={setSerialDefRows}
                              />
                            </Collapse>
                          </Box>
                        </Stack>
                      </>
                    )
                }
              </Box>
            )
        }
      </Box>

      <Dialog
        open={openFlexiblePriceModal}
        onClose={handleCloseFlexiblePriceModal}
      >
        <DialogContent>
          <Stack
            spacing={1.5}
            component="form"
            onSubmit={handleSaveFlexiblePrice}
            sx={{
              width: smallScreen ? '100%' : 400,
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <Typography variant="h6">
                Flexible Price
              </Typography>
              <IconButton onClick={handleCloseFlexiblePriceModal} size="small">
                <CloseIcon color="error" />
              </IconButton>
            </Stack>
            <Divider />
            <Stack spacing={0.5}>
              <Typography variant="body2">
                Price Type
              </Typography>
              <FormControl fullWidth size="small">
                <Select
                  value={flexiblePriceType}
                  onChange={(e) => setFlexiblePriceType(e.target.value as FlexiblePriceType)}
                >
                  {FLEXIBLE_PRICE_TYPE_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
            <Stack spacing={0.5}>
              <Typography variant="body2">
                Min Qty
              </Typography>
              <TextField
                size="small"
                type="number"
                value={flexibleMinQty}
                onChange={(e) => {
                  const sanitizedValue = e.target.value.replace(/[^0-9.]/g, '')
                  setFlexibleMinQty(sanitizedValue)
                }}
                required
              />
            </Stack>
            <Stack spacing={0.5}>
              <Typography variant="body2">
                Max Qty
              </Typography>
              <TextField
                size="small"
                type="number"
                value={flexibleMaxQty}
                error={isModalQtyRangeInvalid}
                helperText={
                  isModalQtyRangeInvalid
                    ? 'Max Qty must be greater than Min Qty'
                    : undefined
                }
                onChange={(e) => {
                  const sanitizedValue = e.target.value.replace(/[^0-9.]/g, '')
                  setFlexibleMaxQty(sanitizedValue)
                }}
                required
              />
            </Stack>
            <Stack spacing={0.5}>
              <Typography variant="body2">
                Value
              </Typography>
              <TextField
                size="small"
                type="number"
                value={flexibleValue}
                onChange={(e) => {
                  const sanitizedValue = e.target.value.replace(/[^0-9.]/g, '')
                  setFlexibleValue(sanitizedValue)
                }}
                required
              />
            </Stack>
            <Stack direction="row" justifyContent="flex-end" sx={{ pt: 1 }}>
              <Button type="submit" variant="contained" size="small">
                Save
              </Button>
            </Stack>
          </Stack>
        </DialogContent>
      </Dialog>

      {
        notificationSnackbarOpen && (
          <CustomAlert
            open={notificationSnackbarOpen}
            handleSnackBarClose={handleNotificationSnackbarClose}
            severity={notificationSeverity}
            errorMessage={itemMutation.error?.message as string}
          />
        )
      }
    </Stack>
  )
}