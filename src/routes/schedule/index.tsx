import Add from "@mui/icons-material/Add";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import * as React from "react";
import Slide from '@mui/material/Slide';
import { TransitionProps } from '@mui/material/transitions';
import { Dialog } from "@mui/material";
import ScheduleForm from "./scheduleForm";
import ScheduleList from "./scheduleList";
export const Transition = React.forwardRef(function Transition(
   props: TransitionProps & {
     children: React.ReactElement<unknown>;
   },
   ref: React.Ref<unknown>,
 ) {
   return <Slide direction="up" ref={ref} {...props} />;
 });
 
export default function Schedule() {
const [openScheduleForm,setOpenScheduleForm] = React.useState(false)
const handleClickOpen = () => {
   setOpenScheduleForm(true);
 };

 const handleClose = () => {
   setOpenScheduleForm(false);
 };
 return(
   <>
    <Stack spacing={1} sx={{ padding: 1 }}>
       <Paper
         sx={{
         display:'flex',
         alignItems:'center',
         justifyContent:'space-between',
         p:1,
         }}
         >
            <Typography>
      {
         'Production Schedule'
      }
      </Typography>
      <Stack direction={'row'} spacing={1} alignItems={'center'} sx={{ml:4,mt:1}}>
      {/* <Button
         id="bulk-button"
      disabled={!(rowSelectionModel.length > 0)}
      aria-controls={open ? 'bulk-menu' : undefined}
      aria-haspopup="true"
      aria-expanded={open ? 'true' : undefined}
      onClick={handleClick}
      sx={{
         display:'flex',
         alignItems:'center',
         gap:.5,
      }}
      size="small"
      >
         <Typography variant='body2'>
            Bulk Actions
         </Typography>
      <KeyboardArrowDownIcon/>
      </Button> */}
      {/* <Divider flexItem orientation='vertical'/> */}
      {/* <Tooltip title="Show Advanced Filter Options">
      <Button
      onClick={()=>setOpenAdvancedFilter(true)}
      sx={{
         display:'flex',
         alignItems:'center',
         gap:.5,
      
      }}
      size="small"
      >
      <FilterListIcon fontSize='small'/>
         <Typography variant='body2'>
            Search Options
         </Typography>
      </Button>
      </Tooltip> */}
      {/* <Divider flexItem orientation='vertical'/> */}
      
            <Button
            sx={{
            display:'flex',
            alignItems:'center',
            gap:.5
            }}
            size='small'
            onClick={handleClickOpen}
            >
            <Add fontSize='small'/>
            <Typography variant='body2'>
            New Schedule
            </Typography>
            </Button>
         
      </Stack>
      </Paper>
      <ScheduleList/>
    </Stack>
    <Dialog
     open={openScheduleForm}
     TransitionComponent={Transition}
     fullScreen
     onClose={handleClose}
    >
      <ScheduleForm
        handleClose={handleClose}
      />
    </Dialog>
   </>
 )
}