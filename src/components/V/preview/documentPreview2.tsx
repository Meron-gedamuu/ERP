import {Grid,Box,Divider, Alert, Avatar,Button, Paper, Drawer, Tooltip, Menu, MenuItem, CircularProgress} from '@mui/material'
import {Typography,Stack} from '@mui/material'
import React, { useState } from 'react'
import {useTheme} from '@mui/material/styles'
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import convertToWords from '../../../Utils/towords'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import formatToBirr from '../../../Utils/formatInBirr';
import PrintIcon from '@mui/icons-material/Print';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import { useReactToPrint } from 'react-to-print';
import getDocumentInfoByCode from '../../../api/document/getDocumentInfoBycode';
import ModeEditOutlineOutlinedIcon from '@mui/icons-material/ModeEditOutlineOutlined';
import styled from '@emotion/styled';
import { styled as styled2 } from '@mui/material/styles';
import dayjs, { Dayjs } from 'dayjs';
import { FadingBalls } from 'react-cssfx-loading';
import { useNavigate, useParams } from 'react-router';
import useReactRouterQuery from '../../../Utils/hooks/useQuery';
import DocumentHistory from './documentHistory';
import { DrawerHeader } from '../../../routes/root';
import {useLocation } from 'react-router-dom';
import { sampleDocuments } from '../../../Utils/sampleDocuments';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import getDocumentStates from '../../../api/document/getDocumentStateList';
import { BranchContext } from '../../context/branchContext';
import useSmallScreen from '../../../Utils/hooks/useSmallScreen';
import getConfiguration from '../../../api/common/getConfigurationSetting';
import FilterListIcon from '@mui/icons-material/FilterList';
import { formatLineItemQuantity, formatUomConversionHistory } from './uomConversionUtils';
import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer';
import PaidIcon from '@mui/icons-material/Paid';
import HighlightOffOutlinedIcon from '@mui/icons-material/HighlightOffOutlined';
import DoDisturbOnOutlinedIcon from '@mui/icons-material/DoDisturbOnOutlined';
import SaveIcon from '@mui/icons-material/Save';
import AddIcon from '@mui/icons-material/Add';
import TaxEnums from '../../../Utils/taxEnums';
import { randomId } from '@mui/x-data-grid-generator';
import { PaymentRow, TableTextField } from '../../../routes/orders/orderForm';
import { DatePicker } from '@mui/x-date-pickers';
import getLookups from '../../../api/common/getLookups';
import CustomAlert from '../../common/alert';
import completeOrder from '../../../api/document/orders/completeOrder';
const date = dayjs()
// import Html2Pdf from 'js-html2pdf';
const StyledTableCell = styled2(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: 'rgb(60 61 58)',
    color: theme.palette.common.white,
    padding:7,
    fontSize:'.8rem'
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 13,
  },
}));
const StyledTableRow = styled2(TableRow)(({ theme }) => ({
  
  '&:last-child td, &:last-child th': {
  },
}))
function getWaterMarkImage(isIssued:boolean,isVoid:boolean,isDraft:boolean){
  let path = ''
  if(isDraft){
    return path = '/resources/draft.jpg'
  }
  if(isVoid) {
    return path = '/resources/Void.jpg'
  }
  else if(!isIssued){
    return path = '/resources/NotValid.jpg'
  }
}
const PrintFooter = styled.div`
  display:none;
  @media print {
    bottom: 20px;
    display:flex;
    flex-direction:column;
    gap:8px;
    right:20px;
    font-size: 16px;
    width: 100%;
    color: black;
     &:after {
      content: "";
      display: block;
      height: 0;
      margin-bottom: 0;
    }
  }
`; 
const styles = StyleSheet.create({
  page: {
    flexDirection: 'row',
    backgroundColor: '#E4E4E4'
  },
  section: {
    margin: 10,
    padding: 10, 
    flexGrow: 1
  }
});
// Function to remove duplicates activities
function removeDuplicates(activityHistory:any[]) {
  const uniqueCodes:any = {};
  const result:any = [];
  activityHistory?.forEach(obj => {
      if (!uniqueCodes[obj.activitiyDefinition]) {
          result.push(obj);
          uniqueCodes[obj.activitiyDefinition] = true;
      }
  });

  return result;
}
interface previewProps {
  handlePreviewClose:()=>void,
  onEdit?:(docmentTitle:string,documentCode:string,isEditable:boolean)=>void,
  localData?:any;
  activities?:any;
  handleActivityUpdate?:(os:any,documentToUpdate?:string)=>void,
  providedDocumentName?:string,
  providedDocumentCode?:string,
  origin:'binCard'|'documentCreation'|'documentBrowser'|'sales_report'|'reference',
  activityUpdatePending?:boolean
}
 const DocumentPreview2 = (props:previewProps)=>{
    const {
      onEdit,
      handlePreviewClose,
      origin,
      localData,
      activities,
      handleActivityUpdate,
      providedDocumentCode,
      activityUpdatePending
    } = props
    const theme = useTheme()
    const {mediumScreen} = useSmallScreen();
    const navigate = useNavigate()
    const query = useReactRouterQuery()
    const documentCode = query.get('selectedDocument')!
    const {docTitle:documentTitle} = useParams()   
    const [openDocumentHistory,setOpenDocumentHistory] = useState(false)
    const {data:documentAttachmentInfo,isFetching} = useQuery({
      queryKey:['document_info',documentCode,origin],
      queryFn:()=>getDocumentInfoByCode(documentCode),
      enabled:Boolean(documentCode) && !(origin==='documentCreation')
    })

    const componentRef = React.useRef(null)
    const handlePrint = useReactToPrint({
      content:()=>componentRef.current,
      copyStyles:true,
      documentTitle:`${documentCode}`,
      removeAfterPrint:true,
    })
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
      setAnchorEl(null);
    };
   const isVoid = documentAttachmentInfo?.voucher_data?.isVoid
   const isIssued = documentAttachmentInfo?.voucher_data?.isIssued
   const dId = providedDocumentCode ? providedDocumentCode : sampleDocuments?.find((sample:any)=>sample.name === documentTitle!.replace(/-/g, ' '))?.voucherDef
   const {activeBranch,companyDetail} = React.useContext(BranchContext)
   const {data:configuration,isLoading:configurationLoading,isFetching:configurationFetching} = useQuery({
     queryKey:['configuration_settings',dId],
     queryFn:()=>getConfiguration({reference:String(dId),attribute:'Print Values'}),
     enabled:Boolean(activeBranch)
    })
    const printValues:'None'|'UnitAmountOnly'|'SubtotalOnly' = configuration?.at(0)?.currentValue
    const { data: uomPrintConfig } = useQuery({
      queryKey: ['configuration_settings', dId, 'PRINT_DEFAULT_UOM_ONLY'],
      queryFn: () => getConfiguration({ reference: String(dId), attribute: 'PRINT_DEFAULT_UOM_ONLY' }),
      enabled: Boolean(activeBranch && dId),
    })
    const printDefaultUomOnly = String(uomPrintConfig?.at(0)?.currentValue ?? '').trim().toLowerCase() === 'true'
    const [showConvertedQty, setShowConvertedQty] = useState(false)
    const effectiveShowConvertedQty = !printDefaultUomOnly && showConvertedQty

    // for credit settlement of credit goods recieving

const [openSettlement,setOpenSettelment] = React.useState(false)
const [deliveryDate,setDeliveryDate] = React.useState<Dayjs|null>(date)
const [paymentRows,setPaymentRows] = React.useState<PaymentRow[]>([
  {
    id:randomId(),
    method:'LKUP000000508',
    amount:`0`,
    referenceNumber:'',
    remark:'',
  }
])
const onlyOnePaymentRowLeft = paymentRows?.length === 1
  const handlePaymentRowRemove = (id:string)=>{
  if(onlyOnePaymentRowLeft){
    return;
  }
  setPaymentRows(paymentRows.filter((row:any)=>row.id !== id))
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
  const handlePaymentRowAdd = ()=>{
    setPaymentRows([...paymentRows,{
      id:randomId(),
      method:'LKUP000000508',
      amount:'0',
      referenceNumber:'',
      remark:'',
      
    }])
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
 const totalPayedAmnt = documentAttachmentInfo?.payment_info?.reduce((acc:number,cv:any)=>acc+cv?.amount,0)
 const grandTotal = documentAttachmentInfo?.voucher_data?.grandTotal
 const paymentDue = grandTotal - totalPayedAmnt 
 const documentIsVoid = documentAttachmentInfo?.voucher_data?.isVoid
 const [validationErrors,setValidationErros] = React.useState<{name:string,errorDescription:string}[]>([])
 const handleValidationErrors = (...errors:typeof validationErrors)=>{
  for (const err of errors){
    const errorAlreadyExists = validationErrors.findIndex((error)=>error.name === err.name)
    if(errorAlreadyExists !== -1) {
      return;
    }
   setValidationErros([...validationErrors,err])
  }
}
 const [showError,setShowErrors] = React.useState(false)
 const {data:paymentMethods} = useQuery({
  queryKey:['paymentMethods'],
  queryFn:()=>getLookups('Payment Methods','CoMP000000188')
})
const queryClient = useQueryClient(); 
const mutation = useMutation({
  mutationKey:['completePayment'],
  mutationFn:completeOrder,
  onSuccess:()=>{ 
    queryClient.invalidateQueries({
      predicate:(query)=>(
        query.queryKey[0] === 'document_info' || query.queryKey[1] === documentCode
      )
    })
    setOpenSettelment(false)
    setPaymentRows([
      {
        id:randomId(),
        amount:'0',
        referenceNumber:'',
        remark:'0',
        method:'LKUP000000508'
      }
    ])
  },

 })
const handleOrderSettlement = ()=>{
  const code = documentAttachmentInfo?.voucher_data?.code
  const consignee = documentAttachmentInfo?.voucher_data?.main_consignee?.code
  const payload = {
    fully_deliver:true,
    code,
    non_cash_transaction_data:paymentRows.map((payment)=>(
      {
        paymentMethod:payment.method,
        issueDate:dayjs().format('YYYY-MM-DD'),
        consignee,
        amount:payment.amount,
        depositRef:payment.referenceNumber,

      }
    ))
  }
  if(validationErrors.length > 0){
    setShowErrors(true)
    return;
  }
  if(mutation.isPending) {
    return;
  }
  mutation.mutate(payload)
 }
 React.useEffect(()=>{
 const remainingAmount = paymentRows.reduce((acc:any,cv:any)=>acc + Number(cv.amount),0)
 const paymentError = remainingAmount > paymentDue
 if(paymentError){
  handleValidationErrors({name:'paymentError',errorDescription:'Amount can not be above due balance'})
}
else {
  const currentEroorStateCopy = [...validationErrors]
  const invalidItemErrorIndex = validationErrors.findIndex((error)=>error.name === 'paymentError')
  if(invalidItemErrorIndex !== -1){
  currentEroorStateCopy.splice(invalidItemErrorIndex,1)
  setValidationErros(currentEroorStateCopy)
  } 
}
 },[paymentRows])

    return(
      <Box
      sx={{
        width:mediumScreen ? '100vw' : 800,
        minHeight:'calc(100vh-56px)',
        display:'flex',
        flexDirection:'column',
      }}
      >
        {
          (origin !== 'documentCreation') && (isFetching || configurationFetching) ?
          (
           <Box sx={{alignSelf:'center'}}>
             <FadingBalls
             color='black'
             />
           </Box>

          ):
          (
            <Stack
            sx={{
             p:1,
            }}
            spacing={1}>
            <Box
            sx={{
              display:'flex',
              alignItems:'center',
              justifyContent:'space-between',
              pl:1,
            }}
            >
            <Typography variant="h6">
              {documentCode}
            </Typography>
            <Stack
            direction={'row'}
            alignItems={'center'}
            spacing={.5}
            >
            {
              (origin === 'documentBrowser')&&(
                <Stack
                spacing={.5}
                direction={'row'}
                alignItems={'center'}
                >
              {
                !documentAttachmentInfo?.voucher_data?.isVoid && activities?.activity.filter((ra:any)=>ra?.ADdescription!=='PREPARED')?.filter((ra:any)=>ra.ADdescription!=='Edit')?.length>0 && (
                <>
                {
                  activityUpdatePending ? (
                    <CircularProgress/>
                  ):
                  (
                    <Tooltip
                    title="More activities"
                    >
                    <IconButton
                        id="activity-button"
                        aria-controls={open ? 'activity-menu' : undefined}
                        aria-haspopup="true"
                        aria-expanded={open ? 'true' : undefined}
                        onClick={handleClick}
                      >
                        <MoreVertIcon/>
                      </IconButton>
                    </Tooltip>
                  )
                }
                </>
                )
              }
           
              <Menu
        id="activity-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'activity-button',
        }}
     
        slotProps={{
          paper:{
            sx:{
              mt:1,
            }
          }
        }}
         >
         {
          activities?.activity.filter((ra:any)=>ra?.ADdescription!=='PREPARED')?.filter((ra:any)=>ra.ADdescription!=='Edit')?.map((os:any)=>(
            <MenuItem 
            key={os.activityDefinition} 
            onClick={()=>{
              if(os?.objectstateCode === 'OSD000000100'){
                if(onEdit){
                  onEdit(documentTitle!,documentCode,documentAttachmentInfo?.referedBy?.every((ref:any)=>ref?.IsVoid));
                  return;
                }
                navigate(`/document/${documentTitle}/${documentCode}/edit`)
              }
              if(handleActivityUpdate){
                handleClose();
                handleActivityUpdate(os,documentCode)
              }
            }}
            sx={{
              textTransform:"capitalize",
              '&:hover':{
              background:theme.palette.primary.main,
              color:'white'
              }
            }}
            >
              <span>
                {os.objectstate?.toLowerCase()}
              </span>
              </MenuItem>
          ))
        } 
              </Menu>
              <Divider orientation='vertical' flexItem/>
              <Button
              variant='text'
              sx={{
                color:'#3c3c3c',
                '&:hover':{
                  color:theme.palette.primary.main
                }
              }}
              onClick={()=>setOpenDocumentHistory(true)}
              >
                History
              </Button>
              <Divider orientation='vertical' flexItem/>
                </Stack>
              )
            }
                <IconButton
                onClick={handlePreviewClose}
              >
              <CloseIcon/>
            </IconButton>
            </Stack>
            </Box>
            <Divider/>
            <Box 
            sx={{display:'flex',alignItems:'center',gap:1,}}
            >
           {
            (origin === 'documentBrowser') && (activities?.activity?.find((activity:any)=>activity?.objectstateCode==='OSD000000051')) && (
              <Button
              size="small"
              variant="text"
              disabled={
                documentAttachmentInfo?.voucher_data?.latestObj === 'OSD000000045' || documentAttachmentInfo?.voucher_data?.isVoid
              }
              onClick={()=>{
                if(documentAttachmentInfo?.voucher_data?.latestObj === 'OSD000000045'){
                  return;
                }
                if(onEdit){
                  onEdit(documentTitle!,documentCode,documentAttachmentInfo?.referedBy?.every((ref:any)=>ref?.IsVoid));
                  return;
                }
                navigate(`/document/${documentTitle}/${documentCode}/edit`)
              }}
              sx={{
                display:'flex',alignItems:'center',gap:.4,color:'#535252',
                '&:hover':{
                  color:theme.palette.primary.main
                }
              }}
              >
                <ModeEditOutlineOutlinedIcon sx={{fontSize:'1rem'}} fontSize="small"/>
                <Typography variant="body1">
                  Edit
                </Typography>
              </Button>
            )
           }
            <Divider orientation="vertical" variant="middle" flexItem />
            <Button
            onClick={handlePrint}
            size="small"
            variant="text"
            sx={{
              display:'flex',alignItems:'center',gap:.4,color:'#535252',
              '&:hover':{
                color:theme.palette.primary.main
              }
            }}
            >
              <PrintIcon sx={{fontSize:'1rem'}} fontSize="small"/>
              <Typography variant="body1">
                Print
              </Typography>
            </Button>
            <Divider orientation="vertical" variant="middle" flexItem />
            {!printDefaultUomOnly && (
              <>
                <Tooltip title={showConvertedQty ? 'Hide Converted Quantity' : 'Show Converted Quantity'}>
                  <IconButton
                    onClick={() => setShowConvertedQty((prev) => !prev)}
                    aria-label="Filter converted quantity"
                    size="small"
                  >
                    <FilterListIcon color={showConvertedQty ? 'primary' : 'inherit'} fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Divider orientation="vertical" variant="middle" flexItem />
              </>
            )}
              {
                dId === '127' && paymentDue > 0  && (
                  <Button
                    size="small"
                    variant="text"
                    onClick={()=>{
                      setPaymentRows([
                        {
                          id:randomId(),
                          amount:String(paymentDue),
                          referenceNumber:'',
                          remark:'',
                          method:'LKUP000000508'
                        }
                      ])
                      setOpenSettelment(true)
                    }}
                    sx={{
                      display:'flex',alignItems:'center',gap:.4,color:'#535252',
                      '&:hover':{
                        color:theme.palette.primary.main
                      }
                    }}
                    disabled = {documentIsVoid}
                     >
          <PaidIcon sx={{fontSize:'1rem'}} fontSize="small"/>
          <Typography variant="body1">
            Settle
          </Typography>
        </Button>
                )
              }
            </Box>
            <Divider/>
            <Box
            sx={{p:2}}
            >
            <Paper>
              <Box 
              sx={{
                p:1,
                position:'relative',
              }} 
              id="attachment_preview"
              ref={componentRef}
              >
              {
                (isVoid || !isIssued || (origin==='documentCreation')) && (
                  <Box
                  sx={{
                    position:'absolute',
                    left:0,
                    top:0,
                    p:.4,
                    minWidth:100,
                    background: isVoid ? 'red' : (!isIssued && (origin !== 'documentCreation')) ? '#FC9534' : (origin === 'documentCreation') ? 'gray':'',
                    color:"white"
                  }}
                  >
                    <Typography
                    textTransform={'uppercase'}
                    textAlign={'center'}
                    sx={{
                      textDecoration: isVoid ? 'line-through' : ''
                    }}
                    >
                     {
                      isVoid ? 'Void' : (origin === 'documentCreation') ? 'Draft': !isIssued ? 'Invalid' : ''
                     }
                    </Typography>
                  </Box>
                )
              }
               <PreviewBoddy
               companyInfo={companyDetail} 
               documentAttachment={origin==='documentCreation' ? localData:documentAttachmentInfo}
               isFromPreparation={origin === 'documentCreation'}
               providedDocumentCode={providedDocumentCode}
               printValues={printValues}
               showConvertedQty={effectiveShowConvertedQty}
               />
              </Box>
              </Paper>
            </Box>
            </Stack>
          )
        }
        <Drawer
        hideBackdrop
        anchor='right'
        open={openDocumentHistory}
        >
        <DrawerHeader/>
       <DocumentHistory
       data={documentAttachmentInfo?.activity_data}
       close={()=>setOpenDocumentHistory(false)}
       />
        </Drawer>
         {/* modal for settlement */}
 <Drawer
      open={openSettlement}
      anchor="right"
      hideBackdrop
      >
        <Box
        sx={{
          display:'flex',
          flexDirection:'column',
          gap:1,
          width:mediumScreen ? '100vw' : 808,
          p:1,
          justifyContent:'space-between',
        }}
        >
          <DrawerHeader/>
          
          <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
          >
            <Typography>
              Add Payment
            </Typography>
            <IconButton
            onClick={()=>setOpenSettelment(false)}
            >
              <CloseIcon/>
            </IconButton>
          </Stack>
        <Divider/>
        <Stack 
        spacing={1}
        sx={{
          p:1,
        }}
        >
            {
              showError&&validationErrors.length>0&&(
                <Box
                sx={{
                 p:1,
                 pl:2,
                 background:'#feedee',
                 m:1,
                 display:'flex',
                 alignItems:'center',
                 justifyContent:'space-between'
               }}
               >
                 {
                  validationErrors.map((validationError)=>(
                    <Typography variant="body2">
                    {validationError.errorDescription}
                   </Typography>
                  ))
                 }
                 <IconButton
                 color="error"
                 onClick={()=>setShowErrors(false)}
                 size="small">
                   <CloseIcon fontSize="small"/>
                 </IconButton>
               </Box>
              )
            }
               {
               mutation.isError &&(
                <Box
                sx={{
                 p:1,
                 pl:2,
                 background:'#feedee',
                 m:1,
                 display:'flex',
                 alignItems:'center',
                 justifyContent:'space-between'
               }}
               >
                  <Typography variant="body2">
                    {
                      mutation.error?.message
                    }
                   </Typography>
               </Box>
              )
            }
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
            Remaining Payment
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
             {paymentMethods?.map((method:any) => (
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
              <Divider/>

                </Stack>
                <Button
                disabled={mutation.isPending}
                sx={{
                  alignSelf:'flex-end',
                  display:'flex',
                  gap:.5,
                  mt:2
                }}
                onClick={handleOrderSettlement}
                >
                <SaveIcon/>
                <Typography>
                  Save
                </Typography>
            </Button>
        </Box>
      </Drawer>
     
      </Box>  
      )
}
function PreviewBoddy(
  {
    documentAttachment,
    companyInfo,
    printValues,
    isFromPreparation,
    providedDocumentCode,
    showConvertedQty = false,
  }
  :
  ({
    printValues:'None'|'UnitAmountOnly'|'SubtotalOnly'
    documentAttachment:any,
    companyInfo:any,
    isFromPreparation:boolean,
    providedDocumentCode?:string,
    showConvertedQty?: boolean,
  })){
  const theme = useTheme()
  const Zamount =       documentAttachment?.voucher_extension_transaction_data?.find((ext:any)=>ext?.name === 'Z')?.number
  const DepositAmount = documentAttachment?.voucher_extension_transaction_data?.find((ext:any)=>ext?.name === 'Deposit')?.number
  const location = useLocation()
  const navigate = useNavigate();
  const {title} = useParams()
  const dId = providedDocumentCode ? providedDocumentCode : sampleDocuments?.find((sample:any)=>sample.name === title!.replace(/-/g, ' '))?.voucherDef
  const updateQueryParameter = (key:string, value:string,documentDef:number) => {
    
      const searchParams = new URLSearchParams(location.search);
      searchParams.set(key, value);
      navigate(`/document/${sampleDocuments?.find((s:any)=>s.voucherDef === String(documentDef))?.name?.replace(/\s/g, '-')}/view?${searchParams.toString()}`);
  };
  const {data:documetnSates} = useQuery({
    queryKey:['document_states',dId],
    queryFn:()=>getDocumentStates(String(dId))
   })
  const getIsManualStates = ()=>{
    const activityDefs = Array.from(new Set(documentAttachment?.activity_data?.map((history:any)=>history?.activitiyDefinition)))
    return documetnSates?.filter((state:any)=>!activityDefs?.includes(state.code) && state?.isManual)
  }  
  const query = useReactRouterQuery()
  const binCardItem = query?.get('binCardItem')
  const documentCode = query.get('selectedDocument')!
  return (
    <Box sx={{
      display:'flex',
      flexDirection:'column',
      p:2,
      mt:2,
      gap:4,
      }}>
        <Box
         sx={{
          flexGrow:1,
         
        }}
         >
        <Stack
        spacing={1}
        >
        <Stack
        direction={'row'}
        // alignItems={'center'}
        justifyContent={'space-between'}

        spacing={1}
        >
        <Stack>
        <Typography fontWeight={'bold'}>
            {companyInfo?.name}
            
            </Typography>
            <Typography variant='body2'>
            {companyInfo?.TIN}
            
            </Typography>
            <Typography variant='body2'>
            { companyInfo?.cityAddress || 'Addis Abbaba Ethiopia'}
            
            </Typography>
           {
            companyInfo?.PhoneNumber && (
              <Typography variant='body2'>
              Tel:{companyInfo?.PhoneNumber}
              </Typography>
            )
           }
        </Stack>
        </Stack>
       <Divider
       sx={{
        "&::before, &::after": {
          border: "solid #0A2A49",
          borderWidth:'thin'
        },
      }}
       >
       <Typography variant='h6'>
                {documentAttachment?.voucher_data?.voucherDefinitionName?.toUpperCase()}
           </Typography>
       </Divider>
          <Grid
          container
          spacing={1}
          >
            <Grid
            item
            xs={12} 
            sm={6}
            >
            <Stack spacing={.5}>
         <Typography >
             <span style={{fontWeight:'bold'}}>Document# </span>   {`${documentCode}`}
           </Typography>
           <Typography>
           <span style={{fontWeight:'bold'}}>Date </span>
                {
                 dayjs(documentAttachment?.voucher_data?.IssuedDate).format('DD/MM/YYYY')
                }
            </Typography>
            {
                    Boolean(documentAttachment?.store_taransaction_data?.source)&&
                     (
                      
                        <Typography >
                          <span style={{fontWeight:'bold'}}>Source </span>
                          {
                            `${`${documentAttachment?.store_taransaction_data?.sourceName}`}`
                          }
                        </Typography>
                     
                    )
                   }
                 {
                    documentAttachment?.store_taransaction_data?.destination&&(
                     
                      <Typography >
                      <span style={{fontWeight:'bold'}}>Destination </span>
                      {
                      `${documentAttachment?.store_taransaction_data?.destinationName}`
                      }
                    </Typography>
                     
                    )
                  }
                {
                  documentAttachment?.voucher_data?.branch && (
                    <>
                     <Typography>
                     <span style={{fontWeight:'bold'}}>Branch </span>
                       {`${documentAttachment?.voucher_data?.branch}`}
                    </Typography>
                    </>
                  )
                }
         </Stack>
            </Grid>
            <Grid
             item
             xs={12} 
             sm={6}
            >
                <Stack>
                  <Box sx={{display:'flex',flexDirection:'column',padding:theme.spacing(.5),gap:.5}}>
                {
                  documentAttachment?.voucher_data?.main_consignee && (
                    <>
                     <Typography fontWeight={'bold'}>
                        {
                          `${documentAttachment?.voucher_data?.main_consignee?.gslName}`
                        }
                    </Typography>
                     {
                    documentAttachment?.voucher_data?.main_consignee?.name&&(
                      <>
                        <Typography>
                        <span style={{fontWeight:'bold'}}>Name </span>
                        {
                        documentAttachment?.voucher_data?.main_consignee?.name
                        }
                    </Typography>
                      </>
                    )
                     }
                    {
                      documentAttachment?.voucher_data?.main_consignee?.idNumber&&(
                        <>
                           <Typography  >
                           <span style={{fontWeight:'bold'}}>Tin </span>
                           {
                           documentAttachment?.voucher_data?.main_consignee?.idNumber
                           }
                       </Typography>
                        </>
                      )
                    }
                    {
                      documentAttachment?.voucher_data?.main_consignee?.Address&&(
                        <Typography  >
                        <span style={{fontWeight:'bold'}}>Phone </span>
                        {
                            documentAttachment?.voucher_data?.main_consignee?.Address
                        }
                    </Typography>
                      )
                    }
                    </>
                  )
                }
               </Box>
               <Box sx={{display:'flex',padding:theme.spacing(.5),gap:.5}}>
                {
                  documentAttachment?.voucher_data?.first_consignee&&(
                    <>
                     <Typography variant="body2" fontWeight={'bold'}>
                        {
                          documentAttachment?.voucher_data?.first_consignee?.gslName
                        }
                    </Typography>
                     {
                    documentAttachment?.voucher_data?.first_consignee.name&&(
                      <>
                        <Typography variant="body2" >
                        {documentAttachment?.voucher_data?.first_consignee.name}
                    </Typography>
                      </>
                    )
                     }
                  
                    </>
                  )
                }
               </Box>
                </Stack>
            </Grid>
          </Grid>        
     <Grid 
        container 
        spacing={1} 
        alignItems={'center'} 
        >
          <Grid 
              item 
              xs={12} 
              sm={12}
              >
              {
              Array.isArray(documentAttachment?.voucher_extension_transaction_data) && documentAttachment.voucher_extension_transaction_data?.length>0 && (<Stack
              spacing={.5}
              >
                <Typography
                variant='body2'
                fontWeight={'bold'}
                >
                  Additional Information
                </Typography>
                <Box sx={{display:'flex',padding:theme.spacing(.5),gap:.5}}>
               {                               
                          (         
                            <>
                                  {
                                     
                                     documentAttachment?.voucher_extension_transaction_data?.map((ext:any)=>(
                                      <Typography variant="body2">
                                      {`${ext?.name}: ${ext.number}`}
                                  </Typography>
                                    ))
                                  
                                  }
                                  </>
                                )
                              }
               </Box>
              </Stack>
            )}
        </Grid>
    </Grid>
    <Grid 
              container
              alignItems={'center'} 
              spacing={1}
            >
        <Grid 
        item xs={12} sm={12}>
          <Stack 
          spacing={1}
          direction={'row'}
          alignItems={'center'}
          >
           {
            documentAttachment?.referening?.length>0&&(
              <Stack direction={'row'} alignItems={'center'} gap={.5}>
                 <Typography variant='body2' fontWeight={'bold'}>
                   References: 
              </Typography>
              <Stack direction={'row'} alignItems={'center'} gap={.5}>
                   {
                    [...new Set(documentAttachment?.referening)]?.map((ref:any)=>(
                         <Typography
                          variant='body2'
                          sx={{
                          cursor:'pointer',
                          color:'#2E84CC'
                          }}
                          onClick={()=>{
                          updateQueryParameter('selectedDocument',`${ref}`,documentAttachment?.referredVoucherDefn)
                          }}
                          key={ref as string}
                          >
                            {
                              `${ref}`
                            }
                      </Typography>
                    ))
                   }
              </Stack>
              </Stack>
           
            )
           }
            {
            documentAttachment?.referedBy?.length>0&&(
              <Stack direction={'row'} alignItems={'center'} gap={.5}>
                 <Typography variant='body2' fontWeight={'bold'}>
                   Refered by : 
              </Typography>
              <Stack direction={'row'} alignItems={'center'} gap={.5}>
                   {
                    [...new Set(documentAttachment?.referedBy)]?.map((ref:any)=>(
                         <Typography
                          variant='body2'
                          sx={{
                          cursor:'pointer',
                          color:'#2E84CC'
                          }}
                          onClick={()=>{
                          updateQueryParameter('selectedDocument',`${ref?.code}`,ref?.voucherDefinition)
                          }}
                          key={ref as string}
                          >
                            {
                              `${ref?.code}`
                            }
                      </Typography>
                    ))
                   }
              </Stack>
              </Stack>
            )
           }
          </Stack>
        </Grid>
    </Grid>
        </Stack>
        
  {/* line item table bellow */}
  <Stack>
  <TableContainer sx={{width:'100%'}}>
<Table
size='small'
>
  <TableHead>
    <TableRow>
      <StyledTableCell >#</StyledTableCell>
      <StyledTableCell >Description</StyledTableCell>
      <StyledTableCell  align='center'>Qty</StyledTableCell>
      {
        !(printValues === 'None') && (
          <StyledTableCell align='center'>Unit Amount</StyledTableCell>
        )
      }
         {
        !(printValues === 'None') && (
          <StyledTableCell align='center'>Tax Amount</StyledTableCell>
        )
      }
      {
        !(printValues === 'None') && (
          <StyledTableCell align='center'>Total Amount</StyledTableCell>
        )
      }
    </TableRow>
  </TableHead>
  <TableBody>
    {documentAttachment?.line_item_data?.map((lt:any,index:number) => (
      <StyledTableRow
        key={lt?.lineItemCode}
        sx={{
          backgroundColor:binCardItem === lt?.articleCode ? 'yellow' : ''
        }}
      >
        <StyledTableCell component="th" scope="row">
          {index+1}
        </StyledTableCell>
        <StyledTableCell >
          <Stack spacing={.5}>
          <Typography variant='body2'>
          {lt?.remark ? lt?.remark : lt?.articleName}
          </Typography>
            {
             Array.isArray(lt?.serial_definition) && lt?.serial_definition?.length>0 &&(
               <Typography variant='body2'>
              {
                `[ ${lt?.serial_definition?.map((sDef:any)=>sDef?.number)?.join(',')} ]`
              }
            </Typography> 
             )
            }
          </Stack>
        </StyledTableCell>
        <StyledTableCell align='center'>
         <Stack
         spacing={.2}
         >
          <Typography
          variant='body2'
          >
          {formatLineItemQuantity(lt, showConvertedQty)}
          </Typography>
           {
            formatUomConversionHistory(lt?.uomConversionHistory, showConvertedQty, lt) && (
              <Typography
              variant='body2'
              textTransform={'lowercase'}
            >
              {formatUomConversionHistory(lt?.uomConversionHistory, showConvertedQty, lt)}
            </Typography>
            )
           }
         </Stack>
        </StyledTableCell>
         {
          !(printValues === 'None') && (
            <StyledTableCell align='center'>{
              new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.unitAmt)
            }
            </StyledTableCell>
          )
         }
          {
          !(printValues === 'None') && (
            <StyledTableCell align='center'>{
              new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.taxAmount)
            }
            </StyledTableCell>
          )
         }
         {
          !(printValues === 'None') && (
            <StyledTableCell align='center'>{
              new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.totalAmount + lt?.taxAmount)
            }
            </StyledTableCell>
          )
         }
      </StyledTableRow>
      
    ))}
    
  </TableBody>
</Table>
</TableContainer>

<Box sx={{alignSelf:'flex-end',mt:1,}}>
  <Stack
  spacing={2}
  >
<Table size='small'>
  <TableBody>
   {
    !(printValues === 'None') && (
      <StyledTableRow>
      <StyledTableCell colSpan={2}>Subtotal</StyledTableCell>
      <StyledTableCell>
        {
          formatToBirr(documentAttachment?.voucher_value_data?.subTotal)
        }
      </StyledTableCell>
    </StyledTableRow>
    )
   }
   {
    !(printValues === 'None') && (
     <>
     {
      documentAttachment?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType !== 6)?.map((tax:any)=>(
        <StyledTableRow key={tax?.taxType}>
        <StyledTableCell>
           {
            `Tax [${TaxEnums[tax?.taxType as 1|2|3|4]}%]`
           }
          </StyledTableCell>
        <StyledTableCell >
          {
          formatToBirr(tax?.taxableAmount)
          }
        </StyledTableCell>
        <StyledTableCell >
          {
        formatToBirr(tax?.taxAmount)
  
          }
        </StyledTableCell>
      </StyledTableRow>
      ))
     }
     </>
    )
   }
   {
    !(printValues === 'None') && (
      <StyledTableRow sx={{backgroundColor:'#EBEDEF'}} >
      <StyledTableCell >Total</StyledTableCell>
      <StyledTableCell/>
      <StyledTableCell>
        {
          formatToBirr(documentAttachment?.voucher_data?.grandTotal)
        }
      </StyledTableCell>
    </StyledTableRow>
    )
   }
  
  </TableBody>
</Table>
   {
    (Zamount && DepositAmount) && (
      <Stack
      direction={'row'}
      alignItems={'center'}
      spacing={1}
      sx={{
        backgroundColor:'#CEEAF9',
        p:.5
      }}
      >
        <Typography variant='body2'>
           {
            `GT - Z =  ${(documentAttachment?.voucher_data?.grandTotal - Number(Zamount)).toFixed(3)}`
           }
        </Typography>
        <Typography variant='body2'>
           {
            `GT - Deposit =  ${(documentAttachment?.voucher_data?.grandTotal - Number(DepositAmount)).toFixed(3)}`
           }
        </Typography>
      </Stack>
    )
   }
   
  </Stack>
</Box>
{
 Array.isArray(documentAttachment?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType === 6)) && documentAttachment?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType === 6)?.length > 0 && (
  <Stack
  sx={{
    my:2,
    width:300,
  }}
  >
  <Grid
  container
  spacing={1}
  >
    <Grid
    item
    xs={12}
    sm={6}
    >
    <Typography
      fontWeight={'bold'}
    >
    Withhold Amount
  </Typography>
    </Grid>
    <Grid
    item
    xs={12}
    sm={6}
    >
     <Typography
      fontWeight={'bold'}
     >
        {
          formatToBirr(documentAttachment?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType === 6)?.at(0)?.taxAmount)
        }
  </Typography>
    </Grid>
  </Grid>
  <Grid
  container
  spacing={1}
  >
    <Grid
    item
    xs={12}
    sm={6}
    >
    <Typography
     fontWeight={'bold'}
    >
    Net Payment
  </Typography>
    </Grid>
    <Grid
    item
    xs={12}
    sm={6}
    >
     <Typography
      fontWeight={'bold'}
     >
       {
          formatToBirr((documentAttachment?.voucher_data?.grandTotal) - (documentAttachment?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType === 6)?.at(0)?.taxAmount))
        }
  </Typography>
    </Grid>
  </Grid>
 
  </Stack>
 )
}
{
    Array.isArray(documentAttachment?.payment_info) && documentAttachment?.payment_info?.length > 0 && (
      <Stack
      alignSelf={'flex-end'}
      sx={{
        mt:2,
      }}
      >
        <Typography
        variant='body2'
        fontWeight={'bold'}
        >
        Payment Methods
      </Typography>
        {
          documentAttachment?.payment_info?.map((paymentInfo:any)=>(
            <Typography
            variant='body2'
            >
              {
                `${paymentInfo?.description} : ${paymentInfo?.amount}`
              }
            </Typography>
          ))
        }
      </Stack>
    )
  }
  </Stack>
 
     {
      !(printValues === 'None') && documentAttachment?.voucher_data?.grandTotal>0 &&(
        <Box sx={{mt:1}}>
        <Typography  fontStyle={'italic'} fontWeight={'bold'}>
  {convertToWords(documentAttachment?.voucher_data?.grandTotal)} only
  </Typography>
        </Box>
      )
     }
     
       {
        Array.isArray(documentAttachment?.voucher_term) && documentAttachment?.voucher_term?.length > 0
        && (
          <Box sx={{
            mt:4,
            display:'flex',
            flexDirection:'column',
            gap:2
            }}>
           <Stack>
            {
              documentAttachment?.voucher_term?.map((term:any)=>(
                <Typography variant='body2' fontWeight={'bold'}>
                {
                `${term?.description} : ${term?.value}`
                }
              </Typography>
              ))
            }
           </Stack>
             <Stack
             spacing={.5}
             >
             <Typography            >
              Please don't hesitate to contact us if you have any questions about the terms stated above.
            </Typography>
            <Typography>
              Best Regards !
            </Typography>
             </Stack>
            
          </Box>
        )
       }
        {
        documentAttachment?.voucher_note_data?.note&&( 
          <Box sx={{mt:3}}>
            <Typography >
               Note:  
            </Typography>
            <Typography sx={{ml:1}}>
              {
                documentAttachment?.voucher_note_data?.note
              }
            </Typography>
            </Box>
        )
      }
        </Box>
        {
          !isFromPreparation && (
            <Box sx={{m:1}}>
        <Box sx={{display:'flex',gap:4,mb:3,mt:2}}>
          <Grid 
          container
          spacing={2}
           >
          {
            removeDuplicates(documentAttachment?.activity_data?.filter((ah:any)=>ah.isPrint))?.map((history:any)=>(
             <Grid
             item 
             xs={12}
             sm={6}
             md={4}
             >
               <Box key={history?.id} sx={{display:'flex',gap:1}}>
              <Typography variant='body2'>
                {
                  `${history?.ActivitiyDefinition_Desc?.toUpperCase()}`
                }
              </Typography>
              <Typography variant='body2'>
               By
              </Typography>
              <Typography variant='body2'>
                {
                  history?.user_name
                }
              </Typography>
              </Box>
             </Grid>
            ))
          }
          {
            getIsManualStates()?.map((state:any)=>(
              <Grid
              item 
              xs={12}
              sm={6}
              md={4}
              >
             <Box
             sx={{
              display:'flex',
              alignItems:'center',
              gap:1
             }}
             >
              <Typography
              variant='body2'
              >
                {
                  state?.ObjectState
                }
              </Typography>
              <Typography
              variant='body2'
              >
               By
              </Typography>
             <Box
               sx={{
                borderBottom:'1px solid black',
                width:'100%',
                // alignSelf:'flex-end'
                mt:.8
               }}
               /> 
             </Box>
              </Grid>
            ))
          }
          </Grid>
        </Box>
        <Divider
         sx={{
          marginBottom:"20px",
          "&::before, &::after": {
            border: "solid #0A2A49",
            borderWidth:'thin'
          },
        }}
        />
        {/* <Typography variant='body2' textAlign={'right'}>
          powered by <span style={{fontWeight:'bold'}}>4loop</span> : 4loopictsolutions@gmail.com
           </Typography> */}
        </Box>
          )
        }
      </Box>     
  )
}

export default DocumentPreview2