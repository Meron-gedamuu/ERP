import { Box, Paper, useTheme } from "@mui/material";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import CategoryIcon from '@mui/icons-material/Category';
import InventoryIcon from '@mui/icons-material/Inventory';
export default function InventoryInfo(){
const theme = useTheme()
    return(
        <>
        {/* <Grid container spacing={2}>
         <Grid item xs={12} sm={8}>
            <Paper>
                dsdsd
            </Paper>
         </Grid>
         <Grid item xs={12} sm={4}>
            <Grid container spacing={1}>
             <Grid item xs={12} sm={6}>
             <InventoryKpi
            kpiTitle="Total in"
            icon={<ArrowDownwardIcon fontSize="large" color="primary"/>}
            value={69}
            />
             </Grid>
             <Grid item xs={12} sm={6}>
             <InventoryKpi
            kpiTitle="Total out"
            icon={<ArrowUpwardIcon fontSize="large" color="primary"/>}
            value={69}
            />
             </Grid>
            </Grid>
            <Grid container spacing={1} sx={{mt:1}}>
             <Grid item xs={12} sm={6}>
             <InventoryKpi
            kpiTitle=" Categories"
            icon={<CategoryIcon fontSize="large" color="primary"/>}
            value={69}
            />
             </Grid>
             <Grid item xs={12} sm={6}>
             <InventoryKpi
            kpiTitle=" Items"
            icon={<InventoryIcon fontSize="large" color="primary"/>}
            value={69}
            />
             </Grid>
            </Grid>
         </Grid>
        </Grid> */}
       
       <Grid item xs={12} sm={8}>
                <Grid container spacing={2}>
                <Grid item xs={12} sm={3}>
                <Card sx={{ maxWidth:150,borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
      <CardContent>
        <Typography sx={{ mb: 1.5 }} color="text.secondary">
           Categories
        </Typography>
        <Typography variant="h5" component="div" fontWeight={'bolder'}>
          77
        </Typography>
      </CardContent>
    </Card>
      
      
                </Grid>
                <Grid item xs={12} sm={3}>
                <Card sx={{ maxWidth:150,borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
      <CardContent>
        <Typography sx={{ mb: 1.5 }} color="text.secondary">
           Items
        </Typography>
        <Typography variant="h5" component="div" fontWeight={'bolder'}>
          77
        </Typography>
      </CardContent>
    </Card>
      
      
                </Grid>
            
                <Grid item xs={12} sm={3}>
                <Card sx={{ maxWidth:150,borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
      <CardContent>
        <Typography sx={{ mb: 1.5 }} color="text.secondary">
          Total  In
        </Typography>
        <Typography variant="h5" component="div" fontWeight={'bolder'}>
          56
        </Typography>
      </CardContent>
    </Card>
                </Grid>
            
            
                <Grid item xs={12} sm={3}>
                <Card sx={{ maxWidth:150,borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
      <CardContent>
        <Typography sx={{ mb: 1.5 }} color="text.secondary">
          Total  Out
        </Typography>
        <Typography variant="h5" component="div" fontWeight={'bolder'}>
          30
        </Typography>
      </CardContent>
    </Card>
        </Grid>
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