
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
import Vpreview from '../../components/V/vPreview'
import { useReactToPrint } from 'react-to-print'
import getVoucherInfo from '../../api/voucher/getVoucherInfo'
import { useQuery,useMutation } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from 'yup'
import { useForm,Controller} from 'react-hook-form';
import Vtitle from '../../components/V/vTitle';
import { DatePicker } from '@mui/x-date-pickers';
import { useParams,useNavigate } from 'react-router-dom';
import saveV from '../../api/voucher/saveV'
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
import { sampleVouchers } from '../../Utils/sampleVouchers';
const queryClient = new QueryClient()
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
type LINEITEM = {
  code:string
  name:string
  unitPrice:number
  Qty:number
  total:number
  taxAmount:number,
  uom:string,
  taxType:number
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
            {props.subT.toLocaleString('en-US')}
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
                {props.taxableAmnt.toLocaleString('en-US')}
              </Typography>
           </Box>
          <Box sx={{mr:1}}>
            <Typography fontWeight={'bold'}>
            {props.taxAmnt.toLocaleString('en-US')}
            </Typography>
          </Box>
       </Box>
       <Divder/>
       <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
          <Box sx={{flexGrow:1}}>
            <Typography >
            Grant total
            </Typography>
          </Box>
          <Box sx={{mr:1}}>
          <Typography fontWeight={'bold'}>
            {/* {new Intl.NumberFormat('en-US',{style:'currency',currency:"ETB"}).format(props.grandTotal)} */}
            {props.grandTotal.toLocaleString('en-US')}
            </Typography>
          </Box>
       </Box>
          </React.Fragment>   
    </Box>
  )
}
function LineitemTable({lineItems,onRowClick,selectedRow}:{lineItems:LINEITEM[],onRowClick:(e: React.MouseEvent<HTMLTableRowElement>, rowId: number|string) => void,selectedRow:string|number}){

return(
    <TableContainer sx={{mt:4,width:'100%',overflow:'auto',maxHeight:220}} component={Paper}>
      <Table size='small'>
        <TableHead>
          <TableRow>
            <TableCell>Code</TableCell>
            <TableCell >Name</TableCell>
            <TableCell>Price</TableCell>
            <TableCell>Qty</TableCell>
            <TableCell >Total</TableCell>
            <TableCell>Tax Amount</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {lineItems.map((row) => (
            <TableRow
              key={row.code}
              sx={{border:selectedRow===row.code?'2px solid green':'none',background:selectedRow===row.code?'#EAECEE':''}}
            onClick={(e)=>onRowClick(e,row.code)}
            >
              <TableCell component="th" scope="row">
                {row.code}
              </TableCell>
              <TableCell>{row.name}</TableCell>
              <TableCell>{row.unitPrice}</TableCell>
              <TableCell >{row.Qty}</TableCell>
              <TableCell >{row.total}</TableCell>
              <TableCell>{row.taxAmount.toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
)
}
export default function Vform(){
  const loggedinUserCode = localStorage.getItem('code')
  console.log(loggedinUserCode)
  const theme = useTheme();
  const [lineItems,setLineItems] = React.useState<LINEITEM[]>([])
  const matches = useMediaQuery(theme.breakpoints.down('sm'));
  const date = dayjs()
  const {vId} = useParams()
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
    reset
  } = useForm({
    defaultValues:{
      qty:1,
      unitPrice:0
    },
    resolver:yupResolver(schema)
  })
  const mutation = useMutation({
    mutationFn:saveV,
    onSuccess:()=> {
      setNotficationSeverity('success')
      setLineItems([])
      setSourceStore({storeCode:''})
      setDestinationStore({storeCode:''})
      setVoucherExtenssions(prev=>{
        let emptyExt:any = {}
        for(let key in prev){
          emptyExt[key] = ""
        }
        return emptyExt
      })
      setConsignee({
        name:'',
        code:'',
        idNumber:''
      })
      setArticle({
        articleUOMCode:'',
        articleName:'',
        articleUom:'',
        articleCategory:'',
        articleCde:'',
        articleTax:0,
      })
      queryClient.invalidateQueries({queryKey:['voucher_info']})
    },
    onError:()=>{
      setNotficationSeverity('error')
      // console.log('error occured')
    },
    onSettled:()=>{
      setNotificationSnackbarOpen(true)
    }
  })
  const [zeroPriceAlert,setZeroPriceAlert] = React.useState<boolean>(false)
  // to filter by tin number for suppliers and by code for articles
  const consigneeFilterOptions = createFilterOptions({
    stringify: (option:any) => option.name + option.idNumber
  });
  const articleFilterOptions = createFilterOptions({
    stringify: (option:any) => option.ArticleName + option.ArticleCode
  });
  const [selectedRow,setSelectedRow] = React.useState<number|string>(-1)

  const handleRowClick = (e:React.MouseEvent<HTMLTableRowElement>,rowId:typeof selectedRow)=>{
      if(e.detail===1){
          setSelectedRow(rowId)
          return
      }
      handleRemoveLineItem()
  }

const handleRemoveLineItem = ()=>{
  setLineItems(
    lineItems.filter(lt=>lt.code !== selectedRow)
  )
 reset()
}
const handleClearLineItem = ()=>{
  setLineItems(
   []
  )
  reset()
}

  const componentRef= React.useRef(null)   
   const handlePrint = useReactToPrint({
      content:()=>componentRef.current
   })
 const {data:voucherInfo,isLoading:voucherInfoLoading,error} = useQuery({
  queryKey:['voucher_info',vId],
  queryFn:()=>getVoucherInfo({voucherDef:vId as string,loggedInUserCode:loggedinUserCode as string}),
 })
 // change handler functions and states  bellow
 const [consignee,setConsignee] = React.useState<{
  name: string;
  code:string,
  idNumber:string
 } | null>();
const handleConsigneeChange = (e:any,newValue:{
  name: string;
  code:string,
  idNumber:string
}|null) =>{
  setConsignee({
    code:newValue?.code as string,
    idNumber:newValue?.idNumber as string,
    name:newValue?.name as string
  })
  
}

const [article,setArticle] = React.useState<
{
  articleCde:string
  articleName:string
  articleUom:string
  articleCategory:string,
  articleUOMCode:string
  articleTax:number
}
| null
>()
const [articleInputValue,setArticleInputValue] = React.useState('')
const handleArticleChange = (e:any,newValue:any)=>{
  setArticle({
    articleCde:newValue?.ArticleCode,
    articleName:newValue?.ArticleName,
    articleUom:newValue?.Unit,
    articleCategory:newValue?.preferenceDesc,
    articleUOMCode:newValue?.uom,
    articleTax:newValue?.tax 

  })
}
const  handleAddLineitem = (item:LINEITEM)=>{
  if(watch('unitPrice')===0 || !Boolean(watch('unitPrice'))){
     setZeroPriceAlert(true)
     return
  }
   setLineItems(prev=>{
    let duplicateIndex = -1
    let mergedValue=item
    let currentStaetCopy = [...lineItems]
    const duplicate = currentStaetCopy.find(lt=>lt.code===item.code)
    if(duplicate){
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
            taxType:dup.taxType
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
const [sourceStore,setSourceStore] = React.useState<{storeCode:string}|null>()
const handleSourceStoreChange = (e:any,newValue:any)=>{
  setSourceStore({
    storeCode:newValue?.code
  })
}
const [destinationStore,setDestinationStore] = React.useState<typeof sourceStore>()
const handleDestinationStoreChange = (e:any,newValue:any)=>{
  setDestinationStore({
    storeCode:newValue?.code
  })
}

const [voucherExtenssions,setVoucherExtenssions] = React.useState<{[key:string]:any}|undefined>(
  voucherInfo?.vouher_extension_by_defn?.reduce((acc:any,cv:any)=>({
    ...acc, [cv?.code]:""
  }),{})
)
const handleVoucherExtenssionChange = (e:React.ChangeEvent<HTMLInputElement>)=>{
  const value = e.target.value;
  const name = e.target.name;
  setVoucherExtenssions({
    ...voucherExtenssions,
    [name]:value
  })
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
const valueIsTaxInclusive = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Value is Tax Inclusive')?.currentValue === 'True'
const [openSuccessSnackBar,setOpenSuccessSnackBar] = React.useState(false)
const handleSuccessSnackBarClose = ()=>{
  setOpenSuccessSnackBar(false)
}
const [openErrorSnackBar,setOpenErrorSnackBar] = React.useState(false)
const handleErrorSnackBarClose = ()=>{
  setOpenErrorSnackBar(false)
}

// handle voucher save
const handleVSave = async ()=>{
  const extenssionDescription =voucherExtenssions? Object?.keys(voucherExtenssions!):null
  const vData = {
    voucher_data:{
      code:voucherInfo?.voucher_code,
      voucherDefinition:Number(vId),
      consignee:consignee?.code,
      IssuedDate:dayjs(issueDate).format('YYYY-MM-DD HH:mm:ss.SSS'),
      year:dayjs(issueDate).get('year'),
      month:dayjs(issueDate).get('month'),
      date:dayjs(issueDate).get('date'),
      IsIssued:'True',
      IsVoid:'False',
      grandTotal:lineItems.reduce((acc,cv)=>(acc+(cv.total+cv.taxAmount)),0),
      period:'Per-123',
      remark:'test from ui',
      iscinema:'False',
      type:'LKUP000000853',
      objectType:"comp1234",
      latestObj: "ob1234566",
      latActivity: "act123456",
    },
    line_item_data:lineItems.map(lt=>(
      {
        // voucher:voucherInfo?.voucher_code,
        article:lt.code,
        unitAmt:lt.unitPrice,
        quantity:lt.Qty,
        UOM:lt.uom,
        totalAmount:lt.taxAmount,
        taxableAmount:lt.total,
        taxAmount:lt.taxAmount,
        calculatedCost:0,
        tax:lt.taxType.toString(),
        remark:'test from ui',
        serialDefinition: "sd1234",
        serialRemark:'test from ui',
        number: "1234",
      }
    )),
    activity_data: {
      orgUnitDef: "OUD000000049",
      device: null,
      user:localStorage.getItem('code'),
      remark: "Test from ui",
      activitiyDefinition:'AD-000000079',
  },
  voucher_value_data: {
    discount: 0,
    subTotal:lineItems.reduce((acc,cv)=>(acc+cv.total),0),
    additionalCharge: 0,
    remark: 'test from ui'
},

tax_transaction_data: {    
  taxType: 1,
  taxableAmount: lineItems.reduce((acc,cv)=>(acc+cv.total),0),
  taxAmount: lineItems.reduce((acc,cv)=>(acc+cv.taxAmount),0),
  remark:" Test from ui"
},
store_taransaction_data: {
        
  source: sourceStore?.storeCode?sourceStore?.storeCode:null,
  destination: destinationStore?.storeCode?destinationStore?.storeCode:null,
  hasEffet: isStoreMoving?"True":"False",
  remark: "Test from ui"
},
voucher_note_data: {
  remark:"d"  ,
  note: "test note from ui"
},
voucher_extension_transaction_data:extenssionDescription?extenssionDescription.map(extD=>(
  {
    voucherExtension:extD,
    number:voucherExtenssions![extD],
    remark: "Test from ui"
  }
)):null
  }
 mutation.mutate(vData)
}
React.useEffect(()=>{
  setLineItems([])
},[vId])
return(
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
       {
        voucherInfoLoading ?(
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
                {sampleVouchers?.find(sv=>sv?.voucherDef!.toString()===vId as string)?.name as string}
              />
              </Box>
              <Box>
              <TextField
            sx={{width:`${voucherInfo?.voucher_code.length}ch`}}
            defaultValue={voucherInfo?.voucher_code}
            InputProps={{
              readOnly: true,
            }}
            variant="standard"
          />
              </Box>
             <Box sx={{display:'flex',gap:1}}>
              <Tooltip title={`Browse ${sampleVouchers?.find(sv=>sv?.voucherDef!.toString()===vId as string)?.name as string}`}>
              <IconButton 
              onClick={()=>navigate(`/v/${vId}/view`)}
              size='large'
              >
              <PreviewIcon fontSize='inherit'/>
              </IconButton >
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
            {objectKey:'first_consignee',label:'Frist Consignee'},
            {objectKey:'second_consignee',label:'Second Consignee'},
            {objectKey:'thired_consignee',label:'Third Consignee'},
            {objectKey:'fourth_consignee',label:'Fourth Consignee'},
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
                     {/* <Box>
                     <Tooltip title="Add new Consignee">
                     <IconButton
                     size='large'
                     onClick={()=>setOPenNewConsigneeModal(true)}
                     >
                      <AddCircleOutlinedIcon fontSize='inherit'/>
                      </IconButton>
                     </Tooltip>
                     </Box> */}
                     
                    </Box>
                  </Box>
            )
          }
             
            )
                    
                  }
                   <Autocomplete
                  sx={{mt:1}}
                  options={removeDuplicates(voucherInfo['article'])}
                  renderInput={(params) => <TextField {...params}
                  label={`Item`} 
                   />}
                  value={article}
                  inputValue={articleInputValue}
                  onInputChange={(event, newInputValue) => {
                    setArticleInputValue(newInputValue);
                  }}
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
                  <Box sx={{mt:3,display:'flex',flexDirection:matches?'column':'row',justifyContent:'space-between',gap:1}}>
                 {/* article name */}
                <TextField value={article?.articleCde} placeholder="Code" inputProps={{readonly:true}}/>
                {/* UOM */}
                <TextField value={article?.articleUom} placeholder="UOM" inputProps={{readonly:true}}/>
                {/* article Category */}
                <TextField value={article?.articleCategory} placeholder="Description" inputProps={{readonly:true}}/>
                </Box>
                <Stack sx={{alignSelf:'start',mt:4,border:'1px solid black',p:.5}} direction="row" spacing={2}>
                  {/* add remove clear buttons */}
                 <Button
                  disabled={!Boolean(article)}
                  sx={{height:'32px',borderRadius:'20px'}} 
                  variant="text"
                  onClick={()=>handleAddLineitem(
                    {
                      code:article?.articleCde as string,
                      name:article?.articleName as string,
                      unitPrice:watch('unitPrice'),
                      Qty:watch('qty'),
                      total:watch('qty') * watch('unitPrice'),
                      taxAmount:0.15*(watch('qty') * watch('unitPrice')),
                      uom:article?.articleUOMCode as string,
                      taxType:article?.articleTax as number
                    }
                  )}
                  >Add</Button>
                 <Button
                   disabled = {selectedRow === -1}
                   sx={{height:'32px',borderRadius:'20px'}} 
                   variant="text"
                   onClick={handleRemoveLineItem}
                   >Remove</Button>
                 <Button 
                 sx={{height:'32px',borderRadius:'20px'}} 
                 variant="text"
                 disabled={lineItems.length===0}
                 onClick={handleClearLineItem}
                 >Clear all</Button>
                </Stack>
                <LineitemTable lineItems={lineItems} onRowClick={handleRowClick} selectedRow={selectedRow} />
                <TextField  sx={{mt:3,width:'100%'}} label="Note" placeholder='Some note about the document' />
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
                  /* from store */
                  enableSourceStore&&(
                    <Autocomplete
                    value={sourceStore}
                    onChange={handleSourceStoreChange}
                     options={voucherInfo?.source_store}
                     getOptionLabel={(option:any)=>option?.description}
                     renderInput={(params) => <TextField {...params} label="Source Store" />}
                    />
                  )
                  }
                  
                  {/* to store */}
                  <Autocomplete
                   value={destinationStore}
                   onChange={handleDestinationStoreChange}
                   options={voucherInfo?.destination_store}
                   getOptionLabel={(option:any)=>option?.description}
                   renderInput={(params) => <TextField {...params} label="Destination Store" />}
                  />
                   {/* voucher extenssions */}
                  
                   {
                    voucherInfo?.vouher_extension_by_defn?.map((ve:any)=>{
                     
                      return  (
                        ve.ExDataType === 'Date Time'?
                        <input 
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
                subT={lineItems.reduce((acc,cv)=>(acc+cv.total),0)}
                additionalCharge={0}
                discount={0}
                taxableAmnt={lineItems.reduce((acc,cv)=>(acc+cv.total),0)}
                taxAmnt={lineItems.reduce((acc,cv)=>(acc+cv.taxAmount),0)}
                grandTotal={lineItems.reduce((acc,cv)=>(acc+(cv.total+cv.taxAmount)),0)}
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
          disabled={mutation.isLoading}
          size='small'
          sx={{borderRadius:'20px',mr:1}}
          >
           {
             mutation.isLoading?'Saving...':'Save'
           }
           </Button>
           {/* <Box style={{display:'none'}}>
         <Vpreview ref={componentRef} data={[]} title={sampleVouchers?.find(sv=>sv?.voucherDef!.toString()===vId as string)?.name as string}/>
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
    )
}