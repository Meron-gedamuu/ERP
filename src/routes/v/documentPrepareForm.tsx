import {useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { Autocomplete, Typography, createFilterOptions, IconButton, Tooltip, DialogTitle, Fade,Divider, Skeleton, CircularProgress, Drawer, Modal, ButtonGroup, Menu, MenuItem} from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import SettingsIcon from '@mui/icons-material/Settings';
import PreviewIcon from '@mui/icons-material/Preview';
import AddIcon from '@mui/icons-material/AddCircleOutlineOutlined'
import CloseIcon from '@mui/icons-material/Close'
import * as React from 'react'
import DoDisturbOnOutlinedIcon from '@mui/icons-material/DoDisturbOnOutlined';
//imported for table 
import TextField from '@mui/material/TextField';
// import { useReactToPrint } from 'react-to-print'
import InitializeDocument from '../../api/document/initializeDocument'
import { useQuery,useMutation } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from 'yup'
import { useForm,Controller} from 'react-hook-form';
import Vtitle from '../../components/V/vTitle';
import { DatePicker } from '@mui/x-date-pickers';
import { useParams,useNavigate, useBlocker } from 'react-router-dom';
import saveV from '../../api/document/saveDocument'
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import Draggable from 'react-draggable';
import dayjs from 'dayjs';
import removeDuplicates from '../../Utils/removeDuplicates';
import SupplierForm from '../supplier/supplierForm';
import {PaperProps} from '@mui/material/Paper'
import VSkeleton from './vSkeleton';
import { QueryClient } from '@tanstack/react-query';
import CustomAlert from '../../components/common/alert';
import Alert from '@mui/material/Alert'
import { sampleDocuments } from '../../Utils/sampleDocuments';
import getDocumentToUpdateInfo from '../../api/document/getDocumentInfoBycode';
import updateDocument from '../../api/document/updateDocumentByCode';
import ArticleIcon from '@mui/icons-material/Article';
import getLifoAndBalance from '../../api/document/getLifoAndBalance';
import SerialDefModal from './serialDefModal';
import { GridRowsProp } from '@mui/x-data-grid';
import getItemDetail from '../../api/Warehouse/item/getItemDetail';
import SourceIcon from '@mui/icons-material/Source';
import ImageIcon from '@mui/icons-material/Image';
import ReferencesModal from './referencesModal';
import LineitemTable from './lineItemTable';
import AmountInfo from './amountInfo';
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import {
  randomId,
 } from '@mui/x-data-grid-generator';
import getDocumentReference from '../../api/document/getDocumentReference';
import { DrawerHeader, drawerStateContext, drawerWidth } from '../root';
import { IMAGE_BASE_URL } from '../../api/apiConfig';
import ImagePreview from '../../components/image/imagePreview';
import { BranchContext } from '../../components/context/branchContext';
import { styled } from '@mui/material/styles';
import StoreIcon from '@mui/icons-material/Store';
import { FadingBalls } from 'react-cssfx-loading';
import BulkItems from './bulkItems';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ItemsFromReferenced from './ItemsFromReferenced';
interface ROW {
  id:string
  description:string,
  Qty:string
  unitAmnt:string
  placeHolder?:string,
  itemCategory?:string,
  itemCode?:string,
  uomCode?:string,
  uomDesc?:string,
  taxId?:string,
  taxAmount?:number
  taxableAmount?:number,
  totalAmount?:number,
  taxValue:number,
  balanceOnSourceStore?:number,
  imageUrl?:string,
}
const TableTextField = styled(TextField)(({theme})=>({
  '& .MuiInput-underline:after': {
    borderBottomColor: '#B2BAC2',
  },
  '& .MuiInputBase-input':{
    fontSize:14
  },
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: 'white',
    },
    '&:hover fieldset': {
      borderColor: theme.palette.primary.main,
    },
    '&.Mui-focused fieldset': {
      borderColor: theme.palette.primary.main,
      borderWidth:'thin',
    },
  },
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    color: theme.palette.common.black,
    padding:7,
    fontSize:'.8rem',
    borderRight:'1px solid #C6C6C6',
   
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 13,
    borderRight:'1px solid #C6C6C6',
  },
 
}));
const StyledTableRow = styled(TableRow)(({ theme }) => ({
  
  '&:last-child td, &:last-child th': {
  },
}));
const queryClient = new QueryClient()
function checkMandatorySerialFields(serials:any[]){
  let mandatoriesAreFilled = false
  serials.forEach((s:any)=>{
    if(s.serialNumber){
      mandatoriesAreFilled = true
    }
    return
  })
  return mandatoriesAreFilled
}

export function PaperComponent(props: PaperProps) {
  return (
    <Draggable
      handle="#draggable-new-consignee"
      cancel={'[class*="MuiDialogContent-root"]'}
    >
      <Paper {...props} />
    </Draggable>
  );
}

const schema = yup.object({
  qty:yup.number().positive().integer().required(),
  unitPrice:yup.number().positive().required()
})
interface serialData {
  code:string,
  serialDef?:string
  serialNumber:string;
  remark?:string;
  isMandantory?:boolean;
}
export type LINEITEM = {
  id:string,
  lnCode?:string,
  dCode?:string,
  code:string
  name:string
  unitPrice:number
  Qty:number
  total:number
  taxAmount:number,
  uom:string,
  taxType:number
  serial?:serialData[]
}


export default function MainDocumentForm({mode}:{mode:'EDIT'|'CREATE'}){
  const loggedinUserCode = localStorage.getItem('code')
  const {title,documentCode} = useParams()
  const dId = sampleDocuments.find((sample)=>sample.name === title!.replace(/-/g, ' '))?.voucherDef
  const {data:documentInfo,isInitialLoading} = useQuery({
    queryKey:['document_info'],
    queryFn:()=>getDocumentToUpdateInfo(documentCode as string),
    enabled:!!documentCode
    },
  )
  const {activeBranch} = React.useContext(BranchContext)
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);
  const {open:navDrawerOpened} = React.useContext(drawerStateContext)
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  // const openReference = Boolean(anchorEl);
  // const popperId = openReference ? 'simple-popover' : undefined;
  const theme = useTheme();
  const [lineItems,setLineItems] = React.useState<LINEITEM[]>([])
  const matches = useMediaQuery(theme.breakpoints.down('sm'));
  const date = dayjs()
  const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
  const handleNotificationSnackbarClose = ()=>{
    setNotificationSnackbarOpen(false)
  }
  const {
    watch,
    control,
    formState:{errors},
    resetField,
    setValue,
    reset
  } = useForm({
    defaultValues:{
      qty:1,
      unitPrice:0
    },
    resolver:yupResolver(schema)
  })
  
  const [zeroPriceAlert,setZeroPriceAlert] = React.useState<boolean>(false)
  const [insufficientBalanceAlert,setInsufficientBalanceAlert] = React.useState<boolean>(false)
  // to filter by tin number for suppliers and by code for articles
  const consigneeFilterOptions = createFilterOptions({
    stringify: (option:any) => option.name + option.idNumber
  });
  const articleFilterOptions = createFilterOptions({
    stringify: (option:any) => option.ArticleName + option.ArticleCode
  });
  const [selectedRow,setSelectedRow] = React.useState<{
    id:string,
    code:string,
    lnCode?:string,
  }>({
    id:'',
    code:'',
    lnCode:'',
  })

  const handleRowClick = (e:React.MouseEvent<HTMLTableRowElement>,row:typeof selectedRow)=>{
      if(e.detail===1){
          setSelectedRow(row)
          return
      }
      handleRemoveLineItem()
  }
  const {data:documentSettings,isLoading:documentSettingsLoading,error,refetch} = useQuery({
    queryKey:['document_settings',dId,activeBranch],
    queryFn:()=>InitializeDocument({voucherDef:String(dId),loggedInUserCode:loggedinUserCode as string,branch:activeBranch}),
   })
 const {data:documentReferences} = useQuery({
  queryKey:['document_references'],
  queryFn:()=>getDocumentReference(String(dId)),
 })
const handleRemoveLineItem = ()=>{
  const selectedArticle = documentSettings?.article?.find((item:any)=>item?.ArticleCode === selectedRow?.code)
  let selectedLineItem = lineItems.find(lt=>lt.id == selectedRow?.id)
  const calculatedUnitPrice = Number(((selectedLineItem?.unitPrice as number)*(1+selectedArticle?.TaxValue/100)).toFixed(2))
  const articleIsInRemoved = removedItems?.find((ri:any)=>ri===selectedLineItem?.code)
  if(!articleIsInRemoved){
    setRemovedItems([...removedItems,selectedLineItem?.code as string])
  }
  setItem(selectedArticle)
  setValue('qty',selectedLineItem?.Qty as number)
  setValue('unitPrice',valueIsTaxInclusive?calculatedUnitPrice:selectedLineItem?.unitPrice as number)
  setSelectedRow({
    code:'',id:''
  })
  if(selectedLineItem?.serial){
    setRows(selectedLineItem?.serial)
  }
  setLineItems(
    lineItems.filter(lt=>lt.id !== selectedRow?.id)
  )
}
const handleClearLineItem = ()=>{
  setLineItems([])
  reset()
}

 // change handler functions and states  bellow
 const [consignee,setConsignee] = React.useState<any>(null)
 const [consigneeInputValue,setConsigneeInptValue] = React.useState('')
 const handleConsigneeChange = (e:any,newValue:any)=>{
    setConsignee(newValue)
 }
const [item,setItem] = React.useState<any>(null)
const [itemInputValue,setItemInputValue] = React.useState('')
const [itemCode,setItemCode] = React.useState('')
const [itemUomDescription,setItemUomDescription] = React.useState('')
const [itemCategoryDescription,setItemCategoryDescription] = React.useState('')
const [documentNote,setDocumentNote] = React.useState('')
const handleItemChange = (e:any,newValue:any)=>{
  if(newValue === null){
    setItem(newValue)
  }
  setItem(newValue)

}
const  handleAddLineitem = (item:LINEITEM)=>{
  const mandatorySerials = rows?.filter((r:any)=>r.isMandantory)
  const serialWithValues = rows?.filter((r:any)=>r.serialNumber)
  setRemovedItems(removedItems.filter((rl:any)=>rl===item.code))
  if(valueType!=='NotApplicable'){
    if((watch('unitPrice')===0 ) || !Boolean(watch('unitPrice'))){
      setZeroPriceAlert(true)
      return
   }
  }
  
  if((sourceStoreBalance! < watch('qty')) && (useOnlyAvailableArticle)){
    setInsufficientBalanceAlert(true)
    return
   }
   if(rows?.length>0 && rows?.map((ir:any)=>ir.isMandantory)?.includes(true) && !checkMandatorySerialFields(mandatorySerials)){
    setSerialModal(true)
    return
  }
   setLineItems(prev=>{
    let duplicateIndex = -1
    let mergedValue=item
    if(serialWithValues.length>0){
      mergedValue.serial = rows?.map((r)=>(
        {
          serialDef:r.serialDef,
          code:r?.code,
          isMandantory:r.isMandantory,
          serialNumber:r.serialNumber,
          remark:r.remark,
          item:item?.code,
          productionDate:r?.productionDate,
          expirationDate:r?.expirationDate
        }
      ))
    }
    let currentStaetCopy = [...lineItems]
    const duplicate = currentStaetCopy.find(lt=>lt.code===item.code)
    if(duplicate && !duplicate.serial && !item.serial &&!allowLineItemDuplication){
      duplicateIndex = currentStaetCopy.findIndex(lt=>lt.code === duplicate.code)
      mergedValue = currentStaetCopy.splice(duplicateIndex,1).map(dup=>(
        {
            code:dup.code,
            name:dup.name,
            unitPrice:Number(item.unitPrice),
            Qty:Number(dup.Qty)+Number(item.Qty),
            total:(Number(dup.unitPrice)+Number(item.unitPrice))*(Number(dup.Qty)+Number(item.Qty)),
            taxAmount:0.15*((Number(item.unitPrice))*(Number(dup.Qty)+Number(item.Qty))),
            uom:dup.uom,
            taxType:dup.taxType,
            id:dup.id,
        }
    ))[0]
    }
    return [...currentStaetCopy,mergedValue]
   }
   )
   setItemInputValue('')
   setItem(null)
   reset()
}
const [sourceStore,setSourceStore] = React.useState<any>(null)
const [sourceStoreInputValue,setSourceStoreInputValue] = React.useState('')
const handleSourceStoreChange = (e:any,newValue:any)=>{
  setSourceStore(newValue)
}
const [destinationStore,setDestinationStore] = React.useState<any>(null)
const [destinationStoreInputValue,setDestinationStoreInputValue] = React.useState('')
const handleDestinationStoreChange = (e:any,newValue:any)=>{
  setDestinationStore(newValue)
}

const [voucherExtenssions,setVoucherExtenssions] = React.useState<{[key:string]:any}|any>()
const handleVoucherExtenssionChange = (e:React.ChangeEvent<HTMLInputElement>)=>{
  const value = e.target.value;
  const name = e.target.name;
  setVoucherExtenssions({
    ...voucherExtenssions,
    [name]:value
  })
}
function mandatoryFieldsInitialValues(){
  let obj = {sourceStore:false,destinationStore:false, }
  documentSettings?.vouher_extension_by_defn?.forEach((ext:any)=>{
    obj =  ({...obj,[ext.description]:false})
  })
  return obj
}

const [mandatoryFieldAlert,setMandatoryFieldAlerts] = React.useState<{[key:string]:any}>(mandatoryFieldsInitialValues())
const handleOpenMandatoryFieldAlerts = (fieldName:string)=>{
  setMandatoryFieldAlerts(()=>({...mandatoryFieldAlert,[fieldName]:true}));
}
const handleCloseMandatoryFieldAlerts = (fieldName:string)=>{
  setMandatoryFieldAlerts(()=>({...mandatoryFieldAlert,[fieldName]:false}));
}

const [openNewConsigneeModal,setOPenNewConsigneeModal] = React.useState(false)

const [issueDate,setIssueDate] = React.useState<typeof date|null>(date)
const [removedItems,setRemovedItems] = React.useState<string[]>([])
const enableSourceStore = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Enable Source Store')?.currentValue === 'True'
const enableDestinationStore = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Enable Destination Store')?.currentValue === 'True'
const isStoreMoving = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Is Store Moving Voucher')?.currentValue === 'True'
const mandatorySourceStore = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Mandatory Source Store')?.currentValue === 'True'
const useFlexibleDate = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Use Flexible Date')?.currentValue === 'True'
const taxPriority = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Tax Priority')?.currentValue
const voucherTaxType = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Voucher Tax Type')?.currentValue
const valueIsTaxInclusive =  documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Value is Tax Inclusive')?.currentValue === 'True'
const mandatoryDestinationStore = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Mandatory Destination Store')?.currentValue === 'True'
const useOnlyAvailableArticle = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Use Only Available Article')?.currentValue === 'True'
const enableNewConsignee = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Enable New Consignee Maintenance')?.currentValue === 'True'
const enableNewItem = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Enable New Article Maintenance')?.currentValue === 'True'
const allowLineItemDuplication = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Allow LineItem Duplication')?.currentValue === 'True'
const serialInuptType = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Serial Input Type')?.currentValue
const valueType = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Value Type')?.currentValue
const valueRule = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Value Rule')?.currentValue
const {data:lifoAndBalance} = useQuery({
  queryKey:['lifoAndBalance',item,destinationStore],
  queryFn:()=>getLifoAndBalance(destinationStore?.store,item?.ArticleCode)
})

const [currentStockBalance,setCurrentStockBalance] = React.useState()
const [sourceStoreBalance,setSourceStoreBalance] = React.useState()
const hasPrepareAccess = documentSettings?.role_activity_privillage?.find((ra:any)=>ra.ADdescription === 'PREPARED')
const [openSerialModal,setSerialModal] = React.useState(false)
const [rows, setRows] = React.useState<GridRowsProp>([]);
const [serialSelectionData,setSerialSelectionData] = React.useState([])
const [selectedSerials,setSelectedSerials] = React.useState('')
const [openImageLightBox,setOpenImageLightBox] = React.useState(false)
React.useEffect(()=>{
    setLineItems([])
    setSourceStore(null)
    setDestinationStore(null)
    setDocumentNote('')
    setVoucherExtenssions((prev:any)=>{
      let emptyExt:any = {}
      for(let key in prev){
        emptyExt[key] = ""
      }
      return emptyExt
    })
    setConsignee(null)
    setItem(null)

    
},[dId])
React.useEffect(()=>{
  setVoucherExtenssions(
    documentSettings?.vouher_extension_by_defn?.reduce((acc:any,cv:any)=>({
      ...acc, [cv?.code]:""
    }),{})
  )
const defaultSourceStore = documentSettings?.source_store?.at(0)
const defaultDestinationStore = documentSettings?.destination_store?.filter((ds:any)=>ds?.store !== sourceStore?.store)?.at(0)

if(defaultSourceStore && enableSourceStore && dId!==121){
  setSourceStore(defaultSourceStore)
}
if(defaultDestinationStore && enableDestinationStore && dId!==121){
setDestinationStore(defaultDestinationStore)
}
},[documentSettings])
React.useEffect(()=>{
 
  if(item === null){
    setItemCode('')
    setItemUomDescription('')
    setItemCategoryDescription('')
    reset()
    setRows([])
    setSerialSelectionData([])
    setValue('unitPrice',0)
    return
  }
 
  setItemCode(item?.ArticleCode)
  setItemUomDescription(item?.Unit)
  setItemCategoryDescription(item?.preferenceDesc)
  setCurrentStockBalance(undefined)
  
  
},[item])

React.useEffect(()=>{
  if(documentCode){
  const prodIdedConsignee = documentSettings?.first_consignee.find((consignee:any)=>consignee.code === documentInfo?.voucher_data?.consignee)
  const proVIdedSourceStore = documentSettings?.source_store.find((ss:any)=>ss?.store === documentInfo?.store_taransaction_data?.source)
  const provIdedDestinationStore = documentSettings?.destination_store.find((ds:any)=>ds?.store === documentInfo?.store_taransaction_data?.destination)
  const prodIdedNote = documentInfo?.voucher_note_data?.note
  const prodIdedIssueDate = dayjs(documentInfo?.voucher_data?.IssuedDate)
  const prodIdedExtenssions = documentInfo?.voucher_extension_transaction_data?.reduce((acc:any,cv:any)=>({
    ...acc, [cv?.voucherExtension]:cv?.number
  }),{})
  const providedLineItems = documentInfo?.line_item_data?.map((ltData:any)=>(
    {
      id:ltData?.lineItemCode,
      code:ltData?.articleCode,
      name:ltData?.articleName,
      unitPrice:ltData?.unitAmt,
      Qty:ltData?.quantity,
      total:ltData?.totalAmount,
      taxAmount:ltData?.taxAmount,
      uom:ltData?.UOM,
      taxType:ltData?.taxId,
      serial:(ltData?.serial_definition && ltData?.serial_definition?.length>0)  ? ltData?.serial_definition?.map((s:any)=>(
        {
          serialDef:s?.description,
          code:s?.serialDefinition,
          isMandantory:s?.isMandantory,
          serialNumber:s?.number,
          item:s?.article,
          remark:'',
        }
      ))
      :null
    }
  ))
  setIssueDate(prodIdedIssueDate)
  setVoucherExtenssions(prodIdedExtenssions)
  setDocumentNote(prodIdedNote)
  setConsignee(prodIdedConsignee)
  if(enableSourceStore){
    setSourceStore(proVIdedSourceStore)
  }
  if(enableDestinationStore){
    setDestinationStore(provIdedDestinationStore)
  }
  setLineItems(providedLineItems)
  
  }
},[documentCode,documentInfo])

React.useEffect(()=>{
 if(mode==='CREATE') {
  setLineItems([])
  setSourceStore(null)
  setDestinationStore(null)
  setDocumentNote('')
  setVoucherExtenssions((prev:any)=>{
    let emptyExt:any = {}
    for(let key in prev){
      emptyExt[key] = ""
    }
    return emptyExt
  })
  setConsignee(null)
  setItem(null)
 }

},[mode])
React.useEffect(()=>{
  if(lifoAndBalance?.LIFO?.at(0)?.unitAmt && mode === 'CREATE' && valueType === 'LIFOCost'){
    setValue('unitPrice', lifoAndBalance?.LIFO?.at(0)?.unitAmt as number)
  }
  if(lifoAndBalance?.stock_balance?.at(0)?.currentBalance){
    setCurrentStockBalance(lifoAndBalance?.stock_balance?.at(0)?.currentBalance)
  }
},[lifoAndBalance])

React.useEffect(()=>{
  const serials = rows?.map((r)=>r.serialNumber)
  setSelectedSerials(serials?.join(','))
},[rows])
const disableSave = (lineItems?.length === 0) 
const documentName = title?.replace(/-/g, ' ')
const doucmentTitle = mode === 'CREATE' ? `Add New | ${documentName} | For Loop Inventory` : `Edit | ${documentCode} | For Loop Inventory`
  React.useEffect(()=>{
    document.title = doucmentTitle
  },[])
const navigate = useNavigate()
const initialRowState = [
  {
    id:randomId(),
    description:'',
    Qty:'1',
    unitAmnt:'0',
    placeHolder:'click to select an item',
    itemCategory:'',
    itemCode:'',
    uomCode:'',
    uomDesc:'',
    taxableAmount:0,
    taxAmount:0,
    totalAmount:0,
    taxValue:0,
    taxId:'0',
    balanceOnSourceStore:0,
    imageUrl:''
  }
]
const [lineItemRows,setLineItemRows] = React.useState<ROW[]>(initialRowState)
const onlyOneItemLeft = lineItemRows?.length === 1
const handleLineItemRemove = (id:string)=>{
if(onlyOneItemLeft){
  return;
}
setLineItemRows(lineItemRows.filter((row:any)=>row.id !== id))
}
const handleLineItemAdd = ()=>{
  setLineItemRows([...lineItemRows,{
    id:randomId(),
    description:'',
    Qty:'1',
    unitAmnt:'0',
    placeHolder:'click to select an item',
    itemCategory:'',
    itemCode:'',
    uomCode:'',
    uomDesc:'',
    taxableAmount:0,
    taxAmount:0,
    totalAmount:0,
    taxValue:0,
    taxId:'0',
    balanceOnSourceStore:0,
    imageUrl:'',
  }])
  setItem(null)
  setItemInputValue('')
}
const taxAmnt = lineItemRows?.filter((row)=>Number(row.unitAmnt)>0 && row.itemCategory)?.reduce((acc:any,cv:any)=>{
return acc + ((Number(cv?.Qty) * Number(cv?.unitAmnt))/(1+(cv?.taxValue/100))*(cv?.taxValue/100))
},0)
const subTotal = lineItemRows?.filter((row)=>Number(row.unitAmnt)>0 && row.itemCategory)?.reduce((acc:any,cv:any)=>{
 return acc + ((Number(cv?.Qty) * Number(cv?.unitAmnt))/(1+(cv.taxValue/100)))
  },0)
  const totalQuantity = lineItemRows?.filter((row)=>Number(row.unitAmnt)>0 && row.itemCategory)?.reduce((acc:any,cv:any)=>{
    return acc + Number(cv?.Qty) 
     },0)
const total = Number(subTotal) + Number(taxAmnt)
const handleRowChange = (rowId:string,name:string,value:string)=>{
 const rowsCopy = [...lineItemRows]
 const rowIndexToUpdate = lineItemRows?.findIndex((row)=>row?.id === rowId)
 const rowToUpdate = lineItemRows?.find((row)=>row?.id === rowId)
 let updatedRow:any = {}
 if(rowIndexToUpdate !== -1 && rowToUpdate){
  updatedRow = {...rowToUpdate,[name]:value}
  rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
  setLineItemRows(rowsCopy)
 }
}
const setRowItemDetail = (rowId:string,...rowDetails:{[key:string]:any}[])=>{
  const rowsCopy = [...lineItemRows]
  const rowIndexToUpdate = lineItemRows?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = lineItemRows?.find((row)=>row?.id === rowId)
  let updatedRow:any = rowToUpdate
  if(rowIndexToUpdate !== -1 && rowToUpdate){
    for (const detail of rowDetails){
      updatedRow = {...updatedRow,[detail.name]:detail.value}
    }
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setLineItemRows(rowsCopy)
  }
 }
const resetRow = (rowId:string,)=>{
  const rowsCopy = [...lineItemRows]
  const rowIndexToUpdate = lineItemRows?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = lineItemRows?.find((row)=>row?.id === rowId)
  let updatedRow:any = {}
  if(rowIndexToUpdate !== -1 && rowToUpdate){
     updatedRow = {...rowToUpdate,Qty:'1',unitAmnt:'0',itemCategory:'',uomCode:'',uomDesc:'',itemCode:'',description:''}
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setLineItemRows(rowsCopy)
  }
 }
 const {data:itemDetail,isLoading:itemDetailLoading,isRefetching:itemDetailRefetching} = useQuery({
  queryKey:['item_detail',item],
  queryFn:()=>getItemDetail(item?.ArticleCode as string),
  enabled:Boolean(item) 
})

const {data:balanceOnSourceStore,isLoading:sourceStoreBalanceLoading,isRefetching:sourceStoreBalanceRefetching} = useQuery({
  queryKey:['sourceStoreBalance',item,sourceStore,destinationStore],
  queryFn:()=>getLifoAndBalance(enableSourceStore?sourceStore?.store:destinationStore.store,item?.ArticleCode),
  enabled:Boolean(item&&(sourceStore || destinationStore))
})
const [validationErrors,setValidationErros] = React.useState<{name:string,errorDescription:string}[]>([])
const [showValidationErrors,setShowValidationErrors] = React.useState(false)
const errorBoxRef = React.useRef<HTMLDivElement|null>(null)
const handleValidationErrors = (...errors:typeof validationErrors)=>{
  for (const err of errors){
    const errorAlreadyExists = validationErrors.findIndex((error)=>error.name === err.name)
    if(errorAlreadyExists !== -1) {
      return;
    }
   setValidationErros([...validationErrors,err])
  }
}
const clearDocumentFields = ()=>{
     setLineItemRows(initialRowState)
     setValidationErros([])
     setSourceStore(null)
     setDestinationStore(null)
     setDocumentNote('')
     setVoucherExtenssions((prev:any)=>{
       let emptyExt:any = {}
       for(let key in prev){
         emptyExt[key] = ""
       }
       return emptyExt
     })
     setConsignee(null)
     setItem(null)
}
const mutation = useMutation({
  networkMode:'always',
  mutationFn:mode==='CREATE'?saveV:updateDocument,
  onSuccess:()=> {
    clearDocumentFields()
    queryClient.invalidateQueries({queryKey:['voucher_info']})
    refetch()
    navigate(`/document/${title}/new`)
  },
  onError:()=>{
    setNotficationSeverity('error')
    
  },
  onSettled:()=>{
    setNotificationSnackbarOpen(true)
  }
})
const handleVSave = async ()=>{
  for (let i=0;i<documentSettings?.vouher_extension_by_defn?.length;i++){
    let vExt = documentSettings?.vouher_extension_by_defn[i]
    if(vExt?.IsMandatory){
      if(!voucherExtenssions![`${vExt?.code}`]){
        setValidationErros([...validationErrors,{name:vExt?.description,errorDescription:`Please Enter ${vExt?.description}`}])
        return
      }

      
    }
  }
  const extenssionDescription =voucherExtenssions? Object?.keys(voucherExtenssions!):null
  const createExtenssionObject = (extenssionDescriptonData:any)=>{
    let extenssionValues = []
    for(let i=0;i<extenssionDescriptonData?.length;i++){
      let extD = extenssionDescriptonData[i]
      if(!voucherExtenssions[extD]){
        break;
      }
      extenssionValues.push({
        voucherExtension:extD,
        number:voucherExtenssions[extD],
      })
    }
    return extenssionValues
  }
 
  let vData:any = {
    branch:activeBranch,
    voucher_data:{
      code:mode==='CREATE'?documentSettings?.voucher_code:documentInfo?.voucher_data?.code,
      voucherDefinition:Number(dId),
      consignee:consignee?.code,
      IssuedDate:dayjs(issueDate).format('YYYY-MM-DD HH:mm:ss.SSS'),
      year:dayjs(issueDate).get('year'),
      month:dayjs(issueDate).get('month')+1,
      date:dayjs(issueDate).get('date'),
      IsIssued:documentSettings?.role_activity_privillage?.find((activity:any)=>activity?.objectstate === 'PREPARED')?.hasIssuingEffect?'True':"False",
      IsVoid:'False',
      grandTotal:total,
      period:null,
      remark:'',
      type:'LKUP000000853',
      latestObj:mode==='CREATE'?"OSD000000043":"OSD000000051",
    },
    line_item_data:lineItemRows.map(row=>(
      {
        // voucher:voucherInfo?.voucher_code,
        article:row.itemCode,
        unitAmt: 
              valueType==='NotApplicable'?0:
              valueIsTaxInclusive?
              Number(row.unitAmnt)/(1+row.taxValue/100)
              :
              Number(row.unitAmnt),
        quantity:row.Qty,
        UOM:row.uomCode,
        totalAmount: valueType==='NotApplicable'?0:
                    valueIsTaxInclusive?
                    (Number(row.Qty) * Number(row.unitAmnt))/(1+(row?.taxValue/100))
                    :
                    Number(row.Qty) * Number(row.unitAmnt),
        taxableAmount:valueType==='NotApplicable'?0:
                      valueIsTaxInclusive?
                      (Number(row.Qty) * Number(row.unitAmnt))/(1+(row?.taxValue/100))
                      :
                      Number(row.Qty) * Number(row.unitAmnt),
        taxAmount: valueType==='NotApplicable'?0:
                    valueIsTaxInclusive?
                    (Number(row.Qty) * Number(row.unitAmnt))/(1+(row?.taxValue/100))*(row?.taxValue/100)
                    :
                    (row?.taxValue/100)*(Number(row.Qty) * Number(row.unitAmnt)),
        calculatedCost:0,
        tax:row.taxId,
        serial_data:null
        // lt.serial ?
        //   lt.serial?.map((s)=>(
        //     {
        //       serialDefinition:s.code,
        //       number:s.serialNumber,
        //       remark:s.remark
        //     }
        //   ))
        //   :
        //   null
        
      }
    )),
    activity_data: {
      orgUnitDef:activeBranch,
      device: null,
      user:localStorage.getItem('code'),
      activitiyDefinition:mode === 'CREATE'?
          documentSettings?.role_activity_privillage?.find((activity:any)=>activity?.objectstate === 'PREPARED')?.activityDefinition
          :documentSettings?.role_activity_privillage?.find((activity:any)=>activity?.objectstate === 'EDITED')?.activityDefinition
          ,
  },
  voucher_value_data: {
    discount: 0,
    subTotal:subTotal,
    additionalCharge: 0,
},

tax_transaction_data: {    
  taxType: 1,
  taxableAmount:subTotal,
  taxAmount: taxAmnt,
},
store_taransaction_data: {
  source: sourceStore?sourceStore?.store:null,
  destination: destinationStore?destinationStore?.store:null,
  hasEffet: isStoreMoving?"True":"False",
},

voucher_extension_transaction_data:extenssionDescription?createExtenssionObject(extenssionDescription):null
  }
 if(documentNote)(
  vData.voucher_note_data = {note:documentNote}
 )
 
 if(mode==='CREATE'){
  vData.iscinema = 'False'
  vData.objectType = "CoMP000000129"
 }
 if(validationErrors.length>0){
  setShowValidationErrors(true)
  errorBoxRef.current?.scrollIntoView({behavior:'smooth'})
  return
 }
 if(mutation.isLoading){
  return
 }
 mutation.mutate(vData)
}
const [openBulkItem,setOpenBulkItem] = React.useState(false)
const [openReference,setOpenReference] = React.useState(false)
const [addRowAnchorEl, setAddRowAnchorEl] = React.useState<null | HTMLElement>(null);
const openAddRowMenu = Boolean(addRowAnchorEl);
const handleAddRowMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
  setAddRowAnchorEl(event.currentTarget);
};
const handleAddRowMenuClose = () => {
  setAddRowAnchorEl(null);
};
 React.useEffect(()=>{
  const activeRow = lineItemRows?.find((row)=>row.itemCode === item?.ArticleCode)
  const currentBalance = balanceOnSourceStore?.stock_balance?.find((balance:any)=>balance?.article === activeRow?.itemCode)?.currentBalance
  const itemPrice = itemDetail?.value?.find((p:any)=>p.isDefault)?.priceValue
  const itemImage = itemDetail?.attachment?.at(0)?.url
  if(currentBalance || itemPrice || itemImage){
    setRowItemDetail(
      activeRow!.id,
      {name:'balanceOnSourceStore',value:currentBalance?currentBalance:0},
      {name:'unitAmnt',value:valueType === 'Price'&&itemPrice?itemPrice:0},
      {name:'imageUrl',value:itemImage?itemImage:''}
      )
  }
},[itemDetail,balanceOnSourceStore])
React.useEffect(()=>{
  const invalidItemName = lineItemRows?.some((row)=>!row.itemCode)
  if(invalidItemName){
    handleValidationErrors({name:'invalidItemName',errorDescription:'Enter the valid item Description'})
  }
  else {
    const currentEroorStateCopy = [...validationErrors]
    const invalidItemErrorIndex = validationErrors.findIndex((error)=>error.name === 'invalidItemName')
    if(invalidItemErrorIndex !== -1){
    currentEroorStateCopy.splice(invalidItemErrorIndex,1)
    setValidationErros(currentEroorStateCopy)
    }
  }
 
},[lineItemRows])
React.useEffect(()=>{
  const insufficentBalances = lineItemRows?.some((row)=>Number(row.Qty)>Number(row.balanceOnSourceStore))
 if(insufficentBalances&&useOnlyAvailableArticle){
    handleValidationErrors(
      {name:'insuffcientBalance',errorDescription:'Some Selected Items have Insufficent Balance in Store'},
      )
  }
  else {
    const currentEroorStateCopy = [...validationErrors]
    const insufficentBalanceIndex = validationErrors.findIndex((error)=>error.name === 'insuffcientBalance')
    if(insufficentBalanceIndex !== -1){
    currentEroorStateCopy.splice(insufficentBalanceIndex,1)
    setValidationErros(currentEroorStateCopy)
    }
  }
},[lineItemRows])


React.useEffect(()=>{
  const zeroPricedItems = lineItemRows?.filter((row)=>row?.itemCode)?.some((row)=>Number(row.unitAmnt) === 0)
 if(zeroPricedItems && valueType!=='NotApplicable'){
    handleValidationErrors(
      {name:'zeroPricedItems',errorDescription:'Some Selected Items have Zero for Price'},
      )
  }
  else {
    const currentEroorStateCopy = [...validationErrors]
    const zeroPircedItemIndex = validationErrors.findIndex((error)=>error.name === 'zeroPricedItems')
    if(zeroPircedItemIndex !== -1){
    currentEroorStateCopy.splice(zeroPircedItemIndex,1)
    setValidationErros(currentEroorStateCopy)
    }
  }
},[lineItemRows])

React.useEffect(()=>{
  if(!sourceStore&&mandatorySourceStore){
    handleValidationErrors({
      name:'sourceStore',
      errorDescription:'Source Store is mandatory'
    })
  }
  else {
    const currentEroorStateCopy = [...validationErrors]
    const sourceStoreErrorIndex = validationErrors.findIndex((error)=>error.name === 'sourceStore')
    if(sourceStoreErrorIndex !== -1){
    currentEroorStateCopy.splice(sourceStoreErrorIndex,1)
    setValidationErros(currentEroorStateCopy)
    }
  }
},[sourceStore])
React.useEffect(()=>{
  if(!destinationStore&&mandatoryDestinationStore){
    handleValidationErrors({
      name:'destinationStore',
      errorDescription:'Destination Store is mandatory'
    })
  }
  else {
    const currentEroorStateCopy = [...validationErrors]
    const destinationStoreErrorIndex = validationErrors.findIndex((error)=>error.name === 'destinationStore')
    if(destinationStoreErrorIndex !== -1){
    currentEroorStateCopy.splice(destinationStoreErrorIndex,1)
    setValidationErros(currentEroorStateCopy)
    }
  }
},[destinationStore])
const [changesWereMade,setChangesWereMade] = React.useState(false)
const [openChangesModal,setChangesModal] = React.useState(false)
React.useEffect(()=>{
  const filledRows = lineItemRows?.filter((row)=>Number(row.unitAmnt) >0 || row?.itemCategory || Number(row.Qty) > 1)
  const changes = consignee || filledRows?.length>0 || documentNote 
  if(changes) {
    setChangesWereMade(true)
    return;
  }
  setChangesWereMade(false)
  
},[consignee,lineItemRows,documentNote])
return(
      <Box
      sx={{
        display:'flex',
        flexDirection:'column'
      }}
      >
       {
        documentSettingsLoading?(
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
      
              <>
          <Box
        sx={{
          display:'flex',
          flexDirection:'column',
          height:`calc(100vh - 140px)`,
          overflowY:'auto',
          
        }}
        >
         <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between',p:1}}>
        <Typography variant="h6" fontWeight={'bold'}>
         {
          mode === 'EDIT' ? `Edit ${documentName}` :
          `New ${documentName}`
         }
        </Typography>
        <IconButton
        onClick={()=>{
          changesWereMade?setChangesModal(true):navigate(-1)
        }}
        >
          <CloseIcon/>
        </IconButton>
        </Box>
          {
            error?(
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
            ):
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
        sx={{
          p:2,
          backgroundColor:'#f9f9fb',
          
        }}
        >
          <Grid item xs={12} sm={8}>
          <Grid container spacing={1} alignItems={'flex-start'}>
         <Grid item lg={2.5}>
        
         <Typography variant="body2" sx={{mt:1}}>
              Consignee
            </Typography>
            
         
         </Grid>
           <Grid item lg={8.5}>
           <Box
         sx={{
          display:'flex',alignItems:'flex-start',gap:1
         }}
         >
          {
              [
                {objectKey:'first_consignee',label:'Consignee'},
              ].map((con)=>(
               <Stack
               sx={{width:'100%'}}
               spacing={1}
               >
                 <Autocomplete
                fullWidth
                options={
                  documentSettings?documentSettings[con.objectKey]?.filter((obj:any, index:any, self:any) =>
                  index === self.findIndex((t:any) => t.name === obj.name)):[]
                }
                renderInput={(params) => <TextField {...params}
                 />}
                value={consignee}
                filterOptions = {consigneeFilterOptions}
                onChange={handleConsigneeChange}
                inputValue={consigneeInputValue}
                onInputChange={(e:any,newValue:any)=>setConsigneeInptValue(newValue)}
                getOptionLabel={(option:any)=> `${option?.name}`}
                renderOption={(props, option, { inputValue })=>{
                  const nameMatches = match(option.name, inputValue, { insideWords: true });
                  const nameParts = parse(option.name, nameMatches);
                  const idNumberMatches = match(option.idNumber?option.idNumber:'', inputValue, { insideWords: true });
                  const idNumberParts = parse(option.idNumber, idNumberMatches);
                  return (
                   
                    <Box component='li' sx={{display:"flex"}} {...props} >
                       <li style={{flexGrow:1}}>
                      <div>
                        {nameParts.map((part:any, index:number) => (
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
                        {idNumberParts.map((part:any, index:number) => (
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
               {
                consignee?.idNumber&&(
                  <Typography variant='body2'>
                  TIN: <span style={{color:'#1C8BEC'}}>{consignee?.idNumber}</span>
                </Typography>
                )
               }  
                {
                consignee?.Address&&(
                  <Typography variant='body2'>
                  Phone Number: <span style={{color:'#1C8BEC'}}>{consignee?.Address}</span>
                </Typography>
                )
               }  
               </Stack>
              ))
            }
                
               
             <IconButton>
              <AddIcon color="primary"/>
            </IconButton>
         </Box>
          
           </Grid>
          </Grid>
          <Grid item xs={12} sm={4}>

          </Grid>
          </Grid>
        </Grid>
        <Box
        sx={{
          p:1,
        }}
        >
       <Grid
       container
       spacing={2}
       sx={{p:1}}
       >
         <Grid item xs={12} sm={5}>
        <Grid container spacing={1} alignItems={'center'} sx={{mb:1}}>
         <Grid item lg={4}>
         <Typography variant="body2">
              Document Code
            </Typography>
         </Grid>
           <Grid item lg={8}>
           <TextField
           fullWidth
          //  sx={{width:`${voucherInfo?.voucher_code.length}ch`}}
           defaultValue={mode==='CREATE'?documentSettings?.voucher_code:documentCode}
           InputProps={{
             readOnly: true,
           }}
             />
           </Grid>
          </Grid>
          
          <Grid container spacing={1} alignItems={'center'} sx={{mb:1}}>
         <Grid item lg={4}>
         <Typography variant="body2">
              Date
            </Typography>
         </Grid>
           <Grid item lg={8}>
           <DatePicker
           sx={{width:'100%'}}
           disableFuture  value={issueDate} onChange={(newValue)=>setIssueDate(newValue)} disabled={!useFlexibleDate}/>
           </Grid>
          </Grid>
          
        </Grid>
        <Grid item xs={12} sm={7}>

        </Grid>
       </Grid>
        <Divider/>
        <Grid
       container
       spacing={1}
       sx={{p:1}}
       >
         <Grid item xs={12} sm={5}>
          {
            enableSourceStore&&(
              <Grid container spacing={1} alignItems={'center'} sx={{mb:1}}>
              <Grid item lg={4}>
              <Typography variant="body2">
                   Source Store
                 </Typography>
              </Grid>
                <Grid item lg={8}>
                <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                    
                       <Box sx={{width:'100%'}} >
                          <Autocomplete
                          value={sourceStore}
                          inputValue={sourceStoreInputValue}
                          onInputChange={(e:any,newValue:any)=>setSourceStoreInputValue(newValue)}
                          onChange={handleSourceStoreChange}
                          popupIcon={null}
                          options={documentSettings?documentSettings?.source_store?.filter((ss:any)=>ss?.store !== destinationStore?.store):[]}
                          getOptionLabel={(option:any)=>option?.remark}
                          renderInput={(params) => <TextField {...params} variant='standard' size='small'/>}
                          />   
                    </Box>
                     {
                     false&& sourceStoreBalance&&(
                        <Typography variant='body2' sx={{display:'flex'}}>
                        Balance<span style={{marginLeft:'4px',color:"#1C8BEC",fontWeight:'bold'}}>{sourceStoreBalance}</span>
                        </Typography>
                      )
                     }
                   </Box>
                </Grid>
               </Grid>
            )
          }
          {
            enableDestinationStore&&(
              <Grid container spacing={1} alignItems={'center'} sx={{mb:1}}>
              <Grid item lg={4}>
              <Typography variant="body2">
                   Destination Store
                 </Typography>
              </Grid>
                <Grid item lg={8}>
                <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                 
                   <Box sx={{flexGrow:1}}>
                   <Autocomplete
                  value={destinationStore}
                  inputValue={destinationStoreInputValue}
                  onInputChange={(e:any,newValue:any)=>setDestinationStoreInputValue(newValue)}
                  onChange={handleDestinationStoreChange}
                  options={documentSettings?documentSettings?.destination_store?.filter((ds:any)=>ds?.store !== sourceStore?.store):[]}
                  popupIcon={null}
                  getOptionLabel={(option:any)=>option?.remark}
                  renderInput={(params) => <TextField {...params} variant='standard' size='small'/>}
                 />
                   </Box>
                 {
                  false&&currentStockBalance&&(
                    <Typography variant='body2' sx={{display:'flex'}}>
                    Balance<span style={{marginLeft:'4px',color:"#1C8BEC",fontWeight:'bold'}}>{currentStockBalance}</span>
                    </Typography>
                  )
                 }
                 </Box>
                </Grid>
               </Grid>
            )
          } 
        </Grid>
        <Grid item xs={12} sm={7}>

        </Grid>
       </Grid>
        <Box
        sx={{
          p:1,
          mt:1,
          // border:'1px solid black',
          backgroundColor:'#F8F9F9',
          width:navDrawerOpened?'100%':'90%',
          borderTopRightRadius:'8px',
          borderTopLeftRadius:'8px'
        }}
        >
          <Typography fontWeight={'bold'} variant="subtitle1">
            Item Table
          </Typography>
        </Box>
        <Box sx={{backgroundColor:'white',p:1,width:navDrawerOpened?'100%':'90%'}}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <StyledTableRow>
                <StyledTableCell
                sx={{width:'40%'}}
                >
                  Item Details
                </StyledTableCell>
                <StyledTableCell
                sx={{width:'20%'}}
                >
                  Qty
                </StyledTableCell>
                <StyledTableCell 
                sx={{width:'15%'}}
                >
                  Unit Price
                </StyledTableCell>
                <StyledTableCell
                 align="center"
                 sx={{width:'10%'}}
                 >
                  Tax
                </StyledTableCell>
                <StyledTableCell
                 align="right"
                 sx={{width:'15%'}}
                 >
                  Total
                </StyledTableCell>
              </StyledTableRow>
            </TableHead>
            <TableBody>
              {
                lineItemRows?.map((row)=>(
                  <StyledTableRow key={row?.id}>
                <StyledTableCell>
                 {
                  row.itemCategory?
                  (
                   <>
                   {
                   (itemDetailLoading || itemDetailRefetching) && item?.ArticleCode === row.itemCode ?
                   (
                   <Skeleton width={'100%'} variant='text' animation="wave"/>
                   ):
                   (
                    <Stack>
                    <Box
                  sx={{display:'flex',alignItems:'center',justifyContent:'space-between'}}
                  >
                   <Box
                   sx={{display:'flex',gap:1}}
                   >
                    <Box
                    sx={{
                        width:40,
                    }}
                    >
                    <img
                     width={'100%'} src={row?.imageUrl}
                     style={{objectFit:'contain'}} 
                     onError={(e)=>{
                     e.currentTarget.src = '/fallbackPic.svg'
                     }}
                    />
                    </Box>
                     <Stack>
                     <Typography variant="caption" fontSize={'.8rem'}>
                      Category - {row?.itemCategory}
                    </Typography>
                    <Typography variant="caption">
                       Code - {row?.itemCode}
                    </Typography>
                     </Stack>
                   </Box>
                    <IconButton
                    onClick={()=>{
                      setItem(null)
                      setItemInputValue('')
                      resetRow(row.id)
                    }}
                    >
                      <CloseIcon sx={{fontSize:'.8rem'}} fontSize="small"/>
                    </IconButton>
                  </Box>
                  <TextField
                  name={`description`}
                  sx={{
                    // background:'red',
                    ml:'41px',
                    mt:.5
                  }}
                  defaultValue={row.description}
                  InputProps={{readOnly:true}}
                  />
                  </Stack>
                   )
                   }
                   </>
                  ):
                  (
                    <Autocomplete
                  sx={{mt:1}}
                  options={documentSettings?removeDuplicates(documentSettings['article']):[]}
                  renderInput={(params) => <TableTextField {...params} placeholder={row?.placeHolder}/>}
                  value={item}
                  inputValue={itemInputValue}
                  onInputChange={(event, newInputValue) => {
                    setItemInputValue(newInputValue);
                  }}
                  isOptionEqualToValue={(option,value)=>option?.ArticleCode === value?.ArticleCode}
                  filterOptions = {articleFilterOptions}
                  popupIcon={null}
                  onChange={(e,newValue:any)=>{
                    setItem(newValue)
                    setRowItemDetail(
                      row?.id,
                      {
                        name:'description',
                        value:newValue?.ArticleName,
                      },
                      {
                        name:'itemCode',
                        value:newValue?.ArticleCode,
                      },
                      {
                        name:'itemCategory',
                        value:newValue?.preferenceDesc,
                      },
                      {
                        name:'uomCode',
                        value:newValue?.uom,
                      },
                      {
                        name:'uomDesc',
                        value:newValue?.Unit,
                      },
                      {
                        name:'taxValue',
                        value:newValue?.TaxValue,
                      },
                      {
                        name:'taxId',
                        value:String(newValue?.tax)
                      }
                      )
                  
                  }}
                  getOptionLabel={(option:any)=> `${option.ArticleName}`}
                  renderOption={(props, option, { inputValue })=>{
                    const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
                    const nameParts = parse(option.ArticleName, nameMatches);
                    const codeMatches = match(option.ArticleCode, inputValue, { insideWords: true });
                    const codeParts = parse(option.ArticleCode, codeMatches);
                    return (
                     
                      <Box component='li' sx={{display:"flex"}} {...props} >
                         <li style={{flexGrow:1}}>
                        <div>
                          {nameParts.map((part:any, index:number) => (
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
                          {codeParts.map((part:any, index:number) => (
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
                  )
                 }
                </StyledTableCell>
                <StyledTableCell >
                  <TableTextField
                  inputProps={{
                    min:1
                  }}
                  name={`Qty`}
                  onChange={(e)=>{
                    handleRowChange(row.id,'Qty',Math.abs(Number(e.target.value)).toString())
                  }}
                  value={row?.Qty}
                  type="number"/>
                  {
                    (sourceStoreBalanceLoading || sourceStoreBalanceRefetching)  && (item?.ArticleCode === row?.itemCode)?
                    <Skeleton variant='text' width={'100%'} animation="wave"/>
                    :
                    (
                      <>
                      {
                         row?.uomDesc&& row?.balanceOnSourceStore?(
                         <Stack>
                           <Typography
                          sx={{
                            ml:1,
                            color:(Number(row?.Qty)>Number(row.balanceOnSourceStore)&&enableSourceStore)?theme.palette.error.main:''
                          }}
                          variant="caption"
                      >
                        
                        {
                          `Stock on Hand ${row.balanceOnSourceStore} ${row.uomDesc}`
                        }
                      </Typography>
                      <Typography
                      variant='caption'
                      sx={{
                        ml:1,
                        display:'flex',alignItems:'center',gap:.5,
                        color:theme.palette.primary.main
                      }}
                      >
                      <StoreIcon sx={{fontSize:'1rem'}} fontSize='small' color='primary'/>
                      <span>
                      {
                        enableSourceStore? sourceStore?.remark:destinationStore?.remark
                      }
                      </span>
                      </Typography>
                         </Stack>
                        ):
                        (
                          <Typography variant='caption'>
                            {row?.uomDesc}
                          </Typography>
                        )
                      }
                      </>
                    )
                   
                  }
                </StyledTableCell>
                <StyledTableCell >
                 {
                  (itemDetailLoading||itemDetailRefetching) && item?.ArticleCode === row.itemCode?
                  (
                    <Skeleton variant='text' width={'100%'} animation="wave"/>
                  ):
                  (
                    <TableTextField 
                    name={`unitAmnt`}
                    onChange={(e)=>{
                      handleRowChange(row.id,'unitAmnt',e.target.value)
                    }}
                    value={row?.unitAmnt}
                    type="number"
                    inputProps={{
                      min:0
                    }} 
                    InputProps={{readOnly:valueRule==='Fixed'}}
                     />
                  )
                 }
                </StyledTableCell>
                <StyledTableCell align="center">
                  <Typography
                  variant="body2"
                  
                  >
                  {
                    new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format((Number(row.Qty) * Number(row.unitAmnt))/(1+(row?.taxValue/100))*(row?.taxValue/100))
                  }
                  </Typography>
                </StyledTableCell>
                <TableCell align="right">
                  <Typography
                  variant="body2"
                  fontWeight={'bold'}
                  >
                  {Number(row?.Qty)*Number(row?.unitAmnt)}
                  </Typography>
                </TableCell>
                <TableCell>
                 <Tooltip
                 title={onlyOneItemLeft?"":"Remove"}
                 arrow={false}
                 placement="right-end"
                 >
                 <IconButton
                 onClick={()=>{
                  handleLineItemRemove(row?.id)
                 }}
                 >
                    <DoDisturbOnOutlinedIcon sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                  </IconButton>
                 </Tooltip>
                </TableCell>
              </StyledTableRow>
                ))
              }
            </TableBody>
          </Table>
        </TableContainer>
        <Box
        sx={{
          display:'flex',
          alignItems:'flex-start',
          justifyContent:'space-between',
          mt:2,
          color:'#212529'
        }}
        >
          <ButtonGroup size='large' color='inherit'>
          <Button
        onClick={handleLineItemAdd}
        // size="small"
        disableRipple
        sx={{
          backgroundColor:'#f9f9fb',
          color:'#212529',
          display:'flex',
          alignItems:'center',
          gap:.5,
          '&:hover':{
            backgroundColor:'#f9f9fb',
            color:'#212529',
          }
        }}
        >
          <AddIcon color="primary" fontSize="small"/>
          <Typography variant="body2">
            Add New Row
          </Typography>
        </Button>
        {
          Array.isArray(documentReferences)&&documentReferences?.length>0&&(
<Button 
        disableRipple
        id="addRowMenuOpen"
        aria-controls={openAddRowMenu ? 'item-row-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={openAddRowMenu ? 'true' : undefined}
        onClick={handleAddRowMenuClick}
         sx={{
          backgroundColor:'#f9f9fb',
          color:'#212529',
          display:'flex',
          alignItems:'center',
          gap:.5,
          '&:hover':{
            backgroundColor:'#f9f9fb',
            color:'#212529',
          }
        }}
         size='small'
         >
           <ArrowDropDownIcon fontSize='small'/>
         </Button>
          )
        }
          
          </ButtonGroup>
           
        <Box
        sx={{
          backgroundColor:'#f9f9fb',
          p:2,
          width:'50%',
          display:'flex',
          flexDirection:'column',
          gap:1,
          borderRadius:'8px',
        }}
        >
          <Box
          sx={{
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between'
          }}
          >
          <Typography variant="body2">
            Sub Total
          </Typography>
          <Typography fontWeight={'bold'}>
            {
              new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(subTotal)
            }
          </Typography>
          </Box>
          <Box
          sx={{
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between'
          }}
          >
          <Typography variant="body2">
            Tax
          </Typography>
          <Typography fontWeight={'bold'}>
            {
              new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(taxAmnt)
            }
          </Typography>
          </Box>
          <Divider/>
          <Box
          sx={{
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between'
          }}
          >
          <Typography fontWeight={'bold'}>
            {`Total (ETB)`}
          </Typography>
          <Typography fontWeight={'bold'}>
            {
              new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(total)
            }
          </Typography>
          </Box>
        </Box>
        </Box> 
        </Box>
        </Box>
        <Box>
          
        <Box
        sx={{
          p:1,
          width:navDrawerOpened?'100%':'90%'
        }}
        >
          <Box
        sx={{
          p:1,
          
          // border:'1px solid black',
          backgroundColor:'#F8F9F9',
          
          borderTopRightRadius:'8px',
          borderTopLeftRadius:'8px'
        }}
        >
          <Typography fontWeight={'bold'} variant="subtitle1">
            Additional Information
          </Typography>
        </Box>
          <Box
          sx={{
            p:1,
            display:'flex',
            flexDirection:'column',
            gap:1,
          }}
          >
          <Grid container>
          <Grid item xs={12} sm={5}>
          {
          documentSettings?.vouher_extension_by_defn?.map((ve:any)=>{
                     
                      return  (
                        <>
                          <Grid container spacing={1} alignItems={'center'} sx={{mb:1}}>
                            <Grid item lg={4}>
                            <Typography variant="body2">
                                  {ve.description}
                                </Typography>
                            </Grid>
                              <Grid item lg={8}>
                                {
                                   ve.ExDataType === 'Date Time'?
                                   <input
                                   key={ve.description}
                                   id={ve.description}
                                   style={{
                                     borderRadius: 4,
                                     position: 'relative',
                                     backgroundColor: '#F3F6F9',
                                     border: '1px solid',
                                     borderColor: '#E0E3E7',
                                     fontSize: 16,
                                     width: 'auto',
                                     padding: '10px 12px',
                                   }}
                                   
                                   type='text' name={ve.code}
                                   onFocus={(e)=>e.target.type="date"}
                                   onBlur={(e)=>e.target.type="text"}
                                   onChange={handleVoucherExtenssionChange} 
                                   value={voucherExtenssions?voucherExtenssions[`${ve.code}`]:undefined}
                                    />:
                                   <TextField 
                                   fullWidth
                                   id={ve.description}
                                   onChange={handleVoucherExtenssionChange} 
                                   value={voucherExtenssions?voucherExtenssions[`${ve.code}`]:undefined}
                                    key={ve.description} name={ve.code}  inputProps={{required:ve.IsMandatory}}/>
                         
                                }
                              </Grid>
                              </Grid>            
                        </>
                               )
                    }
                    )
                   } 
          <Grid container spacing={1} alignItems={'center'} sx={{mt:1}}>
         <Grid item lg={4}>
         <Typography variant="body2">
              Document Note
            </Typography>
         </Grid>
           <Grid item lg={8}>
           <TextField 
                multiline
                rows={2}
                fullWidth
                value={documentNote}
                onChange={(e)=>setDocumentNote(e.target.value)}
                placeholder='Enter any note to be displayed in the document'/>
           </Grid>
          </Grid>         
          </Grid>
          <Grid item xs={12} sm={7}>

          </Grid>
          </Grid>
          </Box>
          </Box>   
          
        </Box>
              </>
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
                size="small"  variant="contained"
                onClick={handleVSave}
                sx={{display:'flex',alignItems:'center',gap:.5}}
                >
                  <Typography variant='body1'>
                    {
                      mutation.isLoading?'Saving':'Save'
                    }
                  </Typography>
                  {
                    mutation.isLoading&&(<CircularProgress  size={'1rem'} color='inherit'/>)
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
              <Box
                sx={{
                  flexShrink: 1,
                  alignSelf: { xs: 'flex-start', sm: 'center' },
                }}
              >
                <Typography variant="body2" fontWeight="bold">Total Amount : {
                  `ETB ${new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(total)}`
                }</Typography>
                <Typography variant="caption">
                  Total Quantity :{totalQuantity}
                </Typography>
              </Box>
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
          errorMessage={mutation.error as string}
          />
         ) 
      }
     </> 
        )
       }
       {
       <Modal
       open={openBulkItem}>
       <Box sx={{
         position: 'absolute' as 'absolute',
         left: 100,
         width: '85%',
         bgcolor: 'background.paper',
         p: 2,
       }}>
        <BulkItems store={enableSourceStore?sourceStore?.store:destinationStore?.store} handleClose={()=>setOpenBulkItem(false)}/>
       </Box>
     </Modal>
       }
       {
         <Modal
         open={openReference}>
         <Box sx={{
           position: 'absolute' as 'absolute',
           left: 100,
           width: '85%',
           bgcolor: 'background.paper',
           p: 2,
         }}>
          <ItemsFromReferenced handleClose={()=>setOpenReference(false)} references={documentReferences}/>
         </Box>
       </Modal>
       }
       {
         <Menu
         id="basic-menu"
         anchorEl={addRowAnchorEl}
         open={openAddRowMenu}
         onClose={handleAddRowMenuClose}
         MenuListProps={{
           'aria-labelledby': 'addRowMenuOpen',
         }}
         anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        PaperProps={{sx:{p:.5}}}
       >
         {/* <MenuItem 
         sx={{
          p:.7,
          borderRadius:'8px',
          '&:hover':{
            background:theme.palette.primary.main,
            color:'white',
  
          },
         }}
         onClick={()=>{
          setOpenBulkItem(true)
          handleAddRowMenuClose()
         }}>Add items in bulk</MenuItem> */}
        {
          Array.isArray(documentReferences)&&documentReferences?.length>0&&(
            <MenuItem 
            sx={{
             p:.7,
             borderRadius:'8px',
             '&:hover':{
               background:theme.palette.primary.main,
               color:'white',
     
             },
            
            }}
            onClick={()=>{
             setOpenReference(true)
             handleAddRowMenuClose()
            }}>Add from Referenced</MenuItem>
          )
        }
       </Menu>
       }
       {
        <Modal
        open={openChangesModal}
        >
          <Box
          sx={{
            position: 'absolute' as 'absolute',
            left: 400,
            bgcolor: 'background.paper',
            p: 2,
            pl:3,
            pr:8,
            display:'flex',
            flexDirection:'column',
            gap:1,
          }}
          >
            <Typography>
              Leave this Page ? 
            </Typography>

            <Typography variant='body2'>
              If you leave your unsaved changes will be discarded
            </Typography>
            <Divider/>
            <Stack direction={'row'} spacing={1}>
              <Button
              size='small'
              onClick={()=>setChangesModal(false)}
              >
                Stay Here 
              </Button>
              <Button
              size='small'
              sx={{
                color:'#5E5D5D',
                background:'#f5f5f5',
                '&: hover':{
                  color:'#5E5D5D',
                  background:'#f5f5f5'
                }
              }}
              onClick={()=>navigate(-1)}
              >
                Leave and Discard Changes 
              </Button>
            </Stack>
          </Box>
        </Modal>
       }
      </Box>
    )
}
