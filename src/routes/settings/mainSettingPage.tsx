import { Box, Collapse, Grid, List, ListItemButton, useTheme, ListItemText, Stack } from "@mui/material";
import { Outlet, useLocation, useParams } from "react-router-dom";
import settingElements from "../../Utils/settingElements";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { useState } from "react";

export default function MainSettingPage(){
    const [expandReport,setExpandReport] = useState('')
    const theme = useTheme();
    const handleOpen = (item:string)=>{
      setExpandReport(item)
    }
   const {preference} = useParams()
   const location = useLocation()
   const activeSetting = settingElements?.find((setting)=>setting?.description === preference)
    return (
    <Stack
    spacing={2}
    sx={{
        mt:3,
        height:'calc(100vh - 73px)',
    }}
    >
    <Grid
    container
    columnSpacing={.2}
    sx={{
        px:1,
        height:'100%'
    }}
    >
    <Grid
    item
    xs={12}
    sm={2.5}
    >
    <Box
    sx={{
        background:'white',
        p:1,
        height:'100%'
    }}
    >
    <List
       sx={{
        '& .MuiListItemIcon-root': {
          minWidth: 0,
          marginRight:1,
        },
        '& .MuiListItemButton-root': {
            fontSize:12,
        },
       }}
       >
       {
        settingElements?.map((setting)=>(
          <>
            <ListItemButton
            onClick={()=>handleOpen(expandReport === setting?.description ? '' : setting?.description)}
            key={setting?.description}
            >
          <ListItemText
            primary={setting?.description}
            primaryTypographyProps={{
              color:setting?.description === activeSetting?.description ? theme.palette.primary.main : '',
              fontSize:14,
            }}
          />
           {expandReport === setting?.description ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small"/>}
        </ListItemButton>
        <Collapse in={expandReport===setting?.description} timeout="auto" unmountOnExit>
            <List
            sx={{
              marginLeft:2,
            }}
            >
             {
               setting?.children?.map((s)=>(
                 <ListItemButton
                 key={s?.label}
                 onClick={()=>{
                //   navigate(`/reports${r?.reportPath}`)
                //   setOpenReport(false);
                 }}
                 selected = {location?.pathname?.includes(s.path)}
                 sx={{
                    '&.Mui-selected':{
                        color:'white',
                        borderRadius:'8px',
                        m:.5,
                        background:theme.palette.primary.main,
                        '& .MuiListItemIcon-root':{
                          color:'white',
                          marginRight:1,
                        },
                        '&:hover':{
                          color:'white',
                          background:theme.palette.primary.main
                         }
                       },
                 }}
                 >
                   <ListItemText 
                   primary={s?.label}
                   primaryTypographyProps={{
                    fontSize:14,
                    // color:r?.name === report?.name ? theme.palette.primary.main : ''
                  }}
                   />
                 </ListItemButton>
               ))
             }
            </List>
           </Collapse>

          </>
        ))
       }

       </List>
    </Box>
    </Grid>
    <Grid
    item
    xs={12}
    sm={9.5}
    >
    <Box
    sx={{
        background:'white',
        p:1,
        height:'100%'
    }}
    >
    <Outlet/>
    </Box>
    </Grid>
    </Grid>
    </Stack>
    )
}