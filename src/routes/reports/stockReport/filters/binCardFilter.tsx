import * as React from 'react';
import {Grid,Autocomplete,TextField,Box,Stack,Select,createFilterOptions,InputLabel,SelectChangeEvent,Typography,FormControl,MenuItem} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useQuery } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { useTheme } from '@mui/material';
import getItems from '../../../../api/Warehouse/item/getItems';
import getStores from '../../../../api/Warehouse/store/getStores';
import getCategories from '../../../../api/Warehouse/category/getCategories';
import { BranchContext } from '../../../../components/context/branchContext';
import useReactRouterQuery from '../../../../Utils/hooks/useQuery';
export default function BCFilters (props:any){
  const {
    storeValue,storeInputValue,handleStoreValueChange,handleStoreInputValueChange,
    item,itemInputValue,handleItemValueChange,handleItemInputValueChange,
    category,categoryInputValue,handleCategoryValueChange,handlecategoryInputValueChange,
    date,handleDateChange
  } = props
  const theme = useTheme()
  const query = useReactRouterQuery()
  const selectedStore  = query.get('store')
  const selectedItem = query.get('itemCode')
  const {activeBranch} = React.useContext(BranchContext)
  const {data:stores} = useQuery({
    queryFn:()=>getStores(activeBranch),
    queryKey:['store'],
  })
  const {data:items} = useQuery({
    queryFn:()=>getItems({branch:activeBranch}),
    queryKey:['allItems',activeBranch],
  })
  const queryData = {component:'CoMP000000060',reference:"1"}
  const {data:categories} = useQuery({
    queryKey:['category',queryData],
    queryFn:()=>getCategories(queryData),
  })

      const articleFilterOptions = createFilterOptions({
        stringify: (option:any) => option.ArticleName + option.ArticleCode
      });
  React.useEffect(()=>{
    if(Array.isArray(stores) && stores.length > 0 && Boolean(selectedStore)){
      const selectedStoreDetail = stores?.find((store:any)=>store?.code === selectedStore)
      if(selectedStoreDetail){
        handleStoreValueChange(selectedStoreDetail)
      }
    }
  },[stores,query])
  React.useEffect(()=>{
    if(Array.isArray(items) && items.length > 0 && Boolean(selectedStore)){
      const selectedItemDetail = items?.find((item:any)=>item?.ArticleCode === selectedItem)
      console.log(selectedItemDetail)
      if(selectedItemDetail){
        handleItemValueChange(selectedItemDetail)
      }
    }
  },[items,query])
    return (
       
       
        <Grid container spacing={2} sx={{mt:1}}>
        <Grid item xs={12} sm={3}>
        <Autocomplete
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
                  filterOptions = {articleFilterOptions}
                  onChange={handleItemValueChange}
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
        </Grid>
        <Grid item xs={12} sm={3}>
        <Autocomplete
                          options={categories?categories:[]}
                          value={category}
                          onChange={handleCategoryValueChange}
                          inputValue={categoryInputValue}
                          onInputChange={handlecategoryInputValueChange}
                          // groupBy={(option:any)=>option?.parent}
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
        </Grid>
        <Grid item xs={12} sm={3}>
          <Autocomplete
                options={stores?stores?.filter((s:any)=>s.parentId === activeBranch):[]}
                value={storeValue}
                onChange={handleStoreValueChange}
                inputValue={storeInputValue}
                onInputChange={handleStoreInputValueChange}
                renderInput={(params) => <TextField {...params} label="Store" />}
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
        </Grid>
        <Grid item xs={12} sm={3}>
        
      <Stack gap={1}>
      {/* <FormControl fullWidth>
  <InputLabel id="bcdf">Dummy filter</InputLabel>
  <Select
    labelId="bcdf"
    value={dateCriteria}
    label="Date criteria"
    onChange={handleDateCriterialChange}
    // defaultValue={'showAll'}
  >
    <MenuItem value="atdo">Specific Date</MenuItem>
    <MenuItem value="dr">Date Range</MenuItem>
  </Select>
</FormControl> */}
      {/* <Stack gap={1} direction={'row'}>
      {dateCriteria==='atdo'?<span style={{fontSize:'small',marginTop:'10px'}}>Inquiry Date</span>:<DatePicker label="From"/>}
{dateCriteria!=='atdo'&&(<Typography variant='h6' >-</Typography>)}
<DatePicker  label={dateCriteria==='atdo'?"Date":'To'}/>
      </Stack> */}
      <DatePicker disableFuture value={date} onChange={handleDateChange} label={"Date"}/>
      </Stack>

        
        </Grid>

       </Grid>
       
    )
}