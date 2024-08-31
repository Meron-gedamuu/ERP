import { Box, Divider, Drawer, IconButton, Stack, Typography } from "@mui/material"
import { useNavigate, useParams } from "react-router-dom"
import {reportTypes} from './reportTypeLists'
import CloseIcon from '@mui/icons-material/Close'
import MenuIcon from '@mui/icons-material/Menu';
import { useRef, useState } from "react"
export default function ReportPage(){
    const {reportType} = useParams()
    const report = reportTypes?.find((report)=>report.reportPath === `/${reportType}`)
    const navigate = useNavigate()
    const [openReports,setOpenReports] = useState(false)
    const containerRef = useRef(null)
    return (
      <div
      id="reportContainer"
      style={{
        background:'#ebedef'
      }}
      >
       <Stack
       sx={{
        p:1,
       }}
        ref={containerRef}
       >
      <Stack
      direction={'row'}
      alignItems={'center'}
      justifyContent={'space-between'}
      sx={{
        background:'white',
        p:1,
      }}
      >
       <Stack
       direction={'row'}
       alignItems={'center'}
       spacing={1}
       >
        <IconButton
        onClick={()=>setOpenReports(true)}
        >
            <MenuIcon/>
        </IconButton>
        <Typography
         variant="h6"
         >
            {report?.name}
        </Typography>
       </Stack>
        <IconButton
        onClick={()=>navigate(-1)}
        >
            <CloseIcon color="error"/>
        </IconButton>
      </Stack>
      <Divider/>
      <Box>
      {
        report?.reportUi()
      }
      </Box>
       </Stack>
       {
        containerRef.current && (
            <>
            {
                /*
                  <Drawer
        anchor='left'
        open={openReports}
        onClose={()=>setOpenReports(false)}
        container={containerRef.current}
        keepMounted
    >
     <Stack
     spacing={1}
     >
     {
        reportTypes?.map((reportType)=>(
            <Typography>
                {
                    reportType.name
                }
            </Typography>
        ))
     }
     </Stack>
    </Drawer>
                */
            }
            </>
        )
       }
      </div>
    )
}
