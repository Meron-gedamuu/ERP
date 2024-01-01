import { Box, Divider, IconButton, Paper, Stack, useTheme } from "@mui/material";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Skeleton from '@mui/material/Skeleton';
import { NavLink } from "react-router-dom";
import Tooltip from "@mui/material/Tooltip";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import formatNumbers from "../../Utils/formatNumbers";
import { useState } from "react";
import ProfitTable from "./itemProfitTable";
import PreviewDialog from "../common/previewDialog";
import { PieChart } from '@mui/x-charts/PieChart';
import { useDrawingArea } from '@mui/x-charts/hooks';
import { styled } from '@mui/material/styles';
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
const {data,loading,minstockLoading,profitData} = props
const theme = useTheme()
const smallScreen = useSmallScreen()
const [openProfit,setOpenProfit] = useState(false)
    return(
        <>   
       <Grid container spacing={2} alignItems={'center'} justifyContent={smallScreen?'center':'flex-start'}>
                   
                <Grid item xs={12} sm={6}>
              <ItemDetailCard
              loading={loading}
              activeItems={data?.active_items}
              inActiveItems={data?.not_active_items}
              minStockItems={data?.article_in_min||0}
              categories={data?.active_catagories||0}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <InventoryMovmentCard
              loading={loading}
              totalIn={data?.total_in?.quantity||0}
              totalOut={data?.total_out?.quantity||0}
              stockInHand={ data?.total_quantity||0}

              />
            </Grid>
               
        {/* <Grid item xs={12} sm={4}>
                  <Card sx={{borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>

                 <CardContent
                 sx={{cursor:"pointer"}}
                 onClick={()=>setOpenProfit(true)}
                 >
                    <Typography sx={{ mb: 1.5 }} color="text.secondary">
                     Total Profit
                    </Typography>
                    <Typography variant="h5" component="div" fontWeight={'bolder'}>
                     {
                      loading?
                      <Skeleton animation="wave"/>
                      :
                      `${
                        formatNumbers(data?.profit)||0}
                      `
                     }
                    </Typography>
                   
                  </CardContent>
                
                </Card>
               
        </Grid> */}
        
              </Grid>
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

interface CardProps {
  loading:boolean
  activeItems:number
  inActiveItems:number
  categories:number
  minStockItems:number
}
function ItemDetailCard(props:CardProps){
  const {activeItems,inActiveItems,categories,minStockItems,loading} = props
  const data = [
    { value: activeItems, label: 'Active' },
    { value: inActiveItems, label: 'Inactive' },
    // { value: 15, label: 'C' },
    // { value: 20, label: 'D' },
  ];
  return (
    // <Card>
      <Box
    sx={{
      p:1,
     
      display:'flex',
      flexDirection:'column'
    }}
    >
    <Box 
    sx={{
      // borderBottom:'1px solid black',
      p:1,background:'#f9f9fb',
      borderTopLeftRadius:'12px',
      borderTopRightRadius:'8px'
      }}>
      <Typography sx={{fontSize:'1.3rem'}} >
        {'Item Details'}
      </Typography>
    </Box>
   <Box sx={{border:'1px solid #EFEFEF',p:1}}>
   <Grid container spacing={1} alignItems={'center'}>
      <Grid item xs={8}>
      
       <Grid container justifyContent={'space-between'} spacing={1} columnSpacing={2}>
      <Grid item xs={8}>
      <Typography sx={{fontSize:'1.1rem',}} color={'error'} >
      Low Stock Items
        </Typography>
      </Grid>
      <Grid item xs={4}>
      <Typography variant="h6">
          {
            loading?<Skeleton/>:minStockItems
          }
        </Typography>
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
      {/* <Divider flexItem orientation="vertical"/> */}
      <Grid item xs={4}>
     
    <PieChart slotProps={{legend:{hidden:true}}} series={[{ data, innerRadius: 35,outerRadius:55}]} {...size} >
      <PieCenterLabel>
        {
          loading?<Skeleton width={10} height={10}/>:`${((activeItems/(activeItems+inActiveItems))*100).toFixed(2)}%`
        }
      </PieCenterLabel>
    </PieChart>
    
      </Grid>
    </Grid>
   </Box>
    
    </Box>
    // </Card>
  )
}
interface InventoryMovementProps {
  totalIn:number
  totalOut:number
  stockInHand:number
  loading:boolean
}
function InventoryMovmentCard(props:InventoryMovementProps){
  const {totalIn,totalOut,stockInHand,loading} = props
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
   <Grid container spacing={1} alignItems={'center'}>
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
    </Grid>
   </Box>
    
    </Box>
  )
}