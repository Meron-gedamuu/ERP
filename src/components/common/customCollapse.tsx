import { Box, Collapse, Grid, IconButton, Stack, Typography } from "@mui/material";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { useState } from "react";
interface ICustomeCollapseProps {
    title:string;
    children:React.ReactNode;
    defaultOpen:boolean
}
export default function CustomCollapse(props:ICustomeCollapseProps){
    const {title,children,defaultOpen} = props
    const [open,setOpen] = useState(defaultOpen)
    return (
        <Box
            sx={{
            p:1,
            display:'flex',
            flexDirection:'column',
            gap:1,
            ml:2
            }}
             >
              <Stack
              direction={'row'}
              alignItems={'center'}
              justifyContent={'space-between'}
              sx={{
              width:350
              }}
              >
               <Typography variant='body1'>
                 {
                    title
                 }
               </Typography>
               <IconButton
             aria-label="expand row"
             // size="small"
             onClick={() => setOpen(!open)}
           >
             {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
           </IconButton>
              </Stack>
              <Collapse in={open} timeout="auto" unmountOnExit>
                <Grid
                   container
                   spacing={1}
                   >
                   <Grid
                   item
                   xs={12}
                   sm={8}
                   >
                   {
                    children
                   }
                   </Grid>
                   </Grid>
              </Collapse>
         </Box>
          
    )
}