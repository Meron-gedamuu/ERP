import Box from '@mui/material/Box'
import { Autocomplete, Button, Divider, Grid, Stack, TextField, Typography, useTheme,} from '@mui/material';
import InventoryInfo from '../components/dashboard/inventoryInfo';
import SalesSummary from '../components/dashboard/salesSummray';
import MinStockItems from '../components/dashboard/miniStockItems';
import { DatePicker } from '@mui/x-date-pickers';
import Muitooltip from '@mui/material/Tooltip'
import dayjs from 'dayjs'
import React, { useContext, useEffect, useState } from 'react';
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
import TotalPriceVsCost from '../components/dashboard/priceVsCost';
export default function Index(){
  const date = dayjs()
  const theme = useTheme()
  const [fromDate,setFromDate] = useState<Dayjs|null>(date.startOf('month'))
  const [toDate,setToDate] = useState<Dayjs|null>(date)
  const smallScreen = useSmallScreen()
  const [store,setStore] = useState<any>(null)
  const [storeInputValue,setStoreInputValue] = useState('')
  const handleStoreChange = (event: any, newValue: any) => {
    setStore(newValue)
}
    const handleStoreInputValueChange = (event:any, newInputValue:any) => {
        setStoreInputValue(newInputValue);
    }
  const {activeBranch} = useContext(BranchContext)
  const {data:stores} = useQuery({
    queryFn:getStores,
    queryKey:['store'],
  })
  const mainStore = stores?.at(0)
  const {data:inventorySummaryData,refetch,isLoading} = useQuery({
    queryKey:['inventorySummary',store,activeBranch],
    queryFn:()=>inventorySummary(
      dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
      store?.code,
      activeBranch
    ),
  })

  const {data:salesbyChildCat,refetch:refetchSalesByCategory,isRefetching,isInitialLoading} = useQuery({
    queryKey:['salesByChildCategory',store,activeBranch],
    queryFn:()=>salesByChildCategory(
      dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
      '118',
      store?.code,
      activeBranch
      ),
      refetchOnWindowFocus:false
  })
  const {data:todayLowBalance,isLoading:lowBalanceLoading} = useQuery({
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
  useEffect(()=>{
    document.title = 'Dashboard | For Loop Inventory'
  },[])
    return(
        <Box sx={{display:'flex',gap:1,flexDirection:'column',marginTop:'8px',p:1}}>
          <Grid container spacing={2} sx={{mb:1}} justifyContent={'space-between'}>
            <Grid item xs={12} sm={3}>
           <Typography fontWeight={'bold'} variant='h5'>
            Dashboard
            </Typography>   
            </Grid>
            <Grid item xs={12} sm={3}>
            <Autocomplete
                          fullWidth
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
            <Grid item xs={12} sm={6}>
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
                    refetchSalesByCategory()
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
            
             <InventoryInfo  data={inventorySummaryData} loading={isLoading} />

<Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
              <SalesSummary store={store?.code as string} branch={activeBranch} dDef='118' title='Sales'/>
              </Grid>
              <Grid item xs={12} sm={6}>
          <SalesSummary store={store?.code as string} branch={activeBranch} dDef='126' title='Purchase'/>
          </Grid>
          <Grid item xs={12} sm={6}>
          <SalesByCategory data={salesbyChildCat} loading={isInitialLoading||isRefetching}/>
          </Grid>
          <Grid item xs={12} sm={6}>
          <MinStockItems data={todayLowBalance} loading={lowBalanceLoading}/>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TotalPriceVsCost profitData={
             {
              branch:activeBranch,
              startDate:fromDate,
              endDate:toDate,
             }
             }/>
          </Grid>
            </Grid>
           </Box>

                </>
              )
            }
            
        </Box>
    )
}

