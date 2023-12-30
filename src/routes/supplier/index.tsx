import * as React from 'react'
import {Stack,Tooltip,IconButton,Drawer,TextField, Divider,Box,FormControl,InputLabel,MenuItem} from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import RefreshIcon from '@mui/icons-material/Refresh';
import Grid from '@mui/material/Grid'
import { useTheme } from '@mui/material/styles'
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dateCriteria from '../../Utils/dateCriteria';
import Select,{SelectChangeEvent} from '@mui/material/Select';
import useDate from '../../Utils/hooks/useDate';
import { useQuery } from '@tanstack/react-query';
import getConsigneesForDocumentBrowser from '../../api/consignees/getConsigneesForDocumentBrowser';
import getConsigneeInfo from '../../api/consignees/getConsigneeInfo';
import dayjs from 'dayjs';
import SupplierForm from './supplierForm';

import { DrawerHeader } from '../root';
const columns:GridColDef[] = [
    {field:'OrganizationCode',headerName:'Code',width:150},
    {field:'tradeName',headerName:'Customer Name',width:150},
    {field:'taxTypeDesc',headerName:'Tax',width:150},
    {field:'TIN',headerName:'Tin Number',width:150},
    { field: 'PhoneNumber', headerName: 'Phone Number', width: 150 },
    { field: 'objectStateDefnDesc', headerName: 'State', width: 150 },
]

export default function Suppliers(){
const theme = useTheme()
const [tin,setTin] = React.useState('')
const [code,setCode] = React.useState('')
const [state, setState] = React.useState('');
const [phone,setPhone] =React.useState('')
const handleStateChange = (event: SelectChangeEvent) => {
  setState(event.target.value as string);
};
const [openDrawer,setOPenDrawer] = React.useState(false)
const [dateCriterion,setDateCriterion]=React.useState<string>('daily')
const handleDateCriterialChange = (e:SelectChangeEvent)=>{
  setDateCriterion(e.target.value)
}
const {
fromDate,
toDate,
handleFromDate,
handleToDate,
} = useDate(dateCriterion)
const consigneeType = 6
const {data:customerInfo,} = useQuery(({
    queryKey:['customer_info',consigneeType],
    queryFn:()=>getConsigneeInfo(consigneeType)
  }))
const {data:customersForDB,isLoading,isRefetching,refetch} = useQuery({
    queryKey:['supplierssForDb',,state],
    queryFn:()=>getConsigneesForDocumentBrowser({
        gslType:7,
        id:tin,
        code,
        state,
        PhoneNumber:phone,
        startDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
        endDate:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined
    })
})
const access = JSON.parse(localStorage.getItem('access') as string)
const hasSupplierGeneralAccess = access?.find((acc:any)=>acc.description === 'Supplier General Tab')
React.useEffect(()=>{
    document.title = `Suppliers | For Loop Inventory`
    },[])
    return (
        <div style={{paddingLeft:theme.spacing(4),paddingRight:0}}>
        <h2>Suppliers</h2>
        <Grid container spacing={2} sx={{border:'1px solid black',mt:1,pr:1}}>
            <Grid item xs={12} sm={3}>
            <Stack direction="row">
            <Tooltip title="Show">
           <IconButton 
           onClick={()=>refetch()}
           >
               <VisibilityIcon fontSize='large'/>
           </IconButton>
           </Tooltip>
           <Divider orientation='vertical' flexItem/>
           <Tooltip title="Refresh">
           <IconButton >
               <RefreshIcon fontSize='large'/>
           </IconButton>
           </Tooltip>
           <Divider orientation='vertical' flexItem/>
           <Tooltip title="Print">
           <IconButton >
               <PrintIcon fontSize='large' />
           </IconButton>
           </Tooltip>
           <Divider orientation='vertical' flexItem/>
           {
            hasSupplierGeneralAccess&&(
                <Tooltip title="New">
           <IconButton onClick={()=>setOPenDrawer(true)}>
               <AddIcon fontSize='large'/>
           </IconButton>
           </Tooltip>
            )
           }
           <Divider orientation='vertical' flexItem/>
       </Stack>
            </Grid>
            <Grid item xs={12} sm={3}>
            <Stack gap={1} sx={{pb:1,pr:1}}>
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
                        
                        <Stack direction={'row'} gap={2} sx={{mt:.5}}>
                        <DatePicker
                        disableFuture
                        slotProps={{textField:{size:'small',fullWidth:true}}}
                        label={dateCriterion==='atdo'?'Date':"From"}
                        value={fromDate}
                        onChange={newValue=>handleFromDate(newValue)}
                        disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
                        />
                        <DatePicker
                        disableFuture
                            sx={{display:dateCriterion==='atdo'?'none':''}}
                            slotProps={{textField:{size:'small',fullWidth:true}}}
                            label="To"
                            value={toDate}
                            onChange={newValue=>handleToDate(newValue)}
                            disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
                            />
                     </Stack>
            </Stack>
            </Grid>
            <Grid item xs={12} sm={3}>
                <Stack gap={1}>
                <TextField 
                value={code}
                onChange={(e)=>setCode(e.target.value)}
                label="Code"/>
                <TextField 
                value={tin}
                onChange={(e)=>setTin(e.target.value)}
                sx={{mt:.5}} label="Tin Number"/>
                </Stack>
            </Grid>
            <Grid item xs={12} sm={3}>
                <Stack sx={{gap:1}}>
                <FormControl fullWidth>
        <InputLabel id="demo-simple-select-label">State</InputLabel>
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={state}
          label="Age"
          onChange={handleStateChange}
        >
            <MenuItem value="">none</MenuItem>
            {
                customerInfo?.object_state_dfn_by_type?.map((state:any)=>(
                    <MenuItem key = {state?.id} value={state?.description}>
                        {state?.description}
                    </MenuItem>
                ))
            }
          
        </Select>
      </FormControl>
      <TextField 
                value={phone}
                onChange={(e)=>setPhone(e.target.value)}
                sx={{mt:.5}} label="Phone Number"/>
                </Stack>
            </Grid>
          
        </Grid>
        <Box sx={{height:555,mt:1}}>
    
        <DataGrid
        columns={columns}
        rows={customersForDB?customersForDB:[]}
        loading={isLoading||isRefetching}
        getRowId={(row)=>row?.OrganizationCode}
        />
   {
                    openDrawer&&(
                       <>
                       
                       <Drawer
                        anchor='right'
                        open={openDrawer}
                        onClose={()=>setOPenDrawer(false)}
                        hideBackdrop
                        PaperProps={{
                            sx:{}
                        }}
                        >
                        <SupplierForm refetchData={refetch} closeForm={()=>setOPenDrawer(false)}/>
                        
                        </Drawer>
                       </>
                    )
                }
</Box>
        </div>
    )
}