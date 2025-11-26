import { Alert, AlertProps, Autocomplete, Box, Button, Divider, FormControl, Grid, IconButton, InputLabel, MenuItem, Modal, Paper, Select, SelectChangeEvent, Snackbar, Stack, TextField, Typography, useTheme } from "@mui/material";
import type { GridAlignment, GridColDef, GridRowSelectionModel } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../../../components/common/styledDataGrid";
import { GridColumnGroupingModel, GridToolbar } from "@mui/x-data-grid";
import React, {useMemo, useState } from 'react'
import { useMutation, useQuery } from "@tanstack/react-query";
import { Close, FilterList } from "@mui/icons-material";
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
import processOTData from "../../../../Utils/processOTData";
import updateOtData from "../../../../api/hr/attendance/ot/updateOtData";
import getOrganizationDef from "../../../../api/User/getOrganizationDef";
import getOtForApproval from "../../../../api/hr/attendance/ot/getOtForApproval"; 
import formatMinutes from "../../../../Utils/formatMinutes";
import NoDataFound from "./noOtData";

export default function OTApproval(){
const {smallScreen} = useSmallScreen(); 
const [openFilter,setOpenFilter] = React.useState(false)
const handleOpenFilter = () => {
  setOpenFilter(true)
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
 const [department,setDepartment] = React.useState<any>(null)
  const [departmentInputValue,setDepartmentInputValue] = React.useState('')
  const [openDept,setOpenDept] = React.useState(false)
  const {data:departments,isLoading:departmentsLoading} = useQuery({
        queryKey:['get_departemens'],
        queryFn:()=>getOrganizationDef('LKUP000000492'),
        enabled:openDept
      })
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
          queryFn:()=>getOtForApproval({
            startDate:fromDate?.format('YYYY-MM-DD'),
            endDate:toDate ? toDate?.format('YYYY-MM-DD') : fromDate?.format('YYYY-MM-DD'),
            department:department?.code,
            personCode:person?.personcode
          }),
          queryKey:['ot_for_approval']
})
const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
const selectedOtDetails = useMemo(()=>{
  return employeesOt?.filter((item:any)=>rowSelectionModel?.includes(item?.personCode))
},[rowSelectionModel])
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
const otRuleNames = otTypes?.map((item:any)=>item?.ruleName)
const isAnyOtApproved = (row: any): boolean => {
  return otRuleNames?.some((prefix:any) => row[`${prefix} Approved`] === true);
};
const getRowApprovalClass = (params: any): string => {
  return isAnyOtApproved(params.row) ? 'row-style--APPROVED' : '';
};

const getIsRowSelectable = (params: any): boolean => {
  // Disable selection (return false) if the row is approved
  return !isAnyOtApproved(params.row);
};
const updateOtMutation = useMutation({
  mutationFn:updateOtData,
  mutationKey:['updateOtData'],
  onSuccess:()=>{
    toast.success('Successfuly saved')
  },
  onError:(error)=>{
    toast.error(error.message)
  }
})
const handleOtApproval = ()=>{
  const rawOtData =  processOTData(selectedOtDetails,otRuleNames)
  const filteredOtData = rawOtData.map((item:any)=> {
    const kyes = Object.keys(item)
    const otKeys = kyes.filter((key)=>key.endsWith('OT'))
    const adjustedOtKeys = kyes.filter((key)=>key.endsWith('Adjusted'))
    const otValues = otKeys.map((key)=>(
      {
        otType:key,
        otMinutes:item[key]
      }
    ))
    const adjustedOtValues = adjustedOtKeys.map((key)=>(
      {
        otType:key,
        otMinutes:item[key]
      }
    ))
    const validOtValues = otValues.find((item:any)=>item?.otMinutes>0)
    const validAdjustedOtValues = adjustedOtValues.filter((item:any)=>item?.otMinutes>0)
    return  {
      personCode:item?.personCode,
      workDate:item?.workDate,
      otMinutes:validOtValues?.otMinutes,
      otType:validOtValues?.otType,
      adjustedOtMinutes:validAdjustedOtValues.find((vAdjs:any)=>vAdjs.otType === `${validOtValues?.otType} Adjusted`)?.otMinutes
    }
  })
  const payload = filteredOtData.map((item:any)=>{
    return {
      employee:item?.personCode,
      otType:otTypes.find((type:any)=>type?.ruleName === item?.otType)?.id,
      workDate:item?.workDate,
      adjustedOtMinutes:item?.adjustedOtMinutes||item?.otMinutes,
      otMinutes:item?.otMinutes,
      approvedBy:localStorage.getItem('code')||undefined,
      isApproved:true
    }
  })
  updateOtMutation.mutate(payload)
  // console.log(payload)
}
const [snackbar, setSnackbar] = useState<Pick<
AlertProps,
'children' | 'severity'
> | null>(null);
const handleCloseSnackbar = () => setSnackbar(null);

React.useEffect(() => {
  if (Array.isArray(otTypes) && otTypes.length > 0) {
    
    // 1. Start with your static Base Columns
    const newColumns: GridColDef[] = [
      { field: "personName", headerName: "Full Name", flex: 1, minWidth: 180 },
      { field: "workDate", headerName: "Date", width: 130 },
    ];

    // 2. Container for the dynamic OT groups
    const otSubGroups: any[] = [];

    // 3. Single Loop: Create both columns AND the group for this type at the same time
    otTypes.forEach((item: any) => {
      const ruleName = item?.ruleName;
      const logField = ruleName; // Field for Log
      const actualField = `${ruleName} Adjusted`; // Field for Actual

      // Push Log Column
      newColumns.push({
        field: logField,
        headerName: 'Log',
        width: 90, // Adding width helps alignment
        type: 'number', // Optional: helps with aligning numbers to the right
         valueFormatter:(value)=>{
            return typeof value === 'number' ? formatMinutes(value) : value
          }
      });

      // Push Actual Column (Immediately after Log)
      newColumns.push({
        field: actualField,
        headerName: 'Actual',
        width: 90,
        type: 'number',
         valueFormatter:(value)=>{
            return typeof value === 'number' ? formatMinutes(value) : value
          }
      });

      // Create the Grouping Definition for this specific OT type
      otSubGroups.push({
        groupId: ruleName, 
        headerName: ruleName, // Ensure the header text is shown
        headerAlign: 'center',
        children: [
          { field: logField },
          { field: actualField }
        ]
      });
    });

    // 4. Set Columns State
    setColumns(newColumns);

    // 5. Set Grouping State (Clean reconstruction)
    setColGroup([
      {
        groupId: 'Basic Info',
        headerAlign: 'center',
        children: [
          { field: 'personName' },
          { field: 'workDate' },
        ],
      },
      {
        groupId: 'Overtime',
        headerAlign: 'center',
        // This is the parent "Overtime" group, containing the sub-groups we built above
        children: otSubGroups, 
      },
    ]);
  }
}, [otTypes]);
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
            {
              rowSelectionModel?.length > 0 ? (
                <Button 
                size="small"  
                onClick={handleOtApproval}
                disabled={updateOtMutation.isPending}
                >
                Approve
                </Button>

              )
              :
              (
                <Typography>Overtime Approval</Typography>
              )
            }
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
            
             </Stack>
            </Stack>
        </Stack>
      </Paper>
      <Paper sx={{ p: 1,height:`calc(100vh - 135px)` }}>
        {
          Array.isArray(employeesOt) && employeesOt?.length >0 ? (
              <StyledDataGrid
            rows={employeesOt || []}
            columns={columns}
            columnGroupingModel={coluGroup}
            disableColumnFilter
            disableColumnSelector
            disableDensitySelector
            disableRowSelectionOnClick
            density="compact"
            loading={employeesOtLoading}
            getRowId={(row) => row?.personCode}
            checkboxSelection
            rowSelectionModel={rowSelectionModel}
            onRowSelectionModelChange={(newRowSelectionModel) => {
              setRowSelectionModel(newRowSelectionModel as string[]);
            }}
            // 👇 ADDED PROPS FOR CONDITIONAL LOGIC 👇
            getRowClassName={getRowApprovalClass}
            isRowSelectable={getIsRowSelectable}
            // 👆 ADDED PROPS FOR CONDITIONAL LOGIC 👆
            slotProps={{
              toolbar: {
                showQuickFilter: true,
                printOptions: {
                  disableToolbarButton: true,
                },
                csvOptions: {
                  utf8WithBom: true,
                  fileName: `ot list from ${fromDate?.format('YYYY-MM-DD')} to ${toDate?.format('YYYY-MM-DD')}`,
                },
              },
            }}
            slots={{ toolbar: GridToolbar }}
          />
          )
          :
          (
            <NoDataFound/>
          )
        }
      </Paper>
          </>
        )
      }
    </Stack>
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
                    <Grid item xs={12}>
                        <Autocomplete
                                    options={departments||[]}
                                    value={department}
                                    onChange={(event: any, newValue: any) => {
                                      setDepartment(newValue);
                                    }}
                                    sx={{width:'100%'}}
                                    inputValue={departmentInputValue}
                                    onInputChange={(event, newInputValue) => {
                                      setDepartmentInputValue(newInputValue);
                                    }}
                                    open={openDept}
                                    onOpen={()=>setOpenDept(true)}
                                    onClose={()=>setOpenDept(false)}
                                    loading={departmentsLoading}
                                    renderInput={(params) => <TextField {...params} label="Department" />}
                                    getOptionLabel={(option:any)=>option?.description}
                                    renderOption={(props, option, { inputValue })=>{
                                      const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                                      const descriptionParts = parse(option.description, descriptionMatches);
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
                          if(!fromDate && !toDate){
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