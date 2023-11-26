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
  
  const mainStore = stores?.find((s:any)=>s.abbriviation === '4LMS')?.code
  const {data:inventorySummaryData,refetch,isLoading} = useQuery({
    queryKey:['inventorySummary',mainStore],
    queryFn:()=>inventorySummary(
      mainStore,
      dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
    ),
  })
  const {data:salesbyChildCat,refetch:refetchDoughnutData,isRefetching:donghutDataRefetching} = useQuery({
    queryKey:['salesByChildCategory'],
    queryFn:()=>salesByChildCategory(
      dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
      '118',
      )
  })
  const {data:todayLowBalance,} = useQuery({
    queryFn:getTodayLowBalance,
    queryKey:['today_lowBalance',]
  })
  const access = JSON.parse(localStorage.getItem('access') as string)
  const hasDashboardAccess = access?.find((acc:any)=>acc.description === 'Dashboard Report')
  // React.useEffect(()=>{
  //   setStore(null)
  // },[activeBranch])

    return(
        <div style={{background:'#F8F9F9',display:'flex',gap:2,flexDirection:'column',marginTop:'8px'}}>
          <Box sx={{mb:1,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <Box>
           <Typography fontWeight={'bold'} variant='h5'>
            Dashboard
            </Typography>   
            </Box>
          
            <Box>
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
           
            </Box>
          </Box>
           
              <Divider/>
            {
              hasDashboardAccess&&(
                <>
                 <Box sx={{mt:2}} >
            
             <InventoryInfo data={inventorySummaryData} loading={isLoading} />
                <SalesByCategory description="Sales By Child Category" data={salesbyChildCat}/>
           </Box>
            
          <MinStockItems data={todayLowBalance}/>
          <SalesSummary dDef='118' title='Sales'/>
          <SalesSummary  dDef='126' title='Purchase'/>
                </>
              )
            }
            
        </div>
    )
}

