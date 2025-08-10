
import { Box, Button, Divider, FormControl, Grid,MenuItem,  IconButton, Paper, Stack, Typography, InputLabel, Modal, Autocomplete, TextField, useTheme } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { GridColDef, GridToolbar } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../../components/common/styledDataGrid";
import getAttendace from "../../../api/hr/attendance/getAttendaceLog";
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
const columns: GridColDef[] = [
    { field: 'employeeName', headerName: 'Employee', flex: 1 },
    { field: 'code', headerName: 'Code', flex: .5 },
    { field: 'date', headerName: 'Date', flex: 1,
        valueGetter:(value)=>{
            return new Date(value)},
        valueFormatter:(value)=>{
            return new Date(value).toUTCString();}
     },
    { field: 'session', headerName: 'Session', flex: 1 },
    { field: 'inTime', headerName: 'In Time', flex: .5 },
    { field: 'inStatus', headerName: 'In Status', flex: .5 },
    { field: 'outTime', headerName: 'Out Time', flex: .5 },
    { field: 'outStatus', headerName: 'Out Status', flex: .5},    
    { field: 'workHour', headerName: 'Work Hour', flex: .5},    
];
const sampleRows = [
    {
      id: 1,
      employeeName: "John Doe",
      code: "EMP001",
      date: "2024-06-01T08:00:00Z",
      session: "Morning",
      inTime: "08:05",
      inStatus: "On Time",
      outTime: "17:00",
      outStatus: "On Time",
      workHour: "8:55"
    },
    {
      id: 2,
      employeeName: "Jane Smith",
      code: "EMP002",
      date: "2024-06-01T08:10:00Z",
      session: "Morning",
      inTime: "08:10",
      inStatus: "Late",
      outTime: "17:05",
      outStatus: "On Time",
      workHour: "8:55"
    },
    {
      id: 3,
      employeeName: "Alice Johnson",
      code: "EMP003",
      date: "2024-06-01T08:00:00Z",
      session: "Morning",
      inTime: "08:00",
      inStatus: "On Time",
      outTime: "16:50",
      outStatus: "Early",
      workHour: "8:50"
    },
    {
      id: 4,
      employeeName: "Bob Lee",
      code: "EMP004",
      date: "2024-06-01T08:20:00Z",
      session: "Morning",
      inTime: "08:20",
      inStatus: "Late",
      outTime: "17:10",
      outStatus: "On Time",
      workHour: "8:50"
    },
    {
      id: 5,
      employeeName: "Charlie Kim",
      code: "EMP005",
      date: "2024-06-01T08:00:00Z",
      session: "Morning",
      inTime: "08:00",
      inStatus: "On Time",
      outTime: "17:00",
      outStatus: "On Time",
      workHour: "9:00"
    },
    {
      id: 6,
      employeeName: "Diana Prince",
      code: "EMP006",
      date: "2024-06-01T08:15:00Z",
      session: "Morning",
      inTime: "08:15",
      inStatus: "Late",
      outTime: "17:00",
      outStatus: "On Time",
      workHour: "8:45"
    },
    {
      id: 7,
      employeeName: "Ethan Hunt",
      code: "EMP007",
      date: "2024-06-01T08:00:00Z",
      session: "Morning",
      inTime: "08:00",
      inStatus: "On Time",
      outTime: "16:45",
      outStatus: "Early",
      workHour: "8:45"
    },
    {
      id: 8,
      employeeName: "Fiona Gallagher",
      code: "EMP008",
      date: "2024-06-01T08:05:00Z",
      session: "Morning",
      inTime: "08:05",
      inStatus: "On Time",
      outTime: "17:00",
      outStatus: "On Time",
      workHour: "8:55"
    },
    {
      id: 9,
      employeeName: "George Michael",
      code: "EMP009",
      date: "2024-06-01T08:00:00Z",
      session: "Morning",
      inTime: "08:00",
      inStatus: "On Time",
      outTime: "17:10",
      outStatus: "Late",
      workHour: "9:10"
    },
    {
      id: 10,
      employeeName: "Hannah Brown",
      code: "EMP010",
      date: "2024-06-01T08:30:00Z",
      session: "Morning",
      inTime: "08:30",
      inStatus: "Late",
      outTime: "17:00",
      outStatus: "On Time",
      workHour: "8:30"
    },
    {
      id: 11,
      employeeName: "Ian Curtis",
      code: "EMP011",
      date: "2024-06-01T08:00:00Z",
      session: "Morning",
      inTime: "08:00",
      inStatus: "On Time",
      outTime: "17:00",
      outStatus: "On Time",
      workHour: "9:00"
    },
    {
      id: 12,
      employeeName: "Julia Roberts",
      code: "EMP012",
      date: "2024-06-01T08:10:00Z",
      session: "Morning",
      inTime: "08:10",
      inStatus: "Late",
      outTime: "17:00",
      outStatus: "On Time",
      workHour: "8:50"
    },
    {
      id: 13,
      employeeName: "Kevin Hart",
      code: "EMP013",
      date: "2024-06-01T08:00:00Z",
      session: "Morning",
      inTime: "08:00",
      inStatus: "On Time",
      outTime: "16:55",
      outStatus: "Early",
      workHour: "8:55"
    },
    {
      id: 14,
      employeeName: "Laura Palmer",
      code: "EMP014",
      date: "2024-06-01T08:05:00Z",
      session: "Morning",
      inTime: "08:05",
      inStatus: "On Time",
      outTime: "17:05",
      outStatus: "On Time",
      workHour: "9:00"
    },
    {
      id: 15,
      employeeName: "Mike Ross",
      code: "EMP015",
      date: "2024-06-01T08:00:00Z",
      session: "Morning",
      inTime: "08:00",
      inStatus: "On Time",
      outTime: "17:00",
      outStatus: "On Time",
      workHour: "9:00"
    },
    {
      id: 16,
      employeeName: "Nina Simone",
      code: "EMP016",
      date: "2024-06-01T08:20:00Z",
      session: "Morning",
      inTime: "08:20",
      inStatus: "Late",
      outTime: "17:00",
      outStatus: "On Time",
      workHour: "8:40"
    },
    {
      id: 17,
      employeeName: "Oscar Wilde",
      code: "EMP017",
      date: "2024-06-01T08:00:00Z",
      session: "Morning",
      inTime: "08:00",
      inStatus: "On Time",
      outTime: "17:15",
      outStatus: "Late",
      workHour: "9:15"
    },
    {
      id: 18,
      employeeName: "Paula Abdul",
      code: "EMP018",
      date: "2024-06-01T08:10:00Z",
      session: "Morning",
      inTime: "08:10",
      inStatus: "Late",
      outTime: "17:00",
      outStatus: "On Time",
      workHour: "8:50"
    },
    {
      id: 19,
      employeeName: "Quentin Blake",
      code: "EMP019",
      date: "2024-06-01T08:00:00Z",
      session: "Morning",
      inTime: "08:00",
      inStatus: "On Time",
      outTime: "16:40",
      outStatus: "Early",
      workHour: "8:40"
    },
    {
      id: 20,
      employeeName: "Rachel Green",
      code: "EMP020",
      date: "2024-06-01T08:05:00Z",
      session: "Morning",
      inTime: "08:05",
      inStatus: "On Time",
      outTime: "17:00",
      outStatus: "On Time",
      workHour: "8:55"
    }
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
    const { data: attendance, isFetching,refetch } = useQuery({
        queryKey: ['get_attendance'],
        queryFn:()=>getAttendace({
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
                    rows={sampleRows}
                    loading={isFetching}
                    disableRowSelectionOnClick
                    density="compact"
                    disableColumnFilter
                    disableColumnSelector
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
                          disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
                          />
                          <DatePicker
                          sx={{display:dateCriterion==='atdo'?'none':''}}
                          slotProps={{textField:{size:'small',fullWidth:true}}}
                          label="To"
                          value={toDate}
                          onChange={(newValue)=>{
                            handleToDate(newValue)
                          }}
                          disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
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
