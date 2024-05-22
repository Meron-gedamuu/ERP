import { useNavigate, useParams } from "react-router-dom"
import * as React from 'react'
import Vtitle from "../../components/V/vTitle"
import { sampleDocuments } from "../../Utils/sampleDocuments"
import { TextField, IconButton,Box,Tooltip,useTheme, Grid, Stack, FormControl, InputLabel, MenuItem, Select, SelectChangeEvent, Autocomplete, Button, Paper, TableContainer, Table, TableCell, TableHead, TableRow, Typography } from "@mui/material"
import InitializeDocument from "../../api/document/initializeDocument"
import { useQuery } from "@tanstack/react-query"
import MinimizeIcon from '@mui/icons-material/Minimize';
import MaximizeIcon from '@mui/icons-material/Maximize';
import PreviewIcon from '@mui/icons-material/Preview';
import ArticleIcon from '@mui/icons-material/Article';
import { DatePicker } from "@mui/x-date-pickers"
import dateCriteria from "../../Utils/dateCriteria"
import useDate from "../../Utils/hooks/useDate"
import getUsers from "../../api/User/getUsersForLogin"
import { DataGrid, GridColDef, GridRowId, GridRowSelectionModel,GridValidRowModel,useGridApiRef} from '@mui/x-data-grid';
import { Controller, useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import useReactRouterQuery from '../../Utils/hooks/useQuery';
import dayjs from 'dayjs';
import * as yup from 'yup'
import AmountInfo from "./amountInfo"
import getReferencedDocumentList from "../../api/document/getReferencedDocumentList"
import getLineItemReferenceHistory from "../../api/document/getLineItemReferenceHistory"
import { LINEITEM } from "./documentPrepareForm"
import {
  randomId,
 } from '@mui/x-data-grid-generator';
import LineitemTable from "./lineItemTable"
import { BranchContext } from "../../components/context/branchContext"
const date = dayjs()
function reconstructStates(states:string){
const newStates = states?.split(',')?.map((state)=>`OSD${state}`)
return newStates?.join(',')
}
// check if a map with a certain key is already in the array
function checkExisting(key:string,inputMap:Map<string,any>){
  let alreadyExisted = false;
    if(inputMap?.has(key)){
      alreadyExisted = true
    }
  return alreadyExisted
}
function mapToArray(map:Map<GridRowId, GridValidRowModel>){
  let arr:GridValidRowModel[] = []
  map.forEach((value,key)=>{
    arr.push(value)
  })
  return arr
}
const documentListColumns: GridColDef[] = [
    { field: 'code', headerName: 'Code',width:140},
    { field: 'IssuedDate', headerName: 'Date',width:100,
      valueGetter:((params)=>{
        const date = new Date(params.row.IssuedDate);
        return `${date.toLocaleDateString()}`
      })
      },
    {field:'userName',headerName:'User',width:110},
  ];
  const referedItemsColumns: GridColDef[] = [
    { field: 'article', headerName: 'Code',headerClassName:'line-items--header'},
    { field: 'name', headerName: 'Name',headerClassName:'line-items--header',width:150},
    {field:'quantity',headerName:'Qty',headerClassName:'line-items--header',width:20},
    {field:'qtyDue',headerName:'Remaining Qty',headerClassName:'line-items--header'},
    {field:'unitAmt',headerName:'Unit Price',headerClassName:'line-items--header'},
  ];
  const schema = yup.object({
    qty:yup.number().positive().integer().required(),
    unitPrice:yup.number().positive().required()
  })
export default function ReferencedDocumentForm(){
let query = useReactRouterQuery()
const {activeBranch} = React.useContext(BranchContext)
const {referingId,referenceId} = useParams()
const states = reconstructStates(query.get('state')!)
const loggedinUserCode = localStorage.getItem('code')
const navigate = useNavigate()
const [selectedDocument, setSelectedDocument] = React.useState<GridRowSelectionModel>([])
const [selectedLineItem, setSelectedLineItem] = React.useState<GridRowSelectionModel>([])
const [mainLineItems,setMainLineItems] = React.useState<LINEITEM[]>([])
const apiRef = useGridApiRef()
const [dateCriterion,setDateCriterion]=React.useState<string>('daily')
const {
    fromDate,
    toDate,
    handleFromDate,
    handleToDate
  } = useDate(dateCriterion)
  const handleDateCriterialChange = (e:SelectChangeEvent)=>{
    setDateCriterion(e.target.value)
  }
  const [code,setCode] = React.useState('')
  const [user,setUser] = React.useState<any>(null)
  const [userInputValue,setUserInputValue] = React.useState('')
  const [hideHeader,setHideHeader] = React.useState(false)
  const [issueDate,setIssueDate] = React.useState<typeof date|null>(date)
  const [localReferencedLineItems,setLocalReferencedLineItems] = React.useState<any>([])
  const [localReferencedLineItems2,setLocalReferencedLineItems2] = React.useState<Map<string,any>>(new Map())
  const {data:documentInfo,isLoading:documentInfoLoading,error} = useQuery({
    queryKey:['document_info',referingId],
    queryFn:()=>InitializeDocument({voucherDef:referingId as string,loggedInUserCode:loggedinUserCode as string,branch:activeBranch}),
   })
   const {data:forLoopUsers} = useQuery({
    queryKey:['4loop_users'],
    queryFn:getUsers,
  })
  const {data:referedDocuments,isLoading,refetch,isRefetching} = useQuery({
    queryKey:['document_list',referenceId,user,states,fromDate,toDate],
    queryFn:() => getReferencedDocumentList({
      voucherDefinition:referenceId as string,
      relationalStates:states,
      startDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      endDate:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
    }),
    
  })
  const {data:referencedLineitems,isInitialLoading:lineItemsLoading} = useQuery({
    queryKey:['referenced_lineitems',selectedDocument],
    queryFn:() => getLineItemReferenceHistory(selectedDocument[0] as string,referingId!),
    enabled:Boolean(selectedDocument[0])
  })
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
  const [sourceStore,setSourceStore] = React.useState<any>(null)
  const [sourceStoreInputValue,setSourceStoreInputValue] = React.useState('')
  const handleSourceStoreChange = (e:any,newValue:any)=>{
    setSourceStore(newValue)
  }
  const [destinationStore,setDestinationStore] = React.useState<any>(null)
  const [destinationStoreInputValue,setDestinationStoreInputValue] = React.useState('')
  const [selectedRow,setSelectedRow] = React.useState<{
    id:string,
    code:string,
    lnCode?:string,
  }>({
    id:'',
    code:'',
    lnCode:''
  })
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
    documentInfo?.vouher_extension_by_defn?.forEach((ext:any)=>{
      obj =  ({...obj,[ext.description]:false})
    })
    return obj
  }
const handleAddLineitem = ()=>{
  if(!selectedLineItem[0]){
    return;
  }
  const selected = selectedLineItem[0]
  // const selectedDetail = localReferencedLineItems?.find((lrl:any)=>lrl.code === selected)
  const selectedDetail = localReferencedLineItems2?.get(selectedDocument[0] as string)?.find((lrl:any)=>lrl.code === selected)
  if(Number(selectedDetail.quantity) === Number(watch('qty'))){
    const removed = localReferencedLineItems2?.get(selectedDocument[0] as string).filter((lrl:any)=>lrl.code !== selected)
    setLocalReferencedLineItems2(localReferencedLineItems2.set(selectedDocument[0] as string,removed))
    // setLocalReferencedLineItems(localReferencedLineItems.filter((lrl:any)=>lrl.code !== selected))
    setMainLineItems([...mainLineItems,{
      lnCode:selectedDetail?.code,
      id:randomId(),
      code:selectedDetail?.article,
      name:selectedDetail?.name,
      unitPrice:watch("unitPrice"),
      Qty:watch('qty'),
      total:watch('qty') * watch('unitPrice'),
      taxAmount:(15/100)*(watch('qty') * watch('unitPrice')),
      uom:selectedDetail?.uom,
      taxType:1,
    }
  ])
  }
  else if(Number(selectedDetail.quantity) < Number(watch('qty'))){
    return 
  }
  else if(Number(selectedDetail.quantity) > Number(watch('qty'))){
    const updatedLineItem = {...selectedDetail,qtyDue:Number(selectedDetail?.quantity) - Number(watch('qty'))}
    const updatedLineItemIndex = localReferencedLineItems2?.get(selectedDocument[0] as string)?.findIndex((lrl:any)=>lrl.code === selected)
    let copy = localReferencedLineItems2
    let restLineItems = copy?.get(selectedDocument[0] as string).filter((lrl:any)=>lrl.code !== selected)
    if(updatedLineItemIndex!==-1){
      restLineItems.splice(updatedLineItemIndex,0,updatedLineItem)
      setLocalReferencedLineItems2(localReferencedLineItems2.set(selectedDocument[0] as string,restLineItems))
    }
    setMainLineItems([...mainLineItems,{
      id:randomId(),
      lnCode:selectedDetail?.code,
      code:selectedDetail?.article,
      name:selectedDetail?.name,
      unitPrice:watch("unitPrice"),
      Qty:watch('qty'),
      total:watch('qty') * watch('unitPrice'),
      //tax value is remaining
      taxAmount:(15/100)*(watch('qty') * watch('unitPrice')),
      uom:selectedDetail?.uomCode,
      taxType:selectedDetail?.tax,
    }
  ])
  }
}
const handleRemoveLineItem = ()=>{
  const lnCode = selectedRow?.lnCode
  const activeDocument = selectedDocument[0] as string
  const selectedMainLineItem = mainLineItems?.find((ml:any)=>ml?.lnCode === lnCode)
  const mainLineitemCopy = [...mainLineItems]
  const localReferencedLineItemsCopy = localReferencedLineItems2
  const referencedLineItemToUpdateIndex  = localReferencedLineItemsCopy?.get(activeDocument)?.findIndex((lrl:any)=>lrl.code === lnCode)
  const referencedLineItemToUpdate  = localReferencedLineItemsCopy?.get(activeDocument)?.find((lrl:any)=>lrl.code === lnCode)
  const unAffectedLocalReferedLineItems = localReferencedLineItemsCopy?.get(activeDocument)?.filter((lrl:any)=>lrl.code !== lnCode)
  if(referencedLineItemToUpdateIndex !== -1){
    unAffectedLocalReferedLineItems.splice(referencedLineItemToUpdateIndex,0,{...referencedLineItemToUpdate,qtyDue:Number(referencedLineItemToUpdate?.qtyDue)+Number(selectedMainLineItem?.Qty)})
    setLocalReferencedLineItems2(localReferencedLineItems2.set(activeDocument,unAffectedLocalReferedLineItems))
  }
  else {
    const removedReferencedItem = referencedLineitems?.find((referenced:any)=>referenced?.code === lnCode)
    setLocalReferencedLineItems2(localReferencedLineItems2.set(activeDocument,[...unAffectedLocalReferedLineItems,removedReferencedItem]))
  }
  const mainLineItemsAfterRemoval = mainLineitemCopy?.filter((mlc:any)=>mlc.lnCode !== lnCode)
  setMainLineItems(mainLineItemsAfterRemoval)
}
const handleRowClick = (e:React.MouseEvent<HTMLTableRowElement>,row:typeof selectedRow)=>{
  if(e.detail===1){
      setSelectedRow(row)
      return
  }
  handleRemoveLineItem()
}
const [removedItems,setRemovedItems] = React.useState<string[]>([])
const enableSourceStore = documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Enable Source Store')?.currentValue === 'True'
const enableDestinationStore = documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Enable Destination Store')?.currentValue === 'True'
const isStoreMoving = documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Is Store Moving Voucher')?.currentValue === 'True'
const mandatorySourceStore = documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Mandatory Source Store')?.currentValue === 'True'
const useFlexibleDate = documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Use Flexible Date')?.currentValue === 'True'
const taxPriority = documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Tax Priority')?.currentValue
const voucherTaxType = documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Voucher Tax Type')?.currentValue
const valueIsTaxInclusive =  documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Value is Tax Inclusive')?.currentValue === 'True'
const mandatoryDestinationStore = documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Mandatory Destination Store')?.currentValue === 'True'
const useOnlyAvailableArticle = documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Use Only Available Article')?.currentValue === 'True'
const enableNewConsignee = documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Enable New Consignee Maintenance')?.currentValue === 'True'
const enableNewItem = documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Enable New Article Maintenance')?.currentValue === 'True'
const serialInuptType = documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Serial Input Type')?.currentValue
const valueType = documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Value Type')?.currentValue
const valueRule = documentInfo?.configuration.find((conf:any)=>conf?.attribute == 'Value Rule')?.currentValue
React.useEffect(()=>{
  const selectedLineitemDetail = localReferencedLineItems?.find((rl:any)=>rl?.code === selectedLineItem[0])
  if(selectedLineitemDetail){
    setValue('qty',Number(selectedLineitemDetail?.quantity))
    setValue('unitPrice',selectedLineitemDetail?.unitAmt)
  }
},[selectedLineItem,localReferencedLineItems])
React.useEffect(()=>{
  setValue('qty',1)
  setValue('unitPrice',0)
  if(selectedDocument?.length===0){
    setLocalReferencedLineItems([])
  }
},[selectedDocument])
React.useEffect(()=>{
  let updatedReferedLineitems:any[] = []
  //prevent reseting of local line items if there is already data in lineitem table
  if(Array.isArray(referencedLineitems)&&referencedLineitems?.length>0){
    // if(mainLineItems?.length>0){
    //   referencedLineitems?.forEach((referenced:any)=>{
    //     mainLineItems?.forEach((inMain:any)=>{
    //       if(referenced?.code === inMain.lnCode){
    //         if(Number(referenced?.quantity)===Number(inMain.Qty)){
    //           return;
    //         }
    //         updatedReferedLineitems.push(
    //           {...referenced,qtyDue:Number(referenced.quantity)-Number(inMain.Qty)}
    //         ) 
    //         return;
    //       }
    //      updatedReferedLineitems.push(referenced)
    //     })
    //   }) 
    //   setLocalReferencedLineItems(updatedReferedLineitems)
    //   return
    //   }
    // setLocalReferencedLineItems(referencedLineitems)
    if(selectedDocument && !checkExisting(selectedDocument[0] as string,localReferencedLineItems2)){
      setLocalReferencedLineItems2(localReferencedLineItems2.set(selectedDocument[0] as string,referencedLineitems))
    }
  }
  
},[referencedLineitems,selectedDocument])
React.useEffect(()=>{
  if(referedDocuments?.length===0 || !Array.isArray(referedDocuments)){
    setSelectedDocument([])
  }
},[referedDocuments])

    return (
       <Box sx={{display:'relative'}}>
          
       {
        !hideHeader&&(
            <Box sx={{display:'flex',justifyContent:'space-between',borderBottom:'1px solid black',alignItems:'center'}}>
              <Box>
              <Vtitle title=
                {sampleDocuments?.find((sv:any)=>sv?.voucherDef!.toString()===referingId as string)?.name as string}
              />
              </Box>
              <Box>
              {
                documentInfoLoading?'Loading...':(
                  <TextField
            sx={{width:`${documentInfo?.voucher_code.length}ch`}}
            defaultValue={documentInfo?.voucher_code}
            InputProps={{
              readOnly: true,
            }}
            variant="standard"
          />
                )
              }
              </Box>
             <Box sx={{display:'flex',gap:1}}>
             <Tooltip title={`New Document}`}>
              <IconButton 
              onClick={
                ()=>{
                  navigate(`/d/${referingId}/create`)
                //   clearDocumentFields()
                }
              }
              size='large'
              >
              <ArticleIcon fontSize='inherit'/>
              </IconButton >
              </Tooltip>
              <Tooltip title={`Browse ${sampleDocuments?.find((sv:any)=>sv?.voucherDef!.toString()===referingId as string)?.name as string}`}>
              <IconButton 
              onClick={()=>navigate(`/d/${referingId}/view`)}
              size='large'
              >
              <PreviewIcon fontSize='inherit'/>
              </IconButton >
              </Tooltip>
             
                <Tooltip title="Hide Header">
                <IconButton 
                onClick={()=>setHideHeader(true)}
                size='large'>
              <MinimizeIcon fontSize='inherit'/>
              </IconButton>
                </Tooltip>
             </Box>
            </Box>
        )
       }
            <Box sx={{mt:2,borderBottom:'1px solid black',pb:1.5}}>
          
                 <Grid container spacing={2}>
                    <Grid item xs={12} sm={3}>
                         
                         
                 
                  <FormControl fullWidth>
  <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
  <Select
    labelId="demo-simple-select-label"
    id="demo-simple-select"
    value={dateCriterion}
    label="Date criteria"
    onChange={handleDateCriterialChange}
    // defaultValue={'showAll'}
  >
    {
   
    
   dateCriteria.map((Dc,index)=>{
      const modifiedDc = {...Dc,dummy:`dummy ${index}`}
      return (
        <MenuItem key={modifiedDc.id} value={modifiedDc.id}>{modifiedDc.label}</MenuItem>
      )
     
})
    }

  </Select>
</FormControl>

                         
                    </Grid>
                    <Grid item xs={12} sm={3}>
                    <Stack direction={'row'} spacing={1}>
 <DatePicker
slotProps={{textField:{size:'small',fullWidth:true}}}
label={dateCriterion==='atdo'?'Date':"From"}
value={fromDate}
onChange={newValue=>handleFromDate(newValue)}
disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
/>
<DatePicker
sx={{display:dateCriterion==='atdo'?'none':''}}
slotProps={{textField:{size:'small',fullWidth:true}}}
label="To"
value={toDate}
onChange={newValue=>handleToDate(newValue)}
disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
/>
                  
                  </Stack>
                    </Grid>
                    <Grid item xs={12} sm={2.5}>
                    <TextField
                    fullWidth
                    value={code}
                    onChange={(e)=>setCode(e.target.value)}
                    label='Code'
                 />
                    </Grid>
                {/* <Grid item xs={12} sm={3}   >
                    <Button>
                        Show References
                    </Button>
                </Grid> */}
                    <Grid item xs={12} sm={3.5}>
                   <Stack spacing={2} direction={'row'}>
                   <Autocomplete
                   sx={{width:200}}
             value={user}
             onChange={(e:any,newValue:any)=>{
              setUser(newValue)
             }}
             inputValue={userInputValue}
             onInputChange={(e:any,newValue:any)=>{
              setUserInputValue(newValue)
             }}
             
             options={forLoopUsers?forLoopUsers:[]}
             getOptionLabel={(option:any)=>option?.userName}
             renderInput={(params) => <TextField {...params} label="Users"/>}
             />
             <Button
             onClick={()=>refetch()}
             sx={{borderRadius:'8px'}}
             size="small"
             >Show</Button>
             {
        hideHeader&&(
           <Tooltip title="Show Header">
             <IconButton
            onClick={()=>setHideHeader(false)}
            >
                <MaximizeIcon/>
            </IconButton>
           </Tooltip>
        )
       }
                   </Stack>
                    </Grid>
                 </Grid>
            </Box>
            <Box sx={{mt:1}}>
            <Grid container spacing={2}>
             <Grid item xs={12} sm={9.5}>
              <Grid container spacing={2}>
              <Grid item xs={12} sm={5}>
             {/* <Paper sx={{padding:theme.spacing(1)}}> */}
                <Box sx={{width:'100%',height:200}}>
                    <DataGrid
                    density="compact"
                    sx={{
                      fontWeight:'lighter',
                      '& .MuiDataGrid-cell:hover': {
                        color: 'primary.main',
                      },
                    }}
                    hideFooter
                    loading={isLoading||isRefetching}
                    columns={documentListColumns}
                    rows={referedDocuments?referedDocuments:[]}
                    getRowId={(row:any)=>row?.code}
                    onRowSelectionModelChange={(newRowSelectionModel) => {
                      setSelectedDocument(newRowSelectionModel);
                    }}
                    rowSelectionModel={selectedDocument}
                    />
                </Box>
                {/* </Paper> */}
             </Grid>
             <Grid item xs={12} sm={7} sx={{maxHeight:200}}>
             <DataGrid
             sx={{
              fontWeight:'lighter',
              '& .MuiDataGrid-cell:hover': {
                color: 'primary.main',
              },
              '& .line-items--header': {
                fontSize:'.8rem',
              },
            }}
             density="compact"
             hideFooter
             columns={referedItemsColumns}
             rows={
              // referencedLineitems?
              // referencedLineitems
              // :
              // []
             
              localReferencedLineItems2.get(selectedDocument[0] as string) || []
            }
             getRowId={(row:any)=>row?.code}
             loading={lineItemsLoading}
             onRowDoubleClick={(params)=>{
              handleAddLineitem()
            }}
             onRowSelectionModelChange={(newRowSelectionModel) => {
              setSelectedLineItem(newRowSelectionModel);
            }}
            // checkboxSelection
            rowSelectionModel={selectedLineItem}
            apiRef={apiRef}
             />
             </Grid>
              </Grid>
              <Stack sx={{alignSelf:'start',mt:1,border:'1px solid black',p:.5}} direction="row" spacing={2}>
                 <Button
                //   disabled={!Boolean(article)}
                  sx={{height:'32px',borderRadius:'20px'}} 
                  variant="text"
                  onClick={handleAddLineitem}
                //   onClick={()=>handleAddLineitem(
                //     {
                //       id:randomId(),
                //       code:article?.ArticleCode as string,
                //       name:article?.ArticleName as string,
                //       unitPrice:valueIsTaxInclusive?
                //       watch('unitPrice')/(1+article?.TaxValue/100)
                //       :
                //       watch('unitPrice')
                //       ,
                //       Qty:watch('qty'),
                //       total:valueIsTaxInclusive?
                //       (watch('qty') * watch('unitPrice'))/(1+(article?.TaxValue/100))
                //       :
                //       watch('qty') * watch('unitPrice'),
                //       taxAmount:valueIsTaxInclusive?
                //       (watch('qty') * watch('unitPrice'))/(1+(article?.TaxValue/100))*(article?.TaxValue/100)
                //       :
                //       (article?.TaxValue/100)*(watch('qty') * watch('unitPrice')),
                //       uom:article?.uom as string,
                //       taxType:article?.tax as number,
                //     }
                //   )}
                  >Add</Button>
                 <Button
                   disabled = {!selectedRow.lnCode && !selectedRow.id}
                   sx={{height:'32px',borderRadius:'20px'}} 
                   variant="text"
                   onClick={handleRemoveLineItem}
                   >Remove</Button>
                 <Button 
                 sx={{height:'32px',borderRadius:'20px'}} 
                 variant="text"
                //  disabled={lineItems?.length===0}
                //  onClick={handleClearLineItem}
                 >Add All</Button>
                </Stack>
                <LineitemTable lineItems={mainLineItems} onRowClick={handleRowClick} selectedRow={selectedRow} />
              
             </Grid>
             <Grid item xs={12} sm={2.5}>
                <Paper sx={{p:1}}>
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
                  InputProps={{readOnly:valueRule==='Fixed'}}
                  inputProps={{min:0}}
                  {...field}/>}
                  />
                  {
                  //   <Box sx={{display:'flex',alignItems:'center',}}> 
                  //    <Box sx={{flexGrow:1,display:'flex',alignItems:'center',gap:1}}>
                  //    <Typography >
                  //       Serial Number
                  //     </Typography>
                    
                  //   <IconButton
                  //   disabled = {
                  //     !Array.isArray(rows) || rows?.length === 0
                  //   }
                  //   onClick={()=>setSerialModal(true)}
                  //   >
                  //       <AddIcon color='primary'/>
                  //     </IconButton>
                  //   </Box>
                  // <Box sx={{width:'50%'}}>
                  //   <TextField
                  //   value={selectedSerials}
                  //   inputProps={{readOnly:true}}/>
                  // </Box>
                  //   </Box>  
                  }
                  {
                  /* from store */
                  enableSourceStore&&(
                    <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                      {/* <Box>
                              <span style={{border:'1px solid black',padding:'4px',borderRadius:'4px',color:'white',background:theme.palette.primary.main}}>
                                {sourceStoreBalance}
                              </span>
                            </Box> */}
                       <Box sx={{flexGrow:1}}>
                          <Autocomplete
                          value={sourceStore}
                          inputValue={sourceStoreInputValue}
                          onInputChange={(e:any,newValue:any)=>setSourceStoreInputValue(newValue)}
                          onChange={handleSourceStoreChange}
                          options={documentInfo?documentInfo?.source_store:[]}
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
                        
                            {/* <Box>
                              <span style={{border:'1px solid black',padding:'4px',borderRadius:'4px',color:'white',background:theme.palette.primary.main}}>
                                {currentStockBalance}
                              </span>
                            </Box> */}
                        
                       <Box sx={{flexGrow:1}}>
                       <Autocomplete
                      value={destinationStore}
                      inputValue={destinationStoreInputValue}
                      onInputChange={(e:any,newValue:any)=>setDestinationStoreInputValue(newValue)}
                      onChange={handleDestinationStoreChange}
                      options={documentInfo?documentInfo?.destination_store:[]}
                      getOptionLabel={(option:any)=>option?.remark}
                      renderInput={(params) => <TextField {...params} label="Destination Store" />}
                     />
                       </Box>
                     </Box>
                    )
                  }
                   {/* voucher extenssions */}
                  
                   {
                    documentInfo?.vouher_extension_by_defn?.map((ve:any)=>{
                     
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
               <Paper sx={{mt:1}}>
               <AmountInfo 
                subT={mainLineItems?.reduce((acc,cv)=>(acc+cv.total),0)}
                additionalCharge={0}
                discount={0}
                taxableAmnt={mainLineItems?.reduce((acc,cv)=>(acc+cv.total),0)}
                taxAmnt={mainLineItems?.reduce((acc,cv)=>(acc+cv.taxAmount),0)}
                grandTotal={mainLineItems?.reduce((acc,cv)=>(acc+(cv.total+cv.taxAmount)),0)}
                />
               </Paper>
             </Grid>
            </Grid>
           
            </Box>
            <Box sx={{display:'flex',width:'95%',height:'45px',background:'#1A2027',alignItems:'center',position:'absolute',bottom:1,right:2}}>
              <Box sx={{flexGrow:1}}>
              <Button
              sx={{size:'small',ml:1,color:'white',borderRadius:'20px',}}
              variant='text'
              >Cancel</Button>
              </Box>
              <Button
              // onClick={handleVSave}
              // disabled={mutation.isLoading || disableSave}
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
                'Save'
                //  mutation.isLoading?'Saving...':'Save'
              }
              </Button>
          </Box>
       </Box>
    )
}