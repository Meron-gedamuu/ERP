import { Box, Typography, Stack, Skeleton, Divider, IconButton, Tooltip, Grid } from "@mui/material"
import ArrowCircleUpOutlinedIcon from '@mui/icons-material/ArrowCircleUpOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined';
import CreditScoreOutlinedIcon from '@mui/icons-material/CreditScoreOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import { useState } from "react";
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';
import OrderReport from '../../routes/orders/orderReport';
import PreviewDialog from '../common/previewDialog';
import KpiCardContainer from "../common/dashboard/kpiCardContainer";
import OrderDetailByState from "../../routes/orders/orderDetailByState";
import dayjs from "dayjs";
interface OrderInfoProps {
  orderSummary: any,
  loading: boolean,
  startDate?: string,
}
export default function OrderInfo(props: OrderInfoProps) {
  const { orderSummary, loading, startDate } = props
  const [openDetail, setOpenDetail] = useState(false)
  const [apiPath, setApiPath] = useState<'createdAtDateInfo' | 'advanceAtDate' | 'willDeliverAtDate' | 'deliveredAtDate' | undefined>()
  const [openOrderDetailByState, setOpenOrderDetailByState] = useState(false)
  const [title, setTitle] = useState('')
  const access = JSON.parse(localStorage.getItem('access') as string)
  const receivedAccess = access?.find((acc: any) => acc.description === 'Order Received')
  const orderDelivered = access?.find((acc: any) => acc.description === 'Order Delivered')
  const orderExpected = access?.find((acc: any) => acc.description === 'Order Expected')
  const advanceCollected = access?.find((acc: any) => acc.description === 'Advance Collected')
  const remainingSettled = access?.find((acc: any) => acc.description === 'Remainig Settled')
  return (
    <>
      <KpiCardContainer
        title="Order Summary"
        cardActionButton={
          <Tooltip title="Open Order Report">
            <IconButton
              onClick={() => setOpenDetail(true)}
              size="small"
            >
              <OpenInNewOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        }
      >
        <Grid
          container
          spacing={1}
          alignItems={'center'}
        >
          {
            receivedAccess && (
              <Grid
                item
                xs={12}
                sm={6}
                md={3}
                justifyItems={'center'}
                sx={{
                  cursor: 'pointer'
                }}
                onClick={() => {
                  setApiPath('createdAtDateInfo')
                  setOpenOrderDetailByState(true)
                  setTitle('Received')
                }}
              >
                <Stack
                  direction={'row'}
                  alignItems={'center'}
                  justifyContent={'space-between'}

                >
                  <Stack
                    spacing={1}
                    sx={{ p: 2, }}
                    alignItems={'center'}
                  >

                    <Typography variant="h5" sx={{ color: '#3CACF9', }}>
                      {
                        loading ? <Skeleton /> : orderSummary?.order_at_date || 0
                      }
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: .5
                      }}
                    >
                      <ArrowCircleUpOutlinedIcon fontSize="small" sx={{ fontSize: '1rem' }} />
                      <Typography variant="body2" >

                        ORDERS RECEIVED
                      </Typography>
                    </Box>
                  </Stack>
                  <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />
                </Stack>
              </Grid>
            )
          }
          {
            orderDelivered && (
              <Grid
                item
                xs={12}
                sm={6}
                md={3}
                sx={{
                  cursor: 'pointer'
                }}
                onClick={() => {
                  setApiPath('deliveredAtDate')
                  setOpenOrderDetailByState(true)
                  setTitle('Delivered')
                }}
                justifyItems={'center'}
              >
                <Stack
                  direction={'row'}
                  alignItems={'center'}
                  justifyContent={'space-between'}
                >
                  <Stack
                    spacing={1}
                    sx={{ p: 2, }}
                    alignItems={'center'}
                  >
                    <Typography variant="h5" sx={{ color: '#FA8B7E' }}>
                      {
                        loading ? <Skeleton /> : orderSummary?.deliverd_at_date || 0
                      }
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: .5
                      }}
                    >
                      <CheckCircleOutlineOutlinedIcon fontSize="small" sx={{ fontSize: '1rem' }} />
                      <Typography variant="body2" >

                        ORDERS DELIVERED
                      </Typography>
                    </Box>

                  </Stack>
                  <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />
                </Stack>
              </Grid>
            )
          }
          {
            orderExpected && (
              <Grid
                item
                xs={12}
                sm={6}
                md={3}
                sx={{
                  cursor: 'pointer'
                }}
                onClick={() => {
                  setApiPath('willDeliverAtDate')
                  setOpenOrderDetailByState(true)
                  setTitle('Delivery Expected')
                }}
                justifyItems={'center'}
              >
                <Stack
                  justifyContent={'space-between'}
                  alignItems={'center'}
                  direction={'row'}
                >
                  <Stack
                    spacing={1}
                    sx={{ p: 2, }}
                    alignItems={'center'}
                  >
                    <Typography variant="h5" sx={{ color: '#FA8B7E' }}>
                      {
                        loading ? <Skeleton /> : orderSummary?.deliver_at_date || 0
                      }
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: .5
                      }}
                    >
                      <HourglassEmptyOutlinedIcon fontSize="small" sx={{ fontSize: '1rem' }} />
                      <Typography variant="body2" >

                        DELIVERY EXPECTED
                      </Typography>
                    </Box>

                  </Stack>
                  <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />
                </Stack>
              </Grid>
            )
          }
          {
            advanceCollected && (
              <Grid
                item
                xs={12}
                sm={6}
                md={3}
                sx={{
                  cursor: 'pointer'
                }}
                onClick={() => {
                  setApiPath('advanceAtDate')
                  setOpenOrderDetailByState(true)
                  setTitle('Advance Collected')
                }}
                justifyItems={'center'}

              >
                <Stack
                  justifyContent={'space-between'}
                  alignItems={'center'}
                  direction={'row'}
                >
                  <Stack
                    spacing={1}
                    sx={{ p: 2, }}
                    alignItems={'center'}
                  >
                    <Typography variant="h5" sx={{ color: '#C39BD3' }}>
                      {
                        loading ? <Skeleton /> :
                          new Intl.NumberFormat('en-Us', { maximumFractionDigits: 2 }).format(orderSummary?.advance_at_date || 0)
                      }
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: .5
                      }}
                    >
                      <CreditScoreOutlinedIcon fontSize="small" sx={{ fontSize: '1rem' }} />
                      <Typography variant="body2" >

                        ADVACNCE COLLECTED
                      </Typography>
                    </Box>
                  </Stack>
                  <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />
                </Stack>
              </Grid>
            )
          }
          {
            remainingSettled && (
              <Grid
                item
                xs={12}
                sm={6}
                md={3}
                justifyItems={'center'}
              >
                <Stack
                  spacing={1}
                  sx={{ p: 2, }}
                  alignItems={'center'}
                >
                  <Typography variant="h5" sx={{ color: '#58D68D' }}>
                    {
                      loading ? <Skeleton /> :
                        new Intl.NumberFormat('en-Us', { maximumFractionDigits: 2 }).format(orderSummary?.settled_amount || 0)
                    }
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: .5
                    }}
                  >
                    <PaidOutlinedIcon fontSize="small" sx={{ fontSize: '1rem' }} />
                    <Typography variant="body2" >

                      REMAINING SETTLED
                    </Typography>
                  </Box>
                </Stack>
              </Grid>
            )
          }
        </Grid>
      </KpiCardContainer>
      <PreviewDialog
        previewOpen={openDetail}
        handlePreviewClose={() => setOpenDetail(false)}
      >
        <OrderReport
          onClose={() => setOpenDetail(false)}
        />
      </PreviewDialog>
      <PreviewDialog
        previewOpen={openOrderDetailByState}
        handlePreviewClose={() => setOpenOrderDetailByState(false)}
      >
        <OrderDetailByState
          onClose={() => setOpenOrderDetailByState(false)}
          apiPath={apiPath!}
          startDate={startDate ? startDate : dayjs().format('YYYY-MM-DD')}
          title={title}
        />
      </PreviewDialog>
    </>
  )
}