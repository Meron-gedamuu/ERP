import { Box,Typography,Stack,Skeleton,Divider, IconButton, Tooltip,useTheme, Grid } from "@mui/material"
import ArrowCircleUpOutlinedIcon from '@mui/icons-material/ArrowCircleUpOutlined';
import CheckCircleOutlineOutlinedIcon from '@mui/icons-material/CheckCircleOutlineOutlined';
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined';
import CreditScoreOutlinedIcon from '@mui/icons-material/CreditScoreOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import { ReactNode, useState } from "react";
import HourglassEmptyOutlinedIcon from '@mui/icons-material/HourglassEmptyOutlined';
import OrderReport from '../../routes/orders/orderReport';
import PreviewDialog from '../common/previewDialog';
import useMediaQuery from '@mui/material/useMediaQuery'
import KpiCardContainer from "../common/dashboard/kpiCardContainer";
interface OrderInfoProps {
    orderSummary:any,
    loading:boolean,
  }
  export default function OrderInfo(props:OrderInfoProps){
    const theme = useTheme();
    const mediumBreakPoint = useMediaQuery(theme.breakpoints.down('md'))
    const {orderSummary,loading} = props
    const [openDetail,setOpenDetail] = useState(false)
    return (
    //     <Box
    //   sx={{
    //     p:1,
    //     display:'flex',
    //     flexDirection:'column'
    //   }}
    //   >
    //   <Box 
    //   sx={{
    //     p:1,background:'#f9f9fb ',
    //     borderTopLeftRadius:'12px',
    //     borderTopRightRadius:'8px',
    //     alignItems:'center',
    //     display:'flex',
    //     justifyContent:'space-between'
    //     }}>
    //     <Typography sx={{fontSize:'1.3rem'}} >
    //       Order Summary
    //     </Typography>
       
    //   </Box>
    //  <Box sx={{border:'1px solid #EFEFEF',p:1}}>
  
    //      </Box>
    //   </Box>
    <>
     <KpiCardContainer
       title="Order Summary"
      cardActionButton = {
        <Tooltip title="Open Order Report">
        <IconButton
        onClick={()=>setOpenDetail(true)}
        size="small"
       >
        <OpenInNewOutlinedIcon fontSize="small"/>
       </IconButton>
        </Tooltip>
      }
      >
     <Grid 
      container 
      spacing={1}
      alignItems={'center'}
      >
        <Grid
        item 
        xs={12}
        sm={6}
        md={3}
        justifyItems={'center'}
        >
         <Stack
         direction={'row'}
         alignItems={'center'}
         justifyContent={'space-between'}
         
         >
         <Stack
        spacing={1}
        sx={{p:2,}}
        alignItems={'center'}
        >
     
        <Typography variant="h5"  sx={{color:'#3CACF9',}}>
          {
          loading?<Skeleton/>:orderSummary?.order_at_date||0
          }
        </Typography>
        <Box
        sx={{
          display:'flex',
          alignItems:'center',
          gap:.5
        }}
        >
        <ArrowCircleUpOutlinedIcon fontSize="small" sx={{fontSize:'1rem'}}/>
        <Typography variant="body2" >
          
            ORDERS RECEIVED
        </Typography>
        </Box>
        </Stack>
        <Divider orientation="vertical" flexItem/>
         </Stack>
        </Grid>
        <Grid
        item 
        xs={12}
        sm={6}
        md={3}
        >
        <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'space-between'}
        >
        <Stack
        spacing={1}
        sx={{p:2,}}
        alignItems={'center'}
        >
        <Typography variant="h5"  sx={{color:'#FA8B7E',ml:2}}>
          {
            loading?<Skeleton/>:orderSummary?.deliverd_at_date || 0
          }
        </Typography>
        <Box
        sx={{
          display:'flex',
          alignItems:'center',
          gap:.5
        }}
        >
        <CheckCircleOutlineOutlinedIcon fontSize="small" sx={{fontSize:'1rem'}}/>
        <Typography variant="body2" >
          
            ORDERS DELIVERED
        </Typography>
        </Box>
        
        </Stack>
        <Divider orientation="vertical" flexItem/>
        </Stack>
        </Grid>
        <Grid
        item 
        xs={12}
        sm={6}
        md={3}
        >
        <Stack
        justifyContent={'space-between'}
        alignItems={'center'}
        direction={'row'}
        >
           <Stack
        spacing={1}
        sx={{p:2,}}
        alignItems={'center'}
        >
        <Typography variant="h5"  sx={{color:'#FA8B7E',ml:2}}>
          {
            loading?<Skeleton/>:orderSummary?.deliver_at_date || 0
          }
        </Typography>
        <Box
        sx={{
          display:'flex',
          alignItems:'center',
          gap:.5
        }}
        >
        <HourglassEmptyOutlinedIcon fontSize="small" sx={{fontSize:'1rem'}}/>
        <Typography variant="body2" >
          
           DELIVERY EXPECTED
        </Typography>
        </Box>
        
        </Stack>
        <Divider orientation="vertical" flexItem/>
        </Stack>
        </Grid>
        <Grid
        item 
        xs={12}
        sm={6}
        md={3}
        >
          <Stack
          justifyContent={'space-between'}
          alignItems={'center'}
          direction={'row'}
          >
          <Stack
        spacing={1}
        sx={{p:2,}}
        alignItems={'center'}
        >
        <Typography variant="h5"  sx={{color:'#C39BD3',ml:2}}>
          {
            loading?<Skeleton/>:
            new Intl.NumberFormat('en-Us',{maximumFractionDigits:2}).format(orderSummary?.advance_at_date||0)
          }
        </Typography>
        <Box
        sx={{
          display:'flex',
          alignItems:'center',
          gap:.5
        }}
        >
        <CreditScoreOutlinedIcon fontSize="small" sx={{fontSize:'1rem'}}/>
        <Typography variant="body2" >
          
            ADVACNCE COLLECTED
        </Typography>
        </Box>
        </Stack>
        <Divider orientation="vertical" flexItem/>
          </Stack>
        </Grid>
        <Grid
        item 
        xs={12}
        sm={6}
        md={3}
        >
       <Stack
        spacing={1}
        sx={{p:2,}}
        alignItems={'center'}
        >
        <Typography variant="h5"  sx={{color:'#58D68D',ml:2}}>
          {
            loading?<Skeleton/>:
            new Intl.NumberFormat('en-Us',{maximumFractionDigits:2}).format(orderSummary?.settled_amount||0)
          }
        </Typography>
        <Box
        sx={{
          display:'flex',
          alignItems:'center',
          gap:.5
        }}
        >
        <PaidOutlinedIcon fontSize="small" sx={{fontSize:'1rem'}}/>
        <Typography variant="body2" >
          
            REMAINING SETTLED
        </Typography>
        </Box>
        </Stack>
       </Grid>
       
      </Grid>
     </KpiCardContainer>
     <PreviewDialog
        previewOpen={openDetail}
        handlePreviewClose={()=>setOpenDetail(false)}
        >
          <OrderReport
          onClose={()=>setOpenDetail(false)}
          />
        </PreviewDialog>
    </>
    )
  }