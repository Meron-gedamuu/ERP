import React, { useContext, useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Fab,
  Tooltip,
  Avatar,
  useTheme,
  useMediaQuery,
  Autocomplete,
  Stack
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  TableRestaurant as TableIcon,
  Assignment as AssignmentIcon,
  Group as GroupIcon,
  CheckCircle as CheckCircleIcon,
  Close,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import getTables from '../../api/restaurant/getTables';
import getWaiters from '../../api/restaurant/getWaiters';
import createTable from '../../api/restaurant/createTable';
import updateTable from '../../api/restaurant/updateTable';
import deleteTable from '../../api/restaurant/deleteTable';
import { FadingBalls } from 'react-cssfx-loading';
import { BranchContext } from '../../components/context/branchContext';
import getOrganizationDef from '../../api/User/getOrganizationDef';
import toast,{Toaster} from 'react-hot-toast'
import { useNavigate } from 'react-router-dom';
interface Table {
  id: string;
  name: string;
  capacity: number;
  branch: string;
  description?: string;
  waiters:{name:string,id:string}[];
}


interface TableFormData {
  name: string;
  capacity: number;
  branch: string;
  description?: string;
  waiterIds: string[];
}

const TableManagement: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const queryClient = useQueryClient();
  const {activeBranch} = useContext(BranchContext)
  const [openDialog, setOpenDialog] = useState(false);
  const [editingTable, setEditingTable] = useState<Table | null>(null);
  const [formData, setFormData] = useState<TableFormData>({
    name: '',
    capacity: 4,
    branch: activeBranch || '',
    description: '',
    waiterIds: []
  });
  // Range for bulk table creation (create mode only)
  const [startNumber, setStartNumber] = useState<string>('');
  const [endNumber, setEndNumber] = useState<string>('');

  // Fetch tables and waiters
  const { data: tables, isLoading: tablesLoading } = useQuery({
    queryKey: ['restaurant-tables',activeBranch],
    queryFn: ()=>getTables(activeBranch),
    enabled:Boolean(activeBranch)
  });

  const { data: waiters, isLoading: waitersLoading } = useQuery({
    queryKey: ['restaurant-waiters',activeBranch],
    queryFn: ()=>getWaiters(activeBranch),
    enabled:Boolean(activeBranch)
  });
  const {data:branches} = useQuery({
    queryKey:['branches'],
    queryFn:()=>getOrganizationDef('LKUP000000491')
  })
  // Mutations
  const createTableMutation = useMutation({
    mutationFn: createTable,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-tables'] });
      toast.success('Table created successfully!',)
      handleCloseDialog();
    },
    onError: (error) => {
     toast.error(error.message)
    }
  });

  const updateTableMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateTable(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-tables'] });
      toast.success('Table updated successfully!',)
      handleCloseDialog();
    },
    onError: (error) => {
    toast.error(error.message)
    }
  });

  const deleteTableMutation = useMutation({
    mutationFn: deleteTable,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-tables'] });
     toast.success('Table deleted successfully!',)
    },
    onError: (error) => {
     toast.error(error.message)
    }
  });

  const handleOpenDialog = (table?: Table) => {
    if (table) {
      setEditingTable(table);
      setFormData({
        name: table.name,
        capacity: table.capacity,
        branch: table.branch || '',
        description: table.description || '',
        waiterIds: table.waiters?.map((waiter)=>waiter?.id)
      });
      // Hide/ignore range inputs in edit mode
      setStartNumber('');
      setEndNumber('');
    } else {
      setEditingTable(null);
      setFormData({
        name: '',
        capacity: 4,
        branch: activeBranch || '',
        description: '',
        waiterIds:[]
      });
      // Reset range for create mode
      setStartNumber('');
      setEndNumber('');
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingTable(null);
    setFormData({
      name: '',
      capacity: 4,
      branch: '',
      description: '',
      waiterIds: [],
    });
    setStartNumber('');
    setEndNumber('');
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast.error('Table prefix is required');
      return;
    }

    if (editingTable) {
      // Single update flow
      updateTableMutation.mutate({ id: editingTable.id, data: formData });
      return;
    }

    // Create flow: if start/end provided and valid, create multiple tables
    const hasRange = startNumber !== '' && endNumber !== '';
    if (hasRange) {
      const start = parseInt(startNumber, 10);
      const end = parseInt(endNumber, 10);
      if (Number.isNaN(start) || Number.isNaN(end)) {
        toast.error('Start and End numbers must be integers');
        return;
      }
      if (start < 1 || end < 1) {
        toast.error('Start and End numbers must be at least 1');
        return;
      }
      if (start > end) {
        toast.error('Start number cannot be greater than End number');
        return;
      }

      const payloads = Array.from({ length: end - start + 1 }, (_, idx) => {
        const num = start + idx;
        return {
          ...formData,
          // Name format: PrefixInteger e.g., T1, T2, ...
          name: `${formData.name}${num}`,
        };
      });
      // console.log(payloads)
      createTableMutation.mutate(payloads);

    }

    // Fallback: single create if no range
  };

  const handleDeleteTable = (tableId: string) => {
    if (window.confirm('Are you sure you want to delete this table?')) {
      deleteTableMutation.mutate(tableId);
    }
  };

  if (tablesLoading || waitersLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <FadingBalls color='black' />
      </Box>
    );
  }
  return (
   <>
    <Box sx={{ p:1,display:'flex',flexDirection:'column',gap:1,}}>
      {/* Header */}
      <Paper sx={{p:1,}}>
      <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
        <Stack direction="row" spacing={1.5} alignItems="center">
        <Typography >Restaurant Tables</Typography>
        </Stack>
        <IconButton
          onClick={()=>navigate(-1)}
          size='small'
        >
            <Close color='error'/>
        </IconButton>
    </Stack>
      </Paper>
      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb:2 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="primary">
              {tables?.length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total Tables
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="success.main">
              {tables?.filter((t:any) => !t?.isServing).length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Available
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="error.main">
            {tables?.filter((t:any) => t?.isServing).length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Occupied
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="secondary">
            {waiters?.length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Active Waiters
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Tables Grid */}
      <Grid container spacing={3}>
        {tables?.map((table:any) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={table.id}>
            <Card 
              elevation={3}
              sx={{
                height: '100%',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 6
                }
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      <TableIcon />
                    </Avatar>
                    <Typography variant="h6" component="div">
                      {table.name}
                    </Typography>
                  </Box>
                  <Box>
                    <IconButton
                      size="small"
                      onClick={() => handleOpenDialog({
                        id: table?.id,
                        name: table?.name,
                        capacity: table?.capacity,
                        branch: table?.branch||activeBranch,
                        description : table?.description||'',
                        waiters:table?.waiters?.map((w:any)=>({name:w?.fullName,id:w?.code}))
                      })}
                      sx={{ color: 'primary.main' }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDeleteTable(table.id)}
                      sx={{ color: 'error.main' }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <GroupIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    Capacity: {table.capacity} people
                  </Typography>
                </Box>

                {/* {table?.branch && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <LocationIcon fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {table?.bar}
                    </Typography>
                  </Box>
                )} */}

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <AssignmentIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    {Array.isArray(table?.waiters) && table?.waiters?.length>0 ? table?.waiters?.map((w:any)=>w?.fullName).join(',') : 'No waiter assigned'}
                  </Typography>
                </Box>

                <Chip
                  icon={table?.isServing ? <CheckCircleIcon/> : <ErrorIcon/>}
                  label={table?.isServing ? 'Occupied' : 'Available'}
                  color={table?.isServing ? 'error' : 'success'}
                  size="small"
                  sx={{ width: '100%' }}
                />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Add Table FAB */}
      <Tooltip title="New Table" placement="left">
        <Fab
          color="primary"
          aria-label="add table"
          onClick={() => handleOpenDialog()}
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 1000
          }}
        >
          <AddIcon />
        </Fab>
      </Tooltip>

      {/* Add/Edit Table Dialog */}
      <Dialog 
        open={openDialog} 
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle>
          {editingTable ? 'Edit Table' : 'Table Assignment'}
        </DialogTitle>
        <DialogContent>
          <Box>
          <Autocomplete
              multiple
              options={waiters || []}
              getOptionLabel={(option: any) => `${option.firstName} (${option.userCode})`}
              value={
                (waiters || []).filter((waiter: any) =>
                  formData.waiterIds.includes(waiter.userCode)
                )
              }
              onChange={(_, newValue) => {
                setFormData({
                  ...formData,
                  waiterIds: newValue.map((waiter: any) => waiter.userCode)
                });
              }}
              isOptionEqualToValue={(option: any, value: any) => option.userCode === value.userCode}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Waiter (Optional)"
                  placeholder="Select waiter(s)"
                  margin="normal"
                  fullWidth
                />
              )}
              renderTags={(tagValue, getTagProps) =>
                tagValue.length === 0
                  ? <em style={{ marginLeft: 8, color: '#888' }}>No waiter assigned</em>
                  : tagValue.map((option, index) => (
                      <Chip
                        label={`${option.firstName} (${option.userCode})`}
                        {...getTagProps({ index })}
                        key={option.userCode}
                      />
                    ))
              }
            
            />
            <FormControl fullWidth margin="normal" required>
              <InputLabel id="table-prefix-label">Table Prefix</InputLabel>
              <Select
                labelId="table-prefix-label"
                label="Table Prefix"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value as string })}
              >
                <MenuItem value=""><em>Select prefix</em></MenuItem>
                {['RED','IND','GRNS','GRNL','COF','BAK','ROOM'].map(opt => (
                  <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                ))}
                {editingTable && formData.name && !['RED','IND','GRNS','GRNL','COF','BAK','ROOM'].includes(formData.name) && (
                  <MenuItem value={formData.name}>{formData.name}</MenuItem>
                )}
              </Select>
            </FormControl>
            {!editingTable && (
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Start Number"
                    type="number"
                    value={startNumber}
                    onChange={(e) => setStartNumber(e.target.value.replace(/[^0-9]/g, ''))}
                    margin="normal"
                    inputProps={{ min: 1 }}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="End Number"
                    type="number"
                    value={endNumber}
                    onChange={(e) => setEndNumber(e.target.value.replace(/[^0-9]/g, ''))}
                    margin="normal"
                    inputProps={{ min: 1 }}
                    required
                  />
                </Grid>
              </Grid>
            )}
            <TextField
              fullWidth
              label="Capacity"
              type="number"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 1 })}
              margin="normal"
              inputProps={{ min: 1, max: 20 }}
            />
            <FormControl fullWidth margin="normal">
              <InputLabel id="branch-select-label">Branch</InputLabel>
              <Select
                labelId="branch-select-label"
                value={formData.branch}
                label="Branch"
                onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
              >
                <MenuItem value="">
                  <em>Select a branch</em>
                </MenuItem>
                {branches?.map((branch: any) => (
                  <MenuItem key={branch.code} value={branch.code}>
                    {branch.description}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {/* <TextField
              fullWidth
              label="Description (Optional)"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              margin="normal"
              multiline
              rows={3}
              placeholder="Additional notes about the table"
            /> */}
          
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button 
            onClick={handleSubmit}
            variant="contained"
            disabled={createTableMutation.isPending || updateTableMutation.isPending}
          >
            {editingTable ? 'Update Table' : formData.waiterIds.length===0 ? 'Create Tables' : (startNumber && endNumber ? 'Assign Tables' : 'Assign Table')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
    <Toaster/>
   </>
  );
};

export default TableManagement;

