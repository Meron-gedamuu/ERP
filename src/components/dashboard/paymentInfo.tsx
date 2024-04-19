import { PieChart } from '@mui/x-charts/PieChart';
import { useDrawingArea } from '@mui/x-charts/hooks';
import { styled } from '@mui/material/styles';
import { Box, Typography } from '@mui/material';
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
    return (
       <>
       {
        loading?(
            <Typography variant='caption'>
                Loading...
            </Typography>
        ):(
            <>
            {
                Array.isArray(paymentInfo) && paymentInfo?.length>0&&(
                    <Box
                    sx={{
                      display:'flex',
                      flexDirection:'column',
                      p:1,
                    }}
                    >
                      <Box
                      sx={{
                        p:1,background:'#f9f9fb ',
                        borderTopLeftRadius:'12px',
                        borderTopRightRadius:'8px',
                        alignItems:'center',
                      }}
                      >
                         <Typography sx={{fontSize:'1.3rem'}} >
                          Payment Methods
                        </Typography>
                      </Box>
                      <Box sx={{border:'1px solid #EFEFEF',p:1}}>
                      <PieChart series={[{ data, innerRadius: 80 }]} {...size}/>
                      </Box>
                    </Box>
                )
            }
            </>
           
        )
       }
       </>
    )
}