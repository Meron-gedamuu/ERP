
import { Box, Button, Divider, FormControl, Grid,MenuItem,  IconButton, Paper, Stack, Typography, InputLabel, Modal, Autocomplete, TextField, useTheme } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { GridColDef, GridToolbar } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../../components/common/styledDataGrid";
import { Close, FilterList } from "@mui/icons-material";
import { useContext, useState } from "react";
import dateCriteria from "../../../Utils/dateCriteria";
import { DatePicker } from "@mui/x-date-pickers";
import Select,{SelectChangeEvent} from '@mui/material/Select'
import useDate from "../../../Utils/useDate";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { BranchContext } from "../../../components/context/branchContext";
import getUsersForDb from "../../../api/User/getUsersForDB";
import getDevicesByType from "../../../api/device/getDevicesByType";
import dayjs from "dayjs";
import getAttendaceAnalysis from "../../../api/hr/attendance/getAttendanceAnalysis";
import formatMinutes from "../../../Utils/formatMinutes";
const columns: GridColDef[] = [
  { field: 'personCode', headerName: 'Code', flex: .5 },
    { field: 'fullName', headerName: 'Employee', flex: 1 },
    { field: 'date', headerName: 'Date', flex: 1,
        valueGetter:(value)=>{
            return new Date(value)},
        valueFormatter:(value)=>{
            return new Date(value).toUTCString();}
     },
    { field: 'sessionName', headerName: 'Session', flex: 1 },
    { field: 'firstIn', headerName: 'In Time', flex: .5,
      valueGetter:(value)=>{
        const firstIn = new Date(value)
        console.log(firstIn)  
        return firstIn instanceof Date && !isNaN(firstIn.getTime()) ? firstIn.toTimeString() : value
      },
     },
    { field: 'inStatus', headerName: 'In Status', flex: .5 },
    { field: 'lastOut', headerName: 'Out Time', flex: .5,
     valueGetter:(value)=>{
        const lastOut = new Date(value)
        return lastOut instanceof Date && !isNaN(lastOut.getTime()) ? lastOut.toTimeString() : value
      },
     },
    { field: 'outStatus', headerName: 'Out Status', flex: .5},  
    { field: 'lateInMinutes', headerName: 'Late Minutes', flex: .5,type:'number'},  
    { field: 'earlyOutMinutes', headerName: 'Early Out Minutes', flex: .5,type:'number'},  
    { field: 'otTime', headerName: 'OT', flex: .5,type:'number',valueFormatter:(value)=>formatMinutes(value)},  
    { field: 'workHour', headerName: 'Work Hour', flex: .5,type:'number'},    
];

export default function AttendanceAnalysis() {
    const {activeBranch} = useContext(BranchContext)
    const theme = useTheme()
    const [openFilter,setOpenFilter] = useState(false)
    const [person,setPerson] = useState<any>(null);
    const [personInputValue,setPersonInputvalue] = useState('')
    const [openPreson,setOpenPerson] = useState(false)
    const [device,setDevice] = useState<any>(null)
    const [deviceInputValue,setDeviceInputValue] = useState('')
    const [openMachine,setOpenMachine] = useState(false)
    const [dateCriterion,setDateCriterion]= useState<string>('daily')
    const {
        fromDate,
        toDate,
        handleFromDate,
        handleToDate
      } = useDate(dateCriterion)
    const handleDateCriterialChange = (e:SelectChangeEvent)=>{
        setDateCriterion(e.target.value)
      }
      const {data:employees,isLoading:employeesLoading,} = useQuery({
        queryFn:()=>getUsersForDb(activeBranch),
        queryKey:['userForDb'],
        enabled:openPreson
      })
      const {data:machines,isLoading:machinesLoading} = useQuery({
        queryKey:['machines'],
        queryFn:()=>getDevicesByType('PREFE000000057'),
        enabled:openMachine
      });
    const { data: attendanceAnalysisData, isFetching,refetch } = useQuery({
        queryKey: ['get_attendance_analysis'],
        queryFn:()=>getAttendaceAnalysis({
            personCode:person?.personcode,
            deviceCode:device?.code,
            startDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date' ? dayjs(fromDate)?.format('YYYY-MM-DD') : undefined,
            endDate:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date' ? dayjs(toDate)?.format('YYYY-MM-DD') : undefined,
        })
    });

    return (
      <>
        <Stack sx={{ p: 1 }} spacing={1}>
            <Paper sx={{ p: 1 }}>
                <Stack
                  direction={'row'}
                  alignItems={'center'}
                  justifyContent={'space-between'}
                >
                <Typography>Attendance Analysis</Typography>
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
                </Stack>
            </Paper>
            <Box sx={{ width: '100%', background: 'white', height: 'calc(100vh - 133px)' }}>
                <StyledDataGrid
                    columns={columns}
                    rows={attendanceAnalysisData||[]}
                    loading={isFetching}
                    getRowId={(row)=>row?.uniqueId}
                    disableRowSelectionOnClick
                    density="compact"
                    disableDensitySelector
                    slots={{ toolbar: GridToolbar }}
                    slotProps={{
                        toolbar:{
                        showQuickFilter:true,
                        printOptions:{
                            disableToolbarButton:true
                        },
                        csvOptions:{
                            utf8WithBom:true,
                            fileName:`attendance log`
                        }
                    
                    }
                }}
                />
            </Box>
        </Stack>
        <Modal
          open={openFilter}
          onClose={()=>setOpenFilter(false)}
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
              }}
          >
           <Stack
            direction={'row'}
            alignItems={'center'}
            justifyContent={'space-between'}
           >
            <Typography>
                Filter Attendace Log
            </Typography>
            <IconButton
              onClick={()=>setOpenFilter(false)}
            >
                <Close color="error"/>
            </IconButton>
           </Stack>
           <Divider/> 
           <Grid container spacing={2} columnSpacing={5} >
           <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
        <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={dateCriterion}
          label="Date criteria"
          onChange={handleDateCriterialChange}
        
        >
          {
         dateCriteria.map((Dc,index)=>{
            const modifiedDc = {...Dc,dummy:`dummy ${index}`}
            return (
              <MenuItem key={modifiedDc.id} value={modifiedDc.id}>{modifiedDc.label}</MenuItem>
            )
           
      })
          }
      
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6}>
                  <Stack direction={'row'} spacing={1}>
                          <DatePicker
                          slotProps={{textField:{size:'small',fullWidth:true}}}
                          label={dateCriterion==='atdo'?'Date':"From"}
                          value={fromDate}
                          onChange={(newValue)=>{
                            handleFromDate(newValue)
                          }}
                          disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'annually'||dateCriterion==='showall'}
                          />
                          <DatePicker
                          sx={{display:dateCriterion==='atdo'?'none':''}}
                          slotProps={{textField:{size:'small',fullWidth:true}}}
                          label="To"
                          value={toDate}
                          onChange={(newValue)=>{
                            handleToDate(newValue)
                          }}
                          disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'annually'||dateCriterion==='showall'}
                          />
                        </Stack>
              </Grid>
              <Grid item xs={12} sm={6}>
                        <Autocomplete
                        loading={employeesLoading}
                        open={openPreson}
                        onOpen={()=>setOpenPerson(true)}
                        onClose={()=>setOpenPerson(false)}
                        options={employees||[]}
                        getOptionLabel={(option:any)=>`${option?.firstName} ${option?.lastName||''}`}
                        renderInput={(params) => <TextField {...params} label={'Employee'}/>}
                        value={person}
                        inputValue={personInputValue}
                        onInputChange={(_,value)=>setPersonInputvalue(value)}
                        onChange={(_,value)=>setPerson(value)}
                        renderOption={(props, option, { inputValue })=>{
                          const nameMatches = match(`${option?.firstName} ${option?.lastName||''}`, inputValue, { insideWords: true });
                          const nameParts = parse(`${option?.firstName} ${option?.lastName||''}`, nameMatches);
                          const codeMatches = match(option?.personcode, inputValue, { insideWords: true });
                          const codeParts = parse(option?.personcode, codeMatches);
                          return (
                            <Box component='li' sx={{display:"flex"}} {...props} >
                               <li style={{flexGrow:1}}>
                              <div>
                                {nameParts.map((part:any, index:number) => (
                                  <span
                                    key={index}
                                    style={{
                                      fontWeight: part.highlight ? 700 : 400,
                                      color: part.highlight ? theme.palette.primary.main : 'inherit',
                                    }}
                                  >
                                    {part.text.toLowerCase()}
                                  </span>
                                ))}
                              </div>
                            </li>
          
                               <li>
                              <div>
                                {codeParts.map((part:any, index:number) => (
                                  <span
                                    key={index}
                                    style={{
                                      fontWeight: part.highlight ? 700 : 400,
                                      color: part.highlight ? theme.palette.primary.main : 'inherit',
                                    }}
                                  >
                                    {part.text}
                                  </span>
                                ))}
                              </div>
                            </li>
                              
                            </Box>
                           
                          );
                        }}
                      /> 
              </Grid>
              <Grid item xs={12} sm={6}>
                        <Autocomplete
                        loading={machinesLoading}
                        open={openMachine}
                        onOpen={()=>setOpenMachine(true)}
                        onClose={()=>setOpenMachine(false)}
                        options={machines||[]}
                        getOptionLabel={(option:any)=>`${option?.name}`}
                        renderInput={(params) => <TextField {...params} label={'Machine'}/>}
                        value={device}
                        inputValue={deviceInputValue}
                        onInputChange={(_,value)=>setDeviceInputValue(value)}
                        onChange={(_,value)=>setDevice(value)}
                        renderOption={(props, option, { inputValue })=>{
                          const nameMatches = match(`${option?.name}`, inputValue, { insideWords: true });
                          const nameParts = parse(`${option?.name}`, nameMatches);
                          return (
                            <Box component='li' sx={{display:"flex"}} {...props} >
                               <li style={{flexGrow:1}}>
                              <div>
                                {nameParts.map((part:any, index:number) => (
                                  <span
                                    key={index}
                                    style={{
                                      fontWeight: part.highlight ? 700 : 400,
                                      color: part.highlight ? theme.palette.primary.main : 'inherit',
                                    }}
                                  >
                                    {part.text.toLowerCase()}
                                  </span>
                                ))}
                              </div>
                            </li>
                            </Box>
                           
                          );
                        }}
                      /> 
              </Grid>
           </Grid>
           <Divider sx={{m:2,}}/>
                <Stack direction={'row'} gap={1} sx={{alignSelf:'center',mb:2}}>
                  <Button
                  onClick={()=>{
                    refetch()
                    setOpenFilter(false)
                  }}
                  size='small'>
                    Search
                  </Button>
                  <Button
                  onClick={()=>setOpenFilter(false)}
                  size='small'
                  variant='text'
                  sx={{color:'black'}}
                  >
                    Cancel
                  </Button>
                </Stack>
        </Box>
        </Modal>
      </>
    );
}
