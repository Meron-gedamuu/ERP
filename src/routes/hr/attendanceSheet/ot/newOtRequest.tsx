import { Autocomplete, Box, Button, Checkbox, Chip, Divider, FormControl, FormControlLabel, FormGroup, Grid, IconButton, InputLabel, ListItemText, MenuItem, Paper, Select, Stack, TextField, Typography, useTheme } from "@mui/material";
import useSmallScreen from "../../../../Utils/hooks/useSmallScreen";
import CloseIcon from '@mui/icons-material/Close';
import * as React from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import getOrganizationDef from "../../../../api/User/getOrganizationDef";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { StyledDataGrid } from "../../../../components/common/styledDataGrid";
import getUsersForDb from "../../../../api/User/getUsersForDB";
import { BranchContext } from "../../../../components/context/branchContext";
import { GridColDef, GridRowModel, GridRowSelectionModel, GridToolbar} from "@mui/x-data-grid";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs, { Dayjs } from "dayjs";
import createManualOt from "../../../../api/hr/attendance/ot/createManualOt";
import toast from "react-hot-toast";
import getOtTypes from "../../../../api/hr/attendance/ot/getOtTypes";
interface NewOtRequestProps{
    onClose:()=>void
}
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
    flex:.5,
  },
  {
    field:'department',
    headerName:'Dept',
    flex:.5,
     valueGetter:((_,row)=>{
            return row?.department?.description
      })
  },
]
const otTypeColumns:GridColDef[] = [
      {
        field:'description',
        headerName:'OT Type',
        flex:.5,
      },
      {
        field:'workedHour',
        headerName:'Worked Hour',
        flex:.5,
        editable:true,
        type:'number'
      },
  ]
export default function NewOtRequest({onClose}:NewOtRequestProps){
    const {smallScreen,mediumScreen} = useSmallScreen()
    const {activeBranch} = React.useContext(BranchContext)
    const [department,setDepartment] = React.useState<any>(null)
    const [date,setDate] = React.useState<Dayjs|null>(dayjs())
    const [selectedOtTypes,setSelectedOtTypes] = React.useState<GridRowSelectionModel>([])
    const theme = useTheme();
    const [departmentInputValue,setDepartmentInputValue] = React.useState('')
    const [openDept,setOpenDept] = React.useState(false)
    const [selectedEmployees, setSelectedEmployees] = React.useState<GridRowSelectionModel>([]);
    const {data:departments,isLoading:departmentsLoading} = useQuery({
          queryKey:['get_departemens'],
          queryFn:()=>getOrganizationDef('LKUP000000492'),
          enabled:openDept
        })
   const {data:employees,isFetching:employeesLoading} = useQuery({
          queryFn:()=>getUsersForDb(activeBranch),
          queryKey:['userForDb']
        })
     const {data:otTypes,isFetching:otTypesLoading} = useQuery({
       queryKey:['get_otTypes'],
       queryFn:()=>getOtTypes(),
     }) 
  const [otTypeOptions,setOtTypeOptions] = React.useState<any[]>([])
 const processRowUpdate = (newRow: GridRowModel, oldRow: GridRowModel) => {
    const updatedRow = { ...oldRow, ...newRow };
    setOtTypeOptions((prevRows) =>
      prevRows.map((row) => (row.id === updatedRow.id ? updatedRow : row))
    );
    return updatedRow;
  };
  const selectdOtDetails = otTypeOptions.filter((otType)=>selectedOtTypes.includes(otType.id))
  const {mutate:mutateManualOt,isPending:manualOtLoading} = useMutation({
    mutationFn:createManualOt,
    onSuccess:()=>{
      toast.success('OT created successfully')
      onClose()
    },
    onError:(error)=>{
      toast.error(error.message)
    }
  })
  const onSubmit = ()=>{
    const payload:any[] = []
    selectedEmployees.forEach((employee)=>{
      selectdOtDetails.forEach((otType)=>{
        payload.push({
          employee:employee,
          otType:otType.id,
          workDate:date?.format('YYYY-MM-DD'),
          workedHour:otType.workedHour
        })
      })
    })
    mutateManualOt(payload)
    // console.log(payload)
  }
  React.useEffect(()=>{
    if(Array.isArray(otTypes) && otTypes.length>0){
      setOtTypeOptions(otTypes.map((otType:any)=>({
        id:otType.id,
        description:otType.ruleName,
        workedHour:0,
      })))
    }
  },[otTypes])
    return(
      <Stack
       spacing={1}
       sx={{
        p:1,
        width:smallScreen||mediumScreen ? "100%" : 850,
        height:'calc(100vh - 70px)',
        overflowX:'hidden'
       }}
      >
       <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'space-between'}
       >
        <Typography>
          New Overtime
        </Typography>
        <IconButton
          onClick={onClose}
        >
          <CloseIcon color="error"/>
        </IconButton>
        </Stack> 
        <Divider/>
        <Grid
         container
         spacing={1}
         columnSpacing={{xs:1,sm:2}}
        >
          <Grid
            item
            xs={12}
            sm={7}
          >
         <Paper variant="outlined" sx={{p:1}}>
          <Stack
           spacing={1}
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
              getOptionLabel={(option: any) => option?.description}
              isOptionEqualToValue={(option, value) => option.code === value.code}
              renderOption={(props, option, { inputValue })=>{
                const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                const descriptionParts = parse(option.description, descriptionMatches);
                return (
                  
                  <Box component='li' sx={{ display: "flex", width: '100%' }} {...props} key={option?.code} >
                    <Box sx={{ flexGrow: 1 }}>
                      {descriptionParts?.map((part: any, index: number) => (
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
                    </Box>
                  </Box>
                  
                );
              }}
              />
            <Box
             sx={{
                height:'calc(100vh - 220px)',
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
          loading={employeesLoading}
          getRowId={(row)=>row.personcode}
          rowSelectionModel={selectedEmployees}
          onRowSelectionModelChange={(newRowSelectionModel) => {  
          setSelectedEmployees(newRowSelectionModel);    
        }}
        slots={{ toolbar: GridToolbar }}
        slotProps={{
           toolbar:{
           showQuickFilter:true,
           printOptions:{
               disableToolbarButton:true,
               disableCsvExport:true,
           },}
            }}
            />
            </Box>
          </Stack>
         </Paper>
          </Grid>
           <Grid
            item
            xs={12}
            sm={5}
          >
           <Paper variant="outlined" sx={{p:1}}>
            <Stack 
             spacing={1}
             sx={{
              height:'calc(100vh - 170px)',
             }}
            >
             <Paper variant="outlined" sx={{p:1}}>
              <DatePicker
              label="Date"
              value={date}
              onChange={(newValue)=>setDate(newValue)}
              sx={{width:'100%'}}
             />
             </Paper>
             
              <Paper variant="outlined" sx={{p:1,flexGrow:1,display:'flex',flexDirection:'column',gap:1,}}>
                 <Typography variant="subtitle2" fontWeight={'bold'}>OT Types</Typography>
                <Box 
                 sx={{
                  height:'calc(100vh - 350px)',
                 }}
                >
                <StyledDataGrid
                  columns={otTypeColumns}
                  rows={otTypeOptions}
                  disableDensitySelector
                  disableColumnFilter
                  disableColumnSelector
                  checkboxSelection
                  density="compact"
                  hideFooter
                  rowSelectionModel={selectedOtTypes}
                  onRowSelectionModelChange={(newRowSelectionModel) => {  
                  setSelectedOtTypes(newRowSelectionModel);    
                  }}
                  processRowUpdate={processRowUpdate}
                  loading={otTypesLoading}
                />
                </Box>
              </Paper>
              <Paper
               variant="outlined"
               sx={{
                 p:1,
                 width:'100%',
                 display:'flex',
                 gap:1,
                 justifyContent:'flex-end'
               }}
              >
                <Button
                 variant="text"
                 color="inherit"
                 onClick={()=>onClose()}
                 size="small"
                >
                  Cancel
                </Button>
                <Button
                 variant="contained"
                 color="primary"
                 onClick={()=>onSubmit()}
                 size="small"
                 disabled={manualOtLoading}
                >
                  Submit
                </Button>
              </Paper>
            </Stack>
           </Paper>
          </Grid>
        </Grid>
      </Stack>
    )
}