import * as React from 'react'
import {Stack,Tooltip,IconButton,Drawer,TextField, Divider,Box,Autocomplete,FormControl,InputLabel,MenuItem} from '@mui/material'
import { DataGrid,GridColDef } from '@mui/x-data-grid';
import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import RefreshIcon from '@mui/icons-material/Refresh';
import Grid from '@mui/material/Grid'
import { useTheme } from '@mui/material/styles'
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useDemoData } from '@mui/x-data-grid-generator';
import ItemForm from './itemForm';
import dateCriteria from '../../Utils/dateCriteria';
import Select,{SelectChangeEvent} from '@mui/material/Select';
import useDate from '../../Utils/useDate';
import { useQuery } from '@tanstack/react-query';
import getItemsForDocumentBrowser from '../../api/getItemsForDocumentBrowser';
const columns: GridColDef[] = [
    { field: 'ArticleCode', headerName: 'Code', width: 150 },
    {field:'ArticleName',headerName:'Name',width:150},
    {field:'preferenceDesc',headerName:'Category',width:150},
    {field:'uomDesc',headerName:'UOM',width:150},
    {field:'ObjectStateDefnDesc',headerName:'State',width:150},  
  ];
const localArticles=[
    {
      label:'a1',
      id:0
    },
    {
      label:'a2',
      id:1
    }
  ]
export default function GeneralItemInfo(){
const {data:itemsForDB,isLoading} = useQuery({
    queryKey:['items_for_DB'],
    queryFn:getItemsForDocumentBrowser,
})
const theme = useTheme()
const [openDrawer,setOPenDrawer] = React.useState(false)
const [dateCriterion,setDateCriterion]=React.useState<string>('showAll')
const handleDateCriterialChange = (e:SelectChangeEvent)=>{
  setDateCriterion(e.target.value)
}
const {
fromDate,
toDate,
handleFromDate,
handleToDate,
} = useDate(dateCriterion)

console.log(itemsForDB)
    return (
        <div style={{padding:theme.spacing(4),paddingRight:0}}>
        <Grid container spacing={2} sx={{border:'1px solid black',pr:1}}>
            <Grid item xs={12} sm={2.5}>
            <Stack direction="row">
            <Tooltip title="Show">
           <IconButton >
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
           <Tooltip title="New">
           <IconButton onClick={()=>setOPenDrawer(true)}>
               <AddIcon fontSize='large'/>
           </IconButton>
           </Tooltip>
           <Divider orientation='vertical' flexItem/>
       </Stack>
            </Grid>
            <Grid item xs={12} sm={3.5}>
            <Stack gap={1} sx={{pb:1,pr:1}}>
            <FormControl fullWidth>
                        <InputLabel id="demo-simple-select-label">Dummy filter</InputLabel>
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
            </Stack>
            </Grid>
            <Grid item xs={12} sm={2}>
                <TextField label="Code"/>
            </Grid>
            <Grid item xs={12} sm={2}>
            <Autocomplete
                options={localArticles}
                renderInput={params=><TextField {...params} label='State' />}
                />
            </Grid>
            <Grid item xs={12} sm={2}>
            <Autocomplete
                options={localArticles}
                renderInput={params=><TextField {...params} label='Category' />}
                />
            </Grid>
           
        </Grid>
        <Box sx={{height:555,mt:1}}>
    
   <DataGrid
   columns={columns}
   rows={itemsForDB?itemsForDB:[]}
   getRowId={(row)=>row.ArticleCode}
   />
   {
                    openDrawer&&(
                        <Drawer
                        anchor='right'
                        open={openDrawer}
                        onClose={()=>setOPenDrawer(false)}
                        PaperProps={{
                            sx:{borderRadius:'12px'}
                        }}
                        >
                        <ItemForm closeForm={()=>setOPenDrawer(false)}/>
                        </Drawer>
                    )
                }
</Box>
        </div>
    )
}