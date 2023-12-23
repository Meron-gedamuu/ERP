import { Box, Paper, useTheme } from "@mui/material";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Skeleton from '@mui/material/Skeleton';
import { NavLink } from "react-router-dom";
import Tooltip from "@mui/material/Tooltip";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import formatNumbers from "../../Utils/formatNumbers";
export default function InventoryInfo(props:any){
  const {data,loading,minstockLoading} = props
const theme = useTheme()
const smallScreen = useSmallScreen()
    return(
        <>   
       <Grid container spacing={2} alignItems={'center'} justifyContent={smallScreen?'center':'flex-start'}>
                <Grid item xs={12} sm={4}>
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
          `${data?.active_catagories}/${data?.active_catagories + data?.not_active_catagories}`
          }

        </Typography>
      </CardContent>
        </Tooltip>
     </NavLink>
    </Card>
      
      
                </Grid>
                <Grid item xs={12} sm={4}>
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
      
      
                </Grid>
            
                <Grid item xs={12} sm={4}>
               {/* { */}
                {/* data?.total_in?.quantity&&( */}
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
                {/* ) */}
               {/* } */}
                </Grid>
            
            
                <Grid item xs={12} sm={4}>
              {/* {
                data?.total_out.quantity&&( */}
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
                        data?.total_quantity||0}/${formatNumbers(Math.abs(data?.totl_price))}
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
                  {/* <Tooltip title="Total Quantity/Worth"> */}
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
                     Total Profit
                    </Typography>
                    <Typography variant="h5" component="div" fontWeight={'bolder'}>
                     {
                      loading?
                      <Skeleton animation="wave"/>
                      :
                      `${
                        formatNumbers(20000)||0}
                      `
                     }
                    </Typography>
                   
                  </CardContent>
                 </NavLink>
                  {/* </Tooltip> */}
                </Card>
                {/* )
              } */}
        </Grid>
        <Grid item xs={12} sm={4}>
              {/* {
                data?.total_out.quantity&&( */}
                  <Card sx={{borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
                  {/* <Tooltip title="Total Quantity/Worth"> */}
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
                  {/* </Tooltip> */}
                </Card>
                {/* )
              } */}
        </Grid>
              </Grid>
        </>
    )
}
interface kpiProps {
kpiTitle:string;
value:number;
icon:React.ReactNode
}
function InventoryKpi(props:kpiProps){
const {kpiTitle,value,icon} = props
    return(
        <>
        <Box
        sx={{
            background:'white',
            p:1,
            width:120,
            display:'flex',
            justifyContent:'center',
            alignItems:'center',
            flexDirection:'column',
            borderRadius:'20px'
        }}
        >
         {icon}
          <Typography>
            {kpiTitle}
          </Typography>
          <Typography variant="h6">
             {value}
          </Typography>
        </Box>
        </>
    )
}