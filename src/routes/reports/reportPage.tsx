import { Box, Collapse, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Paper, Popover, Stack, Typography, useTheme } from "@mui/material"
import { useNavigate, useParams } from "react-router-dom"
import {groupedReport, reportTypes} from './reportTypeLists'
import CloseIcon from '@mui/icons-material/Close'
import MenuIcon from '@mui/icons-material/Menu';
import { useContext, useState } from "react"
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { DrawerHeader, drawerStateContext, drawerWidth } from "../root";
import React from "react";
export default function ReportPage(){
    const {reportType} = useParams()
    const report = reportTypes?.find((report)=>report.reportPath === `/${reportType}`)
    const navigate = useNavigate()
    const [expandReport,setExpandReport] = useState('')
    const theme = useTheme();
    const handleOpen = (item:string)=>{
      setExpandReport(item)
    }
    const [openReport,setOpenReport] = useState(false)
    const {open:navDrawerOpened} = useContext(drawerStateContext)
    return (
       <Box
       sx={{
        py:1,
        px:.5,
        background:'#ebedef',
        height:'calc(100vh - 65px)',
       }}
       >
     <Paper
     sx={{
      p:1,
      display:'flex',
      alignItems:'center',
      justifyContent:'space-between',
      // position:'fixed',
      // width:'95.3%'
     }}
     > 
     <Typography
        //  variant="h6"
         >
            {report?.name}
        </Typography>
        <Stack
        direction={'row'}
        >
        <IconButton
        onClick={()=>setOpenReport(true)}
        size="small"
        >
        <MenuIcon fontSize="small"/>
        </IconButton>
        <IconButton
        onClick={()=>navigate('/reports')}
        size="small"
        >
            <CloseIcon color="error" fontSize="small"/>
        </IconButton>
        </Stack>
     </Paper>
      <Box
      sx={{
        position:'fixed',
        top:128,
        width:`calc(100vw - ${navDrawerOpened ? drawerWidth : 49}px)`,
        height:'calc(100vh - 138px)',
        overflowY:'auto'
      }}
      >
      {
        report?.reportUi()
      }
      </Box>
        <>
        <Drawer
        anchor='right'
        open={openReport}
        onClose={()=>setOpenReport(false)}
        keepMounted
        PaperProps={{
          sx:{
            minWidth:380,
            p:1,
          }
        }}
    >
        <DrawerHeader/>

     <Stack
     spacing={1}
     >
     <Stack
       direction={'row'}
       alignItems={'center'}
       justifyContent={'space-between'}
       >
        <Typography>
          Reports
        </Typography>
        <IconButton
        size="small"
        onClick={()=>{
          setOpenReport(false);
          setExpandReport('');
        }}
        >
          <CloseIcon 
          color="error"
          fontSize="small"
          />
        </IconButton>
        
       </Stack>
       <Divider/>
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
        groupedReport?.map((rep:any)=>(
          <React.Fragment
             key={rep?.reportDescription}
          >
            <ListItemButton
            onClick={()=>handleOpen(expandReport === rep?.type ? '' : rep?.type)}
            >
          <ListItemIcon>
            <FolderOutlinedIcon
            color={rep?.type === report?.type ? 'primary' : 'inherit'}
            />
          </ListItemIcon>
          <ListItemText
            primary={rep?.type}
            primaryTypographyProps={{
              color:rep?.type === report?.type ? theme.palette.primary.main : '',
              fontSize:14,
            }}
          />
           {expandReport === rep?.type ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small"/>}
        </ListItemButton>
        <Collapse in={expandReport===rep?.type} timeout="auto" unmountOnExit>
            <List
            sx={{
              marginLeft:2,
            }}
            >
             {
               rep?.reports?.map((r:any)=>(
                 <ListItemButton
                 key={r?.name}
                 onClick={()=>{
                  navigate(`/reports${r?.reportPath}`)
                  setOpenReport(false);
                 }}
                 >
                   <ListItemText 
                   primary={r?.name}
                   primaryTypographyProps={{
                    fontSize:14,
                    color:r?.name === report?.name ? theme.palette.primary.main : ''
                  }}
                   />
                 </ListItemButton>
               ))
             }
            </List>
           </Collapse>

          </React.Fragment>
        ))
       }

       </List>
     </Stack>
       </Drawer>   
            </>
            </Box>
    )
    // return (
    //   <Box
    //   sx={{
    //     display:'flex',
    //     flexDirection:'column',
    //     backgroundColor:'#ebedef',
    //   }}
    //   >
    //   <Box
    //     sx={{
    //       display:'flex',
    //       flexDirection:'column',
    //       height:`calc(100vh - 65px)`,
    //       overflowY:'auto',
    //       gap:1,
    //     }}
    //   >
    //   <Paper
    //  sx={{
    //   p:1,
    //   display:'flex',
    //   alignItems:'center',
    //   justifyContent:'space-between',
    //   mx:1
    //   // position:'fixed',
    //   // width:'95.3%'
    //  }}
    //  >
    //  <Typography
    //     //  variant="h6"
    //      >
    //         {report?.name}
    //     </Typography>
    //     <Stack
    //     direction={'row'}
    //     >
    //     <IconButton
    //     onClick={()=>setOpenReport(true)}
    //     size="small"
    //     >
    //     <MenuIcon fontSize="small"/>
    //     </IconButton>
    //     <IconButton
    //     onClick={()=>navigate('/reports')}
    //     size="small"
    //     >
    //         <CloseIcon color="error" fontSize="small"/>
    //     </IconButton>
    //     </Stack>
    //  </Paper>
    //    <Box
    //     sx={{
    //       mx:1,
    //     }}
    //    >
    //    {
    //   report?.reportUi()
    //  }
    //    </Box>
    //   </Box>
    //   <>
    //     <Drawer
    //     anchor='right'
    //     open={openReport}
    //     onClose={()=>setOpenReport(false)}
    //     keepMounted
    //     PaperProps={{
    //       sx:{
    //         minWidth:380,
    //         p:1,
    //       }
    //     }}
    // >
    //     <DrawerHeader/>

    //  <Stack
    //  spacing={1}
    //  >
    //  <Stack
    //    direction={'row'}
    //    alignItems={'center'}
    //    justifyContent={'space-between'}
    //    >
    //     <Typography>
    //       Reports
    //     </Typography>
    //     <IconButton
    //     size="small"
    //     onClick={()=>{
    //       setOpenReport(false);
    //       setExpandReport('');
    //     }}
    //     >
    //       <CloseIcon 
    //       color="error"
    //       fontSize="small"
    //       />
    //     </IconButton>
        
    //    </Stack>
    //    <Divider/>
    //    <List
    //    sx={{
    //     '& .MuiListItemIcon-root': {
    //       minWidth: 0,
    //       marginRight:1,
    //     },
    //     '& .MuiListItemButton-root': {
    //         fontSize:12,
    //     },
    //    }}
    //    >
    //    {
    //     groupedReport?.map((rep:any)=>(
    //       <React.Fragment
    //          key={rep?.reportDescription}
    //       >
    //         <ListItemButton
    //         onClick={()=>handleOpen(expandReport === rep?.type ? '' : rep?.type)}
    //         >
    //       <ListItemIcon>
    //         <FolderOutlinedIcon
    //         color={rep?.type === report?.type ? 'primary' : 'inherit'}
    //         />
    //       </ListItemIcon>
    //       <ListItemText
    //         primary={rep?.type}
    //         primaryTypographyProps={{
    //           color:rep?.type === report?.type ? theme.palette.primary.main : '',
    //           fontSize:14,
    //         }}
    //       />
    //        {expandReport === rep?.type ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small"/>}
    //     </ListItemButton>
    //     <Collapse in={expandReport===rep?.type} timeout="auto" unmountOnExit>
    //         <List
    //         sx={{
    //           marginLeft:2,
    //         }}
    //         >
    //          {
    //            rep?.reports?.map((r:any)=>(
    //              <ListItemButton
    //              key={r?.name}
    //              onClick={()=>{
    //               navigate(`/reports${r?.reportPath}`)
    //               setOpenReport(false);
    //              }}
    //              >
    //                <ListItemText 
    //                primary={r?.name}
    //                primaryTypographyProps={{
    //                 fontSize:14,
    //                 color:r?.name === report?.name ? theme.palette.primary.main : ''
    //               }}
    //                />
    //              </ListItemButton>
    //            ))
    //          }
    //         </List>
    //        </Collapse>

    //       </React.Fragment>
    //     ))
    //    }

    //    </List>
    //  </Stack>
    //    </Drawer>   
    //         </>
    //   </Box>
    // )
}
