import { Stack, Paper, Typography, Button, Autocomplete, Grid, InputLabel,Select,IconButton,Modal,Box,FormControl,MenuItem, SelectChangeEvent, Divider, TextField, useTheme } from "@mui/material";
import { StyledDataGrid } from "../../../../components/common/styledDataGrid";
import { GridAlignment, GridColDef, GridColumnGroupingModel, GridToolbar } from "@mui/x-data-grid";
import { DatePicker } from "@mui/x-date-pickers";
import useSmallScreen from "../../../../Utils/hooks/useSmallScreen";
import { useQuery } from "@tanstack/react-query";
import getUsersForDb from "../../../../api/User/getUsersForDB";
import useDate from "../../../../Utils/useDate";
import * as React from 'react'
import getOrganizationDef from "../../../../api/User/getOrganizationDef";
import { BranchContext } from "../../../../components/context/branchContext";
import { Close } from "@mui/icons-material";
import dateCriteria from "../../../../Utils/dateCriteria";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import toast from "react-hot-toast";
import getOtReport from "../../../../api/hr/attendance/ot/getOtReport";
import { FadingBalls } from "react-cssfx-loading";
import getOtTypes from "../../../../api/hr/attendance/ot/getOtTypes";
import formatDuration from "../../../../Utils/formatDuration";
import formatMinutes from "../../../../Utils/formatMinutes";
import NoDataFound from "./noOtData";

export default function OTReport(){
  const {smallScreen} = useSmallScreen(); 
  const [openFilter,setOpenFilter] = React.useState(false)
  const handleOpenFilter = () => {
    setOpenFilter(true)
  }
  const theme = useTheme();
  const [person,setPerson] = React.useState<any>(null);
   const [personInputValue,setPersonInputvalue] = React.useState('')
   const [openPerson,setOpenPerson] = React.useState(false)
   const [dateCriterion,setDateCriterion]= React.useState<string>('monthly')
   const [department,setDepartment] = React.useState<any>(null)
    const [departmentInputValue,setDepartmentInputValue] = React.useState('')
    const [openDept,setOpenDept] = React.useState(false)
    const [columns,setColumns] = React.useState<GridColDef[]>([
       { field: "personName", headerName: "Full Name", flex: 1, minWidth: 180 },
       { field: "workDate", headerName: "Date", width: 130 },
    ])
    
    const [coluGroup,setColGroup] = React.useState<GridColumnGroupingModel>([
      {
        groupId: 'Basic Info',
        headerAlign:'center',
        description: '',
        children:[
          {
            field:'personName',
          },
         
        ]
      },
      {
         groupId: 'Overtime',
        headerAlign:'center' as GridAlignment,
        description: '',
        children:[]
      }
    ])
    const {data:departments,isLoading:departmentsLoading} = useQuery({
          queryKey:['get_departemens'],
          queryFn:()=>getOrganizationDef('LKUP000000492'),
          enabled:openDept
        })
const {activeBranch} = React.useContext(BranchContext)   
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
      const {data:otTypes,isFetching:otTypesLoading} = useQuery({
        queryKey:['get_otTypes'],
        queryFn:()=>getOtTypes(),
      })
const {data:otReport,isFetching:otReportLoading,refetch} = useQuery({
          queryKey:['otReport',department],
          queryFn:()=>getOtReport({
            startDate:fromDate?.format('YYYY-MM-DD'),
            endDate:toDate ? toDate?.format('YYYY-MM-DD') : fromDate?.format('YYYY-MM-DD'),
            personCode:person?.personcode,
            department:department?.code
          }),
          enabled:Boolean(department),
})
React.useEffect(() => {
  if (Array.isArray(otTypes) && otTypes.length > 0) {
    
    // 1. Start with your static Base Columns
    const newColumns: GridColDef[] = [
      { field: "personName", headerName: "Full Name",flex:1, },
      // { field: "workDate", headerName: "Date", width: 130 },
    ];

    // 2. Container for the dynamic OT groups
    const otSubGroups: any[] = [];

    // 3. Single Loop: Create both columns AND the group for this type at the same time
    otTypes.forEach((item: any) => {
      const ruleName = item?.ruleName;
      const logField = ruleName; // Field for Log
      // Push Log Column
      newColumns.push({
        field: logField,  
        headerName: logField,
        // width: 90, // Adding width helps alignment
        // type: 'number', // Optional: helps with aligning numbers to the right
        flex:.5,
        valueFormatter:(value)=>{
          return typeof value === 'number' ? formatMinutes(value) : value
        }
      });     

      // Create the Grouping Definition for this specific OT type
  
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
    return(
      <Stack
       sx={{
       p:1,
       }}
       spacing={1}
      >
       {
        otReportLoading||otTypesLoading ? (
         <Box sx={{alignSelf:"center"}}>
           <FadingBalls
          color={'black'}
          />
         </Box>
        ) : (
          <>
           <Paper sx={{p:1,display:'flex',alignItems:'center',justifyContent:'space-between'}} variant="outlined">
          <Typography >Overtime Report</Typography>
          <Button 
            variant="contained" 
            size="small"
            onClick={handleOpenFilter}
            >Filter</Button>
        </Paper>
        <Paper variant="outlined" sx={{p:1,height:'calc(100vh - 140px)'}}>
           {
            Array.isArray(otReport) && otReport?.length >0 ? (
              <StyledDataGrid
            rows={otReport || []}
            columns={columns}
            // columnGroupingModel={coluGroup}
            disableColumnFilter
            disableColumnSelector
            disableDensitySelector
            disableRowSelectionOnClick
            density="compact"
            loading={otReportLoading}
            getRowId={(row) => row?.personCode}
            slotProps={{
              toolbar: {
                showQuickFilter: true,
                printOptions: {
                  disableToolbarButton: true,
                },
                csvOptions: {
                  utf8WithBom: true,
                  fileName: `Overtime report from ${fromDate?.format('YYYY-MM-DD')} to ${toDate?.format('YYYY-MM-DD')}`,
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
                              Filter Report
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
          </>
        )
       }
      </Stack>
    )
}