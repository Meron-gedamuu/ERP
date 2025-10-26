import * as React from 'react'
import {Stack,Drawer, Divider,Box, Paper, Typography, Button, Modal, Menu, MenuItem} from '@mui/material'
import {GridActionsCellItem, GridColDef, GridRowSelectionModel, GridToolbar } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import EmployeeForm from './employeeForm';
import { useMutation, useQuery } from '@tanstack/react-query';
import getUsersForDb from '../../api/User/getUsersForDB';
import { BranchContext } from '../../components/context/branchContext';
import { StyledDataGrid } from '../../components/common/styledDataGrid';
import { useNavigate } from 'react-router-dom';
import { Fingerprint } from '@mui/icons-material';
import SaveToMachineForm from './saveToMachineForm';
import EditIcon from '@mui/icons-material/Edit';
import LockReset from '@mui/icons-material/LockReset';
import resetPassword from '../../api/User/resetPassword';
import toast, { Toaster } from 'react-hot-toast';
import EmployeeBulkUpdateForm from './bulkUpdateForm';
export default function Employees(){
  const {activeBranch} = React.useContext(BranchContext)
  const navigate = useNavigate()
  const {data:userForDb,isLoading,refetch,isRefetching} = useQuery({
      queryFn:()=>getUsersForDb(activeBranch),
      queryKey:['userForDb']
    })
  const resetPasswordMutation = useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      toast.success('Password reset successfully')
    },
    onError: (error:any) => {
      toast.error(error.message || 'Failed to reset password')
    }
  })
const [openDrawer,setOPenDrawer] = React.useState(false)
const [openSaveToMachine,setOpenSaveToMachine] = React.useState(false)
const inputForMachineFormRef = React.useRef<{name:string,id:string}|null>(null)
const handleSaveToMachineClose = ()=>{
  setOpenSaveToMachine(false)
  inputForMachineFormRef.current = null;
}
const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
const [openBulkUpdate,setOpenBulkUpdate] = React.useState(false)
// const [dateCriterion,setDateCriterion]=React.useState<string>('showall')
// const handleDateCriterialChange = (e:SelectChangeEvent)=>{
//   setDateCriterion(e.target.value)
// }
// const {
// fromDate,
// toDate,
// handleFromDate,
// handleToDate,
// } = useDate(dateCriterion)
const columns: GridColDef[] = React.useMemo(()=>(
   [
  { field: 'personcode', headerName: 'Code',flex:.5},
  { field: 'titleDescription', headerName: 'Title',flex:.5},
    { field: 'firstName', headerName: 'First Name',flex:1 },
    { field: 'middleName', headerName: 'Middle Name',flex:1 },
    {field:'lastName',headerName:'Last Name',flex:.5,},
    {field:'genderdesc',headerName:'Gender',flex:.5},
    {field:'department',headerName:'Department',flex:1,
         valueGetter:((_,row)=>{
            return row?.department?.description
        })
    },
    {field:'branchdesc',headerName:'Branch',flex:1,
        valueGetter:((_,row)=>{
            const branachDescriptions = row?.organizationunitdefinition?.map((org:any)=>org?.branchdesc)?.join(',')
            return branachDescriptions
        })
    },  
    {
      field:'objectStateDefinition',
      headerName:'State',flex:0.5,
      valueFormatter:((_,row)=>{
          const states = row?.objectStateDefinition?.map((state:any)=>state?.description)?.join(',')
          return states
        })
    },  
     {
      field:'identification',
      headerName:'Bio id',
      flex:.5,
      valueFormatter:((_,row)=>{
          const bioMetricId = row?.identification?.find((id:any)=>id?.typeDescription === 'Biometric Id')
          return bioMetricId ? bioMetricId?.idNumber : '-'
        })
    },  
    {
      field:'actions',
      type:'actions',
      flex:1,
      getActions:({id,row})=>{
         return [
          <GridActionsCellItem
            icon={<Fingerprint color='primary'/>}
            label="Assign Bio id"
            onClick={()=>{
              inputForMachineFormRef.current = {name:`${row?.firstName}.${row?.middleName?.at(0)||''}`,id:id as string,}
              setOpenSaveToMachine(true)
            }}
          />,
          <GridActionsCellItem
            icon={<LockReset color='primary'/>}
            label="Reset Password"
            disabled={!row?.usercode || resetPasswordMutation.isPending}
            onClick={()=>{
              if(!row?.usercode || resetPasswordMutation.isPending){
                return
              }
              const name = [row?.firstName, row?.middleName, row?.lastName].filter(Boolean).join(' ')
              const ok = window.confirm(`Are you sure you want to reset the password${name ? ` for ${name}` : ''}?`)
              if(!ok){
                return
              }
              resetPasswordMutation.mutate(row.usercode as string)
            }}
          />,
          <GridActionsCellItem
            icon={<EditIcon color='primary'/>}
            label="Edit"
            onClick={()=>{
              navigate(`/employees/edit/${row.personcode}`, { state: row })
            }}
          />
        ]
      }
    }
  ]
),[navigate, resetPasswordMutation])
  const [contextMenu, setContextMenu] = React.useState<{
    mouseX: number;
    mouseY: number;
  } | null>(null);
  const handleContextMenu = (event: React.MouseEvent) => {
    // if(selectedDocument?.LastObjectState === 'OSD000000044'){
    //   return 
    // }
    event.preventDefault();
    setContextMenu(
      contextMenu === null 
        ? { mouseX: event.clientX - 2, mouseY: event.clientY - 4 }
        : null,
    );
  };
 
  const handleContextMenuClose = () => {
    setContextMenu(null);
  };
React.useEffect(()=>{
    document.title = `Employees | For Loop Inventory`
    },[])
    return (
    <>
      <Stack
      spacing={1}
       sx={{
        p:1
       }}
      >
    <Paper
      sx={{
        p:1,
        display:'flex',
        alignItems:'center',
        justifyContent:'space-between',
      }}
    >
     {
      rowSelectionModel.length> 0 ?
      (
       <Button
        size='small'
        onClick={()=>setOpenBulkUpdate(true)}
       >
        Bulk Update
       </Button>
      ):
      (
      <Typography>
        Employees
     </Typography>
      )
     }
     <Stack
       direction={'row'}
       alignItems={'center'}
       justifyContent={'space-between'}
       spacing={1}
     >
          <Button
            onClick={()=>refetch()}
            sx={{
              display:'flex',
              alignItems:'center',
              gap:.5,
            
            }}
            size="small"
            >
            <RefreshIcon fontSize='small'/>
              <Typography variant='body2'>
                Refresh
              </Typography>
            </Button>
               <Divider orientation='vertical' flexItem/>
                 <Button
            onClick={()=>navigate('/employees/new')}
            sx={{
              display:'flex',
              alignItems:'center',
              gap:.5,
            
            }}
            size="small"
            >
            <AddIcon fontSize='small'/>
              <Typography variant='body2'>
                New
              </Typography>
            </Button>
     </Stack>
    </Paper>
            {/* <Grid container spacing={2} sx={{border:'1px solid black',mt:1,pr:1}}>
                <Grid item xs={12} sm={4}>
                <Stack gap={1} sx={{pb:1,pr:1}}>
                <FormControl fullWidth>
                            <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
                            <Select
                                labelId="demo-simple-select-label"
                                id="demo-simple-select"
                                value={dateCriterion}
                                label="Date criteria"
                                onChange={handleDateCriterialChange}
                                // defaultValue={'showall'}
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
                            disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'annually'||dateCriterion==='showall'}
                            />
                            <DatePicker
                                disableFuture
                                sx={{display:dateCriterion==='atdo'?'none':''}}
                                slotProps={{textField:{size:'small',fullWidth:true}}}
                                label="To"
                                value={toDate}
                                onChange={newValue=>handleToDate(newValue)}
                                disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'annually'||dateCriterion==='showall'}
                                />
                         </Stack>
                </Stack>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Stack gap={1}>
                    <TextField label="Code"/>
                    </Stack>
                </Grid>
               
               
            </Grid> */}
    <Box 
        sx={{
            height:'calc(100vh - 130px)',
            background:'white'
            }}>
            <StyledDataGrid
             loading={isLoading || isRefetching}
             columns={columns}
             rows={userForDb?userForDb:[]}
             getRowId={(row)=>row.personcode}
             density='compact'
             disableColumnFilter
             disableColumnSelector
             disableDensitySelector
             checkboxSelection
              slotProps={
                  {
                  row: {
                    onContextMenu: handleContextMenu,
                    style: { 
                      cursor: 'context-menu',
                    },
                  },
                  toolbar:{
                  showQuickFilter:true,
                  printOptions:{
                      disableToolbarButton:true
                  },
                  csvOptions:{
                      utf8WithBom:true,
                      fileName:`employees`
                  }
              }
                }
              }
                slots={{ toolbar: GridToolbar }}
                rowSelectionModel={rowSelectionModel}
                onRowSelectionModelChange={(newRowSelectionModel) => {  
               setRowSelectionModel(newRowSelectionModel);    
            }}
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
                            mode='CREATE'
                            />
                            </Drawer>
                        )
                    }
            {
              openSaveToMachine && (
                <Modal
                 open={openSaveToMachine}
                 onClose={handleSaveToMachineClose}
                >
                <Box
                  sx={{
                  position: 'absolute',
                  top: '35%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: 600,
                  bgcolor: 'background.paper',
                  border: '2px solid #000',
                  boxShadow: 24,
                  p: 1,
                  px:2,
                }}
                >
                  <SaveToMachineForm
                    onClose={handleSaveToMachineClose}
                    name={inputForMachineFormRef.current?.name||''}
                    id={inputForMachineFormRef.current?.id||''}
                  />
                </Box>
                </Modal>
              )
            }
                 <Menu
                          open={contextMenu !== null}
                          onClose={handleContextMenuClose}
                          anchorReference="anchorPosition"
                          anchorPosition={
                            contextMenu !== null
                              ? { top: contextMenu.mouseY, left: contextMenu.mouseX }
                              : undefined
                          }
                          slotProps={{
                            root: {
                              onContextMenu: (e) => {
                                e.preventDefault();
                                handleContextMenuClose();
                              },
                            },
                          }}
                        >
                         <MenuItem>
                            <Button
                             variant='text'
                             size='small'
                             sx={{
                              width:'100%'
                             }}
                            //  onClick={()=>navigate(`/employees/edit/:code`)}
                            >
                              Edit
                          </Button>
                         </MenuItem>
                </Menu>
          </Box>        
       
      </Stack>
      <Modal
       open={openBulkUpdate}
       onClose={()=>setOpenBulkUpdate(false)}
      >
        <Box
         sx={{
            position: 'absolute',
            top: '35%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 500,
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 1,
            px:2,
            borderBottomLeftRadius: 8,
            borderBottomRightRadius: 8,
          }}
        >
          <EmployeeBulkUpdateForm
            onClose={()=>setOpenBulkUpdate(false)}
            employees={rowSelectionModel as string[]}
            clearSelectedEmployees={()=>setRowSelectionModel([])}
          />
        </Box>
      </Modal>
      <Toaster/>
    </>
    )
}