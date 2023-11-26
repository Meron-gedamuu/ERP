import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import Box from '@mui/material/Box'
import { Typography } from '@mui/material';
import getRandomColor from '../../Utils/generateRandomColors';
ChartJS.register(ArcElement, Tooltip, Legend);
interface salesByCatProps {
  data:any,
  description:string,
}
export default function SalesByCategory(props:salesByCatProps){
    const {data:data1,description} = props
    const chartLabels = data1?.map((d:any)=>(
      d?.articleChildDesc
    ))
    const sales = data1?.map((d:any)=>(
      d?.totalAmount
    ))
    const backgroundColor = data1?.map((d:any)=>(
      getRandomColor()
    ))
    const borderColor = data1?.map((d:any)=>(
      getRandomColor()
    ))
        const data = {
            labels: chartLabels,
            datasets: [
              {
                label: 'Sales',
                data: sales,
                backgroundColor,
                borderColor,
                borderWidth: 1,
              },
            ],
          };
          return (
           <>
           {
            data1?.length>0&&(
              <Box sx={{height:500,width:500,mt:3,mb:1}}>
              <Typography variant='h6'>
                  {description}
              </Typography>
               <Doughnut data={data} />
             </Box>
            )
           }
           </>
          );
    
}   