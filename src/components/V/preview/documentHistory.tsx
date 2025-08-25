import { Divider, IconButton, Typography } from "@mui/material";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import CloseIcon from '@mui/icons-material/Close'
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineOppositeContent from '@mui/lab/TimelineOppositeContent';
import TaskIcon from '@mui/icons-material/Task';
import dayjs from "dayjs";
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)
interface HistoryProps {
  close:()=>void,
  data:any,
}
export default function DocumentHistory(props:HistoryProps){
    const {close,data} = props
    return (
      <Box
      sx={{
        display:'flex',
        flexDirection:'column',
        gap:1,
        width:400,
        p:1,
      }}
      >
    <Stack
    direction={'row'}
    alignItems={'center'}
    justifyContent={'space-between'}
    >
    <Typography fontWeight={'bold'}>
        Document History
    </Typography>
    <IconButton
    onClick={close}
    >
        <CloseIcon fontSize="small" color="error"/>
    </IconButton>
    </Stack>
    <Divider/>
    {
        data?.map((history:any,index:number)=>(
            <Timeline
            position="alternate"
            // sx={{alignSelf:'flex-start'}}
            >
        <TimelineItem>
        <TimelineOppositeContent
          sx={{ m: 'auto 0' }}
          align="right"
          variant="body2"
          color="text.secondary"
        >
         
            {
               dayjs.utc(history?.startTimStamp).format('ddd DD MMM YYYY HH:mm:ss')
            }
          
        </TimelineOppositeContent>
        <TimelineSeparator>
          <TimelineDot>
            <TaskIcon/>
          </TimelineDot>
          {
            (index !== data?.length-1)&&(<TimelineConnector />)
          }
        </TimelineSeparator>
        <TimelineContent>
             <Typography fontWeight={'bold'}>
             {history?.user_name}
             </Typography>
             <Stack
              direction={'row'}
              // alignItems={'center'}
              spacing={.5}
             >
             <Typography variant="body2" sx={{textTransform:'capitalize'}}>
             {
                `${history?.ActivitiyDefinition_Desc?.toLowerCase()}`
             }
             </Typography>
               {
                history?.remark && (
                  <Typography variant="body2" color={'primary'} sx={{textTransform:'lowercase'}}>
                  {
                     `${history?.remark||''}`
                  }
                  </Typography>
                )
               }
             </Stack>
             <Typography>
              {
                `${history?.reference} on ${history?.DeviceName||''} @ ${history?.organizationUnitDefnDesc}`
              }
             </Typography>
        </TimelineContent>
      </TimelineItem>
            </Timeline>
        ))
    }
      </Box>
    )
}