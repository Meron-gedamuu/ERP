import * as React from 'react'
import {Stack,Tooltip,IconButton,Drawer,TextField, Divider,Box,FormControl,InputLabel,MenuItem} from '@mui/material'
import { DataGrid,GridColDef } from '@mui/x-data-grid';
// import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';
// import VisibilityIcon from '@mui/icons-material/Visibility';
import RefreshIcon from '@mui/icons-material/Refresh';
import Grid from '@mui/material/Grid'
import { useTheme } from '@mui/material/styles'
// import { DatePicker } from '@mui/x-date-pickers/DatePicker';
// import { useDemoData } from '@mui/x-data-grid-generator';
// import dateCriteria from '../../Utils/dateCriteria';
// import Select,{SelectChangeEvent} from '@mui/material/Select';
// import useDate from '../../Utils/hooks/useDate';
import EmployeeForm from './employeeForm';
import { useQuery } from '@tanstack/react-query';
import getUsersForDb from '../../api/User/getUsersForDB';
import { DrawerHeader } from '../root';
import { BranchContext } from '../../components/context/branchContext';
const columns: GridColDef[] = [
    { field: 'firstName', headerName: 'First Name', width: 150 },
    {field:'lastName',headerName:'Last Name',width:150},
    {field:'genderdesc',headerName:'Gender',width:150},
    {field:'branchdesc',headerName:'Branch',width:150,
        valueGetter:((params)=>{
            const branachDescriptions = params?.row?.organizationunitdefinition?.map((org:any)=>org?.branchdesc)?.join(',')
            return branachDescriptions
        })
    },  
    {field:'objdesc',headerName:'State',width:150},  
  ];
export default function Employees(){
    const {activeBranch} = React.useContext(BranchContext)
    const {data:userForDb,isLoading,refetch,isRefetching} = useQuery({
        queryFn:()=>getUsersForDb(activeBranch),
        queryKey:['userForDb']
      })
const theme = useTheme()
const [openDrawer,setOPenDrawer] = React.useState(false)
// const [dateCriterion,setDateCriterion]=React.useState<string>('showAll')
// const handleDateCriterialChange = (e:SelectChangeEvent)=>{
//   setDateCriterion(e.target.value)
// }
// const {
// fromDate,
// toDate,
// handleFromDate,
// handleToDate,
// } = useDate(dateCriterion)
const access = JSON.parse(localStorage.getItem('access') as string)
const hasEmployeeGeneralAccess = access?.find((acc:any)=>acc.description === 'Employee General Tab')
React.useEffect(()=>{
    document.title = `Employees | For Loop Inventory`
    },[])
    return (
      <>
      {
        // hasEmployeeGeneralAccess 
        true
        && (
            <div style={{paddingLeft:theme.spacing(4),paddingRight:0}}>
            <h2>Users</h2>
            <Grid container spacing={2} sx={{border:'1px solid black',mt:1,pr:1}}>
                <Grid item xs={12} sm={4}>
                <Stack direction="row">
                {/* <Tooltip title="Show">
               <IconButton
               >
                   <VisibilityIcon fontSize='large'/>
               </IconButton>
               </Tooltip> */}
               {/* <Divider orientation='vertical' flexItem/> */}
               <Tooltip title="Refresh">
               <IconButton 
               onClick={()=>refetch()}
               >
                   <RefreshIcon fontSize='large'/>
               </IconButton>
               </Tooltip>
               {/* <Divider orientation='vertical' flexItem/> */}
               {/* <Tooltip title="Print">
               <IconButton >
                   <PrintIcon fontSize='large' />
               </IconButton>
               </Tooltip> */}
               <Divider orientation='vertical' flexItem/>
               <Tooltip title="New">
               <IconButton onClick={()=>setOPenDrawer(true)}>
                   <AddIcon fontSize='large'/>
               </IconButton>
               </Tooltip>
               <Divider orientation='vertical' flexItem/>
           </Stack>
                </Grid>
                <Grid item xs={12} sm={4}>
                {/* <Stack gap={1} sx={{pb:1,pr:1}}>
                <FormControl fullWidth>
                            <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
                            <Select
                                labelId="demo-simple-select-label"
                                id="demo-simple-select"
                                value={dateCriterion}
                                label="Date criteria"
                                onChange={handleDateCriterialChange}
                                // defaultValue={'showAll'}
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
                            
                            <Stack direction={'row'} gap={2} sx={{mt:.5}}>
                            <DatePicker
                            disableFuture
                            slotProps={{textField:{size:'small',fullWidth:true}}}
                            label={dateCriterion==='atdo'?'Date':"From"}
                            value={fromDate}
                            onChange={newValue=>handleFromDate(newValue)}
                            disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
                            />
                            <DatePicker
                                disableFuture
                                sx={{display:dateCriterion==='atdo'?'none':''}}
                                slotProps={{textField:{size:'small',fullWidth:true}}}
                                label="To"
                                value={toDate}
                                onChange={newValue=>handleToDate(newValue)}
                                disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
                                />
                         </Stack>
                </Stack> */}
                </Grid>
                {/* <Grid item xs={12} sm={4}>
                    <Stack gap={1}>
                    <TextField label="Code"/>
                    </Stack>
                </Grid> */}
               
               
            </Grid>
            <Box sx={{height:555,mt:1}}>
        
            <DataGrid
             loading={isLoading || isRefetching}
             columns={columns}
             rows={userForDb?userForDb:[]}
             getRowId={(row)=>row.personcode}
             />
                {
                        openDrawer&&(
                            <Drawer
                            anchor='right'
                            open={openDrawer}
                            onClose={()=>setOPenDrawer(false)}
                            >
                            <EmployeeForm 
                            closeForm={()=>setOPenDrawer(false)}
                            makeUser
                            />
                            </Drawer>
                        )
                    }
    </Box>
            </div>
        )
      }
      </>
    )
}