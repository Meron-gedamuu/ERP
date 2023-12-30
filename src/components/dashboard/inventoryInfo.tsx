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
                {/* <Grid item xs={12} sm={4}>
                <Card sx={{borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
      <NavLink
      to={'/items?activeTab=category'}
      style={({ }) => {
        return {
          color: "black",
          textDecoration:'none'
        };
      }}
      >
        <Tooltip title="Active/Total">
        <CardContent>
        <Typography sx={{ mb: 1.5 }} color="text.secondary">
           Categories
        </Typography>
        <Typography variant="h5" component="div" fontWeight={'bolder'}>
          {
          loading?
          <Skeleton animation="wave"/>
          :
          `${data?.active_catagories||0}/${data?.active_catagories||0 + data?.not_active_catagories||0}`
          }

        </Typography>
      </CardContent>
        </Tooltip>
     </NavLink>
    </Card>
      
      
                </Grid> */}
                {/* <Grid item xs={12} sm={4}>
                <Card sx={{borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
     <NavLink
      to={'/items?activeTab=generalInfo'}
      style={({ }) => {
        return {
          color: "black",
          textDecoration:'none'
        };
      }}
      >
     
   <Tooltip title="Active/Total">
   <CardContent>
        <Typography sx={{ mb: 1.5 }} color="text.secondary">
           Items
        </Typography>
        <Typography variant="h5" component="div" fontWeight={'bolder'}>
          {
          loading?
          <Skeleton animation="wave"/>
          :
          `${data?.active_items||0}/${data?.active_items||0 + data?.not_active_items||0}`
          }
        </Typography>
      </CardContent>
   </Tooltip>
     </NavLink>
    </Card>
      
      
                </Grid> */}
                <Grid item xs={12} sm={6}>
              <CustomCard
              title="Item Details"
              loading={loading}
              activeItems={data?.active_items}
              inActiveItems={data?.not_active_items}
              minStockItems={data?.article_in_min||0}
              categories={data?.active_catagories||0}
              />
            </Grid>
                <Grid item xs={12} sm={4}>
              <Card sx={{borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
                 <Tooltip title="Quantity/Amount">
                 <CardContent>
                    <Typography sx={{ mb: 1.5 }} color="text.secondary">
                      Total  In
                    </Typography>
                    <Typography variant="h5" component="div" fontWeight={'bolder'}>
                     {
                      loading?
                      <Skeleton animation="wave"/>
                      :
                      `${
                        data?.total_in?.quantity||0}/${formatNumbers(data?.total_in?.value||0)}
                      `

                     }
                    </Typography>
                  </CardContent>
                 </Tooltip>
                </Card>
              
                </Grid>
            
            
                <Grid item xs={12} sm={4}>
                  <Card sx={{borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
                <Tooltip title="Quantity/Amount">
                <CardContent>
                    <Typography sx={{ mb: 1.5 }} color="text.secondary">
                      Total  Out
                    </Typography>
                    <Typography variant="h5" component="div" fontWeight={'bolder'}>
                     {
                      loading?
                      <Skeleton animation="wave"/>
                      :
                      `${
                        data?.total_out?.quantity||0}/${formatNumbers(data?.total_out?.value||0)}`
                     }
                    </Typography>
                   
                  </CardContent>
                </Tooltip>
                </Card>
                {/* )
              } */}
        </Grid>
        <Grid item xs={12} sm={4}>
              {/* {
                data?.total_out.quantity&&( */}
                  <Card sx={{borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
                  <Tooltip title="Total Quantity/Worth">
                  <CardContent>
                    <Typography sx={{ mb: 1.5 }} color="text.secondary">
                     Total Inventory Value
                    </Typography>
                    <Typography variant="h5" component="div" fontWeight={'bolder'}>
                     {
                      loading?
                      <Skeleton animation="wave"/>
                      :
                      `${
                        data?.total_quantity||0}/${formatNumbers(Math.abs(data?.totl_price||0))}
                      `

                     }
                    </Typography>
                   
                  </CardContent>
                  </Tooltip>
                </Card>
                {/* )
              } */}
        </Grid>
        <Grid item xs={12} sm={4}>
              {/* {
                data?.total_out.quantity&&( */}
                  <Card sx={{borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
                  
                 {/* <NavLink
                  style={({ }) => {
                    return {
                      color: "black",
                      textDecoration:'none'
                    };
                  }}
                 to={'/stockReports?type=minStockLevel'}
                 > */}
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
                 {/* </NavLink> */}
                </Card>
                {/* )
              } */}
        </Grid>
        {/* <Grid item xs={12} sm={4}>
              
                  <Card sx={{borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
                 <NavLink
                  style={({ }) => {
                    return {
                      color: "black",
                      textDecoration:'none'
                    };
                  }}
                 to={'/stockReports?type=minStockLevel'}
                 >
                 <CardContent>
                    <Typography sx={{ mb: 1.5 }} color="text.secondary">
                     Items Bellow  Min Stock Level
                    </Typography>
                    <Typography variant="h5" component="div" fontWeight={'bolder'}>
                     {
                      loading?
                      <Skeleton animation="wave"/>
                      :
                      `${
                        data?.article_in_min||0}
                      `
                     }
                    </Typography>
                   
                  </CardContent>
                 </NavLink>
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
  title:string
  loading:boolean
  activeItems:number
  inActiveItems:number
  categories:number
  minStockItems:number
}
function CustomCard(props:CardProps){
  const {activeItems,inActiveItems,categories,minStockItems,title,loading} = props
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
        {title}
      </Typography>
    </Box>
   <Box sx={{border:'1px solid #EFEFEF',p:1}}>
   <Grid container spacing={1} alignItems={'center'}>
      <Grid item xs={6}>
      <Stack spacing={1} sx={{}}>
     <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
     <Typography fontWeight={'normal'} color={'error'}  sx={{fontSize:'1.1rem'}}>
          Low Stock Items
        </Typography>
        <Typography variant="h6">
          {
            loading?
            <Skeleton/>:minStockItems

          }
        </Typography>
      </Box>
      <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <Typography  sx={{fontSize:'1.1rem'}}>
          Categories
        </Typography>
        <Typography variant="h6">
          {
            loading?<Skeleton/>:categories
          }
        </Typography>
      </Box>
      <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
      <Typography sx={{fontSize:'1.1rem',}} >
          All Items
        </Typography>
        <Typography variant="h6">
          {
            loading?<Skeleton/>:activeItems
          }
        </Typography>
      </Box>
     </Stack>
      </Grid>
      {/* <Divider flexItem orientation="vertical"/> */}
      <Grid item xs={6}>
     
    <PieChart slotProps={{legend:{hidden:true}}} series={[{ data, innerRadius: 35,outerRadius:55}]} {...size} >
      <PieCenterLabel>
        {
          loading?<Skeleton/>:`${(activeItems/(activeItems+inActiveItems))*100}%`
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