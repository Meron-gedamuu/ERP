import Add from "@mui/icons-material/Add";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import * as React from "react";
import Slide from '@mui/material/Slide';
import { TransitionProps } from '@mui/material/transitions';
import { Box, Dialog, Divider, Modal, SelectChangeEvent } from "@mui/material";
import ScheduleForm from "./scheduleForm";
import ScheduleList from "./scheduleList";
import { FilterList } from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import getSchedules from "../../api/schedule/getSchedules";
import dayjs, { Dayjs } from "dayjs";
import ScheduleFilters from "./filterSchedule";
export const Transition = React.forwardRef(function Transition(
   props: TransitionProps & {
     children: React.ReactElement<unknown>;
   },
   ref: React.Ref<unknown>,
 ) {
   return <Slide direction="up" ref={ref} {...props} />;
 });
 interface IScheduleProps {
  showHeader:boolean
 }
export default function Schedule(props:IScheduleProps) {
const {showHeader} = props
const [openScheduleForm,setOpenScheduleForm] = React.useState(false)
const handleClickOpen = () => {
   setOpenScheduleForm(true);
 };
 const handleClose = () => {
   setOpenScheduleForm(false);
 };
const [openFilter,setOpenFilter] = React.useState(false)
const [product,setProduct] = React.useState<any>(null)
const [proudctInputValue,setProductInputValue] = React.useState('')
const [user,setUser] = React.useState<any>(null)
const [userInputValue,setUserInputValue] = React.useState('')
const [customer,setCustomer] = React.useState<any>(null)
const [customerInputValue,setCustomerInputValue] = React.useState('')
const [machine,setMachine] = React.useState<any>(null)
const [machineInputValue,setMachineInputValue] = React.useState('')
const [status,setStatus] = React.useState('')
const [startTime,setStartTime] = React.useState<Dayjs|null>(null)
const [endTime,setEndTime] = React.useState<Dayjs|null>(null)
const handleProductChagne = (newValue:any)=>{
  setProduct(newValue)
}
const handleProductInputChagne = (newValue:string)=>{
  setProductInputValue(newValue)
}
const handleUserChagne = (newValue:any)=>{
  setUser(newValue)
}
const handleUserInputChagne = (newValue:string)=>{
  setUserInputValue(newValue)
}
const handleCustomerChagne = (newValue:any)=>{
  setCustomer(newValue)
}
const handleCustomerInputChagne = (newValue:string)=>{
  setCustomerInputValue(newValue)
}
const handleMachineChagne = (newValue:any)=>{
  setMachine(newValue)
}
const handleMachineInputChagne = (newValue:string)=>{
  setMachineInputValue(newValue)
}
const handleStatusChange = (event:SelectChangeEvent)=>{
  setStatus(event.target.value as string);
}
const handleStartTimeChange = (newValue:Dayjs|null)=>{
  setStartTime(newValue)
}
const handleEndTimeChange = (newValue:Dayjs|null)=>{
  setEndTime(newValue)
}
  const {data:schedules,isFetching:schedulesLoading,refetch:refetchSchedule} = useQuery({
     queryKey:['get_schedules'],
     queryFn:()=>getSchedules({
      article:product?.ArticleCode,
      machineId:machine?.id,
      scheduledBy:user?.usercode,
      customer:customer?.OrganizationCode,
      status:status,
      startTime:startTime ? startTime?.format('YYYY-MM-DD HH:mm:ss.SSS') as string : undefined,
      endTime:endTime ? endTime?.format('YYYY-MM-DD HH:mm:ss.SSS') as string : undefined,
     }),
   })
const handleFilterClick = ()=>{
  //  if(product || machine || user || customer || status || startTime || endTime){
      refetchSchedule();
  //  }
}
 return(
   <>
    <Stack spacing={1} sx={{ padding: 1 }}>
       {
        showHeader && (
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
    
      <Button
      onClick={()=>setOpenFilter(true)}
      sx={{
         display:'flex',
         alignItems:'center',
         gap:.5,
      
      }}
      size="small"
      >
      <FilterList fontSize='small'/>
         <Typography variant='body2'>
            Search Options
         </Typography>
      </Button>
      <Divider flexItem orientation='vertical'/>
      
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
        )
       }
      <ScheduleList
       schedules={schedules}
       schedulesLoading = {schedulesLoading}
      />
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
    <Modal
     open={openFilter}
    >
      <Box
       sx={{
          position: 'absolute',
          left: 100,
          width: '85%',
          bgcolor: 'background.paper',
          p: 2,
          pl:3,
          pr:8,
          display:'flex',
          flexDirection:'column',
          gap:1,
          top:10,
        }}
      >
         <ScheduleFilters
              product = {product}
              productInputValue ={proudctInputValue}
              user = {user}
              userInputValue = {userInputValue}
              customer = {customer}
              customerInputValue = {customerInputValue}
              machine = {machine}
              machineInputValue = {machineInputValue}
              status = {status}
              startTime = {startTime}
              endTime={endTime}
              handleProductChagne = {handleProductChagne}
              handleProductInputChagne = {handleProductInputChagne}
              handleUserChagne = {handleUserChagne}
              handleUserInputChagne = {handleUserInputChagne}
              handleCustomerChagne = {handleCustomerChagne}
              handleCustomerInputChagne = {handleCustomerInputChagne}
              handleMachineChagne = {handleMachineChagne}
              handleMachineInputChagne = {handleMachineInputChagne}
              handleStatusChange = {handleStatusChange}
              handleStartTimeChange = {handleStartTimeChange}
              handleEndTimeChange = {handleEndTimeChange}
              onClose = {()=>setOpenFilter(false)}
              handleFilterClick = {handleFilterClick}
         />
      </Box>
    </Modal>
   </>
 )
}