import Paper from "@mui/material/Paper";
import Box from '@mui/material/Box'

import {Typography } from "@mui/material";
import { Bar, BarChart, CartesianGrid, Legend, Tooltip, XAxis, YAxis,ResponsiveContainer } from "recharts";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
export default function MinStockItems(props:any){
  const {data} = props
  const smallScreen = useSmallScreen()
  return (
    <>
    {
        data?.length > 0 &&(
          <Box sx={{mt:3}}>
    <Box sx={{display:'flex',gap:4,alignItems:'center',mb:1}}>
    <Box>
    <Typography variant={smallScreen?'caption':"h6"}>
        Items Reaching Their Minimum Level Today
    </Typography>
    </Box>
     <Box sx={{display:'flex',gap:2,alignItems:'center'}}>
     </Box>
    </Box>
   
           <Paper>
            <ResponsiveContainer  width={'90%'} height={300}>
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
           </Paper>
      
    </Box>
    )
    }
    </>
  )
      
}
