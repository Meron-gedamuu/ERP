import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box'
import { Button, Grid, IconButton, Stack, useTheme } from '@mui/material';
import { LineChart,BarChart,Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Bar, PieChart, Pie, Cell } from 'recharts';
import InventoryInfo from '../components/dashboard/inventoryInfo';
import SalesAndPurchaseSummary from '../components/dashboard/salesAndPurchaseSummary';
import SlowMovingItems from '../components/dashboard/slowAndFastmovingItems';
import Divider from '@mui/material/Divider'
import MinStockItems from '../components/dashboard/miniStockItems';
import { DatePicker } from '@mui/x-date-pickers';
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import Muitooltip from '@mui/material/Tooltip'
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
  const theme = useTheme()
    return(
        <div style={{background:'#F8F9F9'}}>
          <h2 style={{marginLeft:'16px'}}>
            Dashboard
            </h2>    
           <Box sx={{ml:1}}>
            <Grid container spacing={2} alignItems={'center'}>
             <InventoryInfo/>
              <Grid item xs={12} sm={4}>
              <Stack direction={'row'} spacing={1}>
                  <DatePicker
                  slotProps={{textField:{size:'small',fullWidth:true}}}
                  label={"From"}

                  />
                  <DatePicker
                  slotProps={{textField:{size:'small',fullWidth:true}}}
                  label="To"

                  />
                  <Muitooltip title="Filter Data By Date Range">
                    <IconButton>
                      <FilterAltIcon color="primary"/>
                    </IconButton>
                  </Muitooltip>
                  </Stack>
              </Grid>
          </Grid>
        
           </Box>
          <SalesAndPurchaseSummary/>
          <SlowMovingItems/>
          <MinStockItems/>
        </div>
    )
}
function DonutChart() {
  const data = [
    { name: 'Apple', value: 400 },
    { name: 'Banana', value: 300 },
    { name: 'Orange', value: 200 },
    { name: 'Mango', value: 500 },
  ];
  
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042']
  return (
    <PieChart width={400} height={400}>
      <Pie
        data={data}
        cx={200}
        cy={200}
        innerRadius={60}
        outerRadius={80}
        fill="#8884d8"
        paddingAngle={5}
        dataKey="value"
      >
        {data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
        ))}
      </Pie>
      <Tooltip/>
      {/* <Legend /> */}
    </PieChart>
  );
}