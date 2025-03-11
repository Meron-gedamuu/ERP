import { Divider,IconButton,useTheme,Tooltip, Skeleton } from "@mui/material";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import formatToBirr from "../../Utils/formatInBirr";
import { useState } from "react";
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PreviewDialog from "../common/previewDialog";
import ProfitTable from "./itemProfitTable";
import KpiCardContainer from "../common/dashboard/kpiCardContainer";
import { useQuery } from "@tanstack/react-query";
import getProfitSummary from "../../api/dashBoard/getProfitSummary";
import dayjs, { Dayjs } from "dayjs";
interface PriceVsCostProps {
  profitData:{
    branch:string,
    startDate:Dayjs|null,
    endDate:Dayjs|null,
    store:string,
   }
}
export default function TotalPriceVsCost(props:PriceVsCostProps){
  const {profitData} = props
  const [openProfit,setOpenProfit] = useState(false)
  const theme = useTheme()
  const {data:profitSummary,isLoading} = useQuery({
    queryKey:['profit_summary',profitData],
    queryFn:()=>getProfitSummary(
              dayjs(profitData?.startDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(profitData.startDate)?.format('YYYY-MM-DD'):undefined,
              dayjs(profitData.endDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(profitData.endDate)?.format('YYYY-MM-DD'):undefined,
              profitData.store,
              profitData.branch,
        )
  })
    return (
     <>
      <KpiCardContainer
       title="Gross Profit"
       cardActionButton={
        <Tooltip title="See in details">
        <IconButton
        onClick={()=>setOpenProfit(true)}
        >
           <OpenInNewIcon fontSize="small"/>
         </IconButton>
        </Tooltip>
       }
      >
    <Box sx={{p:1,}}>
      <Box sx={{p:1,display:'flex',alignItems:'center',gap:1,flexDirection:'column'}}>
      <Stack spacing={1}>
       <Typography sx={{alignSelf:'center'}}>
            Total Revenue
        </Typography>
        <Typography  variant="h5" sx={{color:theme.palette.primary.main}}>
            {
            isLoading ? <Skeleton/> : formatToBirr(profitSummary?.revenue)
            }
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
            {
              isLoading ? <Skeleton/> : formatToBirr(profitSummary?.cost)
            }
        </Typography>
       </Stack>
       </Box>
       <Divider/>
       <Box sx={{p:1,display:'flex',alignItems:'center',gap:1,flexDirection:'column'}}>
       <Stack spacing={1}>
       <Typography sx={{alignSelf:'center'}}>
            Total Profit
        </Typography>
        <Typography  variant="h5" sx={{color:theme.palette.primary.main}}>
            {
              isLoading ? <Skeleton/> : formatToBirr(profitSummary?.profit)
            }
        </Typography>
       </Stack>
       </Box>
     </Box>
      </KpiCardContainer>
      {
        <PreviewDialog
        previewOpen={openProfit}
        handlePreviewClose={()=>setOpenProfit(false)}
        >
          <ProfitTable closeModal={()=>setOpenProfit(false)} branch={profitData.branch} startDate={profitData.startDate} endDate={profitData.endDate}/>
        </PreviewDialog>
           }
     </>
    )
}