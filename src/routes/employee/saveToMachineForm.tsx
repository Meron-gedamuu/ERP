import { Close } from "@mui/icons-material";
import { Autocomplete, Box, Button, Divider, IconButton, Stack, TextField, Typography, useTheme } from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import getDevicesByType from "../../api/common/getDevicesByType";
import React from "react";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { DatePicker } from "@mui/x-date-pickers";
import createUserOnMachine from "../../api/hr/createUserOnMachine";
import toast,{Toaster} from 'react-hot-toast'
import { Dayjs } from "dayjs";
interface ISaveToMachineProps {
    onClose:()=>void;
    name:string,
    id:string
}
export default function SaveToMachineForm(props:ISaveToMachineProps){
    const {onClose,name,id} = props
    const theme = useTheme();
    const [attendanceMachine, setAttendanceMachine] = React.useState<any>(null);
    const [attendanceMachineInputValue, setAttendanceMachineInputValue] = React.useState('');
    const [employeeName, setEmployeeName] = React.useState(name || '');
    const [employeeId, setEmployeeId] = React.useState(id || '');
    const [startDate, setStartDate] = React.useState<Dayjs | null>(null);
    const [endDate, setEndDate] = React.useState<Dayjs | null>(null);

    const resetForm = () => {
        setAttendanceMachine(null);
        setAttendanceMachineInputValue('');
        setEmployeeName('');
        setEmployeeId('');
        setStartDate(null);
        setEndDate(null);
    };
     const {data:attendanceMachines,isFetching:machinesLoading} = useQuery({
          queryKey:['get_order_printers'],
          queryFn:()=>getDevicesByType('PREFE000000057'),
        }) 
    const createUserMutation = useMutation({
        mutationFn:createUserOnMachine,
        mutationKey:['create_user_on_machine'],
        onSuccess:()=>{
            toast.success('User Successfuly Created');
            resetForm();
            onClose();
        },
        onError:(error)=>{
            toast.error(error.message)
        }
    })
    const handleUserCreation = ()=>{
        if(createUserMutation.isPending){
            return;
        }
        const payload = {
            name: employeeName,
            userId: employeeId,
            identification: employeeId,
            startDate: startDate?.format('YYYY-MM-DD') as string,
            endDate:endDate?.format('YYYY-MM-DD') as string,
            devices:[{
                name:attendanceMachine?.name as string,
                code:attendanceMachine?.code as string,
            }]
        }
    createUserMutation.mutate(payload)
    }
    return(
       <>
        <Stack
         spacing={1}
         sx={{
            p:1,
         }}
         component={'form'}
         onSubmit={(e)=>{
            e.preventDefault();
            handleUserCreation();
         }}
        >
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
        >
        <Typography>
            Save To Machine
        </Typography>
        <IconButton
          onClick={onClose}
        >
            <Close color="error"/>
        </IconButton>
        </Stack>
        <Divider/>
          <Autocomplete
              options={attendanceMachines||[]}
              value={attendanceMachine}
              onChange={(event: any, newValue: any) => {
              setAttendanceMachine(newValue)
              }}
              inputValue={attendanceMachineInputValue}
              onInputChange={(event, newInputValue) => {
                setAttendanceMachineInputValue(newInputValue);
              }}
              loading={machinesLoading}
              renderInput={(params) => <TextField required {...params} label="Machine" />}
              getOptionLabel={(option:any)=>option?.name}
              renderOption={(props, option, { inputValue })=>{
                const descriptionMatches = match(option.name, inputValue, { insideWords: true });
                const descriptionParts = parse(option.name, descriptionMatches);
                return (
                  
                  <Box component='li' sx={{display:"flex"}} {...props} >
                  <li style={{flexGrow:1}}>
                <div>
                  {descriptionParts?.map((part:any, index:number) => (
                    <span
                      key={index}
                      style={{
                    fontWeight: part.highlight ? 700 : 400,
                    color: part.highlight ? theme.palette.primary.main : 'inherit',
                      }}
                    >
                      {part.text.toUpperCase()}
                    </span>
                  ))}
                </div>
                  </li>
                  </Box>
                  
                );
              }}
              />
         <TextField
            label="Name"
            placeholder="Name of employee that will be displayed on the machine"
            value={employeeName}
            onChange={e => setEmployeeName(e.target.value)}
            required
            />
            <TextField
              label="Id"
              placeholder="Unique identifier for the machine"
              value={employeeId}
              onChange={e => setEmployeeId(e.target.value)}
              required
            />
            <DatePicker
              label="Start Date"
              value={startDate}
              onChange={(newValue)=>setStartDate(newValue)}
              slotProps={{
                textField:{required:true}
              }}
            />
            <DatePicker
              label="End Date"
              value={endDate}
              onChange={(newValue)=>setEndDate(newValue)}
               slotProps={{
                textField:{required:true}
              }}
            />
            <Divider/>
             <Stack
         direction={'row'}
         alignItems={'center'}
         spacing={1}
         sx={{
          alignSelf:'flex-end',
         }}
        >
          <Button
           size='small'
           variant='text'
           color='error'
           onClick={onClose}
          >
            Cancel
          </Button>
          <Divider orientation='vertical' flexItem/>
          <Button
           size='small'
           type='submit'
           disabled={createUserMutation.isPending}
          >
            Save
          </Button>
        </Stack>
        </Stack>
        <Toaster/>
       </>
    )
}