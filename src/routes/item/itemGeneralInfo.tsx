import React,{useRef, useState} from 'react'
import {Stack,Tooltip,IconButton,Drawer,TextField, Divider,Box,Autocomplete,FormControl,InputLabel,MenuItem, OutlinedInput, Checkbox, ListItemText, Button, Dialog} from '@mui/material'
import { DataGrid,GridColDef,GridToolbarContainer,GridToolbarExport} from '@mui/x-data-grid';
import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import RefreshIcon from '@mui/icons-material/Refresh';
import Grid from '@mui/material/Grid'
import { useTheme } from '@mui/material/styles'
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import ItemForm from './itemForm';
import dateCriteria from '../../Utils/dateCriteria';
import Select,{SelectChangeEvent} from '@mui/material/Select';
import useDate from '../../Utils/useDate';
import { useQuery } from '@tanstack/react-query';
import getItemsForDocumentBrowser from '../../api/Warehouse/item/getItemsForDocumentBrowser';
import match from 'autosuggest-highlight/match';
import parse from 'autosuggest-highlight/parse';
import getCategories from '../../api/Warehouse/category/getCategories';
import getItemInfo from '../../api/Warehouse/item/getItemInfo';
import { filterItemData } from './itemForm';
import dayjs from 'dayjs';
import { Theme, styled } from '@mui/material/styles';
function CustomToolbar() {
  return (
    <GridToolbarContainer>
      <GridToolbarExport printOptions={{disableToolbarButton:true}} />
    </GridToolbarContainer>
  );
}
const columns: GridColDef[] = [
    { field: 'ArticleCode', headerName: 'Code',  },
    {field:'ArticleName',headerName:'Name',},
    {field:'preferenceDesc',headerName:'Category',},
    {field:'uomDesc',headerName:'UOM',},
    {field:'ObjectStateDefnDesc',headerName:'State',},  
  ];
  const StyledDataGrid = styled(DataGrid)(({ theme }) => ({
    border: 0,
    color:
      theme.palette.mode === 'light' ? 'rgba(0,0,0,.85)' : 'rgba(255,255,255,0.85)',
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
      '"Apple Color Emoji"',
      '"Segoe UI Emoji"',
      '"Segoe UI Symbol"',
    ].join(','),
    WebkitFontSmoothing: 'auto',
    letterSpacing: 'normal',
    '& .MuiDataGrid-columnsContainer': {
      backgroundColor: theme.palette.mode === 'light' ? '#fafafa' : '#1d1d1d',
    },
    '& .MuiDataGrid-iconSeparator': {
      display: 'none',
    },
    '& .MuiDataGrid-columnHeader, .MuiDataGrid-cell': {
      borderRight: `0px solid ${
        theme.palette.mode === 'light' ? '#f0f0f0' : '#303030'
      }`,
    },
    '& .MuiDataGrid-columnsContainer, .MuiDataGrid-cell': {
      borderBottom: `1px solid ${
        theme.palette.mode === 'light' ? '#f0f0f0' : '#303030'
      }`,
    },
    '& .MuiDataGrid-cell': {
      color:
        theme.palette.mode === 'light' ? 'rgba(0,0,0,.85)' : 'rgba(255,255,255,0.65)',
    },
    '& .MuiPaginationItem-root': {
      borderRadius: 0,
    },
    // ...customCheckbox(theme),
  }));
  
export default function GeneralItemInfo(props:{filterPannelVissible:boolean}){
const [code,setCode] = useState('')
const {filterPannelVissible} = props

const {data:itemInfo,isLoading:itemInfoLoading} = useQuery({
  queryKey:['item'],
  queryFn:getItemInfo,
})
const [state, setState] = React.useState('');
const handleStateChange = (event: SelectChangeEvent) => {
  setState(event.target.value as string);
};
const categoryQueryData = {component:'CoMP000000060',reference:"1"}
const [category,setcategory] = useState<any>(null)
  const [categoryInputValue,setcategoryInputValue] = useState('')
  const handlecategoryChange = (event: any, newValue: any) => {
    setcategory(newValue);
}
    const handlecategoryInputValueChange = (event:any, newInputValue:any) => {
        setcategoryInputValue(newInputValue);
    }


const {data:categories} = useQuery({
    queryKey:['category',categoryQueryData],
    queryFn:()=>getCategories(categoryQueryData),
  })
const [uom,setUom] = React.useState<any>(null)
const [uomInputValue,setUomInputValue] = React.useState('')  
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
const {data:itemsForDB,isLoading,refetch,isRefetching} = useQuery({
  queryKey:['items_for_DB',category,uom,state,fromDate,toDate],
  queryFn:()=>getItemsForDocumentBrowser(
    {
      category:category?.code,
      code,
      state,
      uom:uom?.code,
      startDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      endDate:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined
    }
  ),
  
})


    return (
        <div 
        // style={{padding:theme.spacing(4),paddingRight:0}}
        >
          {
            false&&(
              <Grid container spacing={2} sx={{border:'1px solid black',pr:1}}>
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
           
             <Divider orientation='vertical' flexItem/>
             <Tooltip title="New">
             <IconButton onClick={()=>setOPenDrawer(true)}>
                 <AddIcon fontSize='large'/>
             </IconButton>
             </Tooltip>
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
              <Grid item xs={12} sm={3}>
                  <Stack gap={2}>
                  <TextField 
                  value={code}
                  onChange={(e)=>setCode(e.target.value)}
                  label="Code"/>
                  <Autocomplete
                          value={uom}
                          onChange={(event: any, newValue: any) => {
                            setUom(newValue);
                          }}
                          inputValue={uomInputValue}
                          onInputChange={(event, newInputValue) => {
                            setUomInputValue(newInputValue);
                          }}
                          options={itemInfo?filterItemData(itemInfo,'uom'):[]}
                          getOptionLabel={(option:any)=>option?.description}
                          renderInput={(params) => <TextField {...params} label="UOM" />}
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
                  
              </Grid>
              <Grid item xs={12} sm={3}>
                <Stack gap={2}>
                <FormControl fullWidth>
        <InputLabel id="demo-simple-select-label">State</InputLabel>
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={state}
          label="State"
          onChange={handleStateChange}
        >
            <MenuItem value="">none</MenuItem>
            {
                itemInfo?.object_state_dfn_by_type?.map((state:any)=>(
                    <MenuItem key = {state?.id} value={state?.description}>
                        {state?.description}
                    </MenuItem>
                ))
            }
          
        </Select>
      </FormControl>
                  <Autocomplete
                            options={
                              categories?
                              categories.filter((obj:any, index:any, self:any) =>
                              index === self.findIndex((t:any) => t.description === obj.description))
                              :
                              []
                            }
                            value={category}
                            onChange={handlecategoryChange}
                            inputValue={categoryInputValue}
                            onInputChange={handlecategoryInputValueChange}
                            renderInput={(params) => <TextField {...params} label="Category" />}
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
              </Grid>
              
             
          </Grid>
            )
          }
        <Box
         sx={{
          width:'100%',
          height:600,
        }}
         >
    
  
  <StyledDataGrid
   loading={isLoading || isRefetching}
   columns={columns}
   rows={itemsForDB?itemsForDB:[]}
   getRowId={(row)=>row.ArticleCode}
   
  //  slots={{
  //   toolbar:CustomToolbar
  //  }}
  rowSelection
  checkboxSelection
  disableRowSelectionOnClick
   />
  
   {
                    openDrawer&&(
                        <Dialog
                        // anchor='right'
                        fullScreen
                        open={openDrawer}
                        onClose={()=>setOPenDrawer(false)}
                        // PaperProps={{
                        //     sx:{borderRadius:'12px'}
                        // }}
                        >
                        <ItemForm reftechDocumentBrowserData={refetch} closeForm={()=>setOPenDrawer(false)}/>
                        </Dialog>
                    )
                }
        </Box>
        </div>
    )
}