import { Autocomplete, Box, Button, Checkbox, Chip, Divider, FormControl, FormControlLabel, FormGroup, Grid, IconButton, InputLabel, ListItemText, MenuItem, Paper, Select, Stack, TextField, Typography, useTheme } from "@mui/material";
import useSmallScreen from "../../../../Utils/hooks/useSmallScreen";
import CloseIcon from '@mui/icons-material/Close';
import * as React from 'react';
import { useQuery } from '@tanstack/react-query';
import getOrganizationDef from "../../../../api/User/getOrganizationDef";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { StyledDataGrid } from "../../../../components/common/styledDataGrid";
import getUsersForDb from "../../../../api/User/getUsersForDB";
import { BranchContext } from "../../../../components/context/branchContext";
import { GridColDef, GridRowSelectionModel, GridToolbar } from "@mui/x-data-grid";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs, { Dayjs } from "dayjs";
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
    flex:1,
     valueGetter:((_,row)=>{
            return row?.department?.description
      })
  },
 
]
const otTypeOptions:string[] = ['Normal OT','Weekend OT','Holiday OT']
export default function NewOtRequest({onClose}:NewOtRequestProps){
    const {smallScreen} = useSmallScreen()
    const {activeBranch} = React.useContext(BranchContext)
    const [department,setDepartment] = React.useState<any>(null)
    const [date,setDate] = React.useState<Dayjs|null>(dayjs())
    const [otTypes,setOtTypes] = React.useState<string[]>([])
    const theme = useTheme();
    const [departmentInputValue,setDepartmentInputValue] = React.useState('')
    const [openDept,setOpenDept] = React.useState(false)
    const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
    const {data:departments,isLoading:departmentsLoading} = useQuery({
          queryKey:['get_departemens'],
          queryFn:()=>getOrganizationDef('LKUP000000492'),
          enabled:openDept
        })
   const {data:employees,isFetching:employeesLoading} = useQuery({
          queryFn:()=>getUsersForDb(activeBranch),
          queryKey:['userForDb']
        })
    return(
      <Stack
       spacing={1}
       sx={{
        p:1,
        width:smallScreen ? "100%" : 850,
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
          New Overtime Request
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
             
              <Paper variant="outlined" sx={{p:1,flexGrow:1,}}>
                 <Typography variant="subtitle2">OT Types</Typography>
             <FormGroup>
              {otTypeOptions.map((ot)=> (
                <FormControlLabel
                 key={ot}
                 control={
                  <Checkbox
                   checked={otTypes.includes(ot)}
                   onChange={(e)=>{
                    const checked = e.target.checked;
                    setOtTypes(prev => checked ? [...prev, ot] : prev.filter(x => x !== ot));
                   }}
                  />
                 }
                 label={ot}
                />
              ))}
             </FormGroup>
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
                 onClick={()=>onClose()}
                 size="small"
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