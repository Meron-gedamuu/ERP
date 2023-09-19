import { Typography } from '@mui/material'
import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import { useQuery } from '@tanstack/react-query'
import getConsigneesForDocumentBrowser from '../../../api/consignees/getConsigneesForDocumentBrowser'
export default function ReportHeader(){
  const {data:companyInfo,} = useQuery({
    queryKey:['companyInfo'],
    queryFn:()=>getConsigneesForDocumentBrowser({gslType:0}),
  })
 return (
    <>
     <Box sx={{display:'flex',justifyContent:'space-between'}}>
      <Box>
        <Typography
        variant='h6'
        fontWeight={'bold'}>
            {
              companyInfo?.at(0)?.name
            }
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