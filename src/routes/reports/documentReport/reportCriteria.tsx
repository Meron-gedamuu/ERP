import Box from '@mui/material/Box'
import * as React from 'react'
import useDate from '../../../Utils/useDate'
import FormControl from '@mui/material/FormControl'
import { Autocomplete, InputLabel, MenuItem, Select, SelectChangeEvent, Stack, TextField, createFilterOptions, useTheme } from '@mui/material'
import dateCriteria from '../../../Utils/dateCriteria'
import { DatePicker } from '@mui/x-date-pickers'
import getItems from '../../../api/Warehouse/item/getItems'
import { useQuery } from '@tanstack/react-query'
import match from 'autosuggest-highlight/match'
import parse from 'autosuggest-highlight/parse'
import getCategories from '../../../api/Warehouse/category/getCategories'
import getItemInfo from '../../../api/Warehouse/item/getItemInfo'
import getConsigneesForDocumentBrowser from '../../../api/consignees/getConsigneesForDocumentBrowser'
import getStores from '../../../api/Warehouse/store/getStores'
import getUsers from '../../../api/User/getUsers'
const voidStates = [
  {
    id:'1',
    state:'Void',
  },
  {
    id:'2',
    state:'Not Void',
  },
  {
    id:'3',
    state:'Show All',
  }
]
export default function Criteria(props:any){
 const {
  dateCriterion,
  fromDate,
  handleFromDate,
  toDate,
  handleToDate,
  handleDateCriterialChange
 } = props
    const itemFilterOptions = createFilterOptions({
        stringify: (option:any) => option.ArticleName + option.ArticleCode
      });
const theme = useTheme()

  const [item,setItem] = React.useState<any>([])
  const [itemInputValue,setItemInputValue] = React.useState('')
  const [category,setCategory] = React.useState<any>(null)
  const [categoryInputValue,setCategoryInputValue] = React.useState('')
  const [state, setState] = React.useState('');
const handleStateChange = (event: SelectChangeEvent) => {
  setState(event.target.value as string);
};
const [voidState, setVoidState] = React.useState('Not Void');
const handleVoidStateChange = (event: SelectChangeEvent) => {
  setVoidState(event.target.value as string);
};
const supplierFilterOptions = createFilterOptions({
  stringify: (option:any) => option.name + option.OrganizationCode
});
const [supplier,setsupplier] = React.useState<any>(null)
const [supplierInputValue,setsupplierInputValue] = React.useState('')
const handlesupplierChange = (e:any,newValue:any)=>{
  
  setsupplier(newValue)
}
const [sourceStore,setSourceStore] = React.useState<any>(null)
const [sourceStoreInputValue,setStoreInputValue] = React.useState('')
const handleSourceStoreChange = (event: any, newValue: any) => {
 setSourceStore(newValue)
}
const [destinationStore,setDestinationStore] = React.useState<any>(null)
const [destinationStoreInputValue,setDestinatinStoreInputValue] = React.useState('')
const handleDestinationStoreChange = (event: any, newValue: any) => {
setDestinationStore(newValue)
}
const [user,setUser] = React.useState<any>(null)
const [userInputValue,setUserInputValue] = React.useState('')
  const {data:items} = useQuery({
    queryFn:getItems,
    queryKey:['allItems'],
  })
  const queryData = {component:'CoMP000000060',reference:"1"}
  const {data:categories} = useQuery({
    queryKey:['category',queryData],
    queryFn:()=>getCategories(queryData),
  })
  const {data:itemInfo,isLoading:itemInfoLoading} = useQuery({
    queryKey:['item'],
    queryFn:getItemInfo,
  })
  const {data:suppliersForDB} = useQuery({
    queryKey:['suppliersForDb'],
    queryFn:()=>getConsigneesForDocumentBrowser({
        gslType:7,
      })
})
const {data:stores} = useQuery({
  queryFn:getStores,
  queryKey:['store'],
})
const {data:forLoopUsers} = useQuery({
  queryKey:['4loop_users'],
  queryFn:getUsers,
})
return (
    <Stack gap={2} sx={{height:'63vh',overflowY:'auto',p:1}}>
            <Autocomplete
                  multiple
                  options={
                    items?items?.filter((obj:any, index:any, self:any) =>
                    index === self.findIndex((t:any) => t.ArticleName === obj.ArticleName)):[]
                  }
                  renderInput={(params) => <TextField {...params}
                  label={`Item`} 
                   />}
                  value={item}
                  inputValue={itemInputValue}
                  onInputChange={(e:any,newValue:any)=>setItemInputValue(newValue)}
                  filterOptions = {itemFilterOptions}
                  onChange={(e:any,newValue:any)=>setItem(newValue)}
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
                  <FormControl fullWidth>
        <InputLabel id="item-state">Item State</InputLabel>
        <Select
          labelId="item-state"
          id="item_state_select"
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
                          options={categories?categories:[]}
                          value={category}
                          onChange={(e:any,newValue:any)=>setCategory(newValue)}
                          inputValue={categoryInputValue}
                          onInputChange={(e:any,newValue:any)=>setCategoryInputValue(newValue)}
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
                           <Autocomplete
                  options={suppliersForDB?suppliersForDB:[]}
                  renderInput={(params) => <TextField {...params}
                  label={`Consignee`} 
                   />}
                  value={supplier}
                  inputValue={supplierInputValue}
                  onInputChange={(event, newInputValue) => {
                    setsupplierInputValue(newInputValue);
                  }}
                  filterOptions = {supplierFilterOptions}
                  onChange={handlesupplierChange}
                  getOptionLabel={(option:any)=> `${option.OrganizationCode}`}
                  renderOption={(props, option, { inputValue })=>{
                    const nameMatches = match(option.name, inputValue, { insideWords: true });
                    const nameParts = parse(option.name, nameMatches);
                    const codeMatches = match(option.OrganizationCode, inputValue, { insideWords: true });
                    const codeParts = parse(option.OrganizationCode, codeMatches);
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
                  <Autocomplete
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
         <Autocomplete
                          options={stores?stores:[]}
                          value={sourceStore}
                          onChange={handleSourceStoreChange}
                          inputValue={sourceStoreInputValue}
                          onInputChange={(e:any,newValue:any)=>{
                            setStoreInputValue(newValue)
                          }}
                          renderInput={(params) => <TextField {...params} label="Source Store" />}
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
            <Autocomplete
                          options={stores?stores:[]}
                          value={destinationStore}
                          onChange={handleDestinationStoreChange}
                          inputValue={destinationStoreInputValue}
                          onInputChange={(e:any,newValue:any)=>{
                            setDestinatinStoreInputValue(newValue)
                          }}
                          renderInput={(params) => <TextField {...params} label="Destination Store" />}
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
              <FormControl fullWidth>
        <InputLabel id="item-state">Void State</InputLabel>
        <Select
          labelId="item-state"
          id="item_state_select"
          value={voidState}
          label="State"
          onChange={handleVoidStateChange}
        >
            <MenuItem value="">none</MenuItem>
            {
                voidStates.map((voidState)=>(
                    <MenuItem key = {voidState?.id} value={voidState.state}>
                        {voidState.state}
                    </MenuItem>
                ))
            }
          
        </Select>
      </FormControl>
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
    </Stack>
    
)
}