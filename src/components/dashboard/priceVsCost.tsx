import { Divider,IconButton,useTheme,Tooltip } from "@mui/material";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import formatToBirr from "../../Utils/formatInBirr";
import { useState } from "react";
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PreviewDialog from "../common/previewDialog";
import ProfitTable from "./itemProfitTable";
export default function TotalPriceVsCost(props:any){
  const {profitData} = props
  const [openProfit,setOpenProfit] = useState(false)
  const theme = useTheme()
    return (
      <Box
      sx={{
        display:'flex',
        flexDirection:'column',
      }}
      >
          <Box 
    sx={{
      p:1,background:'#f9f9fb',
      borderTopLeftRadius:'12px',
      borderTopRightRadius:'8px',
      display:'flex',justifyContent:'space-between'
      }}>
      <Typography sx={{fontSize:'1.3rem'}} >
        Item Profit
      </Typography>
     <Tooltip title="See in details">
     <IconButton
     onClick={()=>setOpenProfit(true)}
     >
        <OpenInNewIcon fontSize="small"/>
      </IconButton>
     </Tooltip>
    </Box>
    <Box sx={{border:'1px solid #EFEFEF',p:1,}}>
      <Box sx={{p:1,display:'flex',alignItems:'center',gap:1,flexDirection:'column'}}>
      <Stack spacing={1}>
       <Typography sx={{alignSelf:'center'}}>
            Total Price
        </Typography>
        <Typography  variant="h5" sx={{color:theme.palette.primary.main}}>
            {formatToBirr(400)}
        </Typography>
       </Stack>
      </Box>
       <Divider sx={{m:1}}/>
       <Box sx={{p:1,display:'flex',alignItems:'center',gap:1,flexDirection:'column'}}>
       <Stack spacing={1}>
       <Typography sx={{alignSelf:'center'}}>
            Total Cost
        </Typography>
        <Typography  variant="h5" sx={{color:theme.palette.primary.main}}>
            {formatToBirr(300)}
        </Typography>
       </Stack>
       </Box>
     </Box>
     {
             <PreviewDialog
             previewOpen={openProfit}
             handlePreviewClose={()=>setOpenProfit(false)}
             >
               <ProfitTable closeModal={()=>setOpenProfit(false)} branch={profitData.branch} startDate={profitData.startDate} endDate={profitData.endDate}/>
             </PreviewDialog>
           }
      </Box>
    )
}