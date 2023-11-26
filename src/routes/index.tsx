import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box'
import { Button, Grid, IconButton, Stack, useMediaQuery, useTheme } from '@mui/material';
import { LineChart,BarChart,Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Bar, PieChart, Pie, Cell } from 'recharts';
import InventoryInfo from '../components/dashboard/inventoryInfo';
import SalesSummary from '../components/dashboard/salesSummray';
import PurchaseSummary from '../components/dashboard/purchaseSummary';
import SlowMovingItems from '../components/dashboard/slowAndFastmovingItems';
import Divider from '@mui/material/Divider'
import MinStockItems from '../components/dashboard/miniStockItems';
import { DatePicker } from '@mui/x-date-pickers';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import Muitooltip from '@mui/material/Tooltip'
import dayjs from 'dayjs'
import { useState } from 'react';
import { Dayjs } from 'dayjs';
import BestSellingItems from '../components/dashboard/bestSellingItems';
import { useQuery } from '@tanstack/react-query';
import inventorySummary from '../api/dashBoard/inventorySummary';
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
  const smallScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const [fromDate,setFromDate] = useState<Dayjs|null>(date.startOf('month'))
  const [toDate,setToDate] = useState<Dayjs|null>(date)
  const {data:inventorySummaryData,refetch} = useQuery({
    queryKey:['inventorySummary'],
    queryFn:()=>inventorySummary(
      dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
    ),
  })
  const access = JSON.parse(localStorage.getItem('access') as string)
  const hasDashboardAccess = access?.find((acc:any)=>acc.description === 'Dashboard Report')
  console.log(hasDashboardAccess)
    return(
        <div style={{background:'#F8F9F9'}}>
          <h2 style={{marginLeft:'16px'}}>
            Dashboard
            </h2>    
          
            {
              hasDashboardAccess&&(
                <>
                 <Box sx={{ml:1}}>
            <Grid container spacing={2} alignItems={'center'} justifyContent={smallScreen?'center':'flex-start'}>
             <InventoryInfo data={inventorySummaryData}/>
              <Grid item xs={12} sm={4}>
              <Stack direction={smallScreen?'column':'row'} spacing={1}>
                  <DatePicker
                  value={fromDate}
                  onChange={(newValue)=>setFromDate(newValue)}
                  sx={{maxWidth:150}}
                  slotProps={{textField:{size:'small',fullWidth:true}}}
                  label={"From"}

                  />  
                  <DatePicker
                  value={toDate}
                  onChange={(newValue)=>setToDate(newValue)}
                  sx={{maxWidth:150}}
                  slotProps={{textField:{size:'small',fullWidth:true}}}
                  label="To"

                  />
                 
                  <Muitooltip title="Filter Data By Date Range">
                  <Button
                  size='small'
                  onClick={()=>refetch()}
                  sx={{
                    
                    maxWidth:50,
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
                  </Stack>
              </Grid>
          </Grid>
        
           </Box>
          <SalesSummary/>
          <PurchaseSummary/>
          {/* <BestSellingItems/> */}
          {/* <SlowMovingItems/> */}
          <MinStockItems/>
                </>
              )
            }
            
        </div>
    )
}
// function DonutChart() {
//   const data = [
//     { name: 'Apple', value: 400 },
//     { name: 'Banana', value: 300 },
//     { name: 'Orange', value: 200 },
//     { name: 'Mango', value: 500 },
//   ];
  
//   const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']
//   return (
//     <PieChart width={400} height={400}>
//       <Pie
//         data={data}
//         cx={200}
//         cy={200}
//         innerRadius={60}
//         outerRadius={80}
//         fill="#8884d8"
//         paddingAngle={5}
//         dataKey="value"
//       >
//         {data.map((entry, index) => (
//           <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//         ))}
//       </Pie>
//       <Tooltip/>
//       {/* <Legend /> */}
//     </PieChart>
//   );
// }