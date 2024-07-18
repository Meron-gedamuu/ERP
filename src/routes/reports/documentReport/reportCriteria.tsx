import Box from '@mui/material/Box'
import * as React from 'react'
import useDate from '../../../Utils/hooks/useDate'
import FormControl from '@mui/material/FormControl'
import { Autocomplete, Chip, InputLabel, MenuItem, Select, SelectChangeEvent, Stack, TextField, createFilterOptions, useTheme } from '@mui/material'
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
import getUsers from '../../../api/User/getUsersForLogin'
import { BranchContext } from '../../../components/context/branchContext'
const voidStates = [
  {
    id:'True',
    state:'Void',
  },
  {
    id:'False',
    state:'Not Void',
  },
  // {
  //   id:'',
  //   state:'Show All',
  // }
]
export default function Criteria(props:any){
 const {
  dateCriterion,
  fromDate,
  handleFromDate,
  toDate,
  handleToDate,
  handleDateCriterialChange,
  item,
  handleItemChange,
  itemInputValue,
  handleItemInputValueChange,
  state,
  handleStateChange,
  category,
  categoryInputValue,
  handleCategoryChange ,
  handleCategoryInputValueChange,
  supplier,
  handlesupplierChange,
  handlesupplierInputChange ,
  supplierInputValue,
  user,
  handleUserChange,
  userInputValue,
  handleUserInputChange,
  sourceStore,
  destinationStore,
  sourceStoreInputValue,
  destinationStoreInputValue,
  handleSourceStoreChange ,
  handleDestinationStoreChange ,
  handleSourceStoreInputChange ,
  handleDestinationStoreInputChange,
  voidState,
  handleVoidStateChange,
 } = props
    const itemFilterOptions = createFilterOptions({
        stringify: (option:any) => option.ArticleName + option.ArticleCode
      });
const theme = useTheme()

const supplierFilterOptions = createFilterOptions({
  stringify: (option:any) => option.name + option.OrganizationCode
});
const {activeBranch} = React.useContext(BranchContext) 
  const {data:items} = useQuery({
    queryFn:()=>getItems({branch:activeBranch}),
    queryKey:['allItems',activeBranch],
  })
  const queryData = {component:'CoMP000000060',reference:"1"}
  const {data:categories} = useQuery({
    queryKey:['category',queryData],
    queryFn:()=>getCategories(queryData),
  })
  const {data:itemInfo,isLoading:itemInfoLoading} = useQuery({
    queryKey:['item',activeBranch],
    queryFn:()=>getItemInfo(activeBranch),
  })
  const {data:suppliersForDB} = useQuery({
    queryKey:['suppliersForDb'],
    queryFn:()=>getConsigneesForDocumentBrowser({
        gslType:7,
      })
})
const {data:stores} = useQuery({
  queryFn:()=>getStores(activeBranch),
  queryKey:['store'],
})
const {data:forLoopUsers} = useQuery({
  queryKey:['4loop_users'],
  queryFn:getUsers,
})
return (
    <Stack gap={2} sx={{height:'100vh',overflowY:'auto',p:1}}>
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
                  onInputChange={handleItemInputValueChange}
                  filterOptions = {itemFilterOptions}
                  onChange={handleItemChange}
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
          multiple
          renderValue={(selected) => {
            
            return (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                    {selected.map((value:any) => {
                                      const selectedOne = itemInfo?.object_state_dfn_by_type?.find((os:any)=>os.code===value)
                                          return (
                                              <Chip  key={selectedOne?.id} label={selectedOne?.description} />
                                          )
                                    }
                                      
                                    )}
                                  </Box>
            )
          }
        }
        >
            <MenuItem value="">none</MenuItem>
            {
                itemInfo?.object_state_dfn_by_type?.map((state:any)=>(
                    <MenuItem key = {state?.code} value={state?.code}>
                        {state?.description}
                    </MenuItem>
                ))
            }
          
        </Select>
      </FormControl>
                <Autocomplete
                    
                          options={categories?categories:[]}
                          value={category}
                          onChange={handleCategoryChange}
                          inputValue={categoryInputValue}
                          onInputChange={handleCategoryInputValueChange}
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
                   multiple
                  value={supplier}
                  inputValue={supplierInputValue}
                  onInputChange={handlesupplierInputChange}
                  filterOptions = {supplierFilterOptions}
                  onChange={handlesupplierChange}
                  getOptionLabel={(option:any)=> `${option?.tradeName}`}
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
             multiple
             onChange={handleUserChange}
             inputValue={userInputValue}
             onInputChange={handleUserInputChange}
             
             options={forLoopUsers?forLoopUsers:[]}
             getOptionLabel={(option:any)=>option?.userName}
             renderInput={(params) => <TextField {...params} label="Users"/>}
             />
         <Autocomplete
                          options={stores?stores:[]}
                          value={sourceStore}
                          multiple
                          onChange={handleSourceStoreChange}
                          inputValue={sourceStoreInputValue}
                          onInputChange={handleSourceStoreInputChange}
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
                          multiple
                          value={destinationStore}
                          onChange={handleDestinationStoreChange}
                          inputValue={destinationStoreInputValue}
                          onInputChange={handleDestinationStoreInputChange}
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
            <MenuItem value="">Show All</MenuItem>
            {
                voidStates.map((voidState)=>(
                    <MenuItem key = {voidState?.id} value={voidState.id}>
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
    
)
}