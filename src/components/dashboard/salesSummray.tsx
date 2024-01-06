import Box from '@mui/material/Box'
import { Grid, Paper, Typography, useTheme,CircularProgress } from '@mui/material';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import { ResponsiveContainer ,BarChart,Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Bar, PieChart, Pie, Cell } from 'recharts';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import salesAndPurchase from '../../api/dashBoard/salesAndPurchase';
import useSmallScreen from '../../Utils/hooks/useSmallScreen';
import { LineChart } from '@mui/x-charts/LineChart';
interface SalesSummaryProps {
  dDef:string,
  title:string,
  store:string,
  branch:string,
}
export default function SalesSummary(props:SalesSummaryProps){
  const {store,branch,dDef,title} = props
  const smallScreen = useSmallScreen()
  const [selectedCriterion,setSelectedCriterion] = useState<'weekly'|'monthly'|'yearly'>('weekly')
  const handleClick = (criterion:typeof selectedCriterion)=>{
    setSelectedCriterion(criterion)
  }
  const {data:salesData,isLoading} = useQuery({
    queryKey:['sales_dashboard_data',selectedCriterion,store,branch,dDef],
    queryFn:()=>salesAndPurchase(store,branch,dDef,selectedCriterion)
  })
    return (
        <>
        
             <Box sx={{mt:4,display:'flex',flexDirection:'column',overflow:'hidden',}}>
              
                  <>
                  <Box
                  sx={{
                   display:'flex',
                   alignItems:'center',
                   justifyContent:'space-between',
                   p:1,background:'#f9f9fb',
                   borderTopLeftRadius:'12px',
                   borderTopRightRadius:'8px'
                   }}>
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
              <Box sx={{border:'1px solid #EFEFEF',p:1,height:300,display:'flex',flexDirection:'column'}}>
                {
                  isLoading?
                  (
                    <Box sx={{alignSelf:'center',mt:15}}>
                    <CircularProgress color='primary'/>
  
                    </Box>
                  ):
                  (
                    <>
                      {
                    Array.isArray(salesData)&&salesData?.reduce((acc,cv)=>(acc+cv?.total),0)>0?(
                      <ResponsiveContainer width={'100%'} height={'100%'}>
                      <BarChart data={salesData}  >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar type="monotone" dataKey="total" fill="#82ca9d" />
                </BarChart>
         </ResponsiveContainer>
                    ):
                    (
                      <Box sx={{alignSelf:'center',mt:15}}>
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
             </>
                 
             </Box>
            
        </>
    )
}