import Box from '@mui/material/Box'
import { Autocomplete, Button, Divider, Grid, IconButton, Modal, Stack, TextField, Typography, useTheme,} from '@mui/material';
import InventoryInfo from '../components/dashboard/inventoryInfo';
import SalesSummary from '../components/dashboard/salesSummray';
import MinStockItems from '../components/dashboard/miniStockItems';
import { DatePicker } from '@mui/x-date-pickers';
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
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import OrderInfo from '../components/dashboard/orderInfo';
import PaymentInfo from '../components/dashboard/paymentInfo';
import getOrderSummary from '../api/dashBoard/orders/orderSummary';
import AmountsInformation from '../components/dashboard/amountsInformation';
import CloseIcon from '@mui/icons-material/Close'
import TuneIcon from '@mui/icons-material/Tune'
import getTotalInventoryInfo from '../api/dashBoard/totalInventoryInfo';
import getNoOfItemsInMinStock from '../api/dashBoard/getNoOfItemsInMinStock';
import BranchSalesSummary from '../components/dashboard/branchSalesSummary';
import getBranchSalesSummary from '../api/dashBoard/getBranchSalesSummary';
import PayableAndReceivableSummary from '../components/dashboard/payableAndReceivableSummary';
export default function Index(){
  const date = dayjs()
  const theme = useTheme()
  const [openFilter,setOpenFilter] = useState(false)
  const [fromDate,setFromDate] = useState<Dayjs|null>(date.startOf('day'))
  const [toDate,setToDate] = useState<Dayjs|null>(date)
  const {activeBranch,userDetail} = React.useContext(BranchContext)
  const userBranches = userDetail?.organizationunitdefinition?.map((orgn:any)=>orgn?.code)
  const [store,setStore] = useState<any>(null)
  const [storeInputValue,setStoreInputValue] = useState('')
  const handleStoreChange = (event: any, newValue: any) => {
    setStore(newValue)
}
    const handleStoreInputValueChange = (event:any, newInputValue:any) => {
        setStoreInputValue(newInputValue);
    }
  const {data:stores} = useQuery({
    queryKey:['store',activeBranch],
    queryFn:()=>getStores(activeBranch),
  })
  const {data:inventorySummaryData,refetch,isFetching:inventorySummaryFetching} = useQuery({
    queryKey:['inventorySummary',store,activeBranch],
    queryFn:()=>inventorySummary(
      dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
      store?.code,
      activeBranch
    ),
    enabled:Boolean(store) && Boolean(activeBranch)
  })
  const {data:noOfItemsInMinStock} = useQuery({
    queryKey:['noOfItemsInMinStock'],
    queryFn:()=>getNoOfItemsInMinStock({
      store:store?.code
    }),
    enabled:Boolean(store?.code)
  })
  
  const {data:totalInventoryInfo,refetch:refetchTotalInvontryInfo,isFetching:totalInventoryInfofetching} = useQuery({
    queryKey:['get_total_inventory_info',store,activeBranch],
    queryFn:()=>getTotalInventoryInfo(
      dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
      store?.code,
      activeBranch
    ),
    enabled:Boolean(store) && Boolean(activeBranch)
  })
  const {data:salesbyChildCat,refetch:refetchSalesByCategory,isRefetching,isInitialLoading} = useQuery({
    queryKey:['salesByChildCategory',store,activeBranch],
    queryFn:()=>salesByChildCategory(
      dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
      '106,108',
      // store?.code,
      activeBranch
      ),
      enabled:Boolean(store) && Boolean(activeBranch),
      refetchOnWindowFocus:false
  })
  const {data:todayLowBalance,isLoading:lowBalanceLoading} = useQuery({
    queryKey:['today_lowBalance',store,activeBranch],
    queryFn:()=>getTodayLowBalance(
      store?.code as string,
      activeBranch,
    ),
    enabled:Boolean(activeBranch)
  })
  const {data:orderSummary,isLoading:loading,refetch:orderSummaryRefetch} = useQuery({
    queryKey:['order_summary',fromDate,activeBranch,toDate],
    queryFn:()=>getOrderSummary(dayjs(fromDate).format('YYYY-MM-DD'),dayjs(toDate).format('YYYY-MM-DD'),activeBranch),
    enabled:Boolean(activeBranch)
  })
  const {data:branchSalesData,isFetching:branchSalesDataLoading,refetch:refetchBranchSalesData} = useQuery({
    queryKey:['branch_sales_data',userBranches],
    queryFn:()=>getBranchSalesSummary({
      startDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):dayjs().format('YYYY-MM-DD'),
      endDate:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):dayjs().format('YYYY-MM-DD'),
      branches:userBranches?.join(',')
    })
  })
  const access = JSON.parse(localStorage.getItem('access') as string)
  const hasDashboardAccess = access?.find((acc:any)=>acc.description === 'Dashboard Report')
  useEffect(()=>{
    if(Array.isArray(stores) && stores?.length>0){
      const defaultStore =  stores?.find((s:any)=>s?.abbriviation === 'isDefault');
      if(defaultStore){
      setStore(defaultStore)
      }
    }
  },[stores])
  useEffect(()=>{
    document.title = 'Dashboard | For Loop Inventory'
  },[])
    return(
        <Box 
          sx={{
            display:'flex',
            flexDirection:'column',
            p:1,
            
            }}>
          <Stack 
            direction={'row'} 
            alignItems={'center'} 
            justifyContent={'space-between'}
            sx={{
              background:'white'
            }}
            >
           <Typography 
            fontWeight={'bold'} 
            variant='h6'
            sx={{
              ml:2
            }}
            >
            Dashboard
            </Typography>   
            <IconButton
            onClick={()=>setOpenFilter(true)}
            >
              <FilterAltOutlinedIcon/>
            </IconButton>
          </Stack>
            {
              hasDashboardAccess&&(
            <>
            <Box>
             <InventoryInfo  
             inventorySummaryData={inventorySummaryData} 
             totalInventoryData={totalInventoryInfo}
             summaryLoading={inventorySummaryFetching} 
             totalLoading={totalInventoryInfofetching}
             activeStore={store?.code}
             articleInMin = {noOfItemsInMinStock?.article_in_min || 0}
             />
            
              <BranchSalesSummary
                branchSalesData={branchSalesData}
                isLoading = {branchSalesDataLoading}
              />
            {/* <OrderInfo
             loading={loading}
             orderSummary={orderSummary}
             startDate={fromDate ? fromDate.format('YYYY-MM-DD') : undefined}
             /> */}
             <PayableAndReceivableSummary/>
            <Grid container spacing={1}> 
              {/* <Grid 
                item 
                md={6} 
                sm={12}
                xs={12}
              >
              <AmountsInformation
              loading={loading}
              data = {orderSummary}
              />
            </Grid> */}
            {/* <Grid 
            item 
            md={6} 
            sm={12}
            xs={12}
            >
            <PaymentInfo
             loading={loading}
             paymentInfo={orderSummary?.paymentmethod_info}
             />
            </Grid> */}
              <Grid item xs={12} sm={6}>
              <SalesSummary store={store?.code as string} branch={activeBranch} dDef='108,106' title='Sales' transactionType='sales'/>
              </Grid>
              <Grid item xs={12} sm={6}>
          <SalesSummary store={store?.code as string} branch={activeBranch} dDef='126,125' title='Purchase' transactionType='purchase'/>
          </Grid>
          <Grid item xs={12} sm={6}>
          <SalesByCategory data={salesbyChildCat} loading={isInitialLoading||isRefetching}/>
          </Grid>
          <Grid item xs={12} sm={6}>
          <MinStockItems data={todayLowBalance} loading={lowBalanceLoading}/>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TotalPriceVsCost 
            profitData={
             {
              branch:activeBranch,
              startDate:fromDate,
              endDate:toDate,
              store:store?.code
             }
             }/>
          </Grid>
            </Grid>
           </Box>

                </>
              )
            }
          <Modal
          open={openFilter}
          onClose={()=>setOpenFilter(false)}
          >
            <Box
            sx={{
              display:'flex',
              flexDirection:'column',
              gap:1,
              position: 'absolute',
              right: 1,
              width: 420,
              bgcolor: 'background.paper',
              p: 1,
            }}
            >
              <IconButton
              sx={{
                alignSelf:'flex-end'
              }}
              onClick={()=>setOpenFilter(false)}
              >
                <CloseIcon/>
              </IconButton>
              <Divider/>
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
            
                <Stack direction={'row'} alignItems={'center'} spacing={1}>
                <DatePicker
                  sx={{width:'100%'}}
                  disableFuture
                  value={fromDate}
                  onChange={(newValue)=>setFromDate(newValue)}
                  slotProps={{textField:{fullWidth:true}}}
                  label={"From"}

                  />  
                  
                  <DatePicker
                  disableFuture
                  value={toDate}
                  onChange={(newValue)=>setToDate(newValue)}
                  // sx={{maxWidth:150}}
                  slotProps={{textField:{size:'small',fullWidth:true}}}
                  label="To"

                  />
                </Stack>
                
                  <Button
                  size='small'
                  onClick={()=>{
                    refetch()
                    refetchSalesByCategory()
                    orderSummaryRefetch()
                    refetchTotalInvontryInfo()
                    refetchBranchSalesData()
                    setOpenFilter(false)
                  }}
                  sx={{
                    display:'flex',alignItems:'center',gap:.5,
                    alignSelf:'flex-end',
                    '&:disabled':{
                      color:'white',
                      border:'1px solid green'
                    }
                  }}
                  >
                    <TuneIcon fontSize='small'/>
                    <Typography>
                    Filter
                    </Typography>
                  </Button>
            </Box>
          </Modal>
        </Box>
    )
}

