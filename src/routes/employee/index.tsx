import * as React from 'react'
import { Stack, Drawer, Divider, Box, Paper, Typography, Button, Modal, Menu, MenuItem } from '@mui/material'
import { GridActionsCellItem, GridColDef, GridRowSelectionModel, GridToolbar } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import EmployeeForm from './employeeForm';
import { useMutation, useQuery } from '@tanstack/react-query';
import getUsersForDb from '../../api/User/getUsersForDB';
import { BranchContext } from '../../components/context/branchContext';
import { StyledDataGrid } from '../../components/common/styledDataGrid';
import { useNavigate } from 'react-router-dom';
import { Check, Fingerprint, History as HistoryIcon } from '@mui/icons-material';
import SaveToMachineForm from './saveToMachineForm';
import EditIcon from '@mui/icons-material/Edit';
import LockReset from '@mui/icons-material/LockReset';
import resetPassword from '../../api/User/resetPassword';
import toast, { Toaster } from 'react-hot-toast';
import EmployeeBulkUpdateForm from './bulkUpdateForm';
import ArrowDropDownOutlined from '@mui/icons-material/ArrowDropDownOutlined';
import Close from '@mui/icons-material/Close';
import { FadingBalls } from 'react-cssfx-loading';
import employeeBulkUpdate from '../../api/User/employeeBulkUpdate';
import { useQueryClient } from '@tanstack/react-query';
import EmployeeDetailView from './employeeDetailView';
import { DrawerHeader } from '../root';
import { Tooltip, ToggleButtonGroup, ToggleButton, useMediaQuery, IconButton } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import TableRowsIcon from '@mui/icons-material/TableRows';
import ViewAgendaIcon from '@mui/icons-material/ViewAgenda';
import { GridToolbarContainer, GridToolbarQuickFilter, GridToolbarExport } from '@mui/x-data-grid';
import EmployeeCardView from './employeeCardView';
import ChangeHistoryDrawer from '../../components/common/changeHistory/ChangeHistoryDrawer';

function EmployeeGridToolbar({
  viewMode,
  onViewModeChange,
}: {
  viewMode?: 'grid' | 'card';
  onViewModeChange?: (mode: 'grid' | 'card') => void;
}) {
  return (
    <GridToolbarContainer sx={{ p: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
      <GridToolbarQuickFilter size="small" />
      <GridToolbarExport
        csvOptions={{ utf8WithBom: true, fileName: 'employees' }}
        printOptions={{ disableToolbarButton: true }}
      />
      {onViewModeChange && (
        <ToggleButtonGroup
          size="small"
          value={viewMode}
          exclusive
          onChange={(_, val) => val && onViewModeChange(val)}
          sx={{ height: 32 }}
        >
          <ToggleButton value="grid" aria-label="Grid View" sx={{ px: 1, borderRadius: 0 }}>
            <Tooltip title="Grid View">
              <TableRowsIcon fontSize="small" />
            </Tooltip>
          </ToggleButton>
          <ToggleButton value="card" aria-label="Card View" sx={{ px: 1, borderRadius: 0 }}>
            <Tooltip title="Card View">
              <ViewAgendaIcon fontSize="small" />
            </Tooltip>
          </ToggleButton>
        </ToggleButtonGroup>
      )}
    </GridToolbarContainer>
  );
}

export default function Employees() {
  const { activeBranch } = React.useContext(BranchContext)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('md'));
  const [viewMode, setViewMode] = React.useState<'grid' | 'card'>(() => {
    const saved = localStorage.getItem('forloop_employee_view_mode');
    if (saved === 'grid' || saved === 'card') return saved;
    return isSmall ? 'card' : 'grid';
  });

  const handleViewModeChange = React.useCallback((mode: 'grid' | 'card') => {
    setViewMode(mode);
    localStorage.setItem('forloop_employee_view_mode', mode);
  }, []);
  const { data: userForDb, isLoading, refetch, isRefetching } = useQuery({
    queryFn: () => getUsersForDb(activeBranch),
    queryKey: ['userForDb']
  })
  const resetPasswordMutation = useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      toast.success('Password reset successfully')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to reset password')
    }
  })
  const bulkActionMutation = useMutation({
    mutationFn: employeeBulkUpdate,
    onSuccess: () => {
      toast.success('Employees Updated successfully', { position: 'top-right', duration: 2000 })
      queryClient.invalidateQueries({ queryKey: ['userForDb'] })
      setRowSelectionModel([])
      handleBulkActionClose();
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update employees', { position: 'top-right', duration: 2000 })
    }
  })
  const handleBulkActionUpdate = (isActive: boolean) => {
    bulkActionMutation.mutate({
      employee: rowSelectionModel as string[],
      isActive,
    })
  }
  const [openDrawer, setOPenDrawer] = React.useState(false)
  const [openSaveToMachine, setOpenSaveToMachine] = React.useState(false)
  const inputForMachineFormRef = React.useRef<{ name: string, id: string } | null>(null)
  const handleSaveToMachineClose = () => {
    setOpenSaveToMachine(false)
    inputForMachineFormRef.current = null;
  }
  const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
  const [openBulkUpdate, setOpenBulkUpdate] = React.useState(false)
  const [bulkActionAnchorEl, setBulkActionAnchorEl] = React.useState<null | HTMLElement>(null);
  const openBulkAction = Boolean(bulkActionAnchorEl);
  const handleBulkActionClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setBulkActionAnchorEl(event.currentTarget);
  };
  const handleBulkActionClose = () => {
    setBulkActionAnchorEl(null);
  };
  const [openDetailView, setOpenDetailView] = React.useState(false);
  const [selectedEmployee, setSelectedEmployee] = React.useState<any>(null);
  const [selectedEmployeeCode, setSelectedEmployeeCode] = React.useState<string | null>(null);
  const [openChangeHistory, setOpenChangeHistory] = React.useState(false);

  const handleRowDoubleClick = (params: any) => {
    setSelectedEmployee(params.row);
    setOpenDetailView(true);
  };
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
  const columns: GridColDef[] = React.useMemo(() => (
    [
      { field: 'personcode', headerName: 'Code', flex: .5 },
      { field: 'titleDescription', headerName: 'Title', flex: .5 },
      { field: 'firstName', headerName: 'First Name', flex: 1 },
      { field: 'middleName', headerName: 'Middle Name', flex: 1 },
      { field: 'lastName', headerName: 'Last Name', flex: .5, },
      { field: 'genderdesc', headerName: 'Gender', flex: .5 },
      {
        field: 'isActive', headerName: 'Is Active', flex: .5,
        renderCell: ({ row }) => (
          row?.isActive ? <Check color='success' fontSize='small' /> : <Close color='error' fontSize='small' />
        )
      },
      {
        field: 'department', headerName: 'Department', flex: 1,
        valueGetter: ((_, row) => {
          return row?.department?.description
        })
      },
      {
        field: 'branchdesc', headerName: 'Branch', flex: 1,
        valueGetter: ((_, row) => {
          const branachDescriptions = row?.organizationunitdefinition?.map((org: any) => org?.branchdesc)?.join(',')
          return branachDescriptions
        })
      },
      {
        field: 'objectStateDefinition',
        headerName: 'State', flex: 0.5,
        valueFormatter: ((_, row) => {
          const states = row?.objectStateDefinition?.map((state: any) => state?.description)?.join(',')
          return states
        })
      },
      {
        field: 'identification',
        headerName: 'Bio id',
        flex: .5,
        valueFormatter: ((_, row) => {
          const bioMetricId = row?.identification?.find((id: any) => id?.typeDescription === 'Biometric Id')
          return bioMetricId ? bioMetricId?.idNumber : '-'
        })
      },
      {
        field: 'actions',
        type: 'actions',
        flex: 1,
        getActions: ({ id, row }) => {
          return [
            <GridActionsCellItem
              icon={<Fingerprint color='primary' />}
              label="Assign Bio id"
              onClick={() => {
                inputForMachineFormRef.current = { name: `${row?.firstName}.${row?.middleName?.at(0) || ''}`, id: id as string, }
                setOpenSaveToMachine(true)
              }}
            />,
            <GridActionsCellItem
              icon={<LockReset color='primary' />}
              label="Reset Password"
              disabled={!row?.usercode || resetPasswordMutation.isPending}
              onClick={() => {
                if (!row?.usercode || resetPasswordMutation.isPending) {
                  return
                }
                const name = [row?.firstName, row?.middleName, row?.lastName].filter(Boolean).join(' ')
                const ok = window.confirm(`Are you sure you want to reset the password${name ? ` for ${name}` : ''}?`)
                if (!ok) {
                  return
                }
                resetPasswordMutation.mutate(row.usercode as string)
              }}
            />,
            <GridActionsCellItem
              icon={<EditIcon color='primary' />}
              label="Edit"
              onClick={() => {
                navigate(`/employees/edit/${row.personcode}`, { state: row })
              }}
            />
          ]
        }
      }
    ]
  ), [navigate, resetPasswordMutation])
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
  React.useEffect(() => {
    document.title = `Employees`
  }, [])
  return (
    <>
      <Stack
        spacing={1}
        sx={{
          p: 1
        }}
      >
        <Paper
          sx={{
            p: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1
          }}
        >
          {
            rowSelectionModel.length > 0 ?
              (
                <Stack
                  direction={'row'}
                  alignItems={'center'}
                  spacing={2}
                >
                  <Button
                    size='small'
                    onClick={() => setOpenBulkUpdate(true)}
                  >
                    Bulk Update
                  </Button>
                  <Button
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                    size='small'
                    color='inherit'
                    id="employee-bulk-action"
                    aria-controls={openBulkAction ? 'employee-bulk-action-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={openBulkAction ? 'true' : undefined}
                    onClick={handleBulkActionClick}
                  >

                    <Typography>Bulk Actions</Typography>
                    <ArrowDropDownOutlined fontSize='small' />
                  </Button>
                  <Menu
                    id="employee-bulk-action-menu"
                    anchorEl={bulkActionAnchorEl}
                    open={openBulkAction}
                    onClose={handleBulkActionClose}
                    MenuListProps={{
                      'aria-labelledby': 'employee-bulk-action',
                    }}
                    slotProps={{
                      paper: {
                        sx: {
                          height: 120,
                          width: 150,
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }
                      }
                    }}
                  >
                    {
                      bulkActionMutation.isPending ? (
                        <MenuItem>
                          <FadingBalls color='black' />
                        </MenuItem>
                      ) : (
                        <>
                          <MenuItem onClick={() => handleBulkActionUpdate(true)}>Mark as Active</MenuItem>
                          <MenuItem onClick={() => handleBulkActionUpdate(false)}>Mark as Inactive</MenuItem>
                        </>
                      )
                    }
                  </Menu>
                </Stack>
              ) :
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
              onClick={() => refetch()}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: .5,

              }}
              size="small"
            >
              <RefreshIcon fontSize='small' />
              <Typography variant='body2'>
                Refresh
              </Typography>
            </Button>
            <Divider orientation='vertical' flexItem />
            <Button
              onClick={() => navigate('/employees/new')}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: .5,

              }}
              size="small"
            >
              <AddIcon fontSize='small' />
              <Typography variant='body2'>
                New
              </Typography>
            </Button>
            <Divider orientation='vertical' flexItem />
            <Tooltip title="Change Detail">
              <IconButton
                size="small"
                onClick={() => setOpenChangeHistory(true)}
                aria-label="Change Detail"
              >
                <HistoryIcon fontSize="small" color="primary" />
              </IconButton>
            </Tooltip>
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
            height: 'calc(100vh - 130px)',
            background: 'white'
          }}>
          {viewMode === 'grid' ? (
            <StyledDataGrid
              loading={isLoading || isRefetching}
              columns={columns}
              rows={userForDb ? userForDb : []}
              getRowId={(row) => row.personcode}
              density='compact'
              disableColumnFilter
              disableRowSelectionOnClick
              disableDensitySelector
              checkboxSelection
              initialState={{
                columns: {
                  columnVisibilityModel: {
                    titleDescription: false,
                    genderdesc: false,
                    lastName: false,
                    personcode: false,
                  },
                },
              }}
              slotProps={{
                row: {
                  onContextMenu: handleContextMenu,
                  style: {
                    cursor: 'context-menu',
                  },
                },
                toolbar: {
                  viewMode,
                  onViewModeChange: handleViewModeChange,
                } as any,
              }}
              slots={{ toolbar: EmployeeGridToolbar }}
              rowSelectionModel={rowSelectionModel}
              onRowSelectionModelChange={(newRowSelectionModel) => {
                setRowSelectionModel(newRowSelectionModel);
              }}
              onRowClick={(params) => {
                setSelectedEmployeeCode(params.row?.personcode || null);
              }}
              onRowDoubleClick={handleRowDoubleClick}
            />
          ) : (
            <EmployeeCardView
              data={userForDb ? userForDb : []}
              loading={isLoading || isRefetching}
              selectedRowIds={rowSelectionModel as string[]}
              onSelectionChange={(selectedIds) => {
                setRowSelectionModel(selectedIds);
              }}
              onEmployeeClick={(emp) => {
                setSelectedEmployee(emp);
                setOpenDetailView(true);
              }}
              onEmployeeEdit={(emp) => {
                navigate(`/employees/edit/${emp.personcode}`, { state: emp });
              }}
              onAssignBioId={(emp) => {
                inputForMachineFormRef.current = {
                  name: `${emp?.firstName}.${emp?.middleName?.at(0) || ''}`,
                  id: emp.personcode,
                };
                setOpenSaveToMachine(true);
              }}
              onResetPassword={(emp) => {
                if (!emp?.usercode || resetPasswordMutation.isPending) return;
                const name = [emp?.firstName, emp?.middleName, emp?.lastName].filter(Boolean).join(' ');
                const ok = window.confirm(`Are you sure you want to reset the password${name ? ` for ${name}` : ''}?`);
                if (!ok) return;
                resetPasswordMutation.mutate(emp.usercode as string);
              }}
              onToggleActiveStatus={(employees, isActive) => {
                bulkActionMutation.mutate({
                  employee: employees,
                  isActive,
                });
              }}
              viewMode={viewMode}
              onViewModeChange={handleViewModeChange}
              height="100%"
            />
          )}
          {
            openDrawer && (
              <Drawer
                anchor='right'
                open={openDrawer}
                onClose={() => setOPenDrawer(false)}
              >
                <EmployeeForm
                  closeForm={() => setOPenDrawer(false)}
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
                    px: 2,
                  }}
                >
                  <SaveToMachineForm
                    onClose={handleSaveToMachineClose}
                    name={inputForMachineFormRef.current?.name || ''}
                    id={inputForMachineFormRef.current?.id || ''}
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
                  width: '100%'
                }}
              //  onClick={()=>navigate(`/employees/edit/:code`)}
              >
                Edit
              </Button>
            </MenuItem>
          </Menu>
          <Drawer
            anchor="right"
            open={openDetailView}
            onClose={() => setOpenDetailView(false)}
            PaperProps={{
              sx: { width: { xs: '100%', sm: 500 }, borderRadius: '16px 0 0 16px' }
            }}
          >
            <DrawerHeader />
            <EmployeeDetailView
              employee={selectedEmployee}
              onClose={() => setOpenDetailView(false)}
            />
          </Drawer>
        </Box>

      </Stack>
      <Modal
        open={openBulkUpdate}
        onClose={() => setOpenBulkUpdate(false)}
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
            px: 2,
            borderBottomLeftRadius: 8,
            borderBottomRightRadius: 8,
          }}
        >
          <EmployeeBulkUpdateForm
            onClose={() => setOpenBulkUpdate(false)}
            employees={rowSelectionModel as string[]}
            clearSelectedEmployees={() => setRowSelectionModel([])}
          />
        </Box>
      </Modal>
      <ChangeHistoryDrawer
        open={openChangeHistory}
        onClose={() => setOpenChangeHistory(false)}
        title="Employee Change Detail"
        scope="user"
        code={
          rowSelectionModel.length === 1
            ? String(rowSelectionModel[0])
            : selectedEmployeeCode || undefined
        }
        emptyMessage="No change details found for this employee."
      />
      <Toaster />
    </>
  )
}