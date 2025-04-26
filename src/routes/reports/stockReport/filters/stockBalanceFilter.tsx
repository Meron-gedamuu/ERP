import * as React from 'react';
import {Grid,Autocomplete,TextField,Box,createFilterOptions} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useQuery } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { useTheme } from '@mui/material';
import getItems from '../../../../api/Warehouse/item/getItems';
import getStores from '../../../../api/Warehouse/store/getStores';
import getCategories from '../../../../api/Warehouse/category/getCategories';
import { BranchContext } from '../../../../components/context/branchContext';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import GslTypeSelect from '../../../../components/report/gslTypeSelect';
export default function SBFilters(props:any){
  const {
    storeValue,storeInputValue,handleStoreValueChange,handleStoreInputValueChange,
    item,itemInputValue,handleItemValueChange,handleItemInputValueChange,
    category,categoryInputValue,handleCategoryValueChange,handlecategoryInputValueChange,
    date,handleDateChange,includeWac,handleIncludeWacChange
  } = props
    const theme = useTheme()
    const {activeBranch} = React.useContext(BranchContext)
    const queryData = {component:'CoMP000000060',reference:"1"}
    const {data:stores} = useQuery({
        queryFn:()=>getStores(activeBranch),
        queryKey:['store'],
      })
      const {data:items} = useQuery({
        queryKey:['allItems',activeBranch],
        queryFn:()=>getItems({branch:activeBranch}),
      })
      const {data:categories} = useQuery({
        queryKey:['category',queryData],
        queryFn:()=>getCategories(queryData),
      })
 
    const articleFilterOptions = createFilterOptions({
      stringify: (option:any) => option.ArticleName + option.ArticleCode
    });
    return (
        <Grid 
          container 
          columnSpacing={4}
          rowSpacing={1} 
          sx={{mb:1,pt:2}}
          >
        <Grid  item xs={12} sm={3}>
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
       
        <Grid  item xs={12} sm={3}>
        <Autocomplete
                          options={categories?categories:[]}
                          value={category}
                          onChange={handleCategoryValueChange}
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
        </Grid>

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
        <DatePicker  value={date} onChange={handleDateChange} sx={{ml:1}}/>
        </Grid>

        <Grid  item xs={12} sm={3}>
        <FormControlLabel control={<Switch checked = {includeWac} onChange={handleIncludeWacChange} inputProps={{'aria-label':'include_wac'}} />} label="Include Wac ?" />
        </Grid>
       </Grid>
       
    )
}
