import * as React from 'react'
import { Box,Tooltip, TextField,Autocomplete,useMediaQuery, Divider,Snackbar,createFilterOptions, Button,IconButton,Chip,FormControl,InputLabel,OutlinedInput,MenuItem,ListItemText, Typography, Table, TableHead, TableCell, TableBody, TableRow, Grid, Stack, TableContainer, CircularProgress, Fade, Paper, Dialog, DialogTitle, DialogContent } from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import { QueryClient } from '@tanstack/react-query';
import CloseIcon from '@mui/icons-material/Close';
import Select, {SelectChangeEvent} from '@mui/material/Select'
import getArticleInfo from '../../api/Warehouse/item/getItemInfo';
import { useQuery,useMutation } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import {useTheme } from '@mui/material/styles';
import MuiAlert, { AlertProps } from '@mui/material/Alert';
import saveBasicItemInfo from '../../api/Warehouse/item/saveItemBasicInfo';
import getItems from '../../api/Warehouse/item/getItems';
import CustomAlert from '../../components/common/alert';
import updateItem from '../../api/Warehouse/item/updateItem';
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import DeleteIcon from '@mui/icons-material/DeleteOutlineOutlined'
import DoDisturbOnOutlinedIcon from '@mui/icons-material/DoDisturbOnOutlined';
import HighlightOffOutlinedIcon from '@mui/icons-material/HighlightOffOutlined';
import {
 randomId,
} from '@mui/x-data-grid-generator';
import AddIcon from '@mui/icons-material/Add'
import { serialDefValues,timeFactors } from '../../Utils/itemConstants';
import getItemDetail from '../../api/Warehouse/item/getItemDetail';
import { FadingBalls } from 'react-cssfx-loading';
import { useNavigate, useParams } from 'react-router-dom';
import getStores from '../../api/Warehouse/store/getStores';
import { BranchContext } from '../../components/context/branchContext';
import { PaperComponent, StyledTableCell, StyledTableRow, TableTextField } from '../v/documentPrepareForm';
import { drawerStateContext, drawerWidth } from '../root';
import ImageUploader from './imageUploader';
import getOrganizationDef from '../../api/User/getOrganizationDef';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import ConversionForm from './conversionForm';
import getLookups from '../../api/common/getLookups';
import Collapse from '@mui/material/Collapse';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import PriceForm from './priceForm';
const access = JSON.parse(localStorage.getItem('access') as string)
const hasItemValueAccess = access?.find((acc:any)=>acc.description === 'Item Price Tab')
const hasItemBalanceAccess = access?.find((acc:any)=>acc.description === 'Item Stock Balance Tab')
const hasItemStockLevelAccess = access?.find((acc:any)=>acc.description === 'Item Stock Level Tab')
const hasItemUomConversionAccess = access?.find((acc:any)=>acc.description === 'Item Stock Level Tab')
// const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
// const checkedIcon = <CheckBoxIcon fontSize="small" />;
interface InventoryInfo {
  id:string;
  storeCode:string;
  storeName:string;
  balance:string;
  period?:string
}
interface StockLeveRow {
  id:string;
  storeCode:string;
  storeName:string;
  minValue:string;
  maxValue:string;
  eoq:string;
  leadTime:string;
}
interface SerialRow {
  id:string;
  serialCode:string;
  serialDescription:string;
  isMandatory:'true'|'false';
}
export function filterItemData(data:any,itemToFilter:'uom'|'category'){
  if(itemToFilter === 'uom') {
    return data?.lookup_by_type?.filter((obj:any, index:any, self:any) =>
  index === self.findIndex((t:any) => t.description === obj.description))
  }
  return data?.Preference_by_compand_refer?.filter((obj:any, index:any, self:any) =>
  index === self.findIndex((t:any) => t.description === obj.description))
}
const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
  props,
  ref,
) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});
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
  mode:'EDIT'|'CREATE',
  reference : number
}
export default function ItemForm(props:ItemFormProps){
  const {mode,reference} = props
  const {code} = useParams()
  const navigate = useNavigate();
  const {activeBranch} = React.useContext(BranchContext)
  const [enableSerial,setEnableSerial] = React.useState(false)
  const [enableStockLevel,setEnableStockLevel] = React.useState(false)
  const [enableInventoryInfo,setEnableInventoryInfo] = React.useState(false)
  const [enableConversionDef,setEnableConversionDef] = React.useState(false)
  const [openConversionForm,setOpenConversionForm] = React.useState(false)
  const [enablePrice,setEnablePrice] = React.useState(false)
  const [openPriceForm,setOpenPriceForm] = React.useState(false)
  const [branch,setBranch] = React.useState<any>([])
  const [branchInputValue,setBranchInputValue] = React.useState('')
  const [conversionData,setConversionData] = React.useState<any>([])
  const [priceData,setPriceData] = React.useState<any>([])
  const [priceMode,setPriceMode] = React.useState<'EDIT'|'CREATE'>('CREATE')
  const [conversionMode,setConversionMode] = React.useState<'CREATE'|'EDIT'>('CREATE')
  const [conversionToUpdate,setConversionToUpdate] = React.useState();
  const [priceToUpdate,setPriceToUpdate] = React.useState();
  const handleConversionRowClick = (e:React.MouseEvent<HTMLTableRowElement>,dataToUpdate:any)=>{
    if(e.detail===1){
        return;
    }
    setConversionMode('EDIT')
    setOpenConversionForm(true)
    setConversionToUpdate(dataToUpdate)
  }
  const handlePriceRowClick = (e:React.MouseEvent<HTMLTableRowElement>,dataToUpdate:any)=>{
    if(e.detail===1){
        return;
    }
    setPriceMode('EDIT')
    setOpenPriceForm(true)
    setPriceToUpdate(dataToUpdate)
  }
  const handleConversionData = (data:any)=>{
    setConversionData([...conversionData,data])
  }
  const updateConversionData = (data:any)=>{
    const {id} = data
    const indexToUpdate = conversionData?.findIndex((data:any)=>data?.id === id)
    const conversionStateCopy = [...conversionData]
    if(indexToUpdate !== -1) {
      conversionStateCopy?.splice(indexToUpdate,1,data)
    }
    setConversionData(conversionStateCopy)
  }
  const handlePriceData = (data:any)=>{
    setPriceData([...priceData,data])
  }
  const updatePriceData = (data:any)=>{
    const {id} = data
    // console.log(id)
    const indexToUpdate = priceData?.findIndex((data:any)=>data?.id === id)
    const priceStateCopy = [...priceData]
    if(indexToUpdate !== -1) {
      priceStateCopy?.splice(indexToUpdate,1,data)
    }
    setPriceData(priceStateCopy)
  }
  const handleRemoveConversionDef = (id:string)=>{
    setConversionData(conversionData.filter((sc:any)=>sc.id !== id))
  }
  const handleRemovePriceData = (id:string)=>{
    setPriceData(priceData.filter((sc:any)=>sc.id !== id))
  }
  const {data:itemInfo,isFetching:itemInfoLoading,refetch:refetchItemInfo,error} = useQuery({
    queryKey:['item',activeBranch],
    queryFn:()=>getArticleInfo(activeBranch,reference),
    enabled:Boolean(activeBranch)
  })
  const {data:uoms,isFetching: uomLoading} = useQuery({
    queryKey:['units'],
    queryFn:()=>getLookups('Unit of Measurement','CoMP000000003')
})
const {data:priceTypes,isLoading} = useQuery({
  queryKey:['pirce_types'],
  queryFn:()=>getLookups('Price Description','CoMP000000003')
})
  const {data:branches,isFetching:branchesLoading} = useQuery({
    queryKey:['branches'],
    queryFn:()=>getOrganizationDef('LKUP000000491')
  })
  const {data:ItemDetail,isLoading:itemDetailLoading} = useQuery({
    queryKey:['item_detail',code],
    queryFn:()=>getItemDetail(code as string),
    enabled:Boolean(code)
})
const {open:navDrawerOpened} = React.useContext(drawerStateContext)
const [inventoryInfo,setInventoryInfo] = React.useState<InventoryInfo[]>([])
const handleInventoryInfoRowChange = (rowId:string,name:string,value:string)=>{
  const rowsCopy = [...inventoryInfo]
  const rowIndexToUpdate = inventoryInfo?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = inventoryInfo?.find((row)=>row?.id === rowId)
  let updatedRow:any = {}
  if(rowIndexToUpdate !== -1 && rowToUpdate){
   updatedRow = {...rowToUpdate,[name]:value}
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setInventoryInfo(rowsCopy)
  }
 }
const [stockLevelRow,setStockLevelRow] = React.useState<StockLeveRow[]>([])
const handleStockLevelRowChange = (rowId:string,name:string,value:string)=>{
  const rowsCopy = [...stockLevelRow]
  const rowIndexToUpdate = stockLevelRow?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = stockLevelRow?.find((row)=>row?.id === rowId)
  let updatedRow:any = {}
  if(rowIndexToUpdate !== -1 && rowToUpdate){
   updatedRow = {...rowToUpdate,[name]:value}
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setStockLevelRow(rowsCopy)
  }
 }
const [serialDefRows,setSerialDefRows] = React.useState<SerialRow[]>(
[  {
  id:randomId(),
  serialCode:'',
  serialDescription:'',
  isMandatory:'false',
}]
)
const [serialDefinitionValue,setSerialDefinitionValue] = React.useState<any>(null)
const [serialDefinitionInputValue,setSerialDefinitionInputValue] = React.useState('')
const onlyOneItemLeft = serialDefRows?.length === 1
const handleSerialDefRowRemove = (id:string)=>{
if(onlyOneItemLeft){
  return;
}
setSerialDefRows(serialDefRows.filter((row:any)=>row.id !== id))
}
const handleSerialDefAdd = ()=>{
  setSerialDefRows([...serialDefRows,{
    id:randomId(),
    serialCode:'',
    serialDescription:'',
    isMandatory:'false',
  }])
  setSerialDefinitionValue(null)
  setSerialDefinitionInputValue('')
}
const handleSerialRowChange = (rowId:string,name:string,value:string)=>{
  const rowsCopy = [...serialDefRows]
  const rowIndexToUpdate = serialDefRows?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = serialDefRows?.find((row)=>row?.id === rowId)
  let updatedRow:any = {}
  if(rowIndexToUpdate !== -1 && rowToUpdate){
   updatedRow = {...rowToUpdate,[name]:value}
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setSerialDefRows(rowsCopy)
  }
 }
 const setSerialDefDetail = (rowId:string,...rowDetails:{[key:string]:any}[])=>{
  const rowsCopy = [...serialDefRows]
  const rowIndexToUpdate = serialDefRows?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = serialDefRows?.find((row)=>row?.id === rowId)
  let updatedRow:any = rowToUpdate
  if(rowIndexToUpdate !== -1 && rowToUpdate){
    for (const detail of rowDetails){
      updatedRow = {...updatedRow,[detail.name]:detail.value}
    }
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setSerialDefRows(rowsCopy)
  }
 }
 const resetSerialDefRows = (rowId:string,)=>{
  const rowsCopy = [...serialDefRows]
  const rowIndexToUpdate = serialDefRows?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = serialDefRows?.find((row)=>row?.id === rowId)
  let updatedRow:any = {}
  if(rowIndexToUpdate !== -1 && rowToUpdate){
     updatedRow = {
      ...rowToUpdate,
      serialCode:'',
      serialDescription:'',
      isMandatory:'false',
    }
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setSerialDefRows(rowsCopy)
   setSerialDefinitionValue(null)
   setSerialDefinitionInputValue('')
  }
 }
const {data:stores} = useQuery({
  queryFn:()=>getStores(activeBranch),
  queryKey:['store'],
})
const [filteredStores,setFilteredStores] = React.useState([])
const theme = useTheme()
const smallScreen = useMediaQuery(theme.breakpoints.down('sm'))
const [validationErrors,setValidationErros] = React.useState<{name:string,errorDescription:string}[]>([])
const [showValidationErrors,setShowValidationErrors] = React.useState(false)
const errorBoxRef = React.useRef<HTMLDivElement|null>(null)
const [selectedStates,setSelctedStates] = React.useState<string[]>(['OSD000000001'])
const [name,setName] = React.useState('')
const [uom,setUom] = React.useState<any>(null)
const [uomInputValue,setUomInputValue] = React.useState('')
const [tax,setTax] = React.useState<any>(null)
const [taxInputValue,setTaxInputValue] = React.useState('')
const [category,setCategory] = React.useState<any>(null)
const [categoryInputValue,setCategoryInputValue] = React.useState('')
const [factor,setFactor] = React.useState('')
const [beggningCost,setBeggningCost] = React.useState('0')
const handleFactorChange = (e:SelectChangeEvent)=>{
  setFactor(e.target.value as string);
}
const [lifeTime,setLifeTime] = React.useState<string>('')
const [price,setPrice] = React.useState<string>('')
const handleStateChange = (event: SelectChangeEvent<typeof selectedStates>) => {
    const {
      target: { value },
    } = event;
    setSelctedStates(
      typeof value === 'string' ? value.split(',') : value,
    );
  };
  const clearFields = ()=>{
    setUom(null)
    setUomInputValue('')
    setName(''),
    setCategory(null)
    setTax(null)
    setCategoryInputValue('')
    setTaxInputValue('')
    setSelctedStates(['OSD000000001'])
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
    setPriceData([])
    setEnablePrice(false)
    setSerialDefRows(
      [{
      id:randomId(),
      serialCode:'',
      serialDescription:'',
      isMandatory:'false',
    }]
    )
  }
  const mutation = useMutation({
    //networkMode:'always',
    mutationFn:mode === 'EDIT' ? updateItem : saveBasicItemInfo,
    // mutationFn:saveBasicItemInfo,
    onSuccess:()=>{
      setNotficationSeverity('success')
      clearFields()
      queryClient.invalidateQueries({queryKey:['item','items_for_DB','allItems']})
      refetchItemInfo()
      if(mode === 'EDIT') {
        navigate(-1)
      }
    },
    onError:()=>{
      setNotficationSeverity('error')
    },
    onSettled:()=>{
      setNotificationSnackbarOpen(true)
    }
  })
 
  const [itemCode,setItemCode] = React.useState('')
  const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
  const handleNotificationSnackbarClose = ()=>{
    setNotificationSnackbarOpen(false)
  }

    // image upload
    const [selectedImages, setSelectedImages] = React.useState<any>([]);
    const [activeImage,setActiveImage] = React.useState(-1)
    const [primaryImage,setPrimaryImage] =React.useState(-1)
    const openImages = (acceptedImages:any) => {
      const newFiles = acceptedImages.map((file:any,index:number) => {
        return {
          file,
          preview: URL.createObjectURL(file),
        };
      });
      setSelectedImages((prevFiles:any) => [...prevFiles, ...newFiles]);
      setActiveImage(0)
      setPrimaryImage(0)
    };
    // remove selected images
    const removeImage = (index:number) => {
      const updatedFiles = [...selectedImages];
      updatedFiles.splice(index, 1);
      setSelectedImages(updatedFiles);
      if(index !==0){
        setActiveImage(index-1)
      }
      if(index===primaryImage){
        setPrimaryImage(0)
      }
  }
  const handleItemSave = ()=>{
    const factorDescription = timeFactors?.find((f)=>f.value === factor)?.label
    const  formData = new FormData();
    const selectedSerialDefValues = serialDefRows?.filter((serialDefRow) => Boolean(serialDefRow?.serialCode))
    // let itemData:any = {
    //   code:itemCode,
    //   gslType:1,
    //   description:name,
    //   preference:category?.code,
    //   uom:uom?.code,
    //   isActive:true,
    //   tax:tax?.code ,
    //   organizationUnit:activeBranch,
    //   objectStateDefinition:selectedStates,
    //   user:localStorage.getItem('code'),
    //   branch:branch?.map((branch:any)=>branch?.code),
    // }
    formData.append('code',itemCode)
    formData.append('gslType',`${reference}`)
    formData.append('description',name)
    formData.append('preference',category?.code)
    formData.append('uom',uom?.code)
    formData.append('isActive','true')
    formData.append('tax',tax?.code)
    formData.append('organizationUnit',`${activeBranch}`)
    formData.append('objectStateDefinition',JSON.stringify(selectedStates))
    formData.append('user',localStorage.getItem('code') as string)
    formData.append('branch',JSON.stringify(branch?.map((branch:any)=>branch?.code)))
    if(selectedImages?.length > 0){
      selectedImages?.forEach((image:any,index:number)=>{
        formData.append('image',image?.file)
      })
      // formData.append('image',selectedImages?.map((image:any)=>image?.file))
      // formData.append('imageRemark',selectedImages?.map((image:any,index:number)=>image?.file))
    }
    if(Array.isArray(priceData) && priceData?.length>0){
      formData.append('value',JSON.stringify( 
      priceData?.map((price:any)=>(
        {
          value:price?.value,
          isDefault:price?.isDefault,
          currency:'Curr000000001',
          priority:1,
          description:price?.priceType?.code,
          remark:'4loop price',
        }
      ))
    ))
    }
    if(lifeTime&&factor){
      formData.append('life_time',JSON.stringify({
        description:factorDescription,
        factor,
        value:Number(lifeTime)
      }))
    }
    if(selectedSerialDefValues?.length > 0){
      formData.append('serial_definition',JSON.stringify(selectedSerialDefValues.map((row)=>(
        {
          description:row.serialCode,
          isMandantory:row.isMandatory === 'true' ? true : false
        }
      ))))
    }
    if(stockLevelRow?.length > 0) {
      const stockLevels = stockLevelRow?.filter((row)=>Number(row.maxValue) > 0 || Number(row.minValue) > 0)
      formData.append('stock',JSON.stringify( stockLevels?.map((stockLevel)=>({
        economicOrderQty:Number(stockLevel.eoq),
        leadTime:Number(stockLevel.leadTime),
        maxLevel:Number(stockLevel.maxValue),
        minLevel:Number(stockLevel.minValue),
        remark:"",
        store:stockLevel.storeCode
        }))))
    }
    if(inventoryInfo?.length > 0) {
      const beginningValue = inventoryInfo?.filter((info)=>Number(info?.balance) > 0)
      formData.append('beginning',JSON.stringify(
        beginningValue?.map((beg)=>({
          store:beg.storeCode,
          quantity:Number(beg.balance),
          period:beg?.period ? beg?.period : new Date().toISOString(),
          value:beggningCost,
        }))
      ))
    }
    if(conversionData?.length > 0){
      formData.append('conversion_data',JSON.stringify(
        conversionData?.map((data:any)=>({
          fromUom:data?.fromUnit?.code, 
          fromQty:data?.fromQty,
          toUom:data?.toUnit?.code, 
          toQty:data?.toQty,
          index:data?.index
        }))
      ))
    }
    mutation.mutate(formData)
  }
 
  React.useEffect(()=>{
    if(ItemDetail && mode === 'EDIT'){
      const itemBasicInfo = ItemDetail?.article_info
      const providedCode = itemBasicInfo?.code
      const providedName = itemBasicInfo?.name
      const providedUom = uoms?.find((uom:any)=>uom?.code === itemBasicInfo?.uom)
      const providedCategory = itemInfo?.Preference_by_compand_refer?.find((cat:any)=>cat?.code === itemBasicInfo?.preference)
      const providedDefaultValue = ItemDetail?.value?.find((value:any)=>value?.isDefault)?.priceValue
      const providedStates = ItemDetail?.object_state?.map((os:any)=>os?.objectStateDefinition)
      const providedTax = itemInfo?.tax_by_catagory?.find((tax:any)=>tax?.code === itemBasicInfo?.taxCode)
      const providedBranchCodes = ItemDetail?.org?.map((o:any)=>o?.organizationUnitDefinition)
      const providedBranches = branches?.filter((branch:any)=>providedBranchCodes?.includes(branch?.code))
      const providedUomConversions = ItemDetail?.conversion_definition
      const providedStockLevels = ItemDetail?.stock_level
      const providedSerialDefs = ItemDetail?.serial_definition
      const providedTimeFactor = ItemDetail?.life_time?.at(0)
      const providedPriceValues = ItemDetail?.value
      const providedBeggningBalance = ItemDetail?.beginning_balance
      const providedBeggningCost = ItemDetail?.beginning_cost
      if(providedCode){
        setItemCode(providedCode)
      }
      if(providedName){
        setName(providedName)
      }
      if(providedUom){
        setUom(providedUom)
      }
      if(providedStates){
        setSelctedStates(providedStates)
      }
      if(providedTax){
        setTax(providedTax)
      }
      if(providedCategory){
        setCategory(providedCategory)
      }
      if(providedBranches){
        setBranch(providedBranches)
      }
      if(providedDefaultValue){
        setPrice(providedDefaultValue)
      }
      if(Array.isArray(providedPriceValues) && providedPriceValues?.length>0){
        const priceData = providedPriceValues?.map((price:any)=>{
          const priceType = priceTypes?.find((type:any)=>type?.code === price?.description)
          return {
            id:price?.id ? price?.id : randomId(),
            value:price?.priceValue,
            isDefault:price?.isDefault,
            currency:price?.currency,
            priority:price?.priority,
            priceType
          }
        })
        setEnablePrice(true);
        setPriceData(priceData)
      }
      if( Array.isArray(providedUomConversions) && providedUomConversions?.length>0 ) {
        const conversionData = providedUomConversions?.map((conversion:any,index:number)=>{
          const fromUnit = uoms?.find((uom:any)=>uom?.code === conversion?.fromUOM)
          const toUnit = uoms?.find((uom:any)=>uom?.code === conversion?.toUOM)
          return {
            id:conversion?.id,
            index:conversion?.index,
            fromUnit,
            toUnit,
            fromQty:conversion?.fromQty,
            toQty:conversion?.toQty
          }
        })
        setEnableConversionDef(true)
        setConversionData(conversionData)
      }
    if(Array.isArray(providedStockLevels) && providedStockLevels?.length > 0) {
      setStockLevelRow(providedStockLevels?.map((stockLevel:any)=>(
        {
          id:randomId(),
          storeCode:stockLevel?.orgCode,
          storeName:stockLevel?.description,
          minValue:stockLevel?.minLevel,
          maxValue:stockLevel?.maxLevel,
          eoq:stockLevel?.economicOrderQty,
          leadTime:stockLevel?.leadTime
        }
      )))
      setEnableStockLevel(true)
    }
    if(Array.isArray(providedBeggningBalance) && providedBeggningBalance?.length > 0) {
      setInventoryInfo(providedBeggningBalance?.map((beggning:any)=>(
        {
          id:randomId(),
          storeCode:beggning?.store,
          storeName:beggning?.description,
          balance:beggning?.quantity,
          period:beggning?.period
        }
      )))
      setEnableInventoryInfo(true)
    }
    if(providedBeggningCost?.value){
      setBeggningCost(providedBeggningCost?.value)
    }
    if(Array.isArray(providedSerialDefs) && providedSerialDefs?.length > 0){
     setSerialDefRows(providedSerialDefs?.map((sDef:any)=>{
       return {
        id:sDef?.id as string ,
        serialCode:sDef?.description as string,
        serialDescription:serialDefValues?.find((value)=>value?.value === sDef?.description)?.label as string,
        isMandatory:sDef?.isMandantory ? 'true' :'false'
     }
     })) 
     setEnableSerial(true)
    }
    if(providedTimeFactor){
      setLifeTime(providedTimeFactor?.value)
      setFactor(providedTimeFactor?.factor)
    }
    }
  },[ItemDetail,mode,itemInfo,branches,uom])

  React.useEffect(()=>{
    if(Array.isArray(stores) && stores.length>0 ){
      // const filteredStores = stores?.filter((store:any)=>store?.parentId === activeBranch)
      if(mode === 'CREATE' || ItemDetail?.beginning_balance?.length === 0){
        setInventoryInfo(stores?.map((store:any)=>(
          {
            id:randomId(),
            storeCode:store?.code,
            storeName:store?.description,
            balance:'0',
          }
        )))
      }
     if(mode === 'CREATE'){
      setStockLevelRow(stores?.map((store:any)=>(
        {
          id:randomId(),
          storeCode:store?.code,
          storeName:store?.description,
          minValue:'0',
          maxValue:'0',
          eoq:'0',
          leadTime:'0',
        }
      )))
     }
    }
  },[stores,mode,ItemDetail])
  React.useEffect(()=>{
  const providedCode = itemInfo?.new_article_code
  if(mode === 'CREATE'){
    setItemCode(providedCode)
  }
  },[itemInfo])
  React.useEffect(()=>{
    if(uom === null) {
      setConversionData([])
    }
  },[uom])
  React.useEffect(()=>{
    if(Array.isArray(uoms) && uoms.length > 0) {
      const defaultUom = uoms.find((uom:any)=>uom.isDefault)
      if(defaultUom){
        setUom(defaultUom)
      }
    }
  },[uoms])
  React.useEffect(()=>{
    if(Array.isArray(uoms) && uoms.length > 0) {
      const defaultUom = uoms.find((uom:any)=>uom.isDefault)
      if(defaultUom){
        setUom(defaultUom)
      }
    }
  },[uoms])
  React.useEffect(()=>{
    if(Array.isArray(itemInfo?.tax_by_catagory) && itemInfo?.tax_by_catagory?.length > 0) {
      const vat = itemInfo?.tax_by_catagory?.find((tax:any)=>tax?.code === 1)
      if(vat){
        setTax(vat)
      }
    }
  },[itemInfo])
  React.useEffect(()=>{
    if(Array.isArray(branches) && branches?.length > 0) {
      const selectedBranch = branches?.find((branch:any)=>branch?.code === activeBranch)
      if(selectedBranch){
        setBranch([...branch,selectedBranch])
      }
    }
  },[branches,activeBranch])
    return (
       <>
       
       <Box
        sx={{
          display:'flex',
          flexDirection:'column',
        }}
        >
          {
            itemInfoLoading || itemDetailLoading || uomLoading || branchesLoading ? (
              
                <Box
                sx={{
                  alignSelf:'center',
                  mt:1,
                }}
                >
                <FadingBalls color='black' />
                </Box>
            ):
            (
              <Box
              sx={{
                display:'flex',
                flexDirection:'column',
                height:`calc(100vh - 140px)`,
                overflowY:'auto',
                
              }}
              >
          <Box 
          sx={
            {display:'flex',
            alignItems:'center',
            justifyContent:'space-between',
            p:1,
            }}>
                <Typography variant="h6" fontWeight={'bold'}>
                  {
                
                  mode ==='EDIT' ?  `Edit ${reference === 1 ? 'Item' : 'Product'}` :  `New ${reference === 1 ? 'Item' : 'Product'}`
                  }
                </Typography>
                <IconButton
                onClick={()=>{
                  navigate(-1)
                }}
                >
                  <CloseIcon/>
                </IconButton>
        </Box>
         {
          error ? (
            <>
            <Divider/>
              <Box
              sx={{alignSelf:'center',mt:1}}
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
              validationErrors.length>0&&showValidationErrors&&(
                <>
             <Divider/>
          <Box
          
          sx={{
            p:1,
            pl:2,
            background:'#feedee',
            borderRadius:'8px',
            m:1,
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between'
          }}
          >
         <Stack spacing={.5}>
            {
              validationErrors?.map((validationError)=>(
                <Typography key={validationError.name} variant='body2'>
                <strong>&bull;</strong>  {validationError.errorDescription}
              </Typography>
              ))
            }
         </Stack>
         <IconButton
         onClick={()=>{
          setShowValidationErrors(false)
         }}
         >
          <CloseIcon fontSize='small' color='error'/>
         </IconButton>
          </Box>
             </>
              )
             }
            </div>
            <Grid
            container
            spacing={1}
            columnSpacing={8}
            sx={{
              p:2,
              backgroundColor:'#f9f9fb',
              pt:1,
              
            }}
            >
              <Grid
              item
              xs={12}
              sm={6}
              >
               {/* basic info area */}
               <Box
                sx={{
                  display:'flex',
                  flexDirection:'column',
                  gap:1,
                }}
               >
                <Stack
                spacing={.5}
                >
                   <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                      Code
                    </Typography>
                    <TextField 
                           
                           InputProps={{readOnly:true}}
                          value={itemCode}
                          onChange={(e)=>setItemCode(e.target.value)}
                          
                          />
                </Stack>
                <Stack
                spacing={.5}
                >
                   <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                      Name
                    </Typography>
                    <TextField 
                           fullWidth
                           value={name}
                           onChange={(e)=>setName(e.target.value)}
                           
                           />
                </Stack>
                <Stack
                spacing={.5}
                >
                   <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                      Unit
                    </Typography>
                    <Autocomplete
                          loading={uomLoading}
                          value={uom}
                          onChange={(event: any, newValue: any) => {
                            setUom(newValue);
                          }}
                          inputValue={uomInputValue}
                          onInputChange={(event, newInputValue) => {
                            setUomInputValue(newInputValue);
                          }}
                          options={uoms ? uoms:[]}
                          isOptionEqualToValue={(option,value)=> option.code === value.code}
                          getOptionLabel={(option:any)=>option?.description}
                          renderInput={(params) => <TextField {...params} />}
                          renderOption={(props, option, { inputValue })=>{
                          const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                          const descriptionParts = parse(option.description, descriptionMatches);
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
                </Stack>
                <Stack
                spacing={.5}
                >
                   <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                      Category
                    </Typography>
                    <Autocomplete
                          options={itemInfo?
                            filterItemData(itemInfo,'category'):[]}
                          value={category}
                          onChange={(event: any, newValue: any) => {
                            setCategory(newValue);
                          }}
                          inputValue={categoryInputValue}
                          onInputChange={(event, newInputValue) => {
                            setCategoryInputValue(newInputValue);
                          }}
                          renderInput={(params) => <TextField {...params}/>}
                          getOptionLabel={(option:any)=>option?.description}
                          renderOption={(props, option, { inputValue })=>{
                            const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                            const descriptionParts = parse(option.description, descriptionMatches);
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
                </Stack>
                <Stack
                spacing={.5}
                >
                   <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                      State
                    </Typography>
                    <FormControl fullWidth>
                              <Select
                                labelId='statelabel'
                                multiple
                                onChange={handleStateChange}
                                input={<OutlinedInput/>}
                                renderValue={(selected) => (
                                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                    {selected.map((value) => {
                                      const selectedOne = itemInfo?.object_state_dfn_by_type?.find((os:any)=>os.code === value)
                                      // console.log(selectedOne)
                                          return (
                                              <Chip sx={{color:`${selectedOne?.color}`}} key={selectedOne?.id} label={selectedOne?.description} />
                                          )
                                    }
                                      
                                    )}
                                  </Box>
                                )}
                                 MenuProps={MenuProps}
                                 value={selectedStates}
                          >
                               {itemInfo?.object_state_dfn_by_type?.map((state:any) => (
                                  <MenuItem key={state.code} value={state.code}>
                                 <Checkbox checked={selectedStates.indexOf(state.code) > -1} />
                                  <ListItemText sx={{color:`${state.color?.toLowerCase()}`}} primary={state?.description} />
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
                  <Autocomplete
                    multiple
                    loading={branchesLoading}
                    disableCloseOnSelect
                    value={branch}
                    onChange={(event: any, newValue: any) => {
                    setBranch(newValue);
                    }}
                    inputValue={branchInputValue}
                    onInputChange={(event, newInputValue) => {
                    setBranchInputValue(newInputValue);
                    }}
                    options={branches?branches:[]}
                    getOptionLabel={(option:any)=>option?.description}
                    renderInput={(params) => <TextField {...params} size='small' />}
                    renderOption={(props, option, { inputValue,selected })=>{
                    const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                    const descriptionParts = parse(option.description, descriptionMatches);
                    return (

                    <Box component='li' sx={{display:"flex"}} {...props} >
                      {/* <Checkbox
                      icon={icon}
                      checkedIcon={checkedIcon}
                      style={{ marginRight: 8 }}
                      checked={selected}
                    /> */}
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
                </Stack>
                <Stack
                spacing={.5}
                >
                   <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                      Tax
                    </Typography>
                    <Autocomplete
                          options={itemInfo?itemInfo?.tax_by_catagory:[]}
                          value={tax}
                          onChange={(event: any, newValue: any) => {
                            setTax(newValue)
                          }}
                          inputValue={taxInputValue}
                          onInputChange={(event, newInputValue) => {
                            setTaxInputValue(newInputValue);
                          }}
                          renderInput={(params) => <TextField {...params}/>}
                          getOptionLabel={(option:any)=>option?.description}
                          renderOption={(props, option, { inputValue })=>{
                            const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                            const descriptionParts = parse(option.description, descriptionMatches);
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
              primaryImage={primaryImage}
              setPrimaryImage={setPrimaryImage}
              removeImage={removeImage}
              />
              </Grid>
              <Grid
               item
               xs={12}
               sm={2}
              >

              </Grid>
            </Grid>
             <Divider/>
             {
              hasItemValueAccess && (
                <Box
                sx={{
                 p:1,
                 display:'flex',
                 flexDirection:'column',
                 gap:1,
                 ml:2
               }}
               >
   
                <Stack
                direction={'row'}
                alignItems={'center'}
                justifyContent={'space-between'}
                sx={{
                width:350
                }}
                >
                 <Typography variant='body1'>
                   Set Price Values for this item
                 </Typography>
                 <IconButton
               aria-label="expand row"
               // size="small"
               onClick={() => setEnablePrice(!enablePrice)}
             >
               {enablePrice ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
             </IconButton>
                </Stack>
                <Collapse in={enablePrice} timeout="auto" unmountOnExit>
                  <Grid
                     container
                     spacing={1}
                     >
                     <Grid
                     item
                     xs={12}
                     sm={7}
                     >
                     <Stack
                     spacing={1}
                     >
                        <TableContainer>
                       <Table
                       size='small'
                       >
                         <TableHead>
                           <TableRow>
                             <TableCell>
                               #
                             </TableCell>
                             <TableCell>
                               Description
                             </TableCell>
                             <TableCell>
                               Value
                             </TableCell>
                             <TableCell>
                               Is Default
                             </TableCell>
                             <TableCell/>
                           </TableRow>
                         </TableHead>
                         <TableBody>
                            {
                             priceData?.map((data:any,index:number)=>(
                               <TableRow
                                onClick = {(e)=>handlePriceRowClick(e,data)}
                                key={data?.id}
                               >
                                 <TableCell>
                                 {
                                     index+1
                                   }
                                 </TableCell>
                                 <TableCell>
                                   {
                                     data?.priceType?.description
                                   }
                                 </TableCell>
                                 <TableCell>
                                   {
                                     data?.value
                                   }
                                 </TableCell>
                                 <TableCell>
                                   {
                                     data?.isDefault ? (
                                       <CheckBoxIcon fontSize='small' color='success'/>
                                     ):
                                     <CloseIcon fontSize='small' color="error"/>
                                   }
                                 </TableCell>
                                   <TableCell>
                                   <IconButton
                                   size='small'
                                   onClick={()=>{
                                     handleRemovePriceData(data?.id)
                                   }}
                                   >
                                     <CloseIcon
                                     fontSize='small'
                                     color='error'
                                     />
                                   </IconButton>
                                 </TableCell>
                               </TableRow>
                             ))
                            }
                         </TableBody>
                       </Table>
                     </TableContainer>
                     <Button
                     size='small'
                     sx={{
                       alignSelf:'flex-end'
                     }}
                     onClick={()=>{
                       setOpenPriceForm(true)
                       setPriceToUpdate(undefined)
                       setPriceMode('CREATE')
                     }}
                     >
                       Add
                     </Button>
                     </Stack>
                     </Grid>
                     </Grid>
                </Collapse>
               </Box>
              )
             }
            <Divider/>
              {
                hasItemUomConversionAccess && (
                   <Box
             sx={{
              p:1,
              display:'flex',
              flexDirection:'column',
              gap:1,
              ml:2
            }}
            >

             <Stack
             direction={'row'}
             alignItems={'center'}
             justifyContent={'space-between'}
             sx={{
             width:350
             }}
             >
              <Typography variant='body1'>
                Enable UOM conversion for this item
              </Typography>
              <IconButton
            aria-label="expand row"
            // size="small"
            onClick={() => setEnableConversionDef(!enableConversionDef)}
          >
            {enableConversionDef ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
             </Stack>
             <Collapse in={enableConversionDef} timeout="auto" unmountOnExit>
               <Grid
                  container
                  spacing={1}
                  >
                  <Grid
                  item
                  xs={12}
                  sm={7}
                  >
                  <Stack
                  spacing={1}
                  >
                     <TableContainer>
                    <Table
                    size='small'
                    >
                      <TableHead>
                        <TableRow>
                          <TableCell>
                            Index
                          </TableCell>
                          <TableCell>
                            From Unit
                          </TableCell>
                          <TableCell>
                            From Qty
                          </TableCell>
                          <TableCell>
                            To Qty
                          </TableCell>
                          <TableCell>
                            To Unit
                          </TableCell>
                          <TableCell/>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                         {
                          conversionData?.map((data:any)=>(
                            <TableRow
                             onClick = {(e)=>handleConversionRowClick(e,data)}
                            >
                              <TableCell>
                              {
                                  data?.index
                                }
                              </TableCell>
                              <TableCell>
                                {
                                  data?.fromUnit?.description
                                }
                              </TableCell>
                              <TableCell>
                                {
                                  1
                                }
                              </TableCell>
                              <TableCell>
                                {
                                  data?.toQty
                                }
                              </TableCell>
                              <TableCell>
                                {
                                  data?.toUnit?.description
                                }
                              </TableCell>
                             {
                              mode==='CREATE' && (
                                <TableCell>
                                <IconButton
                                size='small'
                                onClick={()=>{
                                  handleRemoveConversionDef(data?.id)
                                }}
                                >
                                  <CloseIcon
                                  fontSize='small'
                                  color='error'
                                  />
                                </IconButton>
                              </TableCell>
                              )
                             }
                            </TableRow>
                          ))
                         }
                      </TableBody>
                    </Table>
                  </TableContainer>
                  <Button
                  size='small'
                  sx={{
                    alignSelf:'flex-end'
                  }}
                  onClick={()=>{
                    setOpenConversionForm(true)
                    setConversionToUpdate(undefined)
                    setConversionMode('CREATE')
                  }}
                  disabled={!uom}
                  >
                    Add
                  </Button>
                  </Stack>
                  </Grid>
                  </Grid>
             </Collapse>
            </Box>
                )
              }
            <Divider/>
            {
              hasItemBalanceAccess && (
                <Box
                sx={{
                  p:1,
                  display:'flex',
                  flexDirection:'column',
                  gap:1,
                  ml:2
                }}
                >
                
                  <Stack
                 direction={'row'}
                 alignItems={'center'}
                 justifyContent={'space-between'}
                 sx={{
                 width:350
                 }}
                 >
                  <Typography variant='body1'>
                    Add stock beginnings for this item
                  </Typography>
                  <IconButton
                aria-label="expand row"
                // size="small"
                onClick={() => setEnableInventoryInfo(!enableInventoryInfo)}
              >
                {enableInventoryInfo ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
              </IconButton>
                 </Stack>
                  <Collapse in={enableInventoryInfo} timeout="auto" unmountOnExit>
                  <Grid
                      container
                      spacing={1}
                      columnSpacing={4}
                       sx={
                         {
                          
                           background:'white'
                         }
                       }
                       > 
                      <Grid
                       item
                       xs={12}
                       sm={7}
                       >
                          <TableContainer>
                 <Table size="small">
                   <TableHead>
                     <StyledTableRow>
                       <StyledTableCell
                       >
                         Store 
                       </StyledTableCell>
                       <StyledTableCell
                       >
                         Beginning Balance
                       </StyledTableCell>
                     </StyledTableRow>
                   </TableHead>
                   <TableBody>
                     {
                       inventoryInfo?.map((info)=>(
                       <StyledTableRow key={info?.id}>
                       <StyledTableCell>
                       <TableTextField
                         name={`storeName`}
                         sx={{
                           // ml:'41px',
                           mt:.5,
                           flexGrow:1
                         }}
                         defaultValue={info.storeName}
                         InputProps={{readOnly:true}}
                         />
                       </StyledTableCell>
                     
                     
                       <StyledTableCell align="center">
                       <TableTextField 
                           name={`balance`}
                           onChange={(e)=>{
                             handleInventoryInfoRowChange(info.id,'balance',e.target.value)
                           }}
                           value={info?.balance}
                           type="number"
                           inputProps={{
                             min:0
                           }} 
                           
                            />
                       </StyledTableCell>
                     </StyledTableRow>
                       ))
                     }
                   </TableBody>
                 </Table>
                       </TableContainer>
                       </Grid>   
                       <Grid
                      item
                      xs={12}
                      sm={5}
                      >
                       <Stack
                       spacing={1}
                       >
                             <Stack
                       spacing={.5}
                       >
                          <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                          Beginning Cost
                           </Typography>
                          <TextField
                          value={beggningCost}
                          onChange={(e)=>setBeggningCost(e.target.value)}
                          />
                       </Stack>
                      
                       </Stack>
                      
                      </Grid>           
                      </Grid>
                  </Collapse>
                </Box>
              )
            }
            <Divider/>
             {
              hasItemStockLevelAccess && (
                <Box
                sx={{
                  p:1,
                  display:'flex',
                  flexDirection:'column',
                  gap:1,
                  ml:2,
                }}
                >
                  <Stack
                 direction={'row'}
                 alignItems={'center'}
                 justifyContent={'space-between'}
                 sx={{
                 width:350
                 }}
    
                 >
                  <Typography variant='body1'>
                    Set Stock levels for this item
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
                 <Grid
                      container
                      spacing={1}
                      columnSpacing={4}
                       sx={
                         {
                          
                           background:'white'
                         }
                       }
                       > 
                      <Grid
                       item
                       xs={12}
                       sm={8}
                       >
                  <TableContainer>
                 <Table size="small">
                   <TableHead>
                     <StyledTableRow>
                       <StyledTableCell
                       >
                         Store 
                       </StyledTableCell>
                       <StyledTableCell
                       >
                         Min Value
                       </StyledTableCell>
                       <StyledTableCell
                       >
                         Max Value
                       </StyledTableCell>
                       <StyledTableCell
                       >
                         EOQ
                       </StyledTableCell>
                       <StyledTableCell
                       >
                         Lead time
                       </StyledTableCell>
                     </StyledTableRow>
                   </TableHead>
                   <TableBody>
                     {
                       stockLevelRow?.map((stockLevel)=>(
                       <StyledTableRow key={stockLevel?.id}>
                       <StyledTableCell>
                       <TableTextField
                         name={`storeName`}
                         sx={{
                           // ml:'41px',
                           mt:.5,
                           flexGrow:1
                         }}
                         defaultValue={stockLevel.storeName}
                         InputProps={{readOnly:true}}
                         />
                       </StyledTableCell>
                     
                     
                       <StyledTableCell align="center">
                       <TableTextField 
                           name={`minValue`}
                           onChange={(e)=>{
                             handleStockLevelRowChange(stockLevel.id,'minValue',e.target.value)
                           }}
                           value={stockLevel?.minValue}
                           type="number"
                           inputProps={{
                             min:0
                           }} 
                           
                            />
                       </StyledTableCell>
                       <StyledTableCell align="center">
                       <TableTextField 
                           name={`maxValue`}
                           onChange={(e)=>{
                            handleStockLevelRowChange(stockLevel.id,'maxValue',e.target.value)
                          }}
                           value={stockLevel?.maxValue}
                           type="number"
                           inputProps={{
                             min:0
                           }} 
                           
                            />
                       </StyledTableCell>
                       <StyledTableCell align="center">
                       <TableTextField 
                           name={`eoq`}
                           onChange={(e)=>{
                            handleStockLevelRowChange(stockLevel.id,'eoq',e.target.value)
                          }}
                           value={stockLevel?.eoq}
                           type="number"
                           inputProps={{
                             min:0
                           }} 
                           
                            />
                       </StyledTableCell>
                       <StyledTableCell align="center">
                       <TableTextField 
                           name={`leadTime`}
                           onChange={(e)=>{
                            handleStockLevelRowChange(stockLevel.id,'leadTime',e.target.value)
                          }}
                           value={stockLevel?.leadTime}
                           type="number"
                           inputProps={{
                             min:0
                           }} 
                           
                            />
                       </StyledTableCell>
                     </StyledTableRow>
                       ))
                     }
                   </TableBody>
                 </Table>
                       </TableContainer>
                       </Grid>   
                           
                      </Grid>
                 </Collapse>
                </Box>
              )
             }
            <Divider/>
            <Box
            sx={{
              p:1,
              display:'flex',
              flexDirection:'column',
              ml:2
            }}
            >
           
             <Stack
             direction={'row'}
             alignItems={'center'}
             justifyContent={'space-between'}
             sx={{
             width:350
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
               <Grid
                  container
                  spacing={1}
                  columnSpacing={4}
                   sx={
                     {
                       background:'white',
                       p:1,
                       // width:'80%'
                     }
                   }
                   >
                   <Grid
                  item
                  xs={12}
                  sm={6}
                  >
                   <Stack
                   spacing={1}
                   >
                      <TableContainer>
             <Table size="small">
               <TableHead>
                 <StyledTableRow>
                   <StyledTableCell
                   sx={{width:'50%'}}
                   >
                     Description
                   </StyledTableCell>
                   <StyledTableCell
                   sx={{width:'50%'}}
   
                   >
                     Is Mandatory
                   </StyledTableCell>
                   <TableCell/>
                 </StyledTableRow>
               </TableHead>
               <TableBody>
                 {
                   serialDefRows?.map((row)=>(
                   <StyledTableRow key={row?.id}>
                   <StyledTableCell>
                     {
                      row?.serialCode ? 
                        ( 
                          <TextField
                          name={`serialDescription`}
                          sx={{
                            // ml:'41px',
                            mt:.5,
                            // flexGrow:1
                          }}
                          defaultValue={row.serialDescription}
                          InputProps={{readOnly:true}}
                          />
                        ):
                        (
                          <Autocomplete
                          sx={{width:'100%'}}
                          options={serialDefValues}
                          renderInput={(params) => <TableTextField {...params} placeholder="click here to select serial types"/>}
                          value={serialDefinitionValue}
                          inputValue={serialDefinitionInputValue}
                          isOptionEqualToValue={(option,value)=>option?.value === value?.value}
                          onInputChange={(event, newInputValue) => {
                           setSerialDefinitionInputValue(newInputValue);
                         }}
                          onChange={(e,newValue:any)=>{
                          setSerialDefinitionValue({...newValue,rowId:row.id})
                          setSerialDefDetail(
                           row?.id,
                           {
                            name:'serialCode', 
                            value:newValue?.value,
                           },
                           {
                            name:'serialDescription',
                            value:newValue?.label,
                           }
                          )
                          }}
                        />
                        )
                     }
                   </StyledTableCell>
                   <StyledTableCell >
                     <TableTextField
                     name='isMandatory'
                     fullWidth
                     select
                     value={row?.isMandatory}
                     id="serail_mandatory"
                     onChange ={(e)=>{
                      handleSerialRowChange(row.id,'isMandatory',e.target.value)
                    }}
                     >
                     <MenuItem value={'true'}>True</MenuItem>
                     <MenuItem value={'false'}>False</MenuItem>
                     </TableTextField>
                   </StyledTableCell>
                   <TableCell>
                   <Stack spacing={.5} direction={'row'} alignItems={'center'}>
                    <Tooltip
                    title={onlyOneItemLeft?"":"Remove"}
                    arrow={false}
                    placement="right-end"
                    >
                    <IconButton
                    onClick={()=>{
                     handleSerialDefRowRemove(row?.id)
                    }}
                    >
                       <DoDisturbOnOutlinedIcon sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                     </IconButton>
                    </Tooltip>
                    <Tooltip
                    title={"Clear"}
                    arrow={false}
                    placement="right-end"
                    >
                    <IconButton
                    onClick={()=>{
                     resetSerialDefRows(row?.id)
                    }}
                    >
                       <HighlightOffOutlinedIcon sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                     </IconButton>
                    </Tooltip>
                    </Stack>
                   </TableCell>
                 </StyledTableRow>
                   ))
                 }
               </TableBody>
             </Table>
                     </TableContainer>   
                     <Button
                     size='small'
                     sx={{
                       display:'flex',
                       alignItems:'center',
                       gap:.5,
                       alignSelf:'flex-end'
                     }}
                     onClick={handleSerialDefAdd}
                     >
                       <AddIcon fontSize='small'/>
                       <Typography
                       variant='body2'
                       >
                         Add
                       </Typography>
                     </Button>
                   </Stack>
                   </Grid>  
                  <Grid
                  item
                  xs={12}
                  sm={6}
                  >
                   {
                    serialDefRows?.filter((sDef)=>Boolean(sDef?.serialCode))?.length > 0 && (
                      <Stack
                  spacing={1}
                  direction={'row'}
                  alignItems={'center'}
                  >
                  <Stack
                   spacing={.5}
                   sx={{width:'100%'}}
                   >
                      <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                         Life time
                       </Typography>
                       <TextField 
                             
                              value={lifeTime}
                              onChange={(e)=>{
                               const value = e.target.value
                               const sanitizedValue = value.replace(/[^0-9.]/g, '');
                               setLifeTime(sanitizedValue)
                              }}
                              />
                   </Stack>
                   <Stack
                   spacing={.5}
                   width={'100%'}
                   >
                      <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                         Time factor
                       </Typography>
                       <FormControl>
                                 <Select
                                   labelId='factorlabel'
                                   onChange={handleFactorChange}
                                   input={<OutlinedInput label="Time Factor" />}
                                    MenuProps={MenuProps}
                                    value={factor}
                             >
                                  {
                                  timeFactors.map((factor) => (
                                     <MenuItem key={factor.value} value={factor.value}>
                                       {
                                         factor.label
                                       }
                                     </MenuItem>
                                 ))}
                             </Select>
                             </FormControl>
                   </Stack>
                  </Stack>
                    )
                   }
                  </Grid>   
                          
                  </Grid>
             </Collapse>
            </Box>
           </>
          )
         }
              </Box>
            )
          }
        </Box>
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
              left: navDrawerOpened?drawerWidth:`calc(${theme.spacing(7)} + 1px)`,
              right: 0,
              m: 0,
              p: 2,
              borderWidth: 0,
              borderTopWidth: 1,
              height:80,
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
                onClick={handleItemSave}
                sx={{display:'flex',alignItems:'center',gap:.5}}
                >
                  <Typography variant='body2'>
                    {
                      mutation.isPending?'Saving':'Save'
                    }
                  </Typography>
                  {
                    mutation.isPending && (<CircularProgress  size={'1rem'} color='inherit'/>)
                  }
                </Button>
              
                <Button
                sx={{
                  color:'black'
                }}
                variant="text" size="small" 
                onClick={()=>navigate(-1)}
                >
                  Cancel
                </Button>
              </Stack>
             
            </Stack>
          </Paper>
        </Fade>
      </TrapFocus>
      { 
         notificationSnackbarOpen&&(
          <CustomAlert
          open={notificationSnackbarOpen}
          handleSnackBarClose = {handleNotificationSnackbarClose}
          severity={notificationSeverity}
          errorMessage={mutation.error?.message as string}
          />
         ) 
      }
      {
        <Dialog
               
        aria-labelledby="draggable-modal"
       //  style={{cursor:'move'}}
        onClose={()=>setOpenConversionForm(false)}
        open={openConversionForm}
        PaperComponent={PaperComponent}
        >
         <DialogTitle style={{ cursor: 'move' }} id='draggable-modal'>
   
    </DialogTitle>
           <DialogContent>
           <ConversionForm 
           closeForm={()=>setOpenConversionForm(false)}
           handleSave={conversionMode==='CREATE' ? handleConversionData : updateConversionData}
           conversionData={conversionData}
           defaultUnit={uom}
           mode={conversionMode}
           dataToUpdate={conversionMode==='EDIT' ? conversionToUpdate : undefined}
           />
           </DialogContent>
       </Dialog>
      }
        {
        <Dialog
               
        aria-labelledby="draggable-modal"
       //  style={{cursor:'move'}}
        onClose={()=>setOpenPriceForm(false)}
        open={openPriceForm}
        PaperComponent={PaperComponent}
        >
         <DialogTitle style={{ cursor: 'move' }} id='draggable-modal'>
   
    </DialogTitle>
           <DialogContent>
           <PriceForm 
           closeForm={()=>setOpenPriceForm(false)}
           handleSave={priceMode==='CREATE' ? handlePriceData : updatePriceData}
           priceData={priceData}
           mode={priceMode}
           dataToUpdate={priceMode==='EDIT' ? priceToUpdate : undefined}
           />
           </DialogContent>
       </Dialog>
      }
        </>
    )
}