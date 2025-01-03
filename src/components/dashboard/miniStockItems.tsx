import Box from '@mui/material/Box'
import {CircularProgress, Typography } from "@mui/material";
import { Bar, BarChart, CartesianGrid, Legend, Tooltip, XAxis, YAxis,ResponsiveContainer } from "recharts";
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
export default function MinStockItems(props:any){
  const {data,loading} = props
  return (
    <>
    <KpiCardContainer
      title=' Items Reaching Their Minimum Level Today'
    >
       <Box sx={{p:1,display:'flex',flexDirection:'column',height:300}}>
            {
              loading?
              (
                <Box sx={{alignSelf:'center',mt:10}}>
                  <CircularProgress/>
                  </Box>
              ):
              (
                <>
                {
                 Array.isArray(data)&&data.length>0?
                 (
                  <ResponsiveContainer height={'100%'}>
                <BarChart  data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="article" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="quantity" fill="#FA0A0A" />
              <Bar dataKey="minLevel" fill="#82ca9d" />
        </BarChart>
            </ResponsiveContainer>
                 )
                :
                (
                  <Box sx={{alignSelf:'center',mt:10}}>
                    <Typography variant="caption">
                      No items reached bellow stock today
                    </Typography>
                  </Box>
                )
                }
                </>
              )
            }
           </Box>
    </KpiCardContainer>
   
    </>
  )
      
}
