import Stack from "@mui/material/Stack";
import FormWrapper from "../../../components/common/formWrapper";
import { useNavigate } from "react-router-dom";
import { Autocomplete, Box, Button, Checkbox, Chip, Divider, FormControlLabel, Grid, IconButton, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Paper, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, TextField, Typography, useTheme } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { GridColDef, GridRowSelectionModel, GridToolbar } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../../components/common/styledDataGrid";
import React, { useCallback, useContext, useState } from "react";
import { TabPanelProps } from "../../employee/employeeForm";
import shiftComponents from "../../../Utils/shiftComponents";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useMutation, useQuery } from "@tanstack/react-query";
import getOrganizationDef from "../../../api/User/getOrganizationDef";
import { Search } from "@mui/icons-material";
import dayjs, { Dayjs } from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
dayjs.extend(isSameOrBefore);
import Close from "@mui/icons-material/Close";
import getSessions from "../../../api/hr/session/getSessions";
import { FadingBalls } from "react-cssfx-loading";
import getUsersForDb from "../../../api/User/getUsersForDB";
import { BranchContext } from "../../../components/context/branchContext";
import createShift from "../../../api/hr/shift/createShift";
import toast,{Toaster} from 'react-hot-toast'
type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

type Session = string; // or replace `string` with a union like: 'morning' | 'afternoon' | 'night'

export type WeeklySessions = {
  [key in DayOfWeek]: Session[];
};
type Day = string; // could be 1 to 31 depending on the month
export type MonthlySessions = {
  [date in Day]?: Session[];
};
const employeeColumns:GridColDef[] = [
  {
    field:'firstName',
    headerName:'First Name',
    flex:1,
  },
  {
    field:'middleName',
    headerName:'Middle Name',
    flex:1,
  },
  {
    field:'lastName',
    headerName:'Last Name',
    flex:1,
  },
  {
    field:'department',
    headerName:'Dept',
    flex:1,
     valueGetter:((_,row)=>{
            return row?.department?.description
      })
  },
  {
    field:'branch',
    headerName:'Branch',
    flex:1,
     valueGetter:((_,row)=>{
      const branachDescriptions = row?.organizationunitdefinition?.map((org:any)=>org?.branchdesc)?.join(',')
      return branachDescriptions
    })
  },
]

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`employee-tabpanel-${index}`}
      aria-labelledby={`employee-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{pt:0,}}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `employee-tab-${index}`,
    'aria-controls': `employee-tabpanel-${index}`,
  };
}

export default function HrShiftForm() {
    const navigate = useNavigate();
    const theme = useTheme();
    const {activeBranch} = useContext(BranchContext)
    const [shiftComponent,setShiftComponent] = useState(shiftComponents[0])
    // const [shiftComponentInputValue,setShiftComponentInputValue] = useState(shiftComponents[0].label)
    const [from,setFrom] = useState<Dayjs|null>(null)
    const [to,setTo] = useState<Dayjs|null>(null)
    const [branch,setBranch] = React.useState<any>([])
    const [branchInputValue,setBranchInputValue] = React.useState('')
    const [openBranch,setOpenBranch] = useState(false)
    const {data:branches,isLoading:branchesLoading} = useQuery({
      queryKey:['branches'],
      queryFn:()=>getOrganizationDef('LKUP000000491'),
      enabled:openBranch
    })
    const {data:employees,isFetching:employeesLoading} = useQuery({
          queryFn:()=>getUsersForDb(activeBranch),
          queryKey:['userForDb']
        })
    const [department,setDepartment] = React.useState<any>(null)
    const [departmentInputValue,setDepartmentInputValue] = React.useState('')
    const [openDept,setOpenDept] = useState(false)
    const {data:departments,isLoading:departmentsLoading} = useQuery({
      queryKey:['get_departemens',shiftComponent],
      queryFn:()=>getOrganizationDef('LKUP000000492'),
      enabled:openDept || shiftComponent.id === 2
    })
    const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
    const [selectedDepts, setSelectedDepts] = React.useState<string[]>([]);
    const handleDeptSelectionToggle = (value: string) => () => {
      const currentIndex = selectedDepts.indexOf(value);
      const newChecked = [...selectedDepts];

      if (currentIndex === -1) {
        newChecked.push(value);
      } else {
        newChecked.splice(currentIndex, 1);
      }

      setSelectedDepts(newChecked);
    };
    const [tabValue, setTabValue] = React.useState(0);
      const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setTabValue(newValue);
      };
    const daysOfWeek:DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
     const {data:sessions,isFetching:sessionsLoading} = useQuery({
           queryKey:['get_sessions'],
           queryFn:()=>getSessions()
        })
   // Predefined work sessions
   const [selectedWeeklySessions, setSelectedWeeklySessions] = useState<WeeklySessions>(
    {
    monday: [], tuesday: [], wednesday: [], thursday: [], friday: [], saturday: [], sunday: []
   }
)
  ;
  
  const handleWeeklySessionChange = useCallback((day:DayOfWeek, sessionId:string) => {
    setSelectedWeeklySessions(prev => ({
      ...prev,
      [day]: prev[day].includes(sessionId)
        ? prev[day].filter(id => id !== sessionId) // Remove if already selected
        : [...prev[day], sessionId] // Add if not selected
    }));
  },[])
  const [selectedMonthlySessions, setSelectedMonthlySessions] = useState<MonthlySessions>({});
  const handleMonthlySessionChange = useCallback((date:number, sessionId:string) => {
    setSelectedMonthlySessions(prev => {
      const currentSelections = prev[date] ? [...prev[date]] : [];
      const updatedSelections = currentSelections.includes(sessionId)
        ? currentSelections.filter(id => id !== sessionId)
        : [...currentSelections, sessionId];

      return {
        ...prev,
        [`${date}`]: updatedSelections
      };
    });
  },[])
   const getDaysInMonth = useCallback((year:number, month:number) => {
    const date = new Date(year, month, 1);
    const days = [];
    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  },[])
 const currentYear = new Date().getFullYear();
 const daysForMonthlyView = getDaysInMonth(currentYear, 6);
/**
 * Generates shift data for each selected employee for the given date range.
 * @param selectedEmployees Array of employee objects (must have a unique 'reference' or 'id' property)
 * @returns Array of shift assignment objects: { reference, date, session }
 */
function generateShiftAssignments(
  selectedReferences: { component: string; reference: string }[],
  type: 'weekly' | 'monthly'
) {
  if (!from || !to) return [];
  const start = from.startOf('day');
  const end = to.startOf('day');
  const assignments: { component: string; reference: string; date: string; session: string }[] = [];
  const dayNames: DayOfWeek[] = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  let current = start.clone();
  while (current.isSameOrBefore(end, 'day')) {
    if (type === 'weekly') {
      const dayOfWeek = dayNames[current.day()] as DayOfWeek;
      const sessionsForDay = selectedWeeklySessions[dayOfWeek] || [];
      for (const { component, reference } of selectedReferences) {
        for (const sessionId of sessionsForDay) {
          assignments.push({
            component,
            reference,
            date: current.format('YYYY-MM-DD'),
            session: sessionId,
          });
        }
      }
    } else if (type === 'monthly') {
      const dateKey = `${current.date()}`;
      const sessionsForDay = selectedMonthlySessions[dateKey] || [];
      for (const { component, reference } of selectedReferences) {
        for (const sessionId of sessionsForDay) {
          assignments.push({
            component,
            reference,
            date: current.format('YYYY-MM-DD'),
            session: sessionId,
          });
        }
      }
    }
    current = current.add(1, 'day');
  }
  return assignments;
}
const shiftMutation = useMutation({
  mutationKey:['create_shift'],
  mutationFn:createShift,
  onSuccess:()=>{
    toast.success('Shift Successfuly Created');
    setSelectedWeeklySessions( {
    monday: [], tuesday: [], wednesday: [], thursday: [], friday: [], saturday: [], sunday: []
   })
    setSelectedMonthlySessions({})
    setRowSelectionModel([])
    setSelectedDepts([])
  },
  onError:(error)=>{
    toast.error(error.message)
  }
})
const handleShiftCreation = ()=>{
  if(shiftMutation.isPending){
    return;
  }
   if(!from && !to) {
    toast.error('Please select a valid date range')
    return;
  }
  // if(selectedDepts.length === 0 && rowSelectionModel.length === 0 ){
  //   toast.error('Please Select Employees or Departments');
  //   return
  // }
  if(shiftComponent.id == 1 && rowSelectionModel.length === 0){
    toast.error('Please Select Employees');
    return
  }
  if(shiftComponent.id == 2 && selectedDepts.length === 0){
    toast.error('Please Select Departments');
    return
  }
  if (
    tabValue == 0 &&
    Object.values(selectedWeeklySessions).every((sessions) => sessions.length === 0)
  ) {
    toast.error('Please Select Weekly Sessions');
    return;
  }
  if (
    tabValue == 1 &&
    Object.values(selectedMonthlySessions).every((sessions) => !sessions || sessions.length === 0)
  ) {
    toast.error('Please Select Monthly Sessions');
    return;
  }
  const empRef = rowSelectionModel.map((emp)=>(
    {
      component:'1',
      reference:emp as string,
    }
  ))
  const deptRef = selectedDepts.map((dept)=>(
    {
      component:'2',
      reference:dept,
    }
  ))
  const references = shiftComponent.id === 1 ? empRef : deptRef
  const type:'weekly'|'monthly' = tabValue === 0 ? 'weekly' : 'monthly'
  // const shiftData = generateShiftAssignments(references,type)
  const shiftData = {
    selectedReferences: references,
    type,
    from:from?.toISOString() as string,
    to:to?.toISOString() as string,
    selectedMonthlySessions,
    selectedWeeklySessions,
  }
  shiftMutation.mutate(shiftData)
}
  return(
      <>
      <FormWrapper
         onSave={() => handleShiftCreation()}
         onCancel={() => navigate(-1)}
         loading={shiftMutation.isPending}
        >
        <Box 
        sx={
        {
        display:'flex',
        alignItems:'center',
        justifyContent:'space-between',
        px:1,
        }}>
        <Typography>
        {
        
        'Shift Assignment'
        }
        </Typography>
        <IconButton
        onClick={()=>{
        navigate(-1)
        }}
        >
        <Close color='error'/>
         </IconButton>
         </Box>
        <Stack
         spacing={1}
         sx={{
         p:1,
         height:`calc(100vh - 80px)`,
         overflowY:'auto',
        overflowX:'hidden'
         }}
        >
        <Grid 
        container 
        spacing={1}
        alignItems={'center'}
        sx={{ 
            p: 1,
            backgroundColor: 'white',
        }}
           >
        <Grid
         item
         xs={12}
         sm={3}
        >
        <DatePicker
          label="From"
          sx={{ width: '100%' }}
          value={from}
          onChange={(newDate)=>setFrom(newDate)}
        />
        </Grid>
        <Grid
         item
         xs={12}
         sm={3}
        >
        <DatePicker
          label="To"
          sx={{ width: '100%' }}
          value={to}
          onChange={(newDate)=>setTo(newDate)}
        />
        </Grid>
          {/* <Grid
         item
         xs={12}
         sm={3}
        >
        <Autocomplete
          sx={{ width: '100%' }}
          options={shiftComponents}
          value={shiftComponent}
          inputValue={shiftComponentInputValue}
          onChange={(e,newValue:any)=>{
            setShiftComponent(newValue)
          }}
           onInputChange={(e,newValue:string)=>{
            setShiftComponentInputValue(newValue)
          }}
          renderInput={(params) => <TextField {...params} label="Assign to" />}
        />
        </Grid> */}
        <Grid
         item
         xs={12}
         sm={3}
        >
         <Autocomplete
            multiple
            disableClearable
            disableCloseOnSelect
            value={branch}
            onChange={(event: any, newValue: any) => {
            setBranch(newValue);
            }}
            inputValue={branchInputValue}
            onInputChange={(event, newInputValue) => {
            setBranchInputValue(newInputValue);
            }}
            options={branches || []}
            open={openBranch}
            onOpen={()=>setOpenBranch(true)}
            onClose={()=>setOpenBranch(false)}
            loading={branchesLoading}
            getOptionLabel={(option:any)=>option?.description}
            renderInput={(params) => <TextField {...params} size='small' label="Branch"/>}
            renderOption={(props, option, { inputValue,selected })=>{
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
          {
            shiftComponent.id === 1 && (
    <Grid
         item
         xs={12}
         sm={3}
        >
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
                {part.text.toUpperCase()}
              </span>
            ))}
          </div>
        </li>
        </Box>
        
      );
    }}
    />
    </Grid>
    )
    }
    <Grid
     item
     xs={12}
     sm={3}
       sx={{
      alignSelf:'flex-end'
     }}
    >
    {/* <Stack
      direction={'row'}
      alignItems={'cener'}
      spacing={1}
    >
      <Divider orientation="vertical" flexItem/> */}
     <Button
     size="small"
     endIcon={<Search/>}
    >
     Search
    </Button>
    {/* </Stack> */}
    </Grid>
        </Grid>
        <Stack
         sx={{
            // border:'1px solid white',
            height:'calc(100vh - 180px)',
            overflowY:'auto',
         }}
        >
         {
          sessionsLoading ? (
            <Box
             sx={{
              alignSelf:'center'
             }}
            >
              <FadingBalls color="black"/>
            </Box>
          ):
          (
          <Grid
         container
         spacing={1}
        >
        <Grid
         item
         xs={12}
         sm={6}
        >
        <Stack
         spacing={1}
        >
         <Stack
          direction={'row'}
          alignItems={'center'}
          spacing={1}
         >
           {
            shiftComponents.map((comp)=>(
              <Chip 
              variant="outlined" 
              size="small" label={comp.label}
              onClick = {()=>setShiftComponent(comp)}
              color={comp.id === shiftComponent.id ? 'primary':'default'}
              />
            ))
          }
         </Stack>
           {
            shiftComponent.id === 1 ? (
               <Box
          sx={{
            height:'calc(100vh - 318px)',
            p:1,
            backgroundColor:'white',

          }}
        >
        <StyledDataGrid
          density="compact"
          rows={employees||[]}
          columns={employeeColumns}
          disableDensitySelector
          disableColumnFilter
          disableColumnSelector   
          checkboxSelection
          disableRowSelectionOnClick
          loading={employeesLoading}
          getRowId={(row)=>row.personcode}
          rowSelectionModel={rowSelectionModel}
          onRowSelectionModelChange={(newRowSelectionModel) => {  
          setRowSelectionModel(newRowSelectionModel);    
       }}
       slots={{ toolbar: GridToolbar }}
       slotProps={{
           toolbar:{
           showQuickFilter:true,
           printOptions:{
               disableToolbarButton:true,
               disableCsvExport:true,
           },
          
       }
   }}
    />
          </Box>
            ):
            (
             <>
             {
              departmentsLoading ? (
                <Box
                 sx={{
                  alignSelf:'center'
                 }}
                >
                  <FadingBalls color="black"/>
                </Box>
              ):
              (
                 <List sx={{ width: '100%', height:'calc(100vh - 280px)',overflowY:'auto', maxWidth: 360, bgcolor: 'background.paper',alignSelf:'center' }}>
                {
                departments?.map((dept:any) => {
                  const labelId = `checkbox-list-label-${dept?.code}`;
                  return (
                    <ListItem
                      key={dept?.code}
                      disablePadding
                    >
                      <ListItemButton role={undefined} onClick={handleDeptSelectionToggle(dept?.code)} dense>
                        <ListItemIcon>
                          <Checkbox
                            edge="start"
                            checked={selectedDepts.includes(dept?.code)}
                            tabIndex={-1}
                            disableRipple
                            inputProps={{ 'aria-labelledby': labelId }}
                          />
                        </ListItemIcon>
                        <ListItemText id={labelId} primary={dept?.description}/>
                      </ListItemButton>
                    </ListItem>
                  );
                })}
              </List>
              )
             }
             </>
            )
           }
        </Stack>
        </Grid>
         <Grid
         item
         xs={12}
         sm={6}
        >
        <Stack
         sx={{
            height:'calc(100vh - 285px)',
            p:1,
            backgroundColor:'white',
         }}
        >
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="basic tabs example">
            <Tab label="Weekly" {...a11yProps(0)} />
            <Tab label="Monthly" {...a11yProps(1)} />
          </Tabs>
          </Box>
        <CustomTabPanel value={tabValue} index={0}>
               <Box
                 sx={{
                 height:'calc(100vh - 340px)',
                 overflowY:'auto',
                 p:1,
                 }}
                >
                <Box sx={{ bgcolor: '#f2f3f1', p: 2, borderRadius: 3, boxShadow: 1 }}>
                  <Grid container spacing={1}>
                    {daysOfWeek.map((day) => {
                      return (
                        <Grid 
                          item 
                          xs={12} 
                          sm={6}
                          key={day}
                          >
                          <Box
                            sx={{
                              p: 1.5,
                              minHeight: 112,
                              height: 'auto', // Allow height to adjust based on content
                              bgcolor: 'white', // Always white background
                              border: '1px solid',
                              borderColor: 'grey.200', // Always grey border
                              borderRadius: 2,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'flex-start', // Align content to top
                              boxShadow: 1,
                              textTransform:'capitalize',
                              transition: 'background-color 0.2s, border-color 0.2s',
                              '&:hover': { bgcolor: '#f1fee4', cursor: 'pointer' }, // Consistent hover
                            }}
                          >
                            <Typography variant="h5" component="span" sx={{ fontWeight: 'extrabold', color: 'grey.800', mb: 1 }}>
                              {day}
                            </Typography>
                            {/* Always render session checkboxes for all days */}
                            <Stack spacing={2} sx={{ width: '100%', mt: 0.5, }}>
                              {sessions.map((session:any) => (
                                <FormControlLabel
                                  key={session?.code}
                                  control={
                                    <Checkbox
                                      size="small" // Smaller checkbox for monthly view
                                      checked={selectedWeeklySessions[day].includes(session?.code)}
                                      onChange={() => handleWeeklySessionChange(day, session?.code)}
                                      sx={{
                                        // color: 'secondary.main',
                                        // '&.Mui-checked': { color: 'secondary.main' },
                                        p: 0.5, // Reduced padding
                                      }}
                                    />
                                  }
                                  label={
                                    <Typography variant="body2" sx={{color: 'grey.700', lineHeight: 1 }}>
                                      {session.description} 
                                    </Typography>
                                  }
                                  sx={{ m: 0, width: '100%', justifyContent: 'flex-start' }} // No margin, full width
                                />
                              ))}
                            </Stack>
                          </Box>
                        </Grid>
                      );
                    })}
                  </Grid>
                </Box>
              </Box>    
        </CustomTabPanel>
        <CustomTabPanel index={1} value={tabValue}>
                <Box
                 sx={{
                 height:'calc(100vh - 340px)',
                 overflowY:'auto',
                 p:1,
                 }}
                >
                <Box sx={{ bgcolor: '#f2f3f1', p: 2, borderRadius: 3, boxShadow: 1 }}>
                  <Grid container spacing={1}>
                    {daysForMonthlyView.map((day, index) => {
                      const date = day.getDate();
                      return (
                        <Grid 
                          item 
                          xs={12} 
                          sm={6}
                          key={index}
                          >
                          <Box
                            sx={{
                              p: 1.5,
                              minHeight: 112,
                              height: 'auto', // Allow height to adjust based on content
                              bgcolor: 'white', // Always white background
                              border: '1px solid',
                              borderColor: 'grey.200', // Always grey border
                              borderRadius: 2,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'flex-start', // Align content to top
                              boxShadow: 1,
                              transition: 'background-color 0.2s, border-color 0.2s',
                              '&:hover': { bgcolor: '#f1fee4', cursor: 'pointer' }, // Consistent hover
                            }}
                          >
                            <Typography variant="h5" component="span" sx={{ fontWeight: 'extrabold', color: 'grey.800', mb: 1 }}>
                              {day.getDate()}
                            </Typography>
                            {/* Always render session checkboxes for all days */}
                            <Stack spacing={2} sx={{ width: '100%', mt: 0.5, }}>
                              {sessions.map((session:any) => (
                                <FormControlLabel
                                  key={session.code}
                                  control={
                                    <Checkbox
                                      size="small" // Smaller checkbox for monthly view
                                      checked={selectedMonthlySessions[date]?.includes(session.code) || false}
                                      onChange={() => handleMonthlySessionChange(date, session.code)}
                                      sx={{
                                        // color: 'secondary.main',
                                        // '&.Mui-checked': { color: 'secondary.main' },
                                        p: 0.5, // Reduced padding
                                      }}
                                    />
                                  }
                                  label={
                                    <Typography variant="body2" sx={{color: 'grey.700', lineHeight: 1 }}>
                                      {session.description} 
                                    </Typography>
                                  }
                                  sx={{ m: 0, width: '100%', justifyContent: 'flex-start' }} // No margin, full width
                                />
                              ))}
                            </Stack>
                          </Box>
                        </Grid>
                      );
                    })}
                  </Grid>
                </Box>
              </Box>    
        </CustomTabPanel>
        </Stack>
        </Grid>
        </Grid>
          )
         }
        </Stack>
        </Stack>
        </FormWrapper>
        <Toaster/>
      </>
    )
}