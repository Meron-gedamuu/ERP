import { Box, Divider, Stack, useTheme } from "@mui/material";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Skeleton from '@mui/material/Skeleton';
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import { PieChart } from '@mui/x-charts/PieChart';
import { useDrawingArea } from '@mui/x-charts/hooks';
import { styled } from '@mui/material/styles';
import ArrowCircleUpOutlinedIcon from '@mui/icons-material/ArrowCircleUpOutlined';
import ArrowCircleDownOutlinedIcon from '@mui/icons-material/ArrowCircleDownOutlined';
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined';
import StoreOutlinedIcon from '@mui/icons-material/StoreOutlined';
const size = {
  width: 300,
  height: 120,
};
const StyledText = styled('text')(({ theme }) => ({
  fill: theme.palette.text.primary,
  textAnchor: 'middle',
  dominantBaseline: 'central',
  fontSize: 14,
}));
function PieCenterLabel({ children }: { children: React.ReactNode }) {
  const { width, height, left, top } = useDrawingArea();
  return (
    <StyledText x={left + width / 2} y={top + height / 2}>
      {children}
    </StyledText>
  );
}
export default function InventoryInfo(props:any){
const {data,loading} = props
const theme = useTheme()
const smallScreen = useSmallScreen()
    return(
        <>   
       <Grid container spacing={2} alignItems={'center'} justifyContent={smallScreen?'center':'flex-start'}>
       <Grid item xs={12} sm={8}>
              <InventoryMovmentCard
              loading={loading}
              totalIn={data?.total_in?.quantity||0}
              totalOut={data?.total_out?.quantity||0}
              stockInHand={ data?.total_quantity||0}
              totalWorth={data?.totl_price||0}
              />
            </Grid>   
                <Grid item xs={12} sm={4}>
              <ItemDetailCard
              loading={loading}
              activeItems={data?.active_items||0}
              inActiveItems={data?.not_active_items||0}
              minStockItems={data?.article_in_min||0}
              categories={data?.active_catagories||0}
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
  minStockItems:number
}
function ItemDetailCard(props:CardProps){
  const {activeItems,inActiveItems,categories,minStockItems,loading} = props
  const smallScreen = useSmallScreen()
  const data = [
    { value: activeItems, label: 'Active' },
    { value: inActiveItems, label: 'Inactive' },
  ];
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
        {'Item Details'}
      </Typography>
    </Box>
   <Box sx={{border:'1px solid #EFEFEF',p:1}}>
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
   {/* <Grid container spacing={1} alignItems={'center'}>
      <Grid item xs={12} sm={8}>
      
       <Grid container justifyContent={'space-between'} spacing={1} columnSpacing={2}>
      <Grid item xs={8}>
     
      </Grid>
      <Grid item xs={4}>
     
      </Grid>
      </Grid>
      <Grid container justifyContent={'space-between'} spacing={1} columnSpacing={2}>
      <Grid item xs={8}>
      <Typography sx={{fontSize:'1.1rem',}} >
          All Items
        </Typography>
      </Grid>
      <Grid item xs={4}>
      <Typography variant="h6">
          {
            loading?<Skeleton/>:activeItems
          }
        </Typography>
      </Grid>
      </Grid>
      <Grid container justifyContent={'space-between'} spacing={1} columnSpacing={2}>
      <Grid item xs={8}>
      <Typography sx={{fontSize:'1.1rem',}} >
          Categories
        </Typography>
      </Grid>
      <Grid item xs={4}>
      <Typography variant="h6">
          {
            loading?<Skeleton/>:categories
          }
        </Typography>
      </Grid>
      </Grid>
     
      </Grid>
      <Grid item xs={12} sm={4}>
          {
            false&&(
              <PieChart sx={{p:1,}} slotProps={{legend:{hidden:true}}} series={[{ data, innerRadius: 35,outerRadius:55}]} {...size} >
              <PieCenterLabel>
                {
                  loading?<Skeleton width={10} height={10}/>:`${((activeItems/(activeItems+inActiveItems))*100).toFixed(2)}%`
                }
              </PieCenterLabel>
            </PieChart>
            )
          }
      </Grid>
    </Grid> */}
   </Box>
    
    </Box>
    // </Card>
  )
}
interface InventoryMovementProps {
  totalIn:number
  totalOut:number
  stockInHand:number
  loading:boolean,
  totalWorth:number,
}
function InventoryMovmentCard(props:InventoryMovementProps){
  const {totalIn,totalOut,stockInHand,totalWorth,loading} = props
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
    <Stack spacing={1} direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
      <Stack
      spacing={1}
      sx={{p:2,}}
      >
      <Typography variant="h5" textAlign={'center'} sx={{color:'#3CACF9'}}>
        {
        loading?<Skeleton/>:new Intl.NumberFormat('en-Us',{maximumFractionDigits:2}).format(totalIn)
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
      <Stack
      spacing={1}
      sx={{p:2,}}
      >
      <Typography variant="h5" textAlign={'center'} sx={{color:'#FA8B7E'}}>
        {
          loading?<Skeleton/>:new Intl.NumberFormat('en-Us',{maximumFractionDigits:2}).format(totalOut)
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
      <Stack
      spacing={1}
      sx={{p:2,}}
      >
      <Typography variant="h5" textAlign={'center'} sx={{color:'#C39BD3'}}>
        {
          loading?<Skeleton/>:new Intl.NumberFormat('en-Us',{maximumFractionDigits:2}).format(stockInHand)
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
      <Stack
      spacing={1}
      sx={{p:2,}}
      >
      <Typography variant="h5" textAlign={'center'} sx={{color:'#58D68D'}}>
        {
          loading?<Skeleton/>:new Intl.NumberFormat('en-Us',{maximumFractionDigits:2}).format(totalWorth)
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
   {/* <Grid container spacing={1} alignItems={'center'}>
      <Grid item xs={8}>
      
       <Grid container justifyContent={'space-between'} spacing={1} columnSpacing={2}>
      <Grid item xs={8}>
      <Typography sx={{fontSize:'1.1rem',}} >
      Total In
        </Typography>
      </Grid>
      <Grid item xs={4}>
      <Typography variant="h6">
          {
            loading?<Skeleton/>:totalIn
          }
        </Typography>
      </Grid>
      </Grid>
      <Grid container justifyContent={'space-between'} spacing={1} columnSpacing={2}>
      <Grid item xs={8}>
      <Typography sx={{fontSize:'1.1rem',}} >
          Total Out
        </Typography>
      </Grid>
      <Grid item xs={4}>
      <Typography variant="h6">
          {
            loading?<Skeleton/>:totalOut
          }
        </Typography>
      </Grid>
      </Grid>
      <Grid container justifyContent={'space-between'} spacing={1} columnSpacing={2}>
      <Grid item xs={8}>
      <Typography sx={{fontSize:'1.1rem',}} >
          Stock In Hand
        </Typography>
      </Grid>
      <Grid item xs={4}>
      <Typography variant="h6">
          {
            loading?<Skeleton/>:stockInHand
          }
        </Typography>
      </Grid>
      </Grid>
     
      </Grid>
      <Grid item xs={4}>
        <Box
        sx={{
          width: 300,
          height: 120,
        }}
        >

        </Box>
      </Grid>
    </Grid> */}
   </Box>
    
    </Box>
  )
}