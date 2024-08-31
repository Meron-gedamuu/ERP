import { useContext, useEffect, useState } from "react"
import dayjs from 'dayjs'
import MSLGrid from "../grids/minStockLevelGrid"
import Box from '@mui/material/Box'
import {Stack, Autocomplete, useTheme, TextField, Grid, Button} from '@mui/material'
import getMinStockLevelReport from "../../../../api/report/stock report/getMinStockLevelReport"
import { useQuery } from "@tanstack/react-query"
import useReactRouterQuery from "../../../../Utils/hooks/useQuery"
import { BranchContext } from "../../../../components/context/branchContext"
import getStores from "../../../../api/Warehouse/store/getStores"
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { DatePicker } from "@mui/x-date-pickers"
const date = dayjs()
export default function MinStockLevelReport(){
    const [filterDate,setFilterDate] = useState(date)
    const query = useReactRouterQuery();
    const selectedStore = query.get('store')
    const [store,setStore] = useState<any>(null)
      const [storeInputValue,setStoreInputValue] = useState('')
      const handleStoreChange = (event: any, newValue: any) => {
       setStore(newValue)
    }
        const handleStoreInputValueChange = (event:any, newInputValue:any) => {
            setStoreInputValue(newInputValue);
        }
    const {data:minStockLevel,refetch,isFetching} = useQuery({
        queryKey:['min-stockLEvel',store,date],
        queryFn:()=>getMinStockLevelReport(
          {store:store?.code as string,date:dayjs(filterDate).format('YYYY-MM-DD'),}
        ),
        // enabled:false
    })
    const theme = useTheme()
    const {activeBranch} = useContext(BranchContext)
       const {data:stores} = useQuery({
         queryKey:['store',activeBranch],
         queryFn:()=>getStores(activeBranch),
       })
    useEffect(()=>{
      const acitveStore = stores?.find((s:any)=>s?.code === selectedStore)
      if(acitveStore){
        setStore(acitveStore)
      }
    },[stores,selectedStore])
    useEffect(()=>{
      if(Array.isArray(stores) && stores?.length>0){
        const defaultStore =  stores?.find((s:any)=>s?.abbriviation === 'isDefault');
        if(defaultStore){
        setStore(defaultStore)
        }
      }
    },[stores])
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
      alignItems={'center'}
      sx={{
        background:'white',
        py:1
      }}
      >
        <Grid
        item
        xs={12}
        sm={3}
        >
           <Autocomplete
            sx={{width:250}}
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
        <Grid
        item
        xs={12}
        sm={3}
        >
           <DatePicker 
            disableFuture 
            label="Date" 
            value={date} 
            onChange={(newValue:any)=>setFilterDate(newValue)} sx={{ml:1}}
            />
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
        <Box sx={{width:'100%' ,mt:1,height:'80vh',background:'white'}}>
        <MSLGrid
        data = {minStockLevel}
        loading={isFetching}
        />
        </Box>
       </Stack>
    )
}