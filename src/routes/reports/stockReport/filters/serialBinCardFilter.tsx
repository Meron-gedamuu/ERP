import * as React from 'react';
import {Grid,Autocomplete,TextField,Box,Stack,Select,createFilterOptions,InputLabel,SelectChangeEvent,Typography,FormControl,MenuItem, Button} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useQuery } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { useTheme } from '@mui/material';
import getItems from '../../../../api/Warehouse/item/getItems';
import getStores from '../../../../api/Warehouse/store/getStores';
import getItemDetail from '../../../../api/Warehouse/item/getItemDetail';
import { serialDefValues } from '../../../../Utils/itemConstants';
import { BranchContext } from '../../../../components/context/branchContext';
import GslTypeSelect from '../../../../components/report/gslTypeSelect';
export function getItemSerialDetail(itemDetail:any){
  const arr:any[] = []
   itemDetail?.serial_definition?.forEach((sd:any)=>{
    serialDefValues?.forEach((serialDefValue)=>{
      if(serialDefValue.value !== sd?.description){
        return
      }
      arr.push({
        code:sd?.code,
        description:serialDefValue?.label
      })
       
    })
    
  })
  return arr
 }
export default function SerialBinCardFilter (props:any){
  const {
    storeValue,storeInputValue,handleStoreValueChange,handleStoreInputValueChange,
    item,itemInputValue,handleItemValueChange,handleItemInputValueChange,
    serialDefinition,serialDefinitionInputValue,handleserialDefinitionChange,
    handlserialDefinitionInputValueChange,
    date,handleDateChange,setStore,refetch,type,setType
  } = props
  const {activeBranch} = React.useContext(BranchContext)
  const theme = useTheme()
  const {data:stores} = useQuery({
    queryKey:['store',activeBranch],
    queryFn:()=>getStores(activeBranch),
  })
  const {data:items} = useQuery({
    queryFn:()=>getItems({branch:activeBranch,type}),
    queryKey:['allItems',activeBranch,type],
  })
  const {data:itemDetail} = useQuery({
    queryKey:['item_detail',item],
    queryFn:()=>getItemDetail(item?.ArticleCode as string),
    enabled:Boolean(item)
  })
const itemSerialDetail = getItemSerialDetail(itemDetail)
      const articleFilterOptions = createFilterOptions({
        stringify: (option:any) => option.ArticleName + option.ArticleCode
      });
React.useEffect(()=>{
  if(Array.isArray(stores) && stores?.length>0){
    const defaultStore = stores[0]
    if(stores.length === 1){
      setStore(defaultStore)
      return;
    }
  }
},[stores])
    return (
        <Grid container spacing={2} sx={{
          background:'white',py:.5
        }}>
        <Grid item xs={12} sm={3}>
        <Autocomplete
                          options={stores?stores?.filter((s:any)=>s.parentId === activeBranch):[]}
                          value={storeValue}
                          disabled={stores && Array.isArray(stores) && stores?.length === 1}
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
            <GslTypeSelect type={type} onChange={(e)=>setType(e.target.value as 1|2)}/>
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
        <Autocomplete
                          options={itemSerialDetail?itemSerialDetail:[]}
                          value={serialDefinition}
                          onChange={handleserialDefinitionChange}
                          inputValue={serialDefinitionInputValue}
                          onInputChange={handlserialDefinitionInputValueChange}
                          // groupBy={(option:any)=>option?.parent}
                          renderInput={(params) => <TextField {...params} label="Serial Definition" />}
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
      <DatePicker disableFuture value={date} onChange={handleDateChange} label={"Date"}/>
      </Stack>

        
        </Grid>
        <Grid
        item 
        xs={12}
        sm={3}
        >
          <Button
          size="small"
          onClick={()=>refetch()}
          >
            Run Report
          </Button>
        </Grid>
       </Grid>
       
    )
}