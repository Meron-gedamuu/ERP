import { useState, useMemo } from 'react';
import { PieChart } from '@mui/x-charts/PieChart';
import { BarChart } from '@mui/x-charts/BarChart';
import { useDrawingArea } from '@mui/x-charts/hooks';
import { styled } from '@mui/material/styles';
import { Box, Stack, Typography } from '@mui/material';
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import { formatNumber } from '../../Utils/formatNumber';

interface PaymentProps {
  paymentInfo: any,
  loading: boolean
}
const size = {
  width: 400,
  height: 220,
};

// Chart colors constant to avoid recreation
const CHART_COLORS = [
  '#02b2af', '#2e96ff', '#b800d8', '#60009b', '#2731c8', '#03008d',
  '#ff9800', '#f44336', '#4caf50', '#00bcd4', '#9c27b0', '#795548',
  '#607d8b', '#e91e63', '#9e9e9e', '#8bc34a', '#ffc107', '#3f51b5',
  '#009688', '#ff5722'
];

const StyledText = styled('text')(({ theme }) => ({
  fill: theme.palette.text.primary,
  textAnchor: 'middle',
  dominantBaseline: 'central',
  fontSize: 16,
}));
function PieCenterLabel({ children }: { children: React.ReactNode }) {
  const { width, height, left, top } = useDrawingArea();
  return (
    <StyledText x={left + width / 2} y={top + height / 2}>
      {children}
    </StyledText>
  );
}
export default function PaymentInfo(props: PaymentProps) {
  const { paymentInfo, loading } = props
  const [viewType, setViewType] = useState<'pie' | 'bar'>('pie');

  // Memoize chart data transformations to avoid recalculation on every render
  const data = useMemo(() =>
    paymentInfo?.map((info: any) => ({
      value: info?.amount,
      label: info?.description
    })) || [],
    [paymentInfo]
  );

  const barChartSeries = useMemo(() => [{
    data: paymentInfo?.map((info: any) => info?.amount) || [],
    label: 'Amount',
    color: '#02b2af'
  }], [paymentInfo]);

  const barChartXAxis = useMemo(() => [{
    scaleType: 'band' as const,
    data: paymentInfo?.map((info: any) => info?.description) || []
  }], [paymentInfo]);

  return (
    <KpiCardContainer
      title='Payment Methods'
    >
      {/* <Box sx={{ display: 'flex', justifyContent: 'flex-end', px: 2 }}>
        <Tooltip title="Pie Chart View">
          <IconButton
            onClick={() => setViewType('pie')}
            color={viewType === 'pie' ? 'primary' : 'default'}
            size="small"
          >
            <PieChartIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Bar Chart View">
          <IconButton
            onClick={() => setViewType('bar')}
            color={viewType === 'bar' ? 'primary' : 'default'}
            size="small"
          >
            <BarChartIcon />
          </IconButton>
        </Tooltip>
      </Box> */}
      <Stack
        sx={{
          height: { sm: 315, xs: 'auto' },
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {
          loading ? (
            <Typography variant='caption'>
              Loading...
            </Typography>
          ) : (
            <>
              {
                Array.isArray(paymentInfo) && paymentInfo?.length > 0 && (
                  <Box sx={{ p: 1, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    {viewType === 'pie' ? (
                      <Box sx={{ display: 'flex', flexDirection: { sm: 'row', xs: 'column' }, alignItems: 'center', width: '100%', gap: 1, justifyContent: 'space-between' }}>
                        <Box >
                          <PieChart
                            colors={CHART_COLORS}
                            series={[{
                              data,
                              innerRadius: 80,
                            }]}
                            {...size}
                            hideLegend
                          />
                        </Box>
                        <Box sx={{
                          maxHeight: 220,
                          overflowY: 'auto',
                          ml: 2,
                          pr: 1,
                          '&::-webkit-scrollbar': {
                            width: '6px',
                          },
                          '&::-webkit-scrollbar-track': {
                            background: '#f1f1f1',
                          },
                          '&::-webkit-scrollbar-thumb': {
                            background: '#888',
                            borderRadius: '3px',
                          },
                          '&::-webkit-scrollbar-thumb:hover': {
                            background: '#555',
                          }
                        }}>
                          {data.map((item: any, index: number) => (
                            <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                              <Box sx={{
                                width: 12,
                                height: 12,
                                borderRadius: '50%',
                                bgcolor: CHART_COLORS[index % CHART_COLORS.length],
                                mr: 1,
                                flexShrink: 0,
                              }} />
                              <Stack direction={'row'} alignItems={'center'} spacing={1}>
                                <Typography variant="caption" sx={{ flex: 1, lineHeight: 1.2 }}>
                                  {item.label}
                                </Typography>
                                <Typography variant="caption" fontWeight="bold">
                                  {formatNumber(item.value)}
                                </Typography>
                              </Stack>
                            </Box>
                          ))}
                        </Box>
                      </Box>
                    ) : (
                      <BarChart
                        series={barChartSeries}
                        xAxis={barChartXAxis}
                        height={250}
                        width={380}
                        margin={{ top: 10, bottom: 30, left: 40, right: 10 }}
                      />
                    )}
                  </Box>
                )
              }
            </>

          )
        }
      </Stack>
    </KpiCardContainer>
  )
}