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
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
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
  Phone as PhoneIcon,
  Email as EmailIcon,
  Assignment as AssignmentIcon,
  TableRestaurant as TableIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Work as WorkIcon
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import getWaiters from '../../api/restaurant/getWaiters';
import getTables from '../../api/restaurant/getTables';
import { FadingBalls } from 'react-cssfx-loading';

interface Waiter {
  id: string;
  name: string;
  employeeCode: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  assignedTables?: string[];
}

interface Table {
  id: string;
  name: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'cleaning';
  assignedWaiter?: string;
  waiterName?: string;
  location?: string;
  description?: string;
}

interface WaiterFormData {
  name: string;
  employeeCode: string;
  phone: string;
  email: string;
  isActive: boolean;
}

const WaiterManagement: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const queryClient = useQueryClient();
  
  const [openDialog, setOpenDialog] = useState(false);
  const [editingWaiter, setEditingWaiter] = useState<Waiter | null>(null);
  const [formData, setFormData] = useState<WaiterFormData>({
    name: '',
    employeeCode: '',
    phone: '',
    email: '',
    isActive: true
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

  // Fetch waiters and tables
  const { data: waiters, isLoading: waitersLoading } = useQuery({
    queryKey: ['restaurant-waiters'],
    queryFn: getWaiters
  });

  const { data: tables, isLoading: tablesLoading } = useQuery({
    queryKey: ['restaurant-tables'],
    queryFn: getTables
  });

  const handleOpenDialog = (waiter?: Waiter) => {
    if (waiter) {
      setEditingWaiter(waiter);
      setFormData({
        name: waiter.name,
        employeeCode: waiter.employeeCode,
        phone: waiter.phone || '',
        email: waiter.email || '',
        isActive: waiter.isActive
      });
    } else {
      setEditingWaiter(null);
      setFormData({
        name: '',
        employeeCode: '',
        phone: '',
        email: '',
        isActive: true
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingWaiter(null);
    setFormData({
      name: '',
      employeeCode: '',
      phone: '',
      email: '',
      isActive: true
    });
  };

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.employeeCode.trim()) {
      setSnackbar({
        open: true,
        message: 'Name and Employee Code are required',
        severity: 'warning'
      });
      return;
    }

    // Here you would call the API to create/update waiter
    setSnackbar({
      open: true,
      message: editingWaiter ? 'Waiter updated successfully!' : 'Waiter created successfully!',
      severity: 'success'
    });
    handleCloseDialog();
  };

  const handleDeleteWaiter = (waiterId: string) => {
    if (window.confirm('Are you sure you want to delete this waiter?')) {
      // Here you would call the API to delete waiter
      setSnackbar({
        open: true,
        message: 'Waiter deleted successfully!',
        severity: 'success'
      });
    }
  };

  const getAssignedTables = (waiterId: string) => {
    return tables?.filter(table => table.assignedWaiter === waiterId) || [];
  };

  if (waitersLoading || tablesLoading) {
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
          Waiter Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage restaurant waiters and their table assignments
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="primary">
              {waiters?.length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total Waiters
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="success.main">
              {waiters?.filter(w => w.isActive).length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Active Waiters
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="warning.main">
              {tables?.filter(t => t.assignedWaiter).length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Assigned Tables
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper elevation={2} sx={{ p: 2, textAlign: 'center' }}>
            <Typography variant="h6" color="info.main">
              {tables?.filter(t => !t.assignedWaiter).length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Unassigned Tables
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Waiters Grid */}
      <Grid container spacing={3}>
        {waiters?.map((waiter) => {
          const assignedTables = getAssignedTables(waiter.id);
          return (
            <Grid item xs={12} sm={6} md={4} key={waiter.id}>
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
                      <Avatar sx={{ bgcolor: waiter.isActive ? 'success.main' : 'grey.500' }}>
                        <PersonIcon />
                      </Avatar>
                      <Box>
                        <Typography variant="h6" component="div">
                          {waiter.name}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {waiter.employeeCode}
                        </Typography>
                      </Box>
                    </Box>
                    <Box>
                      <IconButton
                        size="small"
                        onClick={() => handleOpenDialog(waiter)}
                        sx={{ color: 'primary.main' }}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDeleteWaiter(waiter.id)}
                        sx={{ color: 'error.main' }}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <PhoneIcon fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {waiter.phone || 'No phone'}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <EmailIcon fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {waiter.email || 'No email'}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <AssignmentIcon fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {assignedTables.length} table(s) assigned
                    </Typography>
                  </Box>

                  <Chip
                    icon={waiter.isActive ? <CheckCircleIcon /> : <CancelIcon />}
                    label={waiter.isActive ? 'Active' : 'Inactive'}
                    color={waiter.isActive ? 'success' : 'default'}
                    size="small"
                    sx={{ width: '100%' }}
                  />

                  {assignedTables.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Assigned Tables:
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {assignedTables.map((table) => (
                          <Chip
                            key={table.id}
                            icon={<TableIcon />}
                            label={table.name}
                            size="small"
                            variant="outlined"
                            color="primary"
                          />
                        ))}
                      </Box>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* Add Waiter FAB */}
      <Tooltip title="Add New Waiter" placement="left">
        <Fab
          color="primary"
          aria-label="add waiter"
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

      {/* Add/Edit Waiter Dialog */}
      <Dialog 
        open={openDialog} 
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle>
          {editingWaiter ? 'Edit Waiter' : 'Add New Waiter'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TextField
              fullWidth
              label="Waiter Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Employee Code"
              value={formData.employeeCode}
              onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Phone Number"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              margin="normal"
              type="tel"
            />
            <TextField
              fullWidth
              label="Email Address"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              margin="normal"
              type="email"
            />
            <FormControl fullWidth margin="normal">
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.value as boolean })}
                label="Status"
              >
                <MenuItem value={true}>Active</MenuItem>
                <MenuItem value={false}>Inactive</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button 
            onClick={handleSubmit}
            variant="contained"
          >
            {editingWaiter ? 'Update' : 'Create'} Waiter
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

export default WaiterManagement;

