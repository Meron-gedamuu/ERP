import { Box, Paper, Typography } from "@mui/material";
import { ReactNode } from "react";
interface KpiCardContainerProps {
    title:string,
    children:ReactNode,
    cardActionButton?:ReactNode
}
export default function KpiCardContainer(props:KpiCardContainerProps){
  const {title,children,cardActionButton} = props
  return (
    <Box
    sx={{
        p:1,
        display:'flex',
        flexDirection:'column'
      }}
    >
 <Paper 
    sx={{
      p:1,
      borderRadius:0,
      borderBottom:'1px solid #e5e5e4',
      borderTopLeftRadius:'12px',
      borderTopRightRadius:'8px',
      display:'flex',
      flexDirection:'center',
      justifyContent:'space-between'
      }}>
      <Typography
        fontWeight={'bold'}
       >
        {
            title
        }
      </Typography>
      {
        cardActionButton && (
            cardActionButton
        )
      }
    </Paper>
    <Paper sx={{p:1,borderRadius:0}}>
        {
            children
        }
    </Paper>
    </Box>
  )
}