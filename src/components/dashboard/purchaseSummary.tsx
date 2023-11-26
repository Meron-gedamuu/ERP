import Box from '@mui/material/Box'
import { Grid, Paper, Typography, useTheme } from '@mui/material';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import { ResponsiveContainer ,BarChart,Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Bar, PieChart, Pie, Cell } from 'recharts';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import salesAndPurchase from '../../api/dashBoard/salesAndPurchase';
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
export default function PurchaseSummary(){
  const [selectedCriterion,setSelectedCriterion] = useState<'weekly'|'monthly'|'yearly'>('weekly')
  const handleClick = (criterion:typeof selectedCriterion)=>{
    setSelectedCriterion(criterion)
  }
  const {data:salesData} = useQuery({
    queryKey:['purchase_dashboard_data',selectedCriterion],
    queryFn:()=>salesAndPurchase('126',selectedCriterion)
  })
  // console.log(salesData)
    return (
        <>
         {/* <Grid container spacing={2} sx={{mt:4}}> */}
             {/* <Grid item xs={12} sm={12}> */}
             <Box sx={{mt:4,display:'flex',flexDirection:'column',gap:2}}>
              <Box sx={{display:'flex',gap:3,alignItems:'center'}}>
              <Typography variant='h6'>
              Purchase
             </Typography>
             <Stack direction={'row'} gap={1}>
              <Chip label="Weekly" size='small' 
                    variant='outlined' color={selectedCriterion==='weekly'?'primary':'default'}
                    onClick={()=>handleClick('weekly')}
                    />
              <Chip label="Monthly" size='small' variant='outlined'
                    color={selectedCriterion==='monthly'?'primary':'default'}
                    onClick={()=>handleClick('monthly')}
              />
              <Chip label="Annually" size='small' variant='outlined'
                    color={selectedCriterion==='yearly'?'primary':'default'}
                    onClick={()=>handleClick('yearly')}  
              />
             </Stack>
              </Box>
             <Paper>
             <ResponsiveContainer width={'90%'} height={300}>
             <BarChart data={salesData} >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar type="monotone" dataKey="total_sale" fill="#82ca9d" />
      </BarChart>
             </ResponsiveContainer>
             </Paper>
             </Box>
             {/* </Grid> */}
             {/* <Grid item xs={12} sm={6}>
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
             </Grid> */}
            {/* </Grid> */}
        </>
    )
}