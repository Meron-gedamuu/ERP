import { Box, Button, Grid, List, ListItemButton, ListItemText, Paper, Stack, Typography } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close'
import {useNavigate } from "react-router-dom";
import settingElements from "../../Utils/settingElements";
export default function Index(){
  const navigate = useNavigate();
    return (
  <>
     <Stack
     sx={{
      p:1,
      backgroundColor:'white',
      height:80,
   }}
   spacing={1}
     >
      <div/>
      <Stack
     direction={'row'}
     alignItems={'center'}
     justifyContent={'space-between'}
     flexWrap={'wrap'}     
     >
     <h3>
        All Settings
     </h3>
     <Button
     size="small"
     variant="outlined"
     color="inherit"
     endIcon={<CloseIcon fontSize="small" color="error"/>}
     onClick={()=>navigate(-1)}
     >
      Close Settings
     </Button>
     </Stack>
     </Stack>
    <Box
    sx={{
      m:2,
    }}
    >
    <Grid
   container
   spacing={2}
   >
    {
      settingElements?.map((setting)=>(
        <Grid
   item
   xs={12}
   sm={3}
   >
    <Paper
    sx={{
      height:350,
      display:'flex',
      flexDirection:'column',
      gap:1,
      p:1,
      overflow:'auto'
    }}
    >
      <Typography
          variant="h6"
          >
           {
            setting?.description
           }
          </Typography> 
          <List
            sx={{
              marginLeft:2,
            }}
            >
             {
               setting?.children?.map((s)=>(
                 <ListItemButton
                 key={s?.label}
                onClick={()=>navigate(`/settings/${setting?.description}/${s?.path}`)}
                >
                   <ListItemText 
                   primary={s?.label}
                   primaryTypographyProps={{
                    fontSize:14,
                  }}
                   />
                 </ListItemButton>
               ))
             }
            </List>
    </Paper>
   </Grid>
      ))
    }
   </Grid>
    </Box>
  </>
    )
}