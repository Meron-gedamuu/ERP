import React,{useContext, useRef, useState} from 'react'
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
import useDate from '../../Utils/hooks/useDate';
import { useQuery } from '@tanstack/react-query';
import getItemsForDocumentBrowser from '../../api/Warehouse/item/getItemsForDocumentBrowser';
import match from 'autosuggest-highlight/match';
import parse from 'autosuggest-highlight/parse';
import getCategories from '../../api/Warehouse/category/getCategories';
import getItemInfo from '../../api/Warehouse/item/getItemInfo';
import { filterItemData } from './itemForm';
import dayjs from 'dayjs';
import { BranchContext } from '../../components/context/branchContext';
import getUserDetail from '../../api/User/getUserDetail';

function CustomToolbar() {
  return (
    <GridToolbarContainer>
      <GridToolbarExport printOptions={{disableToolbarButton:true}} />
    </GridToolbarContainer>
  );
}
const columns: GridColDef[] = [
    { field: 'ArticleCode', headerName: 'Code', width: 150 },
    {field:'ArticleName',headerName:'Name',width:150},
    {field:'preferenceDesc',headerName:'Category',width:150},
    {field:'uomDesc',headerName:'UOM',width:150},
    {field:'defaultPriceValue',headerName:'Price',width:150},
    {field:'ObjectStateDefnDesc',headerName:'State',width:150},  
  ];

export default function GeneralItemInfo(props:{filterPannelVissible:boolean}){
const [code,setCode] = useState('')
const {filterPannelVissible} = props
const activeBranch = localStorage.getItem('branch') as string
const [branch,setBranch] = React.useState<any>([])
const [branchInputValue,setBranchInputValue] = React.useState('')
const {data:userDetail,isLoading:userDetailLoading} = useQuery({
  queryKey:['userDetail'],
  queryFn:()=>getUserDetail({userCode:localStorage.getItem('code') as string}),
})
const [branchSelectionOff,setBranchSelectionOff] = React.useState(true)

const {data:itemInfo,isLoading:itemInfoLoading} = useQuery({
  queryKey:['item',activeBranch],
  queryFn:()=>getItemInfo({organizationUnit:activeBranch}),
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
const {data:itemsForDB,isLoading,refetch,isRefetching} = useQuery({
  queryKey:['items_for_DB',category,uom,state,branch],
  queryFn:()=>getItemsForDocumentBrowser(
    {
      category:category?.code,
      code,
      state,
      uom:uom?.code,
      branch:branch?.length>0?branch?.map((b:any)=>b?.code)?.join(','):userDetail?.at(0)?.organizationunitdefinition?.map((b:any)=>b?.code)?.join(','),
      startDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      endDate:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined
    }
  ),
  
})
React.useEffect(()=>{
  if(Array.isArray(userDetail?.at(0)?.organizationunitdefinition) && userDetail?.at(0)?.organizationunitdefinition?.length>0){
    setBranch(userDetail?.at(0)?.organizationunitdefinition?.filter((b:any)=>b?.code === activeBranch))
    if(userDetail?.at(0)?.organizationunitdefinition?.length>1){
      setBranchSelectionOff(false)
    }
  }
},[userDetail])
    return (
        <div style={{padding:theme.spacing(4),paddingRight:0}}>
          {
            filterPannelVissible&&(
              <Grid container spacing={2} sx={{border:'1px solid black',pr:1}}>
              <Grid item xs={12} sm={2}>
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
             {/* <Tooltip title="Print">
             <IconButton 
             >
                 <PrintIcon fontSize='large' />
             </IconButton>
             </Tooltip> */}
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
              <Grid item xs={12} sm={2.5}>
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
              <Grid item xs={12} sm={2.5}>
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
              <Grid item xs={12} sm={2} >
              <Autocomplete
              multiple
              disabled = {branchSelectionOff}
              value={branch}
              onChange={(event: any, newValue: any) => {
              setBranch(newValue);
            }}
          inputValue={branchInputValue}
          onInputChange={(event, newInputValue) => {
              setBranchInputValue(newInputValue);
            }}
          options={userDetail?.at(0)?.organizationunitdefinition?userDetail?.at(0)?.organizationunitdefinition:[]}
          getOptionLabel={(option:any)=>option?.branchdesc}
          renderInput={(params) => <TextField {...params} label="Branch" size='small' />}
          renderOption={(props, option, { inputValue })=>{
              const descriptionMatches = match(option.branchdesc, inputValue, { insideWords: true });
              const descriptionParts = parse(option.branchdesc, descriptionMatches);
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
              </Grid>
             
          </Grid>
            )
          }
        <Box sx={{height:555,mt:1}}>
    
  
  <DataGrid
   loading={isLoading || isRefetching}
   columns={columns}
   rows={itemsForDB?itemsForDB:[]}
   getRowId={(row)=>row.ArticleCode}
   slots={{
    toolbar:CustomToolbar
   }}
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