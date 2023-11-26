import Box from '@mui/material/Box'
import { Autocomplete, Button, Divider, Grid, Stack, TextField, Typography, useTheme,} from '@mui/material';
import InventoryInfo from '../components/dashboard/inventoryInfo';
import SalesSummary from '../components/dashboard/salesSummray';
import MinStockItems from '../components/dashboard/miniStockItems';
import { DatePicker } from '@mui/x-date-pickers';
import Muitooltip from '@mui/material/Tooltip'
import dayjs from 'dayjs'
import React, { useContext, useState } from 'react';
import { Dayjs } from 'dayjs';
import { useQuery } from '@tanstack/react-query';
import inventorySummary from '../api/dashBoard/inventorySummary';
import useSmallScreen from '../Utils/hooks/useSmallScreen';
import SalesByCategory from '../components/dashboard/salesByCategory';
import salesByChildCategory from '../api/dashBoard/salesByChildCategory';
import getStores from '../api/Warehouse/store/getStores';
import getTodayLowBalance from '../api/dashBoard/todayLowBalance';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { BranchContext } from '../components/context/branchContext';
// dasboard components
  // date range picker
  // stock movment total in and total out
  // currentyly available stock
  // donghut chart categories
  //product details
     // low stock items
     //all categories
     // all items
     // inactive items
  // Goods reciveng by the range
     // total received 
     // total cost
 // Store issue by the range
    // total issued
    // total cost

export default function Index(){
  const date = dayjs()
  const theme = useTheme()
  const [fromDate,setFromDate] = useState<Dayjs|null>(date.startOf('month'))
  const [toDate,setToDate] = useState<Dayjs|null>(date)
  const smallScreen = useSmallScreen()
  const {data:stores} = useQuery({
    queryFn:getStores,
    queryKey:['store'],
  })
  const [store,setStore] = useState<any>(null)
  const [storeInputValue,setStoreInputValue] = useState('')
  const handleStoreChange = (event: any, newValue: any) => {
    setStore(newValue)
}
    const handleStoreInputValueChange = (event:any, newInputValue:any) => {
        setStoreInputValue(newInputValue);
    }
  const {activeBranch} = useContext(BranchContext)
  const mainStore = stores?.at(0)
  const {data:inventorySummaryData,refetch,isLoading} = useQuery({
    queryKey:['inventorySummary',store,activeBranch],
    queryFn:()=>inventorySummary(
      store?.code as string,
      activeBranch,
      dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
    ),
  })
  const {data:salesbyChildCat,refetch:refetchDoughnutData,isRefetching:donghutDataRefetching} = useQuery({
    queryKey:['salesByChildCategory',store,activeBranch],
    queryFn:()=>salesByChildCategory(
      store?.code as string,
      activeBranch,
      dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
      '118',
      )
  })
  const {data:todayLowBalance,} = useQuery({
    queryFn:()=>getTodayLowBalance(
      store?.code as string,
      activeBranch,
    ),
    queryKey:['today_lowBalance',store,activeBranch]
  })
  const access = JSON.parse(localStorage.getItem('access') as string)
  const hasDashboardAccess = access?.find((acc:any)=>acc.description === 'Dashboard Report')
  // React.useEffect(()=>{
  //   setStore(null)
  // },[activeBranch])
  React.useEffect(()=>{
  const activeBranchStore = stores?.filter((s:any)=>s.parentId === activeBranch)
  if(activeBranchStore?.length>0){
    setStore(activeBranchStore?.at(0))
    return
  }
  setStore(null)
  },[stores,activeBranch])
    return(
        <div style={{background:'#F8F9F9',display:'flex',gap:2,flexDirection:'column',marginTop:'8px'}}>
          <Grid container spacing={2} sx={{mb:1}}>
            <Grid item xs={12} sm={4}>
           <Typography fontWeight={'bold'} variant='h5'>
            Dashboard
            </Typography>   
            </Grid>
            <Grid item xs={12} sm={4}>
            <Autocomplete
                          sx={{width:200}}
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
            <Grid item xs={12} sm={4}>
              <Grid container spacing={1} alignItems={'center'}>
                  <Grid item xs={12} sm={4}>
                  <DatePicker
                  sx={{width:'100%'}}
                  disableFuture
                  value={fromDate}
                  onChange={(newValue)=>setFromDate(newValue)}
                  slotProps={{textField:{fullWidth:true}}}
                  label={"From"}

                  />  
                  </Grid>
                  <Grid item xs={12} sm={4}>
                  <DatePicker
                  disableFuture
                  value={toDate}
                  onChange={(newValue)=>setToDate(newValue)}
                  // sx={{maxWidth:150}}
                  slotProps={{textField:{size:'small',fullWidth:true}}}
                  label="To"

                  />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                  <Muitooltip title="Filter Data By Date Range">
                  <Button
                  size='small'
                  fullWidth={smallScreen}
                  onClick={()=>{
                    refetch()
                    refetchDoughnutData()
                  }}
                  sx={{
                    
                    borderRadius:'20px',mr:1,
                    '&:disabled':{
                      color:'white',
                      border:'1px solid green'
                    }
                  }}
                  >
                    Filter
                  </Button>
                  </Muitooltip>
                  </Grid>
              </Grid>
           
            </Grid>
          </Grid>
           
              <Divider/>
            {
              hasDashboardAccess&&(
                <>
                 <Box sx={{mt:2}} >
            
             <InventoryInfo data={inventorySummaryData} loading={isLoading} />
                <SalesByCategory description="Sales By Child Category" data={salesbyChildCat}/>
           </Box>
            
          <MinStockItems data={todayLowBalance}/>
          <SalesSummary store={store?.code as string} branch={activeBranch} dDef='118' title='Sales'/>
          <SalesSummary store={store?.code as string} branch={activeBranch} dDef='126' title='Purchase'/>
                </>
              )
            }
            
        </div>
    )
}

