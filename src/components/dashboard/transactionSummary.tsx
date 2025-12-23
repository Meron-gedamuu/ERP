import Box from '@mui/material/Box'
import { Typography, CircularProgress, Dialog } from '@mui/material';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
// import { ResponsiveContainer ,BarChart,Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Bar, PieChart, Pie, Cell } from 'recharts';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import salesAndPurchase from '../../api/dashBoard/salesAndPurchase';
import { BarChart } from '@mui/x-charts/BarChart';
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import { Transition } from './userSalesSummary';
import TransactionSummaryDetailReport from './transactionSummaryDetailReport';
interface SalesSummaryProps {
  dDef: string,
  title: string,
  store: string,
  branch: string,
  transactionType: string,
}
export default function TransactionSummary(props: SalesSummaryProps) {
  const { store, branch, dDef, title, transactionType } = props
  const [selectedCriterion, setSelectedCriterion] = useState<'weekly' | 'monthly' | 'yearly'>('weekly')
  const [open, setOpen] = useState(false)
  const handleClick = (criterion: typeof selectedCriterion) => {
    setSelectedCriterion(criterion)
  }
  const [axisValue, setAxisValue] = useState('');
  const { data: salesData, isLoading } = useQuery({
    queryKey: ['sales_dashboard_data', selectedCriterion, store, branch, dDef],
    queryFn: () => salesAndPurchase({
      store,
      type: selectedCriterion,
      documentDef: dDef,
      transactionType,
      branch,
    }),
    enabled: Boolean(branch),
  })
  const xLabels = salesData ? salesData.map((data: any) => data?.name) : []
  const mainData = salesData ? salesData.map((data: any) => data?.total) : []
  return (
    <>
      <KpiCardContainer
        title={title}
        cardActionButton={
          <Stack direction={'row'} gap={1}>
            <Chip label="Weekly" size='small'
              variant='outlined' color={selectedCriterion === 'weekly' ? 'primary' : 'default'}
              onClick={() => handleClick('weekly')}
            />
            <Chip label="Monthly" size='small' variant='outlined'
              color={selectedCriterion === 'monthly' ? 'primary' : 'default'}
              onClick={() => handleClick('monthly')}
            />
            <Chip label="Annually" size='small' variant='outlined'
              color={selectedCriterion === 'yearly' ? 'primary' : 'default'}
              onClick={() => handleClick('yearly')}
            />
          </Stack>
        }
      >
        <Box sx={{ p: 1, height: 300, display: 'flex', flexDirection: 'column', }}>
          {
            isLoading ?
              (
                <Box sx={{ alignSelf: 'center', mt: 15 }}>
                  <CircularProgress color='primary' />

                </Box>
              ) :
              (
                <>
                  {
                    Array.isArray(salesData) && salesData?.reduce((acc, cv) => (acc + cv?.total), 0) > 0 ? (
                      <BarChart
                        sx={{ p: 2, }}
                        height={300}
                        series={[
                          { data: mainData, label: 'Total', id: 'totalId', color: '#02b2af', },
                        ]}
                        xAxis={[{ data: xLabels, scaleType: 'band' }]}
                        grid={{ horizontal: true }}
                        onAxisClick={(event, data) => {
                          console.log(data?.axisValue)
                          setAxisValue(data?.axisValue as string)
                          setOpen(true)
                        }}
                      />
                    ) :
                      (
                        <Box sx={{ alignSelf: 'center', mt: 15 }}>
                          <Typography variant='caption'>
                            {
                              `No ${title} were made in this time frame`
                            }
                          </Typography>
                        </Box>
                      )
                  }
                </>
              )
          }

        </Box>
      </KpiCardContainer>
      <Dialog
        fullScreen
        open={open}
        onClose={() => setOpen(false)}
        TransitionComponent={Transition}
      >
        <TransactionSummaryDetailReport
          onClose={() => setOpen(false)}
          weekDate={axisValue}
          dDef={dDef}
          type={transactionType}
          dateCriterion={selectedCriterion}
        />
      </Dialog>
    </>
  )
}