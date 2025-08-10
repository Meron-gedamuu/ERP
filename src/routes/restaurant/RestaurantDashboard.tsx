import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Alert,
  Snackbar,
  useTheme,
  useMediaQuery,
  Tooltip,
  Avatar,
  Divider,
  Badge
} from '@mui/material';
import {
  TableRestaurant as TableIcon,
  Person as PersonIcon,
  Assignment as AssignmentIcon,
  LocationOn as LocationIcon,
  Group as GroupIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Restaurant as RestaurantIcon
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import getTables from '../../api/restaurant/getTables';
import getWaiters from '../../api/restaurant/getWaiters';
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

const RestaurantDashboard: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [openTableDialog, setOpenTableDialog] = useState(false);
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

  const handleTableClick = (table: Table) => {
    setSelectedTable(table);
    setOpenTableDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenTableDialog(false);
    setSelectedTable(null);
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

  const getTableSize = (capacity: number) => {
    if (capacity <= 2) return 'small';
    if (capacity <= 4) return 'medium';
    if (capacity <= 6) return 'large';
    return 'xlarge';
  };

  const getTableColor = (status: string) => {
    switch (status) {
      case 'available':
        return theme.palette.success.main;
      case 'occupied':
        return theme.palette.error.main;
      case 'reserved':
        return theme.palette.warning.main;
      case 'cleaning':
        return theme.palette.info.main;
      default:
        return theme.palette.grey[500];
    }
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
          Restaurant Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Real-time view of your restaurant tables and their current status
        </Typography>
      </Box>

      {/* Stats Overview */}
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
              {waiters?.filter(w => w.isActive).length || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Active Waiters
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Legend */}
      <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Table Status Legend
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 20, height: 20, borderRadius: '50%', bgcolor: 'success.main' }} />
              <Typography variant="body2">Available</Typography>
            </Box>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 20, height: 20, borderRadius: '50%', bgcolor: 'error.main' }} />
              <Typography variant="body2">Occupied</Typography>
            </Box>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 20, height: 20, borderRadius: '50%', bgcolor: 'warning.main' }} />
              <Typography variant="body2">Reserved</Typography>
            </Box>
          </Grid>
          <Grid item xs={6} sm={3}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ width: 20, height: 20, borderRadius: '50%', bgcolor: 'info.main' }} />
              <Typography variant="body2">Cleaning</Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Restaurant Layout */}
      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
          Restaurant Floor Plan
        </Typography>
        
        {/* Main Floor */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
            Main Floor
          </Typography>
          <Grid container spacing={2} sx={{ minHeight: 200 }}>
            {tables?.filter(table => !table.location || table.location === 'Main Floor').map((table) => (
              <Grid item xs={6} sm={4} md={3} lg={2} key={table.id}>
                <Card
                  elevation={3}
                  sx={{
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    border: `3px solid ${getTableColor(table.status)}`,
                    '&:hover': {
                      transform: 'scale(1.05)',
                      boxShadow: 6
                    }
                  }}
                  onClick={() => handleTableClick(table)}
                >
                  <CardContent sx={{ p: 2, textAlign: 'center' }}>
                    <Avatar 
                      sx={{ 
                        bgcolor: getTableColor(table.status),
                        width: 40,
                        height: 40,
                        mx: 'auto',
                        mb: 1
                      }}
                    >
                      <TableIcon />
                    </Avatar>
                    <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
                      {table.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {table.capacity} seats
                    </Typography>
                    <Chip
                      icon={getStatusIcon(table.status)}
                      label={getStatusText(table.status)}
                      color={getStatusColor(table.status) as any}
                      size="small"
                      sx={{ mt: 1, width: '100%' }}
                    />
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Patio Area */}
        {tables?.some(table => table.location === 'Patio') && (
          <Box sx={{ mb: 4 }}>
            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
              Patio Area
            </Typography>
            <Grid container spacing={2} sx={{ minHeight: 150 }}>
              {tables?.filter(table => table.location === 'Patio').map((table) => (
                <Grid item xs={6} sm={4} md={3} lg={2} key={table.id}>
                  <Card
                    elevation={3}
                    sx={{
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      border: `3px solid ${getTableColor(table.status)}`,
                      '&:hover': {
                        transform: 'scale(1.05)',
                        boxShadow: 6
                      }
                    }}
                    onClick={() => handleTableClick(table)}
                  >
                    <CardContent sx={{ p: 2, textAlign: 'center' }}>
                      <Avatar 
                        sx={{ 
                          bgcolor: getTableColor(table.status),
                          width: 40,
                          height: 40,
                          mx: 'auto',
                          mb: 1
                        }}
                      >
                        <TableIcon />
                      </Avatar>
                      <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
                        {table.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {table.capacity} seats
                      </Typography>
                      <Chip
                        icon={getStatusIcon(table.status)}
                        label={getStatusText(table.status)}
                        color={getStatusColor(table.status) as any}
                        size="small"
                        sx={{ mt: 1, width: '100%' }}
                      />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* VIP Area */}
        {tables?.some(table => table.location === 'VIP Area') && (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
              VIP Area
            </Typography>
            <Grid container spacing={2} sx={{ minHeight: 150 }}>
              {tables?.filter(table => table.location === 'VIP Area').map((table) => (
                <Grid item xs={6} sm={4} md={3} lg={2} key={table.id}>
                  <Card
                    elevation={3}
                    sx={{
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      border: `3px solid ${getTableColor(table.status)}`,
                      '&:hover': {
                        transform: 'scale(1.05)',
                        boxShadow: 6
                      }
                    }}
                    onClick={() => handleTableClick(table)}
                  >
                    <CardContent sx={{ p: 2, textAlign: 'center' }}>
                      <Avatar 
                        sx={{ 
                          bgcolor: getTableColor(table.status),
                          width: 40,
                          height: 40,
                          mx: 'auto',
                          mb: 1
                        }}
                      >
                        <TableIcon />
                      </Avatar>
                      <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
                        {table.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {table.capacity} seats
                      </Typography>
                      <Chip
                        icon={getStatusIcon(table.status)}
                        label={getStatusText(table.status)}
                        color={getStatusColor(table.status) as any}
                        size="small"
                        sx={{ mt: 1, width: '100%' }}
                      />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Paper>

      {/* Table Details Dialog */}
      <Dialog 
        open={openTableDialog} 
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TableIcon color="primary" />
            Table Details - {selectedTable?.name}
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedTable && (
            <Box sx={{ pt: 1 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <GroupIcon color="action" />
                    <Typography variant="body1">
                      <strong>Capacity:</strong> {selectedTable.capacity} people
                    </Typography>
                  </Box>
                </Grid>
                
                {selectedTable.location && (
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <LocationIcon color="action" />
                      <Typography variant="body1">
                        <strong>Location:</strong> {selectedTable.location}
                      </Typography>
                    </Box>
                  </Grid>
                )}

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <AssignmentIcon color="action" />
                    <Typography variant="body1">
                      <strong>Assigned Waiter:</strong> {selectedTable.waiterName || 'No waiter assigned'}
                    </Typography>
                  </Box>
                </Grid>

                {selectedTable.description && (
                  <Grid item xs={12}>
                    <Typography variant="body1">
                      <strong>Description:</strong>
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      {selectedTable.description}
                    </Typography>
                  </Grid>
                )}

                <Grid item xs={12}>
                  <Chip
                    icon={getStatusIcon(selectedTable.status)}
                    label={getStatusText(selectedTable.status)}
                    color={getStatusColor(selectedTable.status) as any}
                    size="medium"
                    sx={{ fontSize: '1rem' }}
                  />
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Close</Button>
          <Button 
            variant="contained"
            startIcon={<EditIcon />}
            onClick={() => {
              // Navigate to table management
              handleCloseDialog();
            }}
          >
            Edit Table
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

export default RestaurantDashboard;

