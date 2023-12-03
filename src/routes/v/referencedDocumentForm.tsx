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
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import getVoucherDocument from "../../api/document/getVoucherDocument"
import { Controller, useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import useReactRouterQuery from '../../Utils/hooks/useQuery';
import dayjs from 'dayjs';
import * as yup from 'yup'
import AmountInfo from "./amountInfo"
import getReferencedDocumentList from "../../api/document/getReferencedDocumentList"
const date = dayjs()
const columns: GridColDef[] = [
    { field: 'voucherCode', headerName: 'Code' },
    { field: 'IssuedDate', headerName: 'Date',
      valueGetter:((params)=>{
        const date = new Date(params.row.IssuedDate);
        return `${date.toLocaleString()} ${date.toLocaleTimeString()}`
      })
      },
    {field:'userName',headerName:'User'},
  ];
  const referedItemsColumns: GridColDef[] = [
    { field: 'code', headerName: 'Code' },
    { field: 'name', headerName: 'Name',},
    {field:'qty',headerName:'Qty'},
    {field:'remainingQty',headerName:'Remaining Qty'},
    {field:'unitPrice',headerName:'Unit Price',},
  ];
  const schema = yup.object({
    qty:yup.number().positive().integer().required(),
    unitPrice:yup.number().positive().required()
  })
export default function ReferencedDocumentForm(){
let query = useReactRouterQuery()
const {referingId,referenceId} = useParams()
const state = `OSD${query.get('state')}`
const loggedinUserCode = localStorage.getItem('code')
const navigate = useNavigate()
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

  const {data:voucherInfo,isLoading:voucherInfoLoading,error} = useQuery({
    queryKey:['voucher_info',referingId],
    queryFn:()=>InitializeDocument({voucherDef:referingId as string,loggedInUserCode:loggedinUserCode as string}),
   })
   const {data:forLoopUsers} = useQuery({
    queryKey:['4loop_users'],
    queryFn:getUsers,
  })
  const {data:voucherDocuments,isLoading,refetch,isRefetching} = useQuery({
    queryKey:['document_list',referenceId,user],
    queryFn:() => getReferencedDocumentList({
      voucherDefinition:referenceId as string,
      // code,
      // user:user?.code,
    }),
    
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
const [removedItems,setRemovedItems] = React.useState<string[]>([])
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
const valueType = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Value Type')?.currentValue
const valueRule = voucherInfo?.configuration.find((conf:any)=>conf?.attribute == 'Value Rule')?.currentValue
    return (
       <>
          
       {
        !hideHeader&&(
            <Box sx={{display:'flex',justifyContent:'space-between',borderBottom:'1px solid black',alignItems:'center'}}>
              <Box>
              <Vtitle title=
                {sampleDocuments?.find(sv=>sv?.voucherDef!.toString()===referingId as string)?.name as string}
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
              <Tooltip title={`Browse ${sampleDocuments?.find(sv=>sv?.voucherDef!.toString()===referingId as string)?.name as string}`}>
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
                    hideFooter
                    loading={isLoading||isRefetching}
                    columns={columns}
                    rows={voucherDocuments?voucherDocuments:[]}
                    getRowId={(row:any)=>row?.voucherCode}
                    />
                </Box>
                {/* </Paper> */}
             </Grid>
             <Grid item xs={12} sm={7}>
             <DataGrid
             hideFooter
             columns={referedItemsColumns}
             rows={[]}
             getRowId={(row:any)=>row?.code}
             />
             </Grid>
              </Grid>
              <Stack sx={{alignSelf:'start',mt:1,border:'1px solid black',p:.5}} direction="row" spacing={2}>
                 <Button
                //   disabled={!Boolean(article)}
                  sx={{height:'32px',borderRadius:'20px'}} 
                  variant="text"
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
                //    disabled = {!selectedRow.code && !selectedRow.id}
                   sx={{height:'32px',borderRadius:'20px'}} 
                   variant="text"
                //    onClick={handleRemoveLineItem}
                   >Remove</Button>
                 <Button 
                 sx={{height:'32px',borderRadius:'20px'}} 
                 variant="text"
                //  disabled={lineItems?.length===0}
                //  onClick={handleClearLineItem}
                 >Add All</Button>
                </Stack>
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
               <Paper sx={{mt:1}}>
               <AmountInfo 
                subT={0}
                // subT={lineItems?.reduce((acc,cv)=>(acc+cv.total),0)}
                additionalCharge={0}
                discount={0}
                // taxableAmnt={lineItems?.reduce((acc,cv)=>(acc+cv.total),0)}
                taxableAmnt={0}
                // taxAmnt={lineItems?.reduce((acc,cv)=>(acc+cv.taxAmount),0)}
                taxAmnt={0}
                grandTotal={0}
                // grandTotal={lineItems?.reduce((acc,cv)=>(acc+(cv.total+cv.taxAmount)),0)}
                />
               </Paper>
             </Grid>
            </Grid>
            </Box>
           
       </>
    )
}