import { Alert, AlertProps, Autocomplete, Box, Button, Divider, Drawer, FormControl, Grid, IconButton, InputLabel, MenuItem, Modal, Paper, Select, SelectChangeEvent, Snackbar, Stack, TextField, Typography, useTheme } from "@mui/material";
import type { GridAlignment, GridColDef, GridRowModel } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../../../components/common/styledDataGrid";
import { GridColumnGroupingModel } from "@mui/x-data-grid";
import React, { useCallback, useMemo, useState } from 'react'
import NewOtRequest from "./newOtRequest";
import { DrawerHeader } from "../../../root";
import getEmployeesOt from "../../../../api/hr/attendance/ot/getEmployeesOt";
import { useQuery } from "@tanstack/react-query";
import { Add, Close, FilterList } from "@mui/icons-material";
import useDate from "../../../../Utils/useDate";
import getUsersForDb from "../../../../api/User/getUsersForDB";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import dateCriteria from "../../../../Utils/dateCriteria";
import { DatePicker } from "@mui/x-date-pickers";
import { BranchContext } from "../../../../components/context/branchContext";
import toast from "react-hot-toast";
import getOtTypes from "../../../../api/hr/attendance/ot/getOtTypes";
import { FadingBalls } from "react-cssfx-loading";
import useSmallScreen from "../../../../Utils/hooks/useSmallScreen";
import axios from "../../../../api/axios";
import BASE_URL from "../../../../api/apiConfig";
  const rows = [    
    {
      id: 1,
      fullName: "John Doe",
      date: "2025-11-01",
      normalLog: 2,
      normalActual: 1.5,
      lateNightLog: 1,
      lateNightActual: 0.5,
      weekendLog: 0,
      weekendActual: 0,
      holidayLog: 3,
      holidayActual: 2.5,
    },
    {
      id: 2,
      fullName: "Jane Smith",
      date: "2025-11-02",
      normalLog: 1,
      normalActual: 1,
      lateNightLog: 2,
      lateNightActual: 1.5,
      weekendLog: 4,
      weekendActual: 3.5,
      holidayLog: 0,
      holidayActual: 0,
    },
    {
      id: 3,
      fullName: "Alex Johnson",
      date: "2025-11-03",
      normalLog: 0,
      normalActual: 0,
      lateNightLog: 0,
      lateNightActual: 0,
      weekendLog: 2,
      weekendActual: 2,
      holidayLog: 1,
      holidayActual: 0.75,
    },
  ];
 
export default function OT(){
const [open,setOpen] = React.useState(false)
const {smallScreen} = useSmallScreen(); 
const handleOpen = () => {
  setOpen(true)
}
const handleClose = () => {
  setOpen(false)
}
const [openFilter,setOpenFilter] = React.useState(false)
const handleOpenFilter = () => {
  setOpenFilter(true)
}
const handleCloseFilter = () => {
  setOpenFilter(false)
} 
const {data:otTypes,isFetching:otTypesLoading} = useQuery({
  queryKey:['get_otTypes'],
  queryFn:()=>getOtTypes(),
})

const {activeBranch} = React.useContext(BranchContext)
const theme = useTheme();
 const [person,setPerson] = React.useState<any>(null);
 const [personInputValue,setPersonInputvalue] = React.useState('')
 const [openPerson,setOpenPerson] = React.useState(false)
 const [dateCriterion,setDateCriterion]= React.useState<string>('daily')
 const [lastEdit, setLastEdit] = useState<any>(null);
 console.log(lastEdit)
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
        enabled:openPerson
      })
const {data:employeesOt,isFetching:employeesOtLoading,refetch} = useQuery({
          queryFn:()=>getEmployeesOt({
            startDate:fromDate?.format('YYYY-MM-DD'),
            endDate:toDate?.format('YYYY-MM-DD'),
          }),
          queryKey:['employeesOt']
})
  // const columns: GridColDef[] = [
  //   { field: "fullName", headerName: "Full Name", flex: 1, minWidth: 180 },
  //   { field: "date", headerName: "Date", width: 130 },
  //   { field: "normalLog", headerName: "Log", flex:.5, type: "number" },
  //   { field: "normalActual", headerName: "Actual", flex:.5, type: "number",editable:true},
  //   { field: "lateNightLog", headerName: "Log", flex:.5, type: "number" },
  //   { field: "lateNightActual", headerName: "Actual", flex:.5, type: "number",editable:true },
  //   { field: "weekendLog", headerName: "Log", flex:.5, type: "number" },
  //   { field: "weekendActual", headerName: "Actual", flex:.5, type: "number",editable:true },
  //   { field: "holidayLog", headerName: "Log", flex:.5, type: "number" },
  //   { field: "holidayActual", headerName: "Actual", flex:.5, type: "number",editable:true },
  // ];
const [columns,setColumns] = React.useState<GridColDef[]>([
   { field: "personName", headerName: "Full Name", flex: 1, minWidth: 180 },
   { field: "workDate", headerName: "Date", width: 130 },
])

const [coluGroup,setColGroup] = useState<GridColumnGroupingModel>([
  {
    groupId: 'Basic Info',
    headerAlign:'center',
    description: '',
    children:[
      {
        field:'personName',
      },
      {
        field:'workDate',
      }
    ]
  },
  {
     groupId: 'Overtime',
    headerAlign:'center' as GridAlignment,
    description: '',
    children:[]
  }
])
const columnGroupingModel: GridColumnGroupingModel = [
    {
    groupId: 'Basic Info',
    headerAlign:'center',
    description: '',
    children:[
      {
        field:'fullName',
      },
      {
        field:'date',
      }
    ]
  },
  {
    groupId: 'Overtime',
    headerAlign:'center',
    description: '',
    children: [
        {
            groupId:'Normal OT',
            headerAlign:'center',
            children:[
                {
                  field:'normalLog',
                },
                {
                    field:'normalActual',
                }
            ]
        },
        {
            groupId:'Late Night OT',
            headerAlign:'center',
            children:[
                {
                  field:'lateNightLog',
                },
                  {
                    field:'lateNightActual',
                }
            ]
        },
        {
            groupId:'Weekend OT',
            headerAlign:'center',
            children:[
                {
                  field:'weekendLog',
                },
                  {
                    field:'weekendActual',
                }
            ]
        },
        {
            groupId:'Holiday OT',
            headerAlign:'center',
            children:[
                {
                  field:'holidayLog',
                },
                  {
                    field:'holidayActual',
                }
            ]
        },
    ]
  },
];
const [snackbar, setSnackbar] = useState<Pick<
AlertProps,
'children' | 'severity'
> | null>(null);
const handleCloseSnackbar = () => setSnackbar(null);
const processRowUpdate = useCallback(
    async (newRow: GridRowModel, oldRow?: GridRowModel) => {
    const adjustedOt = lastEdit?.field||'';
    const otDescription = adjustedOt?.replace(/ Adjusted$/i, "");
    const otType = otTypes.find((item:any)=>item?.ruleName === otDescription)?.id
    const adjustedOtMinutes = newRow?.[adjustedOt]
    const data  = {
       employee:newRow?.personCode,
       otType,
       workDate:newRow?.workDate,
       adjustedOtMinutes,
      }
     await axios.put(`${BASE_URL}hr/ot/request`,data);
      setSnackbar({ children: 'successfully saved', severity: 'success' });
      console.log(newRow)
      return newRow;  
    },
    [lastEdit],
  );
  const handleProcessRowUpdateError = useCallback((error: any) => {
    setSnackbar({ children: error.response.data.message, severity: 'error' });
  }, []);
  
console.log(coluGroup)
console.log(columnGroupingModel)
console.log(columns)
React.useEffect(()=>{
  if(Array.isArray(otTypes) && otTypes.length>0){
    const logOtCol : GridColDef[] = []
    otTypes.forEach((item:any)=>{
      const existing = columns.find((col)=>col.field === item?.ruleName)
      if(existing){
        return
      }
      logOtCol.push({
        field:item?.ruleName as string,
        headerName:'Log',
      })
    })

      const actualOtCol : GridColDef[] = []
      otTypes.forEach((item:any)=>{
      const existing = columns.find((col)=>col.field === `${item?.ruleName} Adjusted`)
      if(existing){
        return
      }
      actualOtCol.push({
        field:`${item?.ruleName} Adjusted`,
        headerName:`Actual`,
        editable:true,
      })  
    })
     const colGroupChildren : GridColumnGroupingModel = []
      otTypes.forEach((otType:any)=>{
        colGroupChildren.push({
        groupId:otType?.ruleName,
        headerAlign:'center' as GridAlignment,
        children:[
            {
              field:otType?.ruleName as string,
            },
            {
                field:`${otType?.ruleName} Adjusted`,
            }
        ]
      })
    })
    // const cg = {...colGroupHeader,children:colGroupChildren}
    setColumns(columns.concat(logOtCol,actualOtCol))
    // coluGroup.push(cg)
    const colGroupCopy = [...coluGroup]
    const otHeader = colGroupCopy.find((col)=>col.groupId === 'Overtime')
    if(otHeader){
      otHeader.children = colGroupChildren
       colGroupCopy.splice(1,1,otHeader)
    }
    setColGroup(colGroupCopy)
  }
},[otTypes])
  return (
   <>
      <Stack
      spacing={1}
      sx={{
        p: 1,
      }}
    >
      {
        (otTypesLoading || employeesOtLoading) ? (
          <Box sx={{alignSelf:'center'}}>
            <FadingBalls color="black"/>
          </Box>
        ):
        (
          <>
           <Paper
        sx={{
          p: 1,
        }}
      >
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
        >
            <Typography>Overtime</Typography>
           <Stack
            direction={'row'}
            spacing={1}
            alignItems={'center'}
            >
             <Stack
               direction={'row'}
               alignItems={'center'}
               spacing={1}
             >
               <Button
                variant="contained"
                color="primary"
                size="small"
                onClick={handleOpenFilter}
                endIcon={<FilterList/>}
              >
                Filter
              </Button>
               <Button
                variant="contained"
                color="primary"
                size="small"
                onClick={handleOpen}
                endIcon={<Add/>}
              >
                New
              </Button>
             </Stack>
            </Stack>
        </Stack>
      </Paper>
      <Paper sx={{ p: 1,height:`calc(100vh - 135px)` }}>
          <StyledDataGrid
            rows={employeesOt}
            columns={columns}
            columnGroupingModel={coluGroup}
            disableRowSelectionOnClick
            density="compact"
            loading={employeesOtLoading}
            getRowId={(row)=>row?.personCode}
            processRowUpdate={processRowUpdate}
            onProcessRowUpdateError={handleProcessRowUpdateError}
            onCellEditStop={(params)=>{
              setLastEdit(params as any)
            }}
          />
      </Paper>
          </>
        )
      }
    </Stack>
    <Drawer
      anchor="right"
      open={open}
      onClose={handleClose}
    >
      <DrawerHeader/>
       <NewOtRequest onClose={handleClose}/>
      </Drawer>
        <Modal
                open={openFilter}
                onClose={handleOpenFilter}
              >
               <Box
                    sx={{
                    position: 'absolute',
                    left: smallScreen ? 1 : '25%',
                    top: smallScreen ?  1 : '20%',
                    width: smallScreen ? '100%' : '40%',
                    bgcolor: 'background.paper',
                    p: 1,
                    display:'flex',
                    flexDirection:'column',
                    gap:1,
                    borderRadius:2,
                    }}
                >
                 <Stack
                  direction={'row'}
                  alignItems={'center'}
                  justifyContent={'space-between'}
                 >
                  <Typography>
                      Filter Ot
                  </Typography>
                  <IconButton
                    onClick={()=>setOpenFilter(false)}
                  >
                      <Close color="error"/>
                  </IconButton>
                 </Stack>
                 <Divider/> 
                 <Grid container spacing={2} columnSpacing={5} >
                 <Grid item xs={12}>
              <FormControl fullWidth>
              <InputLabel id="date-criteria-select-label">Date Criteria</InputLabel>
              <Select
                labelId="date-criteria-select-label"
                id="date-criteria-select"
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
              <Grid item xs={12}>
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
                    <Grid item xs={12}>
                              <Autocomplete
                              loading={employeesLoading}
                              open={openPerson}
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
                  
                 </Grid>
                 <Divider sx={{m:2,}}/>
                      <Stack direction={'row'} gap={1} sx={{alignSelf:'center',mb:2}}>
                        <Button
                        onClick={()=>{
                          if(!fromDate||!toDate){
                            toast.error('Please select a valid date range')
                            return
                          }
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
                 {!!snackbar && (
                            <Snackbar
                              open
                              anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                              onClose={handleCloseSnackbar}
                              autoHideDuration={6000}
                            >
                              <Alert {...snackbar} onClose={handleCloseSnackbar} />
                            </Snackbar>
                  )}
   </>
  );
}