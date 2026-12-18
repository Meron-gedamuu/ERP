import Box from '@mui/material/Box'
import { Autocomplete, Button, Divider, Grid, IconButton, Modal, Paper, Stack, TextField, Typography, useMediaQuery, useTheme, } from '@mui/material';
import InventoryInfo from '../components/dashboard/inventoryInfo';
import TransactionSummary from '../components/dashboard/transactionSummary';
import MinStockItems from '../components/dashboard/miniStockItems';
import { DatePicker } from '@mui/x-date-pickers';
import dayjs from 'dayjs'
import React, { useEffect, useMemo, useState } from 'react';
import { Dayjs } from 'dayjs';
import { useQuery } from '@tanstack/react-query';
import inventorySummary from '../api/dashBoard/inventorySummary';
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
import TuneIcon from '@mui/icons-material/Tune'
import getTotalInventoryInfo from '../api/dashBoard/totalInventoryInfo';
import getNoOfItemsInMinStock from '../api/dashBoard/getNoOfItemsInMinStock';
import BranchSalesSummary from '../components/dashboard/branchSalesSummary';
import getBranchSalesSummary from '../api/dashBoard/getBranchSalesSummary';
import UserSalesSummary from '../components/dashboard/userSalesSummary';
import SalesVsZReport from '../components/dashboard/salesVsZReport';
import PayableAndReceivableSummary from '../components/dashboard/payableAndReceivableSummary';
import getPaymentSummary from '../api/dashBoard/orders/getPaymentSummary';
import getOrganizationDef from '../api/User/getOrganizationDef';
import CategoryBalances from '../components/dashboard/categoryBalances';
import getUsersSalesSummary from '../api/dashBoard/getUsersSalesSummary';
import VtoVComparision from '../components/dashboard/vtovComparision';
import getActiveDocumentDefinitions from '../api/common/getActiveDocumentDefinitions';
export default function Index() {
  const date = dayjs()
  const theme = useTheme()
  const [openFilter, setOpenFilter] = useState(false)
  const [fromDate, setFromDate] = useState<Dayjs | null>(date.startOf('day'))
  const [toDate, setToDate] = useState<Dayjs | null>(date)
  const { activeBranch, userDetail } = React.useContext(BranchContext)
  const userBranches = userDetail?.organizationunitdefinition?.map((orgn: any) => orgn?.code)
  const [store, setStore] = useState<any>(null)
  const [storeInputValue, setStoreInputValue] = useState('')
  const [selectedDocuments, setSelectedDocuments] = useState<Array<{ code: string; name: string; group?: string }>>([])
  const [documentInputValue, setDocumentInputValue] = useState('')
  const [appliedDocuments, setAppliedDocuments] = useState<Array<{ code: string; name: string; group?: string }>>([])
  const smallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const handleStoreChange = (event: any, newValue: any) => {
    setStore(newValue)
  }
  const handleStoreInputValueChange = (event: any, newInputValue: any) => {
    setStoreInputValue(newInputValue);
  }
  const { data: stores } = useQuery({
    queryKey: ['store', activeBranch],
    queryFn: () => getStores(activeBranch),
    enabled: Boolean(activeBranch)
  })
  const { data: documentDefinitionsData } = useQuery({
    queryKey: ['voucherDefinitions'],
    queryFn: getActiveDocumentDefinitions,
  })
  const documentOptions = useMemo(() => {
    if (!Array.isArray(documentDefinitionsData)) return []
    const options: Array<{ code: string; name: string; group?: string }> = []
    documentDefinitionsData.forEach((group: any) => {
      if (Array.isArray(group?.voucherDefinitions)) {
        group.voucherDefinitions.forEach((vd: any) => {
          if (vd?.code !== undefined && vd?.code !== null) {
            options.push({
              code: String(vd.code),
              name: vd?.name || String(vd.code),
              group: group?.description || '',
            })
          }
        })
      }
    })
    return options
  }, [documentDefinitionsData])
  const { data: branches } = useQuery({
    queryKey: ['branches'],
    queryFn: () => getOrganizationDef('LKUP000000491')
  })
  const { data: inventorySummaryData, refetch, isFetching: inventorySummaryFetching } = useQuery({
    queryKey: ['inventorySummary', store, activeBranch],
    queryFn: () => inventorySummary(
      dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date' ? dayjs(fromDate)?.format('YYYY-MM-DD') : undefined,
      dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date' ? dayjs(toDate)?.format('YYYY-MM-DD') : undefined,
      store?.code,
      activeBranch
    ),
    enabled: Boolean(store) && Boolean(activeBranch)
  })
  const { data: noOfItemsInMinStock } = useQuery({
    queryKey: ['noOfItemsInMinStock', store],
    queryFn: () => getNoOfItemsInMinStock({
      store: store?.code
    }),
    enabled: Boolean(store?.code) && Boolean(activeBranch)
  })

  const { data: totalInventoryInfo, refetch: refetchTotalInvontryInfo, isFetching: totalInventoryInfofetching } = useQuery({
    queryKey: ['get_total_inventory_info', store, activeBranch],
    queryFn: () => getTotalInventoryInfo(
      dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date' ? dayjs(fromDate)?.format('YYYY-MM-DD') : undefined,
      dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date' ? dayjs(toDate)?.format('YYYY-MM-DD') : undefined,
      store?.code,
      activeBranch
    ),
    enabled: Boolean(store) && Boolean(activeBranch)
  })
  const { data: salesbyChildCat, refetch: refetchSalesByCategory, isRefetching, isInitialLoading } = useQuery({
    queryKey: ['salesByChildCategory', activeBranch],
    queryFn: () => salesByChildCategory(
      dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date' ? dayjs(fromDate)?.format('YYYY-MM-DD') : undefined,
      dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date' ? dayjs(toDate)?.format('YYYY-MM-DD') : undefined,
      '106,108',
      activeBranch
    ),
    enabled: Boolean(activeBranch),
    refetchOnWindowFocus: false
  })
  const { data: todayLowBalance, isLoading: lowBalanceLoading } = useQuery({
    queryKey: ['today_lowBalance', store, activeBranch],
    queryFn: () => getTodayLowBalance(
      store?.code as string,
      activeBranch,
    ),
    enabled: Boolean(activeBranch)
  })
  const { data: orderSummary, isLoading: loading, refetch: orderSummaryRefetch } = useQuery({
    queryKey: ['order_summary', fromDate, activeBranch, toDate],
    queryFn: () => getOrderSummary(dayjs(fromDate).format('YYYY-MM-DD'), dayjs(toDate).format('YYYY-MM-DD'), activeBranch),
    enabled: Boolean(activeBranch)
  })
  const { data: paymentInfo, isFetching: paymentSummaryLoding, refetch: paymentSummaryRefetch } = useQuery({
    queryKey: ['get_payment_summary', activeBranch],
    queryFn: () => getPaymentSummary(dayjs(fromDate).format('YYYY-MM-DD'), dayjs(toDate).format('YYYY-MM-DD'), activeBranch),
    enabled: Boolean(activeBranch)
  })

  const { data: branchSalesData, isFetching: branchSalesDataLoading, refetch: refetchBranchSalesData } = useQuery({
    queryKey: ['branch_sales_data', userBranches],
    queryFn: () => getBranchSalesSummary({
      startDate: fromDate ? dayjs(fromDate)?.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
      endDate: toDate ? dayjs(toDate)?.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
      branches: branches?.map((b: any) => b?.code)?.join()
    }),
    enabled: Array.isArray(branches) && branches?.length > 0
  })
  const { data: userSalesData, isFetching: userSalesDataLoading, refetch: refetchUserSalesData } = useQuery({
    queryKey: ['user_sales_data', userBranches],
    queryFn: () => getUsersSalesSummary({
      startDate: fromDate ? dayjs(fromDate)?.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
      endDate: toDate ? dayjs(toDate)?.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
    }),
    enabled: Array.isArray(branches) && branches?.length > 0
  })
  const access = JSON.parse(localStorage.getItem('access') as string)
  const hasDashboardAccess = access?.find((acc: any) => acc.description === 'Dashboard Report')
  const branchSalesAccess = access?.find((acc: any) => acc.description === 'Branch Sales')
  const receivedAccess = access?.find((acc: any) => acc.description === 'Order Received')
  const orderDelivered = access?.find((acc: any) => acc.description === 'Order Delivered')
  const orderExpected = access?.find((acc: any) => acc.description === 'Order Expected')
  const advanceCollected = access?.find((acc: any) => acc.description === 'Advance Collected')
  const remainingSettled = access?.find((acc: any) => acc.description === 'Remainig Settled')
  const totalReceivableAccess = access?.find((acc: any) => acc.description === 'Total Receivable')
  const totalPayableAccess = access?.find((acc: any) => acc.description === 'Total Payable')
  const advancePaymentAcess = access?.find((acc: any) => acc.description === 'Advance Payment')
  const setttledPaymentAccess = access?.find((acc: any) => acc.description === 'Settled Payment')
  const stockSalesAccess = access?.find((acc: any) => acc.description === 'Stock Sales Payment')
  const dailyRevenueAccess = access?.find((acc: any) => acc.description === 'Daily revenue Total')
  const dailyReceiptsAccess = access?.find((acc: any) => acc.description === 'Daily Receipts Total')
  const salesBarAccess = access?.find((acc: any) => acc.description === 'Sales Bar')
  const purchaseBarAccess = access?.find((acc: any) => acc.description === 'Purchase Bar')
  const salesByCategoryAccess = access?.find((acc: any) => acc.description === 'Sales By category')
  const grossProfitAccess = access?.find((acc: any) => acc.description === 'Gross Profit')
  const lowStockItemsAccess = access?.find((acc: any) => acc.description === 'Low Stock Items')
  const salesByUsersAccess = access?.find((acc: any) => acc.description === 'User Sales')
  const salesVsZReportAccess = access?.find((acc: any) => acc.description === 'Sales vs Z-Report')
  useEffect(() => {
    if (Array.isArray(stores) && stores?.length > 0) {
      const defaultStore = stores?.find((s: any) => s?.abbriviation === 'isDefault');
      if (defaultStore) {
        setStore(defaultStore)
      }
    }
  }, [stores])
  useEffect(() => {
    document.title = 'Dashboard'
  }, [])
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        p: 1,

      }}>
      <Paper
        variant='outlined'
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 1,
        }}
      >
        <Typography
          fontWeight={'bold'}
          variant='h6'
        >
          Dashboard
        </Typography>
        <IconButton
          onClick={() => {
            setSelectedDocuments(appliedDocuments)
            setOpenFilter(true)
          }}
        >
          <FilterAltOutlinedIcon />
        </IconButton>
      </Paper>
      {
        hasDashboardAccess && (
          <>
            <Box>
              <InventoryInfo
                inventorySummaryData={inventorySummaryData}
                totalInventoryData={totalInventoryInfo}
                summaryLoading={inventorySummaryFetching}
                totalLoading={totalInventoryInfofetching}
                activeStore={store?.code}
                articleInMin={noOfItemsInMinStock?.article_in_min || 0}
              />

              {
                branchSalesAccess && (
                  <BranchSalesSummary
                    branchSalesData={branchSalesData}
                    isLoading={branchSalesDataLoading}
                  />
                )
              }
              {/* User Sales Summary - New Dashboard Element */}
              {
                salesByUsersAccess && (
                  <UserSalesSummary
                    userSalesData={userSalesData}
                    isLoading={userSalesDataLoading}
                  />
                )
              }
              {/* Sales vs Z-Report Comparison - New Dashboard Element */}
              {
                salesVsZReportAccess && (
                  <SalesVsZReport
                    startDate={fromDate ? fromDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD')}
                    endDate={toDate ? toDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD')}
                    branch={activeBranch}
                  />
                )
              }
              {
                salesByCategoryAccess && (
                  <Grid item xs={12} sm={12}>
                    <SalesByCategory
                      data={salesbyChildCat}
                      loading={isInitialLoading || isRefetching}
                      startDate={fromDate ? fromDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD')}
                      endDate={toDate ? toDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD')}
                    />
                  </Grid>
                )
              }
              <Grid item xs={12}>
                <VtoVComparision
                  startDate={fromDate ? fromDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD')}
                  endDate={toDate ? toDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD')}
                />
              </Grid>
              <Grid container spacing={1}>
                {
                  (advancePaymentAcess || setttledPaymentAccess || stockSalesAccess || dailyRevenueAccess || dailyReceiptsAccess) && (
                    <Grid
                      item
                      md={5}
                      sm={12}
                      xs={12}
                    >
                      <AmountsInformation
                        loading={loading}
                        data={orderSummary}
                      />
                    </Grid>
                  )
                }
                <Grid
                  item
                  md={7}
                  sm={12}
                  xs={12}
                >
                  <PaymentInfo
                    loading={paymentSummaryLoding}
                    paymentInfo={paymentInfo}
                  />
                </Grid>
                {
                  salesBarAccess && (
                    <Grid item xs={12} sm={6}>
                      <TransactionSummary store={store?.code as string} branch={activeBranch} dDef='108,106' title='Sales' transactionType='sales' />
                    </Grid>
                  )
                }
                {
                  purchaseBarAccess && (
                    <Grid item xs={12} sm={6}>
                      <TransactionSummary store={store?.code as string} branch={activeBranch} dDef='126,125' title='Purchase' transactionType='purchase' />
                    </Grid>
                  )
                }
                {
                  appliedDocuments.length > 0 && (
                    <Grid item xs={12} sm={6}>
                      <TransactionSummary
                        store={store?.code as string}
                        branch={activeBranch}
                        dDef={appliedDocuments.map((doc) => doc.code).join(',')}
                        title={appliedDocuments.map((doc) => doc.name).join(', ')}
                        transactionType='sales'
                      />
                    </Grid>
                  )
                }
                {
                  (receivedAccess || orderDelivered || orderExpected || remainingSettled || advanceCollected) && (
                    <Grid
                      item
                      sm={12}
                    >
                      <OrderInfo
                        loading={loading}
                        orderSummary={orderSummary}
                        startDate={fromDate ? fromDate.format('YYYY-MM-DD') : undefined}
                      />
                    </Grid>
                  )
                }
                {
                  (totalReceivableAccess || totalPayableAccess) && (
                    <Grid
                      item
                      sm={12}
                    >
                      <PayableAndReceivableSummary />
                    </Grid>
                  )
                }
                {/* Category Balances - New Dashboard Element */}
                <Grid item xs={12} sm={12}>
                  <CategoryBalances date={fromDate ? fromDate?.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD')} />
                </Grid>
                {
                  lowStockItemsAccess && (
                    <Grid item xs={12} sm={6}>
                      <MinStockItems data={todayLowBalance} loading={lowBalanceLoading} />
                    </Grid>
                  )
                }
                {
                  grossProfitAccess && (
                    <Grid item xs={12} sm={6}>
                      <TotalPriceVsCost
                        profitData={
                          {
                            branch: activeBranch,
                            startDate: fromDate,
                            endDate: toDate,
                            store: store?.code
                          }
                        } />
                    </Grid>
                  )
                }
              </Grid>
            </Box>

          </>
        )
      }
      <Modal
        open={openFilter}
        onClose={() => setOpenFilter(false)}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            position: 'absolute',
            right: 1,
            width: smallScreen ? '100%' : 420,
            bgcolor: 'background.paper',
            p: 1.5,
          }}
        >
          <Autocomplete
            fullWidth
            options={stores ? stores?.filter((s: any) => s.parentId === activeBranch) : []}
            value={store}
            onChange={handleStoreChange}
            inputValue={storeInputValue}
            onInputChange={handleStoreInputValueChange}
            renderInput={(params) => <TextField {...params} label="Store" />}
            getOptionLabel={(option: any) => option?.description}
            renderOption={(props, option, { inputValue }) => {
              const descriptionMatches = match(option.description, inputValue, { insideWords: true });
              const descriptionParts = parse(option.description, descriptionMatches);
              return (

                <Box component='li' sx={{ display: "flex" }} {...props} >
                  <li style={{ flexGrow: 1 }}>
                    <div>
                      {descriptionParts?.map((part: any, index: number) => (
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
            multiple
            fullWidth
            options={documentOptions}
            value={selectedDocuments}
            onChange={(_event: any, newValue: any) => setSelectedDocuments(newValue)}
            inputValue={documentInputValue}
            onInputChange={(_event: any, newInputValue: string) => setDocumentInputValue(newInputValue)}
            isOptionEqualToValue={(option: any, value: any) => option?.code === value?.code}
            getOptionLabel={(option: any) => option?.name || ''}
            renderInput={(params) => <TextField {...params} label="Document" />}
            renderOption={(props, option, { inputValue }) => {
              const nameMatches = match(option.name, inputValue, { insideWords: true });
              const nameParts = parse(option.name, nameMatches);
              return (
                <Box component='li' sx={{ display: "flex" }} {...props}>
                  <li style={{ flexGrow: 1 }}>
                    <div>
                      {nameParts?.map((part: any, index: number) => (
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
              sx={{ width: '100%' }}
              disableFuture
              value={fromDate}
              onChange={(newValue) => setFromDate(newValue)}
              slotProps={{ textField: { fullWidth: true } }}
              label={"From"}

            />

            <DatePicker
              disableFuture
              value={toDate}
              onChange={(newValue) => setToDate(newValue)}
              // sx={{maxWidth:150}}
              slotProps={{ textField: { size: 'small', fullWidth: true } }}
              label="To"

            />
          </Stack>
          <Divider />
          <Stack
            direction={'row'}
            alignItems={'center'}
            spacing={1}
            sx={{
              alignSelf: 'flex-end'
            }}
          >
            <Button
              size='small'
              onClick={() => {
                setAppliedDocuments(selectedDocuments)
                refetch()
                refetchSalesByCategory()
                orderSummaryRefetch()
                refetchTotalInvontryInfo()
                refetchBranchSalesData()
                refetchUserSalesData();
                paymentSummaryRefetch();
                setOpenFilter(false)
              }}
              sx={{
                display: 'flex',
                alignItems: 'center', gap: .5,
                '&:disabled': {
                  color: 'white',
                  border: '1px solid green'
                }
              }}
            >
              <TuneIcon fontSize='small' />
              <Typography>
                Filter
              </Typography>
            </Button>
            <Button
              variant='text'
              onClick={() => setOpenFilter(false)}
              size='small'
            >
              Cancel
            </Button>
          </Stack>
        </Box>
      </Modal>
    </Box>
  )
}

