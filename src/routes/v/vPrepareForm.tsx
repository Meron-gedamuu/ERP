
import {useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { Autocomplete, Divider, Typography, createFilterOptions, IconButton, Tooltip, DialogTitle,} from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import PreviewIcon from '@mui/icons-material/Preview';
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined';
import AddIcon from '@mui/icons-material/Add'
//imported for table 
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import * as React from 'react'
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Divder from '@mui/material/Divider'
// import { useReactToPrint } from 'react-to-print'
import getVoucherInfo from '../../api/document/initializeDocument'
import { useQuery,useMutation } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from 'yup'
import { useForm,Controller} from 'react-hook-form';
import Vtitle from '../../components/V/vTitle';
import { DatePicker } from '@mui/x-date-pickers';
import { useParams,useNavigate } from 'react-router-dom';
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
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import Collapse from '@mui/material/Collapse';
import { serialDefValues } from '../../Utils/itemConstants';
import getItemDetail from '../../api/Warehouse/item/getItemDetail';
import SourceIcon from '@mui/icons-material/Source';
import ReferencesModal from './referencesModal';
import {
  randomId,
 } from '@mui/x-data-grid-generator';
import getDocumentReference from '../../api/document/getDocumentReference';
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
function getSerialDefName(code:string){
  const serialDef = serialDefValues.find((sd)=>sd.value === code)
  return serialDef?.label
}
function PaperComponent(props: PaperProps) {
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
type LINEITEM = {
  id:string,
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
type AMOUNTS = {
  subT:number
  taxableAmnt:number
  taxAmnt:number
  additionalCharge:number
  discount:number,
  grandTotal:number
}


function AmountInfo(props:AMOUNTS){
  return (
    <Box sx={{p:1,mt:2,width:'100%'}}>
          <React.Fragment>
          <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
          <Box sx={{flexGrow:1}}>
            <Typography >
            Subtotal
            </Typography>
          </Box>
          <Box sx={{mr:1}}>
          <Typography fontWeight={'bold'}>
            {props.subT?.toLocaleString('en-US')}
            </Typography>
          </Box>
       </Box>
       <Divder/>
       <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
          <Box sx={{flexGrow:1}}>
            <Typography >
            Additional Carge
            </Typography>
          </Box>
          <Box sx={{mr:1}}>
          <Typography fontWeight={'bold'}>
            {props.additionalCharge.toLocaleString('en-US')}
            </Typography>
          </Box>
       </Box>
       <Divder/>
       <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
          <Box sx={{flexGrow:1}}>
            <Typography >
            Discount
            </Typography>
          </Box>
          <Box sx={{mr:1}}>
          <Typography fontWeight={'bold'}>
            {props.discount.toLocaleString('en-US')}
            </Typography>
          </Box>
       </Box>
       <Divider/>
       <Box sx={{mb:.5,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <Box >
            <Typography >
            Tax
            </Typography>
          </Box>
           <Box>
           <Typography fontWeight={'bold'}>
                {props?.taxableAmnt?.toLocaleString('en-US')}
              </Typography>
           </Box>
          <Box sx={{mr:1}}>
            <Typography fontWeight={'bold'}>
            {props?.taxAmnt?.toLocaleString('en-US')}
            </Typography>
          </Box>
       </Box>
       <Divder/>
       <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
          <Box sx={{flexGrow:1}}>
            <Typography >
            Grand total
            </Typography>
          </Box>
          <Box sx={{mr:1}}>
          <Typography fontWeight={'bold'}>
            {/* {new Intl.NumberFormat('en-US',{style:'currency',currency:"ETB"}).format(props.grandTotal)} */}
            {props?.grandTotal?.toLocaleString('en-US')}
            </Typography>
          </Box>
       </Box>
          </React.Fragment>   
    </Box>
  )
}
function LineitemTable({lineItems,onRowClick,selectedRow}:{lineItems:LINEITEM[],onRowClick:(e: React.MouseEvent<HTMLTableRowElement>, rowId: {code:string,id:string}) => void,selectedRow:{code:string,id:string}}){
  const [openSerialDetail, setOpenSerialDetail] = React.useState('')
  const handleSerialDetailOpen = (rowId:string)=>{
    setOpenSerialDetail(rowId)
  }
return(
    <TableContainer sx={{mt:4,width:'100%',overflow:'auto',maxHeight:150}} component={Paper}>
      <Table size='small'>
        <TableHead>
          <TableRow>
            <TableCell/>
            <TableCell>Code</TableCell>
            <TableCell >Name</TableCell>
            <TableCell>Price</TableCell>
            <TableCell>Qty</TableCell>
            <TableCell >Total</TableCell>
            <TableCell>Tax Amount</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {lineItems?.map((row) => (
          <>
            <TableRow
              key={row.id}
              sx={{border:selectedRow.id===row.id?'2px solid green':'none',background:selectedRow.id===row.id?'#EAECEE':''}}
            onClick={(e)=>onRowClick(e,{id:row?.id as string,code:row?.code as string})}
            >
              {
                row?.serial?(
                  <TableCell>
                  <IconButton
                    aria-label="expand row"
                    size="small"
                    onClick={()=>handleSerialDetailOpen(openSerialDetail===''?row.id:'')}
                  >
                    {openSerialDetail === row.id ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                  </IconButton>
                </TableCell>
                ):
                (
                  <TableCell/>
                )
              }
              <TableCell component="th" scope="row">
                {row.code}
              </TableCell>
              <TableCell>{row.name}</TableCell>
              <TableCell>{row.unitPrice}</TableCell>
              <TableCell >{row.Qty}</TableCell>
              <TableCell >{
                row.total.toFixed(3)
                }</TableCell>
              <TableCell>{row.taxAmount.toFixed(2)}</TableCell>
            </TableRow>
            <TableRow>
       {
        row?.serial&&(
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
          <Collapse in={openSerialDetail === row.id} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 1 }}>
              <Table size="small" aria-label="purchases">
                <TableHead>
                  <TableRow>
                    <TableCell>Description</TableCell>
                    <TableCell>Number</TableCell>
                    <TableCell>Remark</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {row?.serial?.map((serial) => (
                    <TableRow key={serial?.serialNumber}>
                       <TableCell component="th" scope="row">
                        {
                          getSerialDefName(serial?.serialDef as string)
                        }
                      </TableCell>
                      <TableCell component="th" scope="row">
                        {serial?.serialNumber}
                      </TableCell>
                      <TableCell>{serial?.remark}</TableCell>
                    
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
        )
       }
      </TableRow>
          </>  
          ))}
        </TableBody>
      </Table>
    </TableContainer>
)
}
export default function Vform({mode}:{mode:'EDIT'|'CREATE'}){
  const loggedinUserCode = localStorage.getItem('code')
  const {vId,vCode} = useParams()
  const {data:documentInfo,isInitialLoading} = useQuery({
    queryKey:['document_info'],
    queryFn:()=>getDocumentToUpdateInfo(vCode as string),
    enabled:!!vCode
    },
  )
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };
  const openReference = Boolean(anchorEl);
  const popperId = openReference ? 'simple-popper' : undefined;
  const theme = useTheme();
  const [lineItems,setLineItems] = React.useState<LINEITEM[]>([])
  const matches = useMediaQuery(theme.breakpoints.down('sm'));
  const date = dayjs()
  const navigate = useNavigate()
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
  const clearDocumentFields = ()=>{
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
       setArticle(null)
 
 }
  const mutation = useMutation({
    networkMode:'always',
    mutationFn:mode==='CREATE'?saveV:updateDocument,
    onSuccess:()=> {
      clearDocumentFields()
      queryClient.invalidateQueries({queryKey:['voucher_info']})
      refetch()
      navigate(`/v/${vId}/create`)
    },
    onError:()=>{
      setNotficationSeverity('error')
      
    },
    onSettled:()=>{
      setNotificationSnackbarOpen(true)
    }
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
  }>({
    id:'',
    code:''
  })

  const handleRowClick = (e:React.MouseEvent<HTMLTableRowElement>,row:typeof selectedRow)=>{
      if(e.detail===1){
          setSelectedRow(row)
          return
      }
      handleRemoveLineItem()
  }
  const {data:voucherInfo,isLoading:voucherInfoLoading,error,refetch} = useQuery({
    queryKey:['voucher_info',vId],
    queryFn:()=>getVoucherInfo({voucherDef:vId as string,loggedInUserCode:loggedinUserCode as string}),
   })
 const {data:documentReferences,isLoading:referenesLoading} = useQuery({
  queryKey:['document_references'],
  queryFn:()=>getDocumentReference(vId as string),
  enabled:openReference
 })
const handleRemoveLineItem = ()=>{
  const selectedArticle = voucherInfo?.article?.find((item:any)=>item?.ArticleCode === selectedRow?.code)
  let selectedLineItem = lineItems.find(lt=>lt.id == selectedRow?.id)
  console.log(selectedLineItem)
  const calculatedUnitPrice = Number(((selectedLineItem?.unitPrice as number)*(1+selectedArticle?.TaxValue/100)).toFixed(2))
  setArticle(selectedArticle)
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
const [article,setArticle] = React.useState<any>(null)
const [articleInputValue,setArticleInputValue] = React.useState('')
const [itemCode,setItemCode] = React.useState('')
const [itemUomDescription,setItemUomDescription] = React.useState('')
const [itemCategoryDescription,setItemCategoryDescription] = React.useState('')
const [doucumentNote,setDocumentNote] = React.useState('')
const handleArticleChange = (e:any,newValue:any)=>{
  if(newValue === null){
    setArticle(newValue)
    setItemCode('')
    setItemUomDescription('')
    setItemCategoryDescription('')
  }
  setArticle(newValue)

}
console.log(article)
const  handleAddLineitem = (item:LINEITEM)=>{
  const mandatorySerials = rows?.filter((r:any)=>r.isMandantory)
  const serialWithValues = rows?.filter((r:any)=>r.serialNumber)
  if(watch('unitPrice')===0 || !Boolean(watch('unitPrice'))){
     setZeroPriceAlert(true)
     return
  }
  
  if((sourceStoreBalance! < watch('qty')) && (useOnlyAvailableArticle)){
    setInsufficientBalanceAlert(true)
    return
   }
   if(rows?.length>0 && rows?.map((ir:any)=>ir.isMandantory)?.includes(true) && !checkMandatorySerialFields(mandatorySerials)){
    setSerialModal(true)
    return
  }
  //  console.log(item)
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
    if(duplicate && !duplicate.serial && !item.serial){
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
   setArticleInputValue('')
   setArticle(null)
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
  voucherInfo?.vouher_extension_by_defn?.forEach((ext:any)=>{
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
const enableSourceStore = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Enable Source Store')?.currentValue === 'True'
const enableDestinationStore = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Enable Destination Store')?.currentValue === 'True'
const isStoreMoving = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Is Store Moving Voucher')?.currentValue === 'True'
const mandatorySourceStore = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Mandatory Source Store')?.currentValue === 'True'
const useFlexibleDate = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Use Flexible Date')?.currentValue === 'True'
const taxPriority = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Tax Priority')?.currentValue
const voucherTaxType = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Voucher Tax Type')?.currentValue
const valueIsTaxInclusive =  voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Value is Tax Inclusive')?.currentValue === 'True'
const mandatoryDestinationStore = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Mandatory Destination Store')?.currentValue === 'True'
const useOnlyAvailableArticle = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Use Only Available Article')?.currentValue === 'True'
const enableNewConsignee = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Enable New Consignee Maintenance')?.currentValue === 'True'
const enableNewItem = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Enable New Article Maintenance')?.currentValue === 'True'
const serialInuptType = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Serial Input Type')?.currentValue
const {data:lifoAndBalance} = useQuery({
  queryKey:['lifoAndBalance',article,destinationStore],
  queryFn:()=>getLifoAndBalance(destinationStore?.store,article?.ArticleCode)
})
const {data:itemDetail} = useQuery({
  queryKey:['item_detail',article],
  queryFn:()=>getItemDetail(article?.ArticleCode as string),
  enabled:Boolean(article)
})

const {data:balanceOnSourceStore} = useQuery({
  queryKey:['sourceStoreBalance',article,sourceStore],
  queryFn:()=>getLifoAndBalance(sourceStore?.store,article?.ArticleCode)
})
// handle voucher save
const handleVSave = async ()=>{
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
    voucher_data:{
      code:mode==='CREATE'?voucherInfo?.voucher_code:documentInfo?.voucher_data?.code,
      voucherDefinition:Number(vId),
      consignee:consignee?.code,
      IssuedDate:dayjs(issueDate).format('YYYY-MM-DD HH:mm:ss.SSS'),
      year:dayjs(issueDate).get('year'),
      month:dayjs(issueDate).get('month')+1,
      date:dayjs(issueDate).get('date'),
      IsIssued:voucherInfo?.role_activity_privillage?.find((activity:any)=>activity?.objectstate === 'PREPARED')?.hasIssuingEffect?'True':"False",
      IsVoid:'False',
      grandTotal:lineItems.reduce((acc,cv)=>(acc+(cv.total+cv.taxAmount)),0),
      period:null,
      remark:'',
      type:'LKUP000000853',
      
      latestObj:mode==='CREATE'?"OSD000000043":"OSD000000051",
      // latActivity: "act123456",
    },
    line_item_data:lineItems.map(lt=>(
      {
        // voucher:voucherInfo?.voucher_code,
        article:lt.code,
        unitAmt:lt.unitPrice,
        quantity:lt.Qty,
        UOM:lt.uom,
        totalAmount:lt.total,
        taxableAmount:lt.total,
        taxAmount:lt.taxAmount,
        calculatedCost:0,
        tax:lt.taxType.toString(),
        serial_data:lt.serial ?
          lt.serial?.map((s)=>(
            {
              serialDefinition:s.code,
              number:s.serialNumber,
              remark:s.remark
            }
          ))
          :
          null
        
      }
    )),
    activity_data: {
      orgUnitDef: "OUD000000049",
      device: null,
      user:localStorage.getItem('code'),
      // remark: "Test from ui",
      activitiyDefinition:mode === 'CREATE'?
          voucherInfo?.role_activity_privillage?.find((activity:any)=>activity?.objectstate === 'PREPARED')?.activityDefinition
          :voucherInfo?.role_activity_privillage?.find((activity:any)=>activity?.objectstate === 'EDITED')?.activityDefinition
          ,
  },
  voucher_value_data: {
    discount: 0,
    subTotal:lineItems.reduce((acc,cv)=>(acc+cv.total),0),
    additionalCharge: 0,
    // remark: 'test from ui'
},

tax_transaction_data: {    
  taxType: 1,
  taxableAmount: lineItems.reduce((acc,cv)=>(acc+cv.total),0),
  taxAmount: lineItems.reduce((acc,cv)=>(acc+cv.taxAmount),0),
  // remark:" Test from ui"
},
store_taransaction_data: {
        
  source: sourceStore?sourceStore?.store:null,
  destination: destinationStore?destinationStore?.store:null,
  hasEffet: isStoreMoving?"True":"False",
  // remark: "Test from ui"
},

voucher_extension_transaction_data:extenssionDescription?createExtenssionObject(extenssionDescription):null
  }
 if(doucumentNote)(
  vData.voucher_note_data = {note:doucumentNote}
 )
 
 if(mode==='CREATE'){
  vData.iscinema = 'False'
  vData.objectType = "CoMP000000129"
 }
 if(enableDestinationStore&&mandatoryDestinationStore&&!destinationStore){
  handleOpenMandatoryFieldAlerts('destinationStore')
  return
 }
//  if(enableSourceStore&&mandatorySourceStore&&!sourceStore){
//   handleOpenMandatoryFieldAlerts('sourceStore')
//   return
//  }
 for (let i=0;i<voucherInfo?.vouher_extension_by_defn?.length;i++){
  let vExt = voucherInfo?.vouher_extension_by_defn[i]
  if(vExt?.IsMandatory){
    if(!voucherExtenssions![`${vExt?.code}`]){
      handleOpenMandatoryFieldAlerts(`${vExt?.description}`)
      return
    }
    
  }
  
 }
 mutation.mutate(vData)
// console.log(vData)
}
const [currentStockBalance,setCurrentStockBalance] = React.useState()
const [sourceStoreBalance,setSourceStoreBalance] = React.useState()
const hasPrepareAccess = voucherInfo?.role_activity_privillage?.find((ra:any)=>ra.ADdescription === 'PREPARED')
const [openSerialModal,setSerialModal] = React.useState(false)

const [rows, setRows] = React.useState<GridRowsProp>([]);
const [serialSelectionData,setSerialSelectionData] = React.useState([])
const [selectedSerials,setSelectedSerials] = React.useState('')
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
    setArticle(null)

    
},[vId])
React.useEffect(()=>{
  setVoucherExtenssions(
    voucherInfo?.vouher_extension_by_defn?.reduce((acc:any,cv:any)=>({
      ...acc, [cv?.code]:""
    }),{})
  )
const defaultSourceStore = voucherInfo?.source_store?.find((store:any)=>store?.isDefault)
const defaultDestinationStore = voucherInfo?.destination_store?.find((store:any)=>store?.isDefault)

if(defaultSourceStore){
  setSourceStore(defaultSourceStore)
}
if(defaultDestinationStore){
  setDestinationStore(defaultDestinationStore)
}
},[voucherInfo])
React.useEffect(()=>{
 
  if(article === null){
    setItemCode('')
    setItemUomDescription('')
    setItemCategoryDescription('')
    reset()
    setRows([])
    setSerialSelectionData([])
    setValue('unitPrice',0)
    return
  }
 
  setItemCode(article?.ArticleCode)
  setItemUomDescription(article?.Unit)
  setItemCategoryDescription(article?.preferenceDesc)
  setCurrentStockBalance(undefined)
  
  
},[article])
React.useEffect(()=>{
  if(itemDetail){
    const removedItemSerialInfo = rows?.find((r)=>r.item === article?.ArticleCode)
    const initialRows: GridRowsProp = itemDetail?.serial_definition?.map((sDef:any)=>(
      {
      
        serialDef:sDef?.description,
        serialNumber:'',
        item:sDef?.article,
        remark:'',
        productionDate:null,
        expirationDate:null,
        code:sDef.code,
        isMandantory:sDef.isMandantory,
      }
    ));
    if(Array.isArray(initialRows) && !removedItemSerialInfo?.serialNumber){
   
      setRows(initialRows)
     
    }
  }
},[itemDetail])
React.useEffect(()=>{
  if(vCode){
  const providedConsignee = voucherInfo?.first_consignee.find((consignee:any)=>consignee.code === documentInfo?.voucher_data?.consignee)
  const providedSourceStore = voucherInfo?.source_store.find((ss:any)=>ss?.store === documentInfo?.store_taransaction_data?.source)
  const providedDestinationStore = voucherInfo?.destination_store.find((ds:any)=>ds?.store === documentInfo?.store_taransaction_data?.destination)
  const providedNote = documentInfo?.voucher_note_data?.note
  const providedIssueDate = dayjs(documentInfo?.voucher_data?.IssuedDate)
  const providedExtenssions = documentInfo?.voucher_extension_transaction_data?.reduce((acc:any,cv:any)=>({
    ...acc, [cv?.voucherExtension]:cv?.number
  }),{})
  const providedLineItems = documentInfo?.line_item_data?.map((ltData:any)=>(
    {
      code:ltData?.articleCode,
      name:ltData?.articleName,
      unitPrice:ltData?.unitAmt,
      Qty:ltData?.quantity,
      total:ltData?.totalAmount,
      taxAmount:ltData?.taxAmount,
      uom:ltData?.UOM,
      taxType:ltData?.taxId,
      serial:ltData?.serial_definition?.map((s:any)=>(
        {
          serialDef:s?.description,
          code:s?.serialDefinition,
          isMandantory:s?.isMandantory,
          serialNumber:s?.number,
          item:s?.article,
          remark:'',
        }
      ))
      
    }
  ))
  setIssueDate(providedIssueDate)
  setVoucherExtenssions(providedExtenssions)
  setDocumentNote(providedNote)
  setConsignee(providedConsignee)
  setSourceStore(providedSourceStore)
  setDestinationStore(providedDestinationStore)
  setLineItems(providedLineItems)
  
  }
},[vCode,documentInfo])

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
  setArticle(null)
 }

},[mode])
React.useEffect(()=>{
  if(lifoAndBalance?.LIFO?.at(0)?.unitAmt && mode === 'CREATE'){
    setValue('unitPrice', lifoAndBalance?.LIFO?.at(0)?.unitAmt as number)
  }
  if(lifoAndBalance?.stock_balance?.at(0)?.currentBalance){
    setCurrentStockBalance(lifoAndBalance?.stock_balance?.at(0)?.currentBalance)
  }
},[lifoAndBalance])
React.useEffect(()=>{
  if(balanceOnSourceStore?.stock_balance?.at(0)?.currentBalance){
    setSourceStoreBalance(balanceOnSourceStore?.stock_balance?.at(0)?.currentBalance)
  }
},[balanceOnSourceStore])
React.useEffect(()=>{
  if(article===null){
    setSourceStoreBalance(undefined)
  }
},[article,lineItems])
React.useEffect(()=>{
  const serials = rows?.map((r)=>r.serialNumber)
  setSelectedSerials(serials?.join(','))
},[rows])
const disableSave = (lineItems?.length === 0) 
console.log(lineItems)
return(
      <>
<Box sx={{display:'flex',flexDirection:'column',alignItems:'center',gap:1,height:'98vh',}}>
        <Dialog
        open={zeroPriceAlert}
        onClose={()=>setZeroPriceAlert(false)}
        >
          <DialogContent>
            <DialogContentText>
              Price Can not  be zero plase enter a valid Amount
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button size='small' onClick={()=>setZeroPriceAlert(false)}>
              Ok
            </Button>
          </DialogActions>
        </Dialog>
        <Dialog
        open={insufficientBalanceAlert}
        onClose={()=>setInsufficientBalanceAlert(false)}
        >
          <DialogContent>
            <DialogContentText>
              You don't have enough balance on the selectd source store
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button size='small' onClick={()=>setInsufficientBalanceAlert(false)}>
              Ok
            </Button>
          </DialogActions>
        </Dialog>
         {
          mandatoryFieldAlert['destinationStore']&&(
            <Dialog
            open={mandatoryFieldAlert['destinationStore']}
            onClose={()=>handleCloseMandatoryFieldAlerts('destinationStore')}
            >
              <DialogContent>
                <DialogContentText>
                  Destination Store is Mandatory
                </DialogContentText>
              </DialogContent>
              <DialogActions>
                <Button size='small'
                onClick={()=>handleCloseMandatoryFieldAlerts('destinationStore')}
                >
                  Ok
                </Button>
              </DialogActions>
            </Dialog>
          )
         }
           {
          mandatoryFieldAlert['sourceStore']&&(
            <Dialog
            open={mandatoryFieldAlert['sourceStore']}
            onClose={()=>handleCloseMandatoryFieldAlerts('sourceStore')}
            >
              <DialogContent>
                <DialogContentText>
                  Source Store is Mandatory
                </DialogContentText>
              </DialogContent>
              <DialogActions>
                <Button size='small'
                onClick={()=>handleCloseMandatoryFieldAlerts('sourceStore')}
                >
                  Ok
                </Button>
              </DialogActions>
            </Dialog>
          )
         }
         {
             voucherInfo?.vouher_extension_by_defn?.map((vExt:any)=>{
               return   vExt?.IsMandatory?  
               <Dialog
               open={mandatoryFieldAlert[`${vExt?.description}`] as boolean}
               onClose={()=>handleCloseMandatoryFieldAlerts(`${vExt?.description}`)}
               >
                 <DialogContent>
                   <DialogContentText>
                     {vExt?.description} is Mandatory
                   </DialogContentText>
                 </DialogContent>
                 <DialogActions>
                   <Button size='small'
                   onClick={()=>handleCloseMandatoryFieldAlerts(`${vExt?.description}`)}
                   >
                     Ok
                   </Button>
                 </DialogActions>
               </Dialog>:null
             })
         }
         {
          openReference&&(
            <ReferencesModal data={documentReferences} loading={referenesLoading} open={openReference} id={popperId} anchorEl={anchorEl} />
          )
         }
       {
        voucherInfoLoading||isInitialLoading ?(
          <VSkeleton/>
        ):
        error?
        (
          <div style={{marginTop:100}}>
             <Alert severity="error">
              {error?.toString()}
             </Alert>
    </div>
        )
        :
        (
          <>          
            <Box sx={{flexGrow:1,width:'100%'}}>
            <Box sx={{display:'flex',justifyContent:'space-between',borderBottom:'1px solid black',alignItems:'center'}}>
              <Box>
              <Vtitle title=
                {sampleDocuments?.find(sv=>sv?.voucherDef!.toString()===vId as string)?.name as string}
              />
              </Box>
              <Box>
              <TextField
            sx={{width:`${voucherInfo?.voucher_code.length}ch`}}
            defaultValue={mode==='CREATE'?voucherInfo?.voucher_code:vCode}
            InputProps={{
              readOnly: true,
            }}
            variant="standard"
          />
              </Box>
             <Box sx={{display:'flex',gap:1}}>
             <Tooltip title={`New Document}`}>
              <IconButton 
              onClick={
                ()=>{
                  navigate(`/v/${vId}/create`)
                  clearDocumentFields()
                }
              }
              size='large'
              >
              <ArticleIcon fontSize='inherit'/>
              </IconButton >
              </Tooltip>
              <Tooltip title={`Browse ${sampleDocuments?.find(sv=>sv?.voucherDef!.toString()===vId as string)?.name as string}`}>
              <IconButton 
              onClick={()=>navigate(`/v/${vId}/view`)}
              size='large'
              >
              <PreviewIcon fontSize='inherit'/>
              </IconButton >
              </Tooltip>
               <Tooltip title="References">
                <IconButton
                aria-describedby={popperId}
                 size='large'
                 onClick={handleClick}
                 >
                  <SourceIcon fontSize='inherit'/>
                </IconButton>
               </Tooltip>
                <Tooltip title="settings">
                <IconButton size='large'>
              <SettingsIcon fontSize='inherit'/>
              </IconButton>
                </Tooltip>
             </Box>
            </Box>
            <Box>
            <Grid container spacing={4}>
                <Grid item xs={12} sm={8} >
                <Paper sx={{padding:theme.spacing(1)}}>
                {
            [
            {objectKey:'first_consignee',label:'Consignee'},
            // {objectKey:'second_consignee',label:'Second Consignee'},
            // {objectKey:'thired_consignee',label:'Third Consignee'},
            // {objectKey:'fourth_consignee',label:'Fourth Consignee'},
          ].map((con,index)=>{
            
            return (
               <Box key={con.objectKey} sx={{width:"100%",alignItems:'center',gap:1,display:voucherInfo[con.objectKey].length>0?'flex':'none'}}>
                    <Box sx={{flexGrow:1,}}>
                    <Autocomplete
                  sx={{mt:1}}
                  options={
                    
                    voucherInfo?voucherInfo[con.objectKey]?.filter((obj:any, index:any, self:any) =>
                    index === self.findIndex((t:any) => t.name === obj.name)):[]
                  }
                  renderInput={(params) => <TextField {...params}
                  // label={con.label} 
                  label={[con?.label]} 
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
                    </Box>
                    <Box sx={{display:'flex',alignItems:'center'}}>
                      <Box sx={{display:Boolean(consignee?.idNumber)?'':'none',background:theme.palette.primary.main,color:'white',p:.2}}>
                      <Typography >
                        {consignee?.idNumber}
                      </Typography>
                      </Box>
                       {
                        enableNewConsignee&&(
                          <Box>
                          <Tooltip title="Add new Consignee">
                          <IconButton
                          size='large'
                          onClick={()=>setOPenNewConsigneeModal(true)}
                          >
                           <AddCircleOutlinedIcon fontSize='inherit'/>
                           </IconButton>
                          </Tooltip>
                          </Box>
                        )
                       }
                     
                    </Box>
                  </Box>
            )
          }
             
            )
                    
                  }
                 <Box sx={{display:'flex',alignItems:'center',gap:1}}>
                  <Box sx={{flexGrow:1}}>
                  <Autocomplete
                  sx={{mt:1}}
                  options={voucherInfo?removeDuplicates(voucherInfo['article']):[]}
                  renderInput={(params) => <TextField {...params}
                  label={`Item`} 
                   />}
                  value={article}
                  inputValue={articleInputValue}
                  onInputChange={(event, newInputValue) => {
                    setArticleInputValue(newInputValue);
                  }}
                  isOptionEqualToValue={(option,value)=>option?.ArticleCode === value?.ArticleCode}
                  filterOptions = {articleFilterOptions}
                  onChange={handleArticleChange}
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
                  </Box>
                  {
                    enableNewItem&&(
                      <Box>
                      <Tooltip title="Add new Item">
                      <IconButton
                      size='large'
                      // onClick={()=>setOPenNewConsigneeModal(true)}
                      >
                       <AddCircleOutlinedIcon fontSize='inherit'/>
                       </IconButton>
                      </Tooltip>
                      </Box>
                    )
                  }
                 </Box>
                  <Box sx={{mt:3,display:'flex',flexDirection:matches?'column':'row',justifyContent:'space-between',gap:1}}>
                <TextField value={itemCode} placeholder="Code" inputProps={{readOnly:true}}/>
                <TextField value={itemUomDescription} placeholder="UOM" inputProps={{readOnly:true}}/>
                <TextField value={itemCategoryDescription} placeholder="Description" inputProps={{readOnly:true}}/>
                </Box>
                <Stack sx={{alignSelf:'start',mt:4,border:'1px solid black',p:.5}} direction="row" spacing={2}>
                 <Button
                  disabled={!Boolean(article)}
                  sx={{height:'32px',borderRadius:'20px'}} 
                  variant="text"
                  onClick={()=>handleAddLineitem(
                    {
                      id:randomId(),
                      code:article?.ArticleCode as string,
                      name:article?.ArticleName as string,
                      unitPrice:valueIsTaxInclusive?
                      watch('unitPrice')/(1+article?.TaxValue/100)
                      :
                      watch('unitPrice')
                      ,
                      Qty:watch('qty'),
                      total:valueIsTaxInclusive?
                      (watch('qty') * watch('unitPrice'))/(1+(article?.TaxValue/100))
                      :
                      watch('qty') * watch('unitPrice'),
                      taxAmount:valueIsTaxInclusive?
                      (watch('qty') * watch('unitPrice'))/(1+(article?.TaxValue/100))*(article?.TaxValue/100)
                      :
                      (article?.TaxValue/100)*(watch('qty') * watch('unitPrice')),
                      uom:article?.uom as string,
                      taxType:article?.tax as number,
                    }
                  )}
                  >Add</Button>
                 <Button
                   disabled = {!selectedRow.code && !selectedRow.id}
                   sx={{height:'32px',borderRadius:'20px'}} 
                   variant="text"
                   onClick={handleRemoveLineItem}
                   >Remove</Button>
                 <Button 
                 sx={{height:'32px',borderRadius:'20px'}} 
                 variant="text"
                 disabled={lineItems?.length===0}
                 onClick={handleClearLineItem}
                 >Clear all</Button>
                </Stack>
                <LineitemTable lineItems={lineItems} onRowClick={handleRowClick} selectedRow={selectedRow} />
                <TextField 
                value={doucumentNote}
                onChange={(e)=>setDocumentNote(e.target.value)}
                sx={{mt:3,width:'100%'}} label="Note" placeholder='Some note about the document' />
                </Paper>
                </Grid>
                <Grid  item sm={4} xs={12}>
                <Paper sx={{padding:theme.spacing(1),maxHeight:340,overflowY:'auto'}}>
                <Stack spacing={1}>
                  {/* set a min value of 1 to an input element */}
                   <DatePicker  label="Date" value={issueDate} onChange={(newValue)=>setIssueDate(newValue)} disabled = {!useFlexibleDate}/>
                  <Controller
                   name='qty'
                   control={control}
                   rules = {{required:true}}
                   render = {({field})=><TextField inputProps={{min:1}} label='Quantity' type='number'  {...field}/>}
                  />
                  <Controller
                  name="unitPrice"
                  control={control}
                  rules={{required:true}}
                  render = {({field})=><TextField type={'number'}  label='Price'
                  inputProps={{min:0}}
                  {...field}/>}
                  />
                  {
                    <Box sx={{display:'flex',alignItems:'center',}}> 
                     <Box sx={{flexGrow:1,display:'flex',alignItems:'center',gap:1}}>
                     <Typography >
                        Serial Number
                      </Typography>
                    
                    <IconButton
                    disabled = {
                      !Array.isArray(rows) || rows?.length === 0
                    }
                    onClick={()=>setSerialModal(true)}
                    >
                        <AddIcon color='primary'/>
                      </IconButton>
                    </Box>
                  <Box sx={{width:'50%'}}>
                    <TextField
                    value={selectedSerials}
                    inputProps={{readOnly:true}}/>
                  </Box>
                    </Box>  
                  }
                  {
                  /* from store */
                  enableSourceStore&&(
                    <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                      <Box>
                              <span style={{border:'1px solid black',padding:'4px',borderRadius:'4px',color:'white',background:theme.palette.primary.main}}>
                                {sourceStoreBalance}
                              </span>
                            </Box>
                       <Box sx={{flexGrow:1}}>
                          <Autocomplete
                          value={sourceStore}
                          inputValue={sourceStoreInputValue}
                          onInputChange={(e:any,newValue:any)=>setSourceStoreInputValue(newValue)}
                          onChange={handleSourceStoreChange}
                          options={voucherInfo?voucherInfo?.source_store:[]}
                          getOptionLabel={(option:any)=>option?.remark}
                          renderInput={(params) => <TextField {...params} label="Source Store" />}
                          />
                    </Box>
                   </Box>
                  )
                  }
                  
                  {
                    enableDestinationStore&&(
                     <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                        
                            <Box>
                              <span style={{border:'1px solid black',padding:'4px',borderRadius:'4px',color:'white',background:theme.palette.primary.main}}>
                                {currentStockBalance}
                              </span>
                            </Box>
                        
                       <Box sx={{flexGrow:1}}>
                       <Autocomplete
                      value={destinationStore}
                      inputValue={destinationStoreInputValue}
                      onInputChange={(e:any,newValue:any)=>setDestinationStoreInputValue(newValue)}
                      onChange={handleDestinationStoreChange}
                      options={voucherInfo?voucherInfo?.destination_store:[]}
                      getOptionLabel={(option:any)=>option?.remark}
                      renderInput={(params) => <TextField {...params} label="Destination Store" />}
                     />
                       </Box>
                     </Box>
                    )
                  }
                   {/* voucher extenssions */}
                  
                   {
                    voucherInfo?.vouher_extension_by_defn?.map((ve:any)=>{
                     
                      return  (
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
                        placeholder={ve.description} 
                        type='text' name={ve.code}
                        onFocus={(e)=>e.target.type="date"}
                        onBlur={(e)=>e.target.type="text"}
                        onChange={handleVoucherExtenssionChange} 
                        value={voucherExtenssions?voucherExtenssions[`${ve.code}`]:undefined}
                         />:
                        <TextField 
                        id={ve.description}
                        onChange={handleVoucherExtenssionChange} 
                        value={voucherExtenssions?voucherExtenssions[`${ve.code}`]:undefined}
                         key={ve.description} name={ve.code} label={ve.description} inputProps={{required:ve.IsMandatory}}/>
                      )
                    }
                    )
                   }    
                </Stack>
                </Paper>
                <Paper>
                <AmountInfo 
                subT={lineItems?.reduce((acc,cv)=>(acc+cv.total),0)}
                additionalCharge={0}
                discount={0}
                taxableAmnt={lineItems?.reduce((acc,cv)=>(acc+cv.total),0)}
                taxAmnt={lineItems?.reduce((acc,cv)=>(acc+cv.taxAmount),0)}
                grandTotal={
                  // documentInfo?.voucher_data?.grandTotal && mode==='EDIT'?
                  // documentInfo?.voucher_data?.grandTotal:
                  lineItems?.reduce((acc,cv)=>(acc+(cv.total+cv.taxAmount)),0)
                }
                />
                </Paper>
                
                </Grid>
            </Grid>
            </Box>
            </Box>
          
      
          <Box sx={{display:'flex',width:'100%',height:'45px',background:'#1A2027',alignItems:'center'}}>

          <Box sx={{flexGrow:1}}>
          <Button
          sx={{size:'small',ml:1,color:'white',borderRadius:'20px',}}
          variant='text'
          >Cancel</Button>
          {/* <Button
          onClick={handlePrint}
          sx={{ml:2,color:'white'}}
          variant='text'
          >Print or preview</Button> */}
          </Box>
          <Button
          onClick={handleVSave}
          disabled={mutation.isLoading || disableSave}
          size='small'
          sx={{
            borderRadius:'20px',mr:1,
            '&:disabled':{
              color:'white',
              border:'1px solid green'
            }
          }}
          >
           {
             mutation.isLoading?'Saving...':'Save'
           }
           </Button>
           {/* <Box style={{display:'none'}}>
         <Vpreview ref={componentRef} data={[]} title={sampleDocuments?.find(sv=>sv?.voucherDef!.toString()===vId as string)?.name as string}/>
       </Box> */}
       </Box>
        
       
          </>
        )
       }
          {
            openNewConsigneeModal&&(
              <Dialog
               
               aria-labelledby="draggable-new-consignee"
              //  style={{cursor:'move'}}
               onClose={()=>setOPenNewConsigneeModal(false)}
               open={openNewConsigneeModal}
               PaperComponent={PaperComponent}
               >
                <DialogTitle style={{ cursor: 'move' }} id='draggable-new-consignee'>
          
        </DialogTitle>
                  <DialogContent>
                  <SupplierForm closeForm={()=>setOPenNewConsigneeModal(false)}/>
                  </DialogContent>
              </Dialog>
            )

          }
          {
            openSerialModal&&(
              <SerialDefModal 
              serialSelectionData={serialSelectionData}
              setSerialSelectionData = {setSerialSelectionData}
              type={serialInuptType} rows={rows} setRows={setRows} open={openSerialModal} handleClose={()=>setSerialModal(false)}
              />
            )
          }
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
         
       </Box>
      
    
      </>
    )
}