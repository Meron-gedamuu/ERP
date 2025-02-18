import { Box, Divider, Stack, Typography,IconButton, TextField, Tooltip, Button, Autocomplete, Paper,useTheme, Drawer, Alert } from "@mui/material";
import Grid from "@mui/material/Grid";
import AddIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import CloseIcon from '@mui/icons-material/Close'
import { useNavigate, useParams } from "react-router-dom";
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { styled } from '@mui/material/styles';
import DoDisturbOnOutlinedIcon from '@mui/icons-material/DoDisturbOnOutlined';
import { useContext, useEffect, useState } from "react";
import { randomId } from "@mui/x-data-grid-generator";
import React from "react";
import MenuItem from '@mui/material/MenuItem';
import { DrawerHeader, drawerStateContext, drawerWidth } from "../root";
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import Fade from '@mui/material/Fade';
import { DatePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import CustomerForm from "../consignee/consigneeForm";
import HighlightOffOutlinedIcon from '@mui/icons-material/HighlightOffOutlined';
import saveDocument from "../../api/document/saveDocument";
import CustomAlert from "../../components/common/alert";
import getOrderDetail from "../../api/document/orders/getOrderDetail";
import { FadingBalls } from "react-cssfx-loading";
import InitializeDocument from "../../api/document/initializeDocument";
import removeDuplicates from "../../Utils/removeDuplicates";
import getLookups from "../../api/common/getLookups";
import updateDocument from "../../api/document/updateDocumentByCode";
import { BranchContext } from "../../components/context/branchContext";
import getDocumentToUpdateInfo from '../../api/document/getDocumentInfoBycode';
import getUserDetail from "../../api/User/getUserDetail";
import getOrders from "../../api/document/orders/getOrders";
interface OrderFormProps {
  mode:'EDIT'|'CREATE'
}

const date = dayjs()
interface LineItemRow {
  id:string
  description:string,
  Qty:string
  unitAmnt:string
  placeHolder?:string,
  frameBaseName?:string,
  frameCode?:string,
  taxId?:string,
  taxAmount?:number
  taxableAmount?:number,
  totalAmount?:number,
  taxValue:number,
}
export interface PaymentRow  {
  id:string,
  method:string;
  amount:string;
  referenceNumber?:string;
  remark?:string
}
const options = ['105 Brown', '108 Red']
export const TableTextField = styled(TextField)(({theme})=>({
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
const PaymentDetailField = styled(TextField)(({theme})=>({

  '& .MuiOutlinedInput-root': {
     backgroundColor:'white',
    '&:hover fieldset': {
      borderColor: theme.palette.primary.main,
    },
    '&.Mui-focused fieldset': {
      borderColor: theme.palette.primary.main,
      borderWidth:'thin',
    },
  },
}));
export const StyledTableCell = styled(TableCell)(({ theme }) => ({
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
export const StyledTableRow = styled(TableRow)(({ theme }) => ({
  
  '&:last-child td, &:last-child th': {
  // borderRight:'none'
  },
}));
export default function OrderForm(props:OrderFormProps){
  const {mode} = props
  const navigte = useNavigate()
  const {orderCode} = useParams()
  const [value, setValue] = React.useState<any>(null);
  const [inputValue, setInputValue] = React.useState('');
  const {open} = useContext(drawerStateContext)
  const [code,setCode] = useState('')
  const theme = useTheme()
  const [orderDate,setOrderDate] = React.useState<typeof date|null>(date)
  const [deliveryDate,setDeliveryDate] = React.useState<typeof date|null>(date.add(1,'day'))
  const [documentNote,setDocumentNote] = React.useState('')
  const [customer,setCustomer] = useState<any>(null)
  const [customerInputValue,setCustomerInputValue] = useState('')
  const [openAddCustomer,setOpenAddCustomer] = useState(false)
  const queryClient = useQueryClient()
  const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
  const handleNotificationSnackbarClose = ()=>{
    setNotificationSnackbarOpen(false)
  }
  const {data:userDetail,isLoading:userDetailLoading} = useQuery({
    queryKey:['userDetail'],
    queryFn:()=>getUserDetail({userCode:localStorage.getItem('code') as string}),
  })
  const {data:orders,isLoading} = useQuery({
    queryKey:['orders',orderCode],
    queryFn:()=>getOrders({
      code:orderCode as string,
      branch:userDetail?.at(0)?.organizationunitdefinition?.map((b:any)=>b?.code)?.join(','),
    })
   })
   const {data:documentInfo} = useQuery({
    queryKey:['document_info'],
    queryFn:()=>getDocumentToUpdateInfo(orderCode as string),
    // enabled:!!orderCode
    },
  )
   const {data:lineItemDetail,isLoading:lineItemsloading} = useQuery({
    queryKey:['lineitem_detail'],
    queryFn:()=>getOrderDetail({
      orderCode:orderCode as string,
      voucherDefinition:'102',
    })
})
  const {data:customers,refetch:refetchCustomer} = useQuery({
    queryKey:['customersForDb'],
    queryFn:()=>getConsigneesForDocumentBrowser({
        gslType:6,
      })
})
const {data:paymentMethods} = useQuery({
  queryKey:['paymentMethods'],
  queryFn:()=>getLookups('Payment Methods','CoMP000000188')
})
const loggedinUserCode = localStorage.getItem('code')
const {activeBranch} = React.useContext(BranchContext)
const {data:orderSettings,isLoading:orderSettingsLoading,isError,error} = useQuery({
  queryKey:['order_settings',activeBranch],
  queryFn:()=>InitializeDocument({voucherDef:'102',loggedInUserCode:loggedinUserCode as string,branch:activeBranch}),
 })
 const useFlexibleDate = orderSettings?.configuration.find((conf:any)=>conf?.attribute == 'Use Flexible Date')?.currentValue === 'True'
  const [rows,setRows] = useState<LineItemRow[]>([
    {
      id:randomId(),
      description:'',
      Qty:'1',
      unitAmnt:'0',
      placeHolder:'click to select an item',
      frameBaseName:'',
      taxId:'',
      taxAmount:0,
      taxableAmount:0,
      totalAmount:0,
      taxValue:0,
    }
  ])
  const [paymentRows,setPaymentRows] = useState<PaymentRow[]>([
    {
      id:randomId(),
      method:'LKUP000000508',
      amount:'0',
      referenceNumber:'',
      remark:'',
    }
  ])
  const onlyOneItemLeft = rows?.length === 1
  const handleLineItemRemove = (id:string)=>{
  if(onlyOneItemLeft){
    return;
  }
  setRows(rows.filter((row:any)=>row.id !== id))
  }
  const handleLineItemAdd = ()=>{
    setRows([...rows,{
      id:randomId(),
      description:'',
      Qty:'1',
      unitAmnt:'0',
      placeHolder:'click to select an item',
      frameBaseName:'',
      taxId:'',
      taxAmount:0,
      taxableAmount:0,
      totalAmount:0,
      taxValue:0,
    }])
    setValue(null)
  }
  const onlyOnePaymentRowLeft = paymentRows?.length === 1
  const handlePaymentRowRemove = (id:string)=>{
  if(onlyOnePaymentRowLeft){
    return;
  }
  setPaymentRows(paymentRows.filter((row:any)=>row.id !== id))
  }
  const handlePaymentRowAdd = ()=>{
    setPaymentRows([...paymentRows,{
      id:randomId(),
      method:'LKUP000000508',
      amount:'0',
      referenceNumber:'',
      remark:'',
    }])
    setValue(null)
  }
  const taxAmnt = rows?.filter((row)=>Number(row.unitAmnt)>0 && row.frameBaseName)?.reduce((acc:any,cv:any)=>{
  return acc + ((Number(cv?.Qty) * Number(cv?.unitAmnt))/(1+(15/100))*(15/100))
  },0)
  const subTotal = rows?.filter((row)=>Number(row.unitAmnt)>0 && row.frameBaseName)?.reduce((acc:any,cv:any)=>{
   return acc + ((Number(cv?.Qty) * Number(cv?.unitAmnt))/(1+(15/100)))
    },0)
    const totalQuantity = rows?.filter((row)=>Number(row.unitAmnt)>0 && row.frameBaseName)?.reduce((acc:any,cv:any)=>{
      return acc + Number(cv?.Qty) 
       },0)
  const total = Number(subTotal) + Number(taxAmnt)
  const handleItemRowChange = (rowId:string,...rowDetail:{name:string,value:string}[])=>{
   const rowsCopy = [...rows]
   const rowIndexToUpdate = rows?.findIndex((row)=>row?.id === rowId)
   const rowToUpdate = rows?.find((row)=>row?.id === rowId)
   let updatedRow:any = rowToUpdate
   for(const row of rowDetail){
     updatedRow = {...updatedRow,[row.name]:row.value}
  }
 
    rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
    setRows(rowsCopy)
  
  }
  const handlePaymentRowChange = (rowId:string,name:string,value:string)=>{
    const rowsCopy = [...paymentRows]
    const rowIndexToUpdate = paymentRows?.findIndex((row)=>row?.id === rowId)
    const rowToUpdate = paymentRows?.find((row)=>row?.id === rowId)
    let updatedRow:any = {}
    
    if(rowIndexToUpdate !== -1 && rowToUpdate){
     updatedRow = {...rowToUpdate,[name]:value}
     rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
     setPaymentRows(rowsCopy)
    }
   }
  const resetRow = (rowId:string,)=>{
    const rowsCopy = [...rows]
    const rowIndexToUpdate = rows?.findIndex((row)=>row?.id === rowId)
    const rowToUpdate = rows?.find((row)=>row?.id === rowId)
    let updatedRow:any = {}
    if(rowIndexToUpdate !== -1 && rowToUpdate){
       updatedRow = {...rowToUpdate,Qty:'1',unitAmnt:'0',frameBaseName:''}
     rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
     setRows(rowsCopy)
    }
   }
   const resetPaymentRow = (rowId:string,)=>{
    const rowsCopy = [...paymentRows]
    const rowIndexToUpdate = paymentRows?.findIndex((row)=>row?.id === rowId)
    const rowToUpdate = paymentRows?.find((row)=>row?.id === rowId)
    let updatedRow:any = {}
    if(rowIndexToUpdate !== -1 && rowToUpdate){
       updatedRow = {...rowToUpdate,method:'LKUP000000508',amount:'0',referenceNumber:'',remark:''}
     rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
     setPaymentRows(rowsCopy)
    }
   }
const [validationErrors,setValidationErros] = React.useState<{name:string,errorDescription:string}[]>([
  {name:'invalidItemName',errorDescription:'Enter the valid item Description'}
])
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
  setDocumentNote('')
  setCustomer(null)
  setPaymentRows([
    {
      id:randomId(),
      method:'',
      amount:'0',
      referenceNumber:'',
      remark:'',
    }
  ])
  setRows([
    {
      id:randomId(),
      description:'',
      Qty:'1',
      unitAmnt:'0',
      placeHolder:'click to select an item',
      frameBaseName:'',
      taxId:'',
      taxAmount:0,
      taxableAmount:0,
      totalAmount:0,
      taxValue:0,
    }
  ])
  setValidationErros([
    {name:'invalidItemName',errorDescription:'Enter the valid item Description'}
  ])
  setShowValidationErrors(false)
  setValue(null) 
}
const mutation = useMutation({
 //networkMode:'always',
 mutationFn:mode==='CREATE'?saveDocument:updateDocument,
 onSuccess:()=> {
   clearDocumentFields()
   queryClient.invalidateQueries({queryKey:['voucher_info']})
   setNotficationSeverity('success')
 },
 onError:()=>{
   setNotficationSeverity('error')
   
 },
 onSettled:()=>{
   setNotificationSnackbarOpen(true)
 }
})
   const handleOrderSave = async ()=>{
    const vData:any = {
      branch:activeBranch,
      deliveryDate:dayjs(deliveryDate).format('YYYY-MM-DD'),
      voucher_data:{
        code,
        voucherDefinition:102,
        consignee:customer?.OrganizationCode,
        IssuedDate:dayjs(orderDate).format('YYYY-MM-DD HH:mm:ss.SSS'),
        year:dayjs(orderDate).get('year'),
        month:dayjs(orderDate).get('month')+1,
        date:dayjs(orderDate).get('date'),
        IsIssued:"True",
        IsVoid:'False',
        grandTotal:total,
        period:null,
        remark:'',
        type:'LKUP000000853',
        latestObj:mode==='CREATE'?"OSD000000043":"OSD000000051",
      },
      line_item_data:rows.map(lt=>(
        {
          article:lt.frameCode,
          unitAmt:Number(lt.unitAmnt),
          quantity:Number(lt.Qty),
          UOM:'LKUP000000879',
          totalAmount:Number(lt.Qty)*Number(lt.unitAmnt),
          taxableAmount:Number(lt.Qty)*Number(lt.unitAmnt),
          taxAmount:Number(lt?.unitAmnt)/(1+(15/100))*(15/100),
          calculatedCost:0,
          tax:'1',
          serial_data:null,
          remark:lt.description
        }
      )),
      activity_data: {
        orgUnitDef:'OUD000000049',
        device: null,
        user:localStorage.getItem('code'),
        activitiyDefinition:mode==='CREATE'?'AD-000000049':'AD-000001345'
    },
    voucher_value_data: {
      discount: 0,
      subTotal,
      additionalCharge: 0,
  },
  
  tax_transaction_data:[
    {    
      taxType: 1,
      taxableAmount:subTotal,
      taxAmount:taxAmnt
    },
  ],
  advancePayment:paymentRows.map((paymentRow)=>(
    {
      paymentMethod:paymentRow.method,
      amount:Number(paymentRow.amount),
      depositRef:paymentRow.referenceNumber,
      remark:paymentRow.remark,
    }
  ))
     }
   if(documentNote)(
    vData.voucher_note_data = {note:documentNote}
   )
   if(validationErrors.length>0){
    setShowValidationErrors(true)
    errorBoxRef.current?.scrollIntoView({behavior:'smooth'})
    return
   }
   if(mutation.isPending){
    return
   }
  mutation.mutate(vData)
}
 
  React.useEffect(()=>{
    const invalidItemName = rows?.some((row)=>!row.frameBaseName)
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
   
  },[rows])
  console.log(rows)
  React.useEffect(()=>{
    const zeroPricedItems = rows?.filter((row)=>row?.frameBaseName)?.some((row)=>Number(row.unitAmnt) === 0)
   if(zeroPricedItems){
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
  },[rows]) 
  React.useEffect(()=>{
    if(!customer){
      handleValidationErrors({
        name:'customer',
        errorDescription:'Customer is mandatory'
      })
    }
    else {
      const currentEroorStateCopy = [...validationErrors]
      const customerErrorIndex = validationErrors.findIndex((error)=>error.name === 'customer')
      if(customerErrorIndex !== -1){
      currentEroorStateCopy.splice(customerErrorIndex,1)
      setValidationErros(currentEroorStateCopy)
      }
    }
  },[customer])
  React.useEffect(()=>{
    const advanceAmount = paymentRows?.reduce((acc:any,cv:any)=>acc + Number(cv.amount),0) 
    const advanceIsGreaterThanTotal = Number(advanceAmount) > total
    if(advanceIsGreaterThanTotal){
      handleValidationErrors({
        name:'advanceIsGreaterThanTotal',
        errorDescription:'Advance Payment Can not be Above total'
      })
    }
    else {
      const currentEroorStateCopy = [...validationErrors]
      const advanceErrorIndex = validationErrors.findIndex((error)=>error.name === 'advanceIsGreaterThanTotal')
      if(advanceErrorIndex !== -1){
      currentEroorStateCopy.splice(advanceErrorIndex,1)
      setValidationErros(currentEroorStateCopy)
      }
    }
  },[total,paymentRows])
  useEffect(()=>{
   if(orderCode) {
    const orderDetail = orders?.at(0)
    const providedOrderCode = orderDetail?.voucherCode
    const providedCustomer = orderDetail?.consigneeCode
    const customerDetail = customers?.find((cust:any)=>cust.OrganizationCode === providedCustomer)
    const providedDate = orderDetail?.IssuedDate
    const providedDeliveryDate = orderDetail?.orderInfo?.maturityDate
    const providedOrderNote = orderDetail?.voucherNote
    if(providedOrderCode){
    setCode(providedOrderCode)
    }
    if(customerDetail){
      setCustomer(customerDetail)
    }
    if(providedDate){
      setOrderDate(dayjs(providedDate))
    }
    if(providedDeliveryDate){
      setDeliveryDate(dayjs(providedDeliveryDate))
    }
    if(providedOrderNote){
      setDocumentNote(providedOrderNote)
    }
   }
  },[orders,customers])
  useEffect(()=>{
   if(orderCode){
   const items = lineItemDetail?.at(0)?.items
   const paymentIfno = lineItemDetail?.at(0)?.payment_info
    if(items){
      setRows(
        items?.map((item:any)=>(
          {
            id:randomId(),
            description:item.remark?item.remark:'',
            Qty:`${item?.orderQty}`,
            unitAmnt:`${item.unitAmt}`,
            placeHolder:'click to select an item',
            frameBaseName:item?.articlename,
            frameCode:item?.artriclecode,
            taxId:'',
            taxAmount:0,
            taxableAmount:0,
            totalAmount:0,
            taxValue:0,
          }
        ))
      )
    }
    if(Array.isArray(paymentIfno) && paymentIfno.length>0){
     setPaymentRows(
      paymentIfno?.map((payment:any)=>(
        {
          id:randomId(),
          method:payment?.paymentMethod,
          amount:payment?.amount,
          referenceNumber:payment?.depositRef,
          remark:'',
        }
      ))
     )
    }
   }
  },[lineItemDetail])
  useEffect(()=>{
  if(mode === 'CREATE'){
    const generatedOrderCode = orderSettings?.voucher_code
    if(generatedOrderCode){
     setCode(generatedOrderCode)
    }
  }
  },[orderSettings])
    return (
      <Stack>
      {
        isLoading || lineItemsloading || orderSettingsLoading ?
        (
          <Box
          sx={{
            alignSelf:'center'
          }}
          >
            <FadingBalls color="black"/>
          </Box>
        ):
        (
          <>
          <Box
       sx={{
         p:1,
         display:'flex',
         flexDirection:'column',
         backgroundColor:'#f9f9fb',
         height:`calc(100vh - 150px)`,
         overflowY:'auto'
       }}
       >
       
       <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between',p:1}}>
       <Typography variant="h5" fontWeight={'lighter'}>
         New Order
       </Typography>
       <IconButton
       onClick={()=>navigte(-1)}
       >
         <CloseIcon/>
       </IconButton>
       </Box>
       <Divider/>
        {
          isError ? (
            <Box
            sx={{alignSelf:'center',mt:1}}
            >
              <Alert severity="error">
             {error.message}
            </Alert>
            </Box>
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
      spacing={2}
      sx={{p:1}}
      >
        <Grid item xs={12} sm={6}>
         <Box
         sx={{display:'flex',flexDirection:'column',gap:1,}}
         >
           <Stack
           spacing={.5}
           >
             <Typography variant="body2">
               Order Code
             </Typography>
             <TextField
          fullWidth
            InputProps={{
             readOnly:true
            }}
            value={code}
            />
           </Stack>
           <Stack
           spacing={.5}
           >
             <Typography variant="body2">
               Customer
             </Typography>
             <Box
        sx={{
         display:'flex',alignItems:'center',gap:1
        }}
        >
           <Autocomplete
                 sx={{width:'100%'}}
                 options={customers?customers:[]}                    
                 renderInput={(params) => <TextField {...params}
                  />}
                 value={customer}
                 onChange={(e,newValue:any)=>setCustomer(newValue)}
                 inputValue={customerInputValue}
                 onInputChange={(e:any,newValue:any)=>setCustomerInputValue(newValue)}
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
            <IconButton
            onClick={()=>setOpenAddCustomer(true)}
            >
             <AddIcon color="primary"/>
           </IconButton>
        </Box>
        {
         customer?.PhoneNumber&&(
           <Typography variant="body2" color={"#3CACF9"}>
             {customer?.PhoneNumber}
           </Typography>
         )
        }
           </Stack>
           <Stack
           spacing={.5}
           >
               <Typography variant="body2">
             Order Date
           </Typography>
           <DatePicker
          sx={{width:'100%'}}
          value={orderDate}
          onChange={(newValue)=>setOrderDate(newValue)} 
          disabled={!useFlexibleDate}
          />
           </Stack>
           <Stack
           spacing={.5}
           >
               <Typography variant="body2">
             Delivery Date
           </Typography>
           <DatePicker
          sx={{width:'100%'}}
          value={deliveryDate} onChange={(newValue)=>setDeliveryDate(newValue)}/>
           </Stack>
         </Box>
       </Grid>
       <Grid item xs={12} sm={6}>

       </Grid>
      </Grid>
       <Divider/>
       <Box
       sx={{
         p:1,
         mt:1,
         // border:'1px solid black',
         backgroundColor:'#ededed',
         width:open?'100%':'90%',
         borderTopRightRadius:'8px',
         borderTopLeftRadius:'8px'
       }}
       >
         <Typography fontWeight={'bold'} variant="subtitle1">
           Item Table
         </Typography>
       </Box>
       <Box sx={{backgroundColor:'white',p:1,width:open?'100%':'90%'}}>
       <TableContainer>
         <Table size="small">
           <TableHead>
             <StyledTableRow>
               <StyledTableCell
               sx={{width:'45%'}}
               >
                 Item Details
               </StyledTableCell>
               <StyledTableCell
               sx={{width:'20%'}}
               >
                 Qty
               </StyledTableCell>
               <StyledTableCell 
               sx={{width:'20%'}}
               >
                 Unit Price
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
               rows?.map((row)=>(
                 <StyledTableRow key={row?.id}>
               <StyledTableCell>
                {
                 row.frameBaseName?
                 (
                 <Stack>
                   <Box
                 sx={{display:'flex',alignItems:'center',justifyContent:'space-between'}}
                 >
                  <Box
                  sx={{display:'flex',alignItems:'center',gap:1}}
                  >
                   <Box
                   sx={{
                       width:40,
                     // p:.2,
                     
                   }}
                   >
                   <img width={'100%'} src="/ykLogo.jpg" style={{objectFit:'contain'}} />
                   </Box>
                    <Typography variant="caption" fontSize={'.8rem'} fontWeight={'bold'}>
                     {row?.frameBaseName}
                   </Typography>
                  </Box>
                   <IconButton
                   onClick={()=>{
                     setValue(null)
                     resetRow(row.id)
                   }}
                   >
                     <CloseIcon sx={{fontSize:'.8rem'}} fontSize="small"/>
                   </IconButton>
                 </Box>
                 <TableTextField
                 name={`description`}
                 onChange={(e)=>{
                   handleItemRowChange(row.id,{name:'description',value:e.target.value})
                 }}
                 
                 sx={{
                   backgroundColor:'#fbfafa',
                   ml:'41px'
                 }}
                 value={row.description}
                 />
                 </Stack>
                 ):
                 (
                   <Autocomplete
                   value={value}
                   onChange={(event: any, newValue:any) => {
                     setValue(newValue);
                     handleItemRowChange(row.id,{name:'frameBaseName',value:newValue?.ArticleName},{name:'description',value:newValue?.ArticleName},{name:'frameCode',value:newValue?.ArticleCode})
                   }}
                   inputValue={inputValue}
                   onInputChange={(event, newInputValue) => {
                     setInputValue(newInputValue);
                   }}
                   id="frame-item"
                   popupIcon={null}
                   options={orderSettings?removeDuplicates(orderSettings['article']):[]}
                   
                   getOptionLabel={(option:any)=> `${option.ArticleName}`}
                   renderInput={(params) => <TableTextField placeholder={row?.placeHolder} {...params} />}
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
                   handleItemRowChange(row.id,{name:'Qty',value:e.target.value})
                 }}
                 value={row?.Qty}
                 type="number"/>
                 <Typography
                 sx={{ml:1}}
                 variant="caption">
                   Pcs
                 </Typography>
               </StyledTableCell>
               <StyledTableCell >
               <TableTextField 
               name={`unitAmnt`}
               onChange={(e)=>{
                 handleItemRowChange(row.id,{name:'unitAmnt',value:e.target.value})
               }}
               value={row?.unitAmnt}
               type="number"
               inputProps={{
                 min:0
               }} 
                />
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
          <Button
       onClick={handleLineItemAdd}
       size="small"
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
      
         <Grid
          container
          columnSpacing={4}
          alignItems={'center'}
          sx={{
           mt:2,
           width:open?'100%':'90%',
           pb:1,
           background:'white'
         }}
           >
              <Grid item sm={12}>
               <Stack spacing={1}>
               <Box
       sx={{
         p:1,
         mt:1,
         backgroundColor:'#ededed',
         borderTopRightRadius:'8px',
         borderTopLeftRadius:'8px'
       }}
       >
         <Typography fontWeight={'bold'} variant="subtitle1">
           Advance Payment
         </Typography>
               </Box>
                <TableContainer>
                 <Table>
                 <TableHead>
             <StyledTableRow>
               <StyledTableCell
               sx={{width:'35%'}}
               >
                 Payment Method
               </StyledTableCell>
               <StyledTableCell
               sx={{width:'20%'}}
               >
                 Amount
               </StyledTableCell>
               <StyledTableCell 
               sx={{width:'30%'}}
               >
                 Reference 
               </StyledTableCell>
               <StyledTableCell
               //  align="right"
                sx={{width:'15%'}}
                >
                 Remark
               </StyledTableCell>
             </StyledTableRow>
           </TableHead>
           <TableBody>
             {
               paymentRows?.map((paymentRow)=>(
                 <StyledTableRow key={paymentRow.id}>
                 <StyledTableCell>
                 <TableTextField
                 name="method"
                  fullWidth
                  onChange={(e)=>handlePaymentRowChange(paymentRow.id,'method',e.target.value)}
                  select
                  value={paymentRow.method}  
          >
            {paymentMethods.map((method:any) => (
              <MenuItem key={method.id} value={method.code}>
                {method.description}
              </MenuItem>
            ))}
          </TableTextField>
                 </StyledTableCell>
                 <StyledTableCell>
                  <TableTextField 
                   fullWidth 
                   value={paymentRow.amount}
                   onChange={(e)=>handlePaymentRowChange(paymentRow.id,'amount',e.target.value)}
                   />
                 </StyledTableCell>
                 <StyledTableCell>
                  <TableTextField
                   value={paymentRow.referenceNumber} 
                   onChange={(e)=>handlePaymentRowChange(paymentRow.id,'referenceNumber',e.target.value)}
                   disabled={paymentRow.method === 'LKUP000000508'}
                   fullWidth
                   placeholder="Reference Number"/>
                 </StyledTableCell>
                 <StyledTableCell>
                  <TableTextField 
                  value={paymentRow.remark} 
                  onChange={(e)=>handlePaymentRowChange(paymentRow.id,'remark',e.target.value)}
                  placeholder="remark"/>
                 </StyledTableCell>
                 <TableCell>
                 <Stack spacing={.5} direction={'row'} alignItems={'center'}>
                 <Tooltip
                title={onlyOnePaymentRowLeft?"":"Remove"}
                arrow={false}
                placement="right-end"
                >
                <IconButton
                onClick={()=>{
                 handlePaymentRowRemove(paymentRow?.id)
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
                 resetPaymentRow(paymentRow?.id)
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
              <Stack
              direction={'row'}
              alignItems={'center'}
              justifyContent={'space-between'}
              >
                 <Button
               size="small"
               disableRipple
               onClick={handlePaymentRowAdd}
               sx={{
                 backgroundColor:'#f9f9fb',
                 color:'#212529',
                 display:'flex',
                 alignItems:'center',
                 gap:.5,
                 alignSelf:'flex-start',
                 '&:hover':{
                   backgroundColor:'#f9f9fb',
                   color:'#212529',
                 }
               }}
       >
             <AddIcon color="primary" fontSize="small"/>
             <Typography variant="body2">
               Add
             </Typography>
             </Button>
              </Stack>
           
             <Divider/>

               </Stack>
             </Grid>
             <Grid item sm={12} sx={{mt:1,}}>
               <Stack spacing={.5}>
                 <Typography variant="body1">
                   Order Note
                 </Typography>
                 <PaymentDetailField
                 multiline
                 rows={2}
                 value={documentNote}
                 onChange={(e)=>setDocumentNote(e.target.value)}
                 />
               </Stack>
             </Grid>
         </Grid>  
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
             left: open?drawerWidth:`calc(${theme.spacing(7)} + 1px)`,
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
               onClick={handleOrderSave}
               disabled = {mutation.isPending}
               size="small"  variant="contained">
                 Save  
               </Button>
               <Button
               sx={{
                 color:'black'
               }}
               variant="text" size="small" 
               onClick={()=>navigte(-1)}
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
                 `ETB ${new Intl.NumberFormat('en-Us',{maximumSignificantDigits:3}).format(total)}`
               }</Typography>
               <Typography variant="caption">
                 Total Quantity :{totalQuantity}
               </Typography>
             </Box>
           </Stack>
         </Paper>
       </Fade>
     </TrapFocus>
   
     <Drawer
     open={openAddCustomer}
     anchor="right"
     >
       <>
       <CustomerForm closeForm={()=>setOpenAddCustomer(false)} type={6}/>
       </>
     </Drawer>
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
         </>
        )
      }
       
        </Stack>
    )
}