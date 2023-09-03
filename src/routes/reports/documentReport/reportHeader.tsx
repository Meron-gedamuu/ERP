import { Typography } from '@mui/material'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
export default function ReportHeader(){
 return (
    <>
     <Box sx={{display:'flex',justifyContent:'space-between'}}>
      <Box>
        <Typography
        variant='h6'
        fontWeight={'bold'}>
            Company Name Goes Here
        </Typography>
        
      </Box>
      <Box>
        <span>
            {`${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`}
        </span>
      </Box>
      
     </Box>
     
    </>
 )
}