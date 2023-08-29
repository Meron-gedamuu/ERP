import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box'
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import { Grid, useTheme } from '@mui/material';
import CardContent from '@mui/material/CardContent';
// dasboard components
  // date range picker
  // stock movment total in and total out
  // currentyly available stock
  // donghut chart categories
  //product details
     // low stock items
     //all categories
     // all items
     // inactive items
  // Goods reciveng by the range
     // total received 
     // total cost
 // Store issue by the range
    // total issued
    // total cost

export default function Index(){
  const theme = useTheme()
    return(
        <>
          <h2 style={{marginLeft:'16px'}}>
            Dashboard
            </h2>    
           <Box sx={{marginLeft:theme.spacing(6)}}>
            <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                <Card sx={{ maxWidth:275,borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
      <CardContent>
        <Typography sx={{ mb: 1.5 }} color="text.secondary">
          Total Availabe Stock
        </Typography>
        <Typography variant="h5" component="div" fontWeight={'bolder'}>
          77
        </Typography>
      </CardContent>
    </Card>
                </Grid>
            
            
                <Grid item xs={12} sm={4}>
                <Card sx={{ maxWidth:275,borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
      <CardContent>
        <Typography sx={{ mb: 1.5 }} color="text.secondary">
          Total Stock In
        </Typography>
        <Typography variant="h5" component="div" fontWeight={'bolder'}>
          56
        </Typography>
      </CardContent>
    </Card>
                </Grid>
            
            
                <Grid item xs={12} sm={4}>
                <Card sx={{ maxWidth:275,borderRadius:'8px',borderTop:`5px solid ${theme.palette.primary.main}`}}>
      <CardContent>
        <Typography sx={{ mb: 1.5 }} color="text.secondary">
          Total Stock Out
        </Typography>
        <Typography variant="h5" component="div" fontWeight={'bolder'}>
          30
        </Typography>
      </CardContent>
    </Card>
        </Grid>
        </Grid>
            <Grid container spacing={2}>

            </Grid>
           </Box>
        </>
    )
}