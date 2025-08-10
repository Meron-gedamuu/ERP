import React, { useState } from 'react';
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
  Alert,
  Snackbar,
  Fab,
  Tooltip,
  Avatar,
  Divider,
  Badge,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
  TableRestaurant as TableIcon,
  Assignment as AssignmentIcon,
  LocationOn as LocationIcon,
  Group as GroupIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import getTables from '../../api/restaurant/getTables';
import getWaiters from '../../api/restaurant/getWaiters';
import createTable from '../../api/restaurant/createTable';
import updateTable from '../../api/restaurant/updateTable';
import deleteTable from '../../api/restaurant/deleteTable';
import { FadingBalls } from 'react-cssfx-loading';

interface Table {
  id: string;
  name: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'cleaning';
  assignedWaiter?: string;
  waiterName?: string;
  location?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

interface Waiter {
  id: string;
  name: string;
  employeeCode: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  assignedTables?: string[];
}

interface TableFormData {
  name: string;
  capacity: number;
  location: string;
  description: string;
  assignedWaiter: string;
}

const TableManagement: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const queryClient = useQueryClient();
  
  const [openDialog, setOpenDialog] = useState(false);
  const [editingTable, setEditingTable] = useState<Table | null>(null);
  const [formData, setFormData] = useState<TableFormData>({
    name: '',
    capacity: 4,
    location: '',
    description: '',
    assignedWaiter: ''
  });
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'warning' | 'info';
  }>({
    open: false,
    message: '',
    severity: 'info'
  });

  // Fetch tables and waiters
  const { data: tables, isLoading: tablesLoading } = useQuery({
    queryKey: ['restaurant-tables'],
    queryFn: getTables
  });

  const { data: waiters, isLoading: waitersLoading } = useQuery({
    queryKey: ['restaurant-waiters'],
    queryFn: getWaiters
  });

  // Mutations
  const createTableMutation = useMutation({
    mutationFn: createTable,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-tables'] });
      setSnackbar({
        open: true,
        message: 'Table created successfully!',
        severity: 'success'
      });
      handleCloseDialog();
    },
    onError: (error) => {
      setSnackbar({
        open: true,
        message: 'Failed to create table. Please try again.',
        severity: 'error'
      });
    }
  });

  const updateTableMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateTable(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-tables'] });
      setSnackbar({
        open: true,
        message: 'Table updated successfully!',
        severity: 'success'
      });
      handleCloseDialog();
    },
    onError: (error) => {
      setSnackbar({
        open: true,
        message: 'Failed to update table. Please try again.',
        severity: 'error'
      });
    }
  });

  const deleteTableMutation = useMutation({
    mutationFn: deleteTable,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-tables'] });
      setSnackbar({
        open: true,
        message: 'Table deleted successfully!',
        severity: 'success'
      });
    },
    onError: (error) => {
      setSnackbar({
        open: true,
        message: 'Failed to delete table. Please try again.',
        severity: 'error'
      });
    }
  });

  const handleOpenDialog = (table?: Table) => {
    if (table) {
      setEditingTable(table);
      setFormData({
        name: table.name,
        capacity: table.capacity,
        location: table.location || '',
        description: table.description || '',
        assignedWaiter: table.assignedWaiter || ''
      });
    } else {
      setEditingTable(null);
      setFormData({
        name: '',
        capacity: 4,
        location: '',
        description: '',
        assignedWaiter: ''
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingTable(null);
    setFormData({
      name: '',
      capacity: 4,
      location: '',
      description: '',
      assignedWaiter: ''
    });
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      setSnackbar({
        open: true,
        message: 'Table name is required',
        severity: 'warning'
      });
      return;
    }

    if (editingTable) {
      updateTableMutation.mutate({
        id: editingTable.id,
        data: formData
      });
    } else {
      createTableMutation.mutate(formData);
    }
  };

  const handleDeleteTable = (tableId: string) => {
    if (window.confirm('Are you sure you want to delete this table?')) {
      deleteTableMutation.mutate(tableId);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'success';
      case 'occupied':
        return 'error';
      case 'reserved':
        return 'warning';
      case 'cleaning':
        return 'info';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available':
        return <CheckCircleIcon />;
      case 'occupied':
        return <ErrorIcon />;
      case 'reserved':
        return <WarningIcon />;
      case 'cleaning':
        return <InfoIcon />;
      default:
        return <InfoIcon />;
    }
  };

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  if (tablesLoading || waitersLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <FadingBalls />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          Restaurant Table Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your restaurant tables and assign waiters for efficient service
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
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
              {tables?.filter(t => t.status === 'available').length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Available
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="error.main">
              {tables?.filter(t => t.status === 'occupied').length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Occupied
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="warning.main">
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
        {tables?.map((table) => (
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
                      onClick={() => handleOpenDialog(table)}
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

                {table.location && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <LocationIcon fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {table.location}
                    </Typography>
                  </Box>
                )}

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <AssignmentIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    {table.waiterName || 'No waiter assigned'}
                  </Typography>
                </Box>

                <Chip
                  icon={getStatusIcon(table.status)}
                  label={getStatusText(table.status)}
                  color={getStatusColor(table.status) as any}
                  size="small"
                  sx={{ width: '100%' }}
                />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Add Table FAB */}
      <Tooltip title="Add New Table" placement="left">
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
          {editingTable ? 'Edit Table' : 'Add New Table'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TextField
              fullWidth
              label="Table Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Capacity"
              type="number"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 1 })}
              margin="normal"
              inputProps={{ min: 1, max: 20 }}
            />
            <TextField
              fullWidth
              label="Location (Optional)"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              margin="normal"
              placeholder="e.g., Main Floor, Patio, VIP Area"
            />
            <TextField
              fullWidth
              label="Description (Optional)"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              margin="normal"
              multiline
              rows={3}
              placeholder="Additional notes about the table"
            />
            <FormControl fullWidth margin="normal">
              <InputLabel>Assign Waiter (Optional)</InputLabel>
              <Select
                value={formData.assignedWaiter}
                onChange={(e) => setFormData({ ...formData, assignedWaiter: e.target.value })}
                label="Assign Waiter (Optional)"
              >
                <MenuItem value="">
                  <em>No waiter assigned</em>
                </MenuItem>
                {waiters?.map((waiter) => (
                  <MenuItem key={waiter.id} value={waiter.id}>
                    {waiter.name} ({waiter.employeeCode})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button 
            onClick={handleSubmit}
            variant="contained"
            disabled={createTableMutation.isPending || updateTableMutation.isPending}
          >
            {editingTable ? 'Update' : 'Create'} Table
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default TableManagement;

