import { PieChart } from '@mui/x-charts/PieChart';
import { useDrawingArea } from '@mui/x-charts/hooks';
import { styled } from '@mui/material/styles';
import { Box, Stack, Typography } from '@mui/material';
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import ReactApexChart from 'react-apexcharts';
import { position } from 'html2canvas/dist/types/css/property-descriptors/position';
interface PaymentProps {
    paymentInfo:any,
    loading:boolean
}  
  const size = {
    width: 400,
    height: 220,
  };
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
export default function PaymentInfo(props:PaymentProps){
    const {paymentInfo,loading} = props
    const data = paymentInfo?.map((info:any)=>({
        value:info?.amount,
        label:info?.description
    }))
    const state = {
      series: paymentInfo?.map((data:any)=>data?.amount),
      options: {
        chart: {
          width: 340,
          type: 'donut',
        },
        labels: paymentInfo?.map((data:any)=>data?.description),
        responsive: [{
          breakpoint: 480,
          options: {
            chart: {
              width: 200
            },
            legend: {
              position: 'bottom'
            }
          }
        }]
      },
    }
    return (
       <KpiCardContainer
         title='Payment Methods'
       >
      <Stack
       sx={{
        height:280,
       }}
      >
      {
        loading?(
            <Typography variant='caption'>
                Loading...
            </Typography>
        ):(
            <>
            {
                Array.isArray(paymentInfo) && paymentInfo?.length>0&&(
                      <Box sx={{p:1}}>
                      <PieChart series={[{ data, innerRadius: 80 }]} {...size}/>
                      </Box>
                      // <ReactApexChart options={state.options} series={state.series} type="donut" width={340} />
                )
            }
            </>
           
        )
       }
      </Stack>
       </KpiCardContainer>
    )
}