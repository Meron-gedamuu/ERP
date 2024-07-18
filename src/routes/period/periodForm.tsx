import { Autocomplete, Button, Checkbox, Divider, FormControlLabel, IconButton, TextField,useTheme } from "@mui/material";
import Box from "@mui/material/Box";
import CloseIcon from '@mui/icons-material/Close'
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import getPeriod from "../../api/period/getPeriod";
import { useEffect, useState } from "react";
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { Dayjs } from 'dayjs';
import savePeriod from "../../api/period/savePeriod";
import dayjs from 'dayjs';
import CustomAlert from "../../components/common/alert";
import updatePeriod from "../../api/period/updatePeriod";
type formProps = {
    closeForm:()=>void,
    allowUpdate:boolean
}
export default function PeriodForm(props:formProps){
    const {closeForm,allowUpdate} = props
    const {data:periods,isLoading} = useQuery({
        queryKey:['period'],
        queryFn:getPeriod
    })
const queryClient = useQueryClient()
const [period,setPeriod] = useState<any>(null)
const [periodInputValue,setPeriodInputValue] = useState('')
const [closed,setClosed] = useState<boolean>(false)
const theme = useTheme()
const [startDate, setStartDate] = useState<Dayjs | null>(null);
const [endDate, setEndDate] = useState<Dayjs | null>(null);
const [description,setDescription] = useState('')
const [notificationSnackbarOpen,setNotificationSnackbarOpen] = useState(false)
const [notificationSeverity,setNotficationSeverity] = useState<'error'|'success'|undefined>()
const handleNotificationSnackbarClose = ()=>{
    setNotificationSnackbarOpen(false)
  }
const periodMutation = useMutation({
    mutationFn:Boolean(period)?updatePeriod:savePeriod,
    //networkMode:'always',
    mutationKey:['savePeriod'],
    onSuccess:()=>{
        setNotficationSeverity('success')
        setStartDate(null)
        setEndDate(null)
        setDescription('')
        queryClient.invalidateQueries({queryKey:['period']})
    },
    onError:()=>{
        setNotficationSeverity('error')
    },
    onSettled:()=>{
        setNotificationSnackbarOpen(true)
    }
})
const handlePeriodSave = ()=>{
let payload:any = {
    start:dayjs(startDate?.add(1,'day')).toISOString(),
    end:dayjs(endDate?.add(1,'day')).toISOString(),
    periodName:description,
    type:'LKUP000000509',
    index:0,
    parent:null
}
if(period) {
 payload.code = period?.code
}
periodMutation.mutate(payload)
}
useEffect(()=>{
if(period){
    setDescription(period?.periodName)
    setStartDate(dayjs(period?.start))
    setEndDate(dayjs(period?.end))
}
},[period])
 return(
    <Box sx={{padding:1,width:400,display:'relative'}}>
       
            <Box sx={{display:'flex',alignItems:'center',gap:3,justifyContent:'space-between'}}>
                <Box>
                <h3 style={{fontWeight:'bold'}}>Period</h3>
                </Box>
                {
                  allowUpdate&&(
                    <Box>
                <Autocomplete
                          options={periods?periods:[]}
                          value={period}
                          sx={{width:250}}
                          onChange={(event: any, newValue: any) => {
                            if(newValue === null) {
                              setDescription('')
                              setStartDate(null)
                              setEndDate(null)
                            }
                            setPeriod(newValue)
                          }}
                          inputValue={periodInputValue}
                          onInputChange={(event, newInputValue) => {
                            setPeriodInputValue(newInputValue);
                          }}
                          renderInput={(params) => <TextField {...params} label="Select Period" />}
                          getOptionLabel={(option:any)=>option?.periodName}
                          renderOption={(props, option, { inputValue })=>{
                            const descriptionMatches = match(option.periodName, inputValue, { insideWords: true });
                            const descriptionParts = parse(option.periodName, descriptionMatches);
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
                </Box>
                  )
                }
               <Box>
               <IconButton onClick={()=>closeForm()}>
                <CloseIcon color='primary'/>
                </IconButton>
               </Box>
                </Box>
                <Divider/>
        <Box sx={{display:"flex",flexDirection:'column',gap:2,mt:3}}>
            <TextField
            id="periodDescription"
            name="period"
            label="Description"
            size="small"
            value={description}
            onChange={(e)=>setDescription(e.target.value)}
            />
            <DatePicker 
            slotProps={{
                textField:{
                    size:'small'
                }
            }}
            value={startDate} onChange={(newValue)=>setStartDate(newValue)} label="Start Date"/>
            <DatePicker
              slotProps={{
                textField:{
                    size:'small'
                }
            }}
            value={endDate} onChange={(newValue)=>setEndDate(newValue)} label="End Date"
          
            />
        </Box>
         {
          period&&(
            <FormControlLabel control={<Checkbox value={closed} onChange={(e)=>setClosed(e.target.checked)} />} label="Close Period" />
          )
         }
                 <Button 
                          fullWidth
                          onClick={handlePeriodSave}
                          disabled={periodMutation.isPending}
                          disableElevation
                         sx={{height:'40px',alignSelf:'flex-end',mt:2}}
                          >
                            Save
                          </Button>
                  {notificationSnackbarOpen&&(
            <CustomAlert
            open = {notificationSnackbarOpen}
            severity={notificationSeverity}
            handleSnackBarClose = {handleNotificationSnackbarClose}
            errorMessage = {periodMutation.error?.message as string}
            />
          )
        }
    </Box>
 )
}