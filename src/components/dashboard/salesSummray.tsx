import Box from '@mui/material/Box'
import { Grid, Paper, Typography, useTheme } from '@mui/material';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import { ResponsiveContainer ,BarChart,Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Bar, PieChart, Pie, Cell } from 'recharts';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import salesAndPurchase from '../../api/dashBoard/salesAndPurchase';
import useSmallScreen from '../../Utils/hooks/useSmallScreen';
interface SalesSummaryProps {
  store:string,
  branch:string,
  dDef:string,
  title:string
}
export default function SalesSummary(props:SalesSummaryProps){
  const {store,branch,dDef,title} = props
  const smallScreen = useSmallScreen()
  const [selectedCriterion,setSelectedCriterion] = useState<'weekly'|'monthly'|'yearly'>('weekly')
  const handleClick = (criterion:typeof selectedCriterion)=>{
    setSelectedCriterion(criterion)
  }
  const {data:salesData} = useQuery({
    queryKey:['sales_dashboard_data',selectedCriterion,store,branch,dDef],
    queryFn:()=>salesAndPurchase(store,branch,dDef,selectedCriterion)
  })
    return (
        <>
        
             <Box sx={{mt:4,display:'flex',flexDirection:'column',gap:2,overflow:'auto'}}>
              
                        <Box sx={{display:'flex',gap:3,alignItems:'center'}}>
              <Typography variant={'h6'}>
              {title}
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
             <BarChart data={salesData}  >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar type="monotone" dataKey="total" fill="#82ca9d" />
      </BarChart>
             </ResponsiveContainer>
             </Paper>
             </Box>
            
        </>
    )
}