import Box from '@mui/material/Box'
import { Grid, Paper, useTheme } from '@mui/material';
import { LineChart,BarChart,Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Bar, PieChart, Pie, Cell } from 'recharts';
const data = [
    { name: 'Jan', sales: 1000 },
    { name: 'Feb', sales: 1500 },
    { name: 'Mar', sales: 2000 },
    { name: 'Apr', sales: 1200 },
    { name: 'May', sales: 1800 },
    { name: 'Jun', sales: 2500 },
    { name: 'Jul', sales: 1300 },
    { name: 'Aug', sales: 1900 },
    { name: 'Sept', sales: 2500 },
  ];
export default function SalesAndPurchaseSummary(){
    return (
        <>
         <Grid container spacing={2} sx={{mt:4}}>
             <Grid item xs={12} sm={6}>
             <Paper>
             <BarChart width={500} height={300} data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar type="monotone" dataKey="sales" fill="#82ca9d" />
      </BarChart>
             </Paper>
             </Grid>
             <Grid item xs={12} sm={6}>
            <Paper>
            <LineChart width={600} height={300} data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="sales" stroke="#8884d8" />
      </LineChart>
            </Paper>
             </Grid>
            </Grid>
        </>
    )
}