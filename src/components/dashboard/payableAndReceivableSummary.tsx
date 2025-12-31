import { CircularProgress, Grid, Paper, Skeleton, Stack, Typography } from "@mui/material";
import KpiCardContainer from "../common/dashboard/kpiCardContainer";
import MoneyIcon from '@mui/icons-material/Money';
import PaymentIcon from '@mui/icons-material/Payment';
import formatToBirr from "../../Utils/formatInBirr";
import { BarChart } from "@mui/x-charts/BarChart";
import { useQuery } from "@tanstack/react-query";
import getAgingSummaryReport from "../../api/report/payableAndReceivable/getAgingSummaryReport";
import dayjs from "dayjs";
import { NavLink } from "react-router-dom";
import formatNumbers from "../../Utils/formatNumbers";
function constructChartData(input: any[]) {
  const current = input?.reduce((acc: number, cv: any) => acc + cv?.current_, 0)
  const first_30 = input?.reduce((acc: number, cv: any) => acc + cv?.first_30, 0)
  const from_30_60 = input?.reduce((acc: number, cv: any) => acc + cv?.from_30_60, 0)
  const from_61_90 = input?.reduce((acc: number, cv: any) => acc + cv?.from_61_90, 0)
  const over_90 = input?.reduce((acc: number, cv: any) => acc + cv?.over_90, 0)

  return [current, first_30, from_30_60, from_61_90, over_90]
}
export default function PayableAndReceivableSummary() {
  const { data: receivableAgingSummary, isFetching: receivableLoading } = useQuery({
    queryKey: ['receivableAgingSummary',],
    queryFn: () => getAgingSummaryReport({
      type: 'receivable',
      date: dayjs().format('YYYY-MM-DD'),
    })
  })
  const { data: payableAgingSummary, isFetching: payableLoading } = useQuery({
    queryKey: ['payableAgingSummary',],
    queryFn: () => getAgingSummaryReport({
      type: 'payable',
      date: dayjs().format('YYYY-MM-DD'),
    })
  })
  const xLabels = [
    'Current ',
    '1-30',
    '31-60',
    '61-90',
    '91+',
  ];
  const payableAgingChartData = payableAgingSummary ? constructChartData(payableAgingSummary) : [0, 0, 0, 0, 0]
  const receivableAgingChartData = receivableAgingSummary ? constructChartData(receivableAgingSummary) : [0, 0, 0, 0, 0]
  const totalPayable = payableAgingSummary ? payableAgingSummary?.reduce((acc: number, cv: any) => acc + cv?.total, 0) : 0
  const totalReceivable = receivableAgingSummary ? receivableAgingSummary?.reduce((acc: number, cv: any) => acc + cv?.total, 0) : 0
  const access = JSON.parse(localStorage.getItem('access') as string)
  const totalReceivableAccess = access?.find((acc: any) => acc.description === 'Total Receivable')
  const totalPayableAccess = access?.find((acc: any) => acc.description === 'Total Payable')
  return (
    <KpiCardContainer
      title="Payables & Receivables"
      cardActionButton={
        <Typography variant="body2">
          As of today
        </Typography>
      }
    >
      <Grid
        container
        spacing={3}
        // height={200}
        alignItems={'center'}
      >
        {
          totalReceivableAccess && (
            <Grid
              item
              xs={12}
              sm={2}
            >

              <PayableAndReceivableCard
                title="Total Receivable"
                amount={totalReceivable || 0}
                type="AR"
                isLoading={receivableLoading}
              />
            </Grid>
          )
        }
        {
          totalPayableAccess && (
            <Grid
              item
              xs={12}
              sm={2}
            >
              <PayableAndReceivableCard
                title="Total Payable"
                amount={totalPayable || 0}
                type="AP"
                isLoading={payableLoading}
              />
            </Grid>
          )
        }
        <Grid
          item
          xs={12}
          sm={8}
        >
          {
            (receivableLoading || payableLoading) ?
              <CircularProgress /> :
              <BarChart
                height={300}
                sx={{
                  p: 1,
                }}
                series={[
                  { data: receivableAgingChartData, label: 'Receivable', id: 'ArId',color: '#02b2af', },
                  { data: payableAgingChartData, label: 'Payable', id: 'ApId', },
                ]}
                xAxis={[{ data: xLabels, scaleType: 'band' }]}
                grid={{ horizontal: true }}
                yAxis={[{
                  valueFormatter: (value: number) => formatNumbers(value)
                }]}
              />
          }
        </Grid>
      </Grid>
    </KpiCardContainer>
  )
}
function PayableAndReceivableCard(props: { title: string, amount: number, type: 'AP' | 'AR', isLoading: boolean }) {
  const { title, amount, type, isLoading } = props
  const reportPath = type === 'AR' ? 'reports/receivableSummary' : 'reports/payableSummary'
  return (
    <NavLink
      to={reportPath}
      style={{
        textDecoration: 'none',
        color: 'inherit',
      }}
    >
      <Stack
        spacing={1}
        alignItems={'center'}
        sx={{
          p: 1,
          background: '#f8f9f9'
        }}
      >
        <Typography variant="body2">
          {
            title
          }
        </Typography>
        {
          type === 'AP' ? <PaymentIcon color="warning" fontSize="large" /> : <MoneyIcon color="primary" fontSize="large" />
        }
        <Typography color={type === 'AP' ? '#ed6c02' : 'primary'}>
          {
            isLoading ? <Skeleton /> : formatToBirr(amount)
          }
        </Typography>
      </Stack>
    </NavLink>
  )
}