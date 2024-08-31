import { useContext, useEffect, useState } from "react"
import Box from '@mui/material/Box'
import { Autocomplete, Button, createFilterOptions, Divider,Grid, Stack, TextField, useTheme } from "@mui/material"
import getStockBalanceReport from '../../../../api/report/stock report/getStockBalanceReport';
import { useQuery } from '@tanstack/react-query';
import dayjs from "dayjs"
import { DatePicker } from "@mui/x-date-pickers"
import { BranchContext } from "../../../../components/context/branchContext"
import getStores from "../../../../api/Warehouse/store/getStores"
import getItems from "../../../../api/Warehouse/item/getItems"
import getCategories from "../../../../api/Warehouse/category/getCategories"
import match from "autosuggest-highlight/match"
import parse from "autosuggest-highlight/parse"
import utc from 'dayjs/plugin/utc'
import ExpiredItemsGrid from "../grids/expiredItemsGrid";
import getExpiredItems from "../../../../api/report/stock report/getExpiredItems";
dayjs.extend(utc)
const date = dayjs.utc()
export default function ExpiredItemsReport(){
    const [filterDate,setFilterDate] = useState(date)
    const [store,setStore] = useState<any>(null)
      const [storeInputValue,setStoreInputValue] = useState('')
      const handleStoreChange = (event: any, newValue: any) => {
        if(newValue === null){
          setStore(null)
          return;
        }
       setStore(newValue)
    }
        const handleStoreInputValueChange = (event:any, newInputValue:any) => {
            setStoreInputValue(newInputValue);
        }
    const queryData = {
        store:store?.code as string,
        date:dayjs.utc(filterDate).format('YYYY-MM-DD'),
    }
    const {data:stockBalances,refetch,isFetching} = useQuery({
        queryKey:['get_expired_items'],
        queryFn:()=>getExpiredItems(queryData),
        enabled:false
   })
const theme = useTheme()
const {activeBranch} = useContext(BranchContext)
const {data:stores} = useQuery({
   queryKey:['store',activeBranch],
    queryFn:()=>getStores(activeBranch),
    enabled:Boolean(activeBranch)
  })
useEffect(()=>{
  if(Array.isArray(stores) && stores?.length > 0){
    const defaultStore = stores?.find((s:any)=>s?.abbriviation === 'isDefault');
    if(defaultStore){
      setStore(defaultStore)
    }
  }
},[stores,activeBranch])  
  return (
       <Stack
       sx={{
        p:1,
       }}
       spacing={1}
       >
           <Grid 
          container 
          spacing={2}
          sx={{py:.5,background:'white'}}
          >
        <Grid  item xs={12} sm={3}>
        <Autocomplete
                          options={stores?stores?.filter((s:any)=>s.parentId === activeBranch):[]}
                          value={store}
                          onChange={handleStoreChange}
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
        <DatePicker  
          value={date} 
          onChange={(value:any)=>{
            setFilterDate(value)
          }} 
          sx={{ml:1}}
          label="Date"
          />
        </Grid>

        <Grid  item xs={12} sm={3}>
        
          <Button
          size="small"
          onClick={()=>{
            refetch()
          }}
          >
            Run Report
          </Button>
        </Grid>
       </Grid>
        <Box sx={{width:'100%' ,mt:1,height:'80vh',background:'white'}}>
       <ExpiredItemsGrid loading={isFetching} data = {stockBalances}/>
        </Box>
       </Stack>
    )
}