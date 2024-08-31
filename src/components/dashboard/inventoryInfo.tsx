import { Box, Divider, Stack, useTheme } from "@mui/material";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Skeleton from '@mui/material/Skeleton';
import ArrowCircleUpOutlinedIcon from '@mui/icons-material/ArrowCircleUpOutlined';
import ArrowCircleDownOutlinedIcon from '@mui/icons-material/ArrowCircleDownOutlined';
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined';
import StoreOutlinedIcon from '@mui/icons-material/StoreOutlined';
import { NavLink } from "react-router-dom";
interface InventoryInfoProps {
  inventorySummaryData:any,
  totalInventoryData:any,
  summaryLoading:boolean,
  totalLoading:boolean,
  activeStore:string,
}
export default function InventoryInfo(props:InventoryInfoProps){
const {inventorySummaryData,totalInventoryData,summaryLoading,totalLoading,activeStore} = props
    return(
        <>   
       <Grid 
       container
       spacing={1} 
       >
        <Grid 
          item 
          xs={12} 
          md={8.5}
          >
              <InventoryMovmentCard
              summaryLoading={summaryLoading}
              totalLoading={totalLoading}
              totalIn={inventorySummaryData?.total_in?.quantity||0}
              totalOut={inventorySummaryData?.total_out?.quantity||0}
              stockInHand={ totalInventoryData?.total_quantity||0}
              totalWorth={totalInventoryData?.totl_price||0}
              />
            </Grid>   
                <Grid
                 item 
                 xs={12} 
                 md={3.5}
                 >
              <ItemDetailCard
              loading={summaryLoading}
              activeItems={inventorySummaryData?.active_items||0}
              inActiveItems={inventorySummaryData?.not_active_items||0}
              minStockItems={inventorySummaryData?.article_in_min||0}
              categories={inventorySummaryData?.active_catagories||0}
              activeStore={activeStore}
              />
            </Grid>
              </Grid>
            
        </>
    )
}

interface CardProps {
  loading:boolean
  activeItems:number
  inActiveItems:number
  categories:number
  minStockItems:number,
  activeStore:string
}
function ItemDetailCard(props:CardProps){
  const {activeItems,activeStore,categories,minStockItems,loading} = props
  return (
      <Box
    sx={{
      p:1,
      display:'flex',
      flexDirection:'column',
      width:'100%'
    }}
    >
    <Box 
    sx={{
      p:1,background:'#f9f9fb',
      borderTopLeftRadius:'12px',
      borderTopRightRadius:'8px'
      }}>
      <Typography sx={{fontSize:'1.3rem'}} >
        {'Item Details'}
      </Typography>
    </Box>
   <Box sx={{border:'1px solid #EFEFEF',p:1}}>
     <NavLink
     to={`/stockReports?type=minStockLevel&store=${activeStore}`}
     style={({})=>
     (
      {
        textDecoration:'none',
        color:'inherit'
       }
     )
    }
     >
     <Box
    sx={{
      display:'flex',
      alignItems:'center',
      justifyContent:'space-between'
    }}
    >
       <Typography sx={{fontSize:'1.1rem',}} color={'error'} >
      Low Stock Items
        </Typography>
        <Typography variant="h6">
          {
            loading?<Skeleton/>:minStockItems
          }
        </Typography>
    </Box>
     </NavLink>
    <Box
    sx={{
      display:'flex',
      alignItems:'center',
      justifyContent:'space-between'
    }}
    >
       <Typography sx={{fontSize:'1.1rem',}}>
      Categories
        </Typography>
        <Typography variant="h6" >
          {
            loading?<Skeleton/>:categories
          }
        </Typography>
    </Box>
    <Box
    sx={{
      display:'flex',
      alignItems:'center',
      justifyContent:'space-between'
    }}
    >
       <Typography sx={{fontSize:'1.1rem',}}>
        All Items
        </Typography>
        <Typography variant="h6" >
          {
            loading?<Skeleton/>:activeItems
          }
        </Typography>
    </Box>
  
   </Box>
    
    </Box>
  )
}
interface InventoryMovementProps {
  totalIn:number
  totalOut:number
  stockInHand:number
  summaryLoading:boolean,
  totalLoading:boolean,
  totalWorth:number,
}
function InventoryMovmentCard(props:InventoryMovementProps){
  const {totalIn,totalOut,stockInHand,totalWorth,summaryLoading,totalLoading} = props
  return (
      <Box
    sx={{
      p:1,
      display:'flex',
      flexDirection:'column'
    }}
    >
    <Box 
    sx={{
      p:1,background:'#f9f9fb',
      borderTopLeftRadius:'12px',
      borderTopRightRadius:'8px'
      }}>
      <Typography sx={{fontSize:'1.3rem'}} >
        Inventory Summary
      </Typography>
    </Box>
   <Box sx={{border:'1px solid #EFEFEF',p:1}}>
    {/* <Stack spacing={1} direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
      
    </Stack> */}
    <Grid
    container
    spacing={1}
    >
      <Grid
      item 
      // sm={6}
      md={3}
      xs={6}
      >
        <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'space-between'}
        >
           <Stack
      spacing={1}
      sx={{p:2,}}
      >
      <Typography variant="h6" textAlign={'center'} sx={{color:'#3CACF9'}}>
        {
        summaryLoading?<Skeleton/>:new Intl.NumberFormat('en-Us',{maximumFractionDigits:2}).format(totalIn)
        }
      </Typography>
      <Box
      sx={{
        display:'flex',
        alignItems:'center',
        gap:.5
      }}
      >
      <ArrowCircleDownOutlinedIcon fontSize="small" sx={{fontSize:'1rem'}}/>
      <Typography variant="body2" >
        
          TOTAL IN
      </Typography>
      </Box>
      </Stack>
      <Divider orientation="vertical" flexItem/>
        </Stack>
      </Grid>
      <Grid
      item 
      // sm={6}
      md={3}
      xs={6}
      >
         <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'space-between'}
        >
        <Stack
      spacing={1}
      sx={{p:2,}}
      >
      <Typography variant="h6" textAlign={'center'} sx={{color:'#FA8B7E'}}>
        {
          summaryLoading?<Skeleton/>:new Intl.NumberFormat('en-Us',{maximumFractionDigits:2}).format(totalOut)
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
        
          TOTAL OUT
      </Typography>
      </Box>
      </Stack>
      <Divider orientation="vertical" flexItem/>
        </Stack>
      </Grid>
      <Grid
      item 
      // sm={6}
      md={3}
      xs={6}
      >
        <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'space-between'}
        >
          <Stack
      spacing={1}
      sx={{p:2,}}
      >
      <Typography variant="h6" textAlign={'center'} sx={{color:'#C39BD3'}}>
        {
          totalLoading?<Skeleton/>:new Intl.NumberFormat('en-Us',{maximumFractionDigits:2}).format(stockInHand)
        }
      </Typography>
      <Box
      sx={{
        display:'flex',
        alignItems:'center',
        gap:.5
      }}
      >
      <StoreOutlinedIcon fontSize="small" sx={{fontSize:'1rem'}}/>
      <Typography variant="body2" >
        
          STOCK IN HAND
      </Typography>
      </Box>
      </Stack>
      <Divider orientation="vertical" flexItem/>
        </Stack>
     </Grid>
     <Grid
      item 
      // sm={6}
      md={3}
      xs={6}
      >
     <Stack
     direction={'row'}
     alignItems={'center'}
     justifyContent={'space-between'}
     >
     <Stack
      spacing={1}
      sx={{p:2,}}
      >
      <Typography variant="h6" textAlign={'center'} sx={{color:'#58D68D'}}>
        {
          totalLoading?<Skeleton/>:new Intl.NumberFormat('en-Us',{maximumFractionDigits:2}).format(totalWorth)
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
        
          INVENTORY WORTH
      </Typography>
      </Box>
      </Stack>
     </Stack>
      
      </Grid>
    </Grid>
   </Box>
    
    </Box>
  )
}