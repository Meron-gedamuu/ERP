import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CardActionArea,
  Button,
  useTheme,
  useMediaQuery,
  Container,
  Avatar,
  Chip
} from '@mui/material';
import {
  TableRestaurant as TableIcon,
  Person as PersonIcon,
  Dashboard as DashboardIcon,
  Settings as SettingsIcon,
  Restaurant as RestaurantIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface MenuCard {
  title: string;
  description: string;
  icon: React.ReactNode;
  path: string;
  color: string;
  bgColor: string;
}

const RestaurantIndex: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();

  const menuCards: MenuCard[] = [
    {
      title: 'Restaurant Dashboard',
      description: 'Real-time view of table status and restaurant layout',
      icon: <DashboardIcon sx={{ fontSize: 40 }} />,
      path: '/restaurant/dashboard',
      color: theme.palette.primary.main,
      bgColor: theme.palette.primary.light
    },
    {
      title: 'Table Management',
      description: 'Create, edit, and manage restaurant tables',
      icon: <TableIcon sx={{ fontSize: 40 }} />,
      path: '/restaurant/tables',
      color: theme.palette.success.main,
      bgColor: theme.palette.success.light
    },
    {
      title: 'Waiter Management',
      description: 'Manage waiters and their table assignments',
      icon: <PersonIcon sx={{ fontSize: 40 }} />,
      path: '/restaurant/waiters',
      color: theme.palette.warning.main,
      bgColor: theme.palette.warning.light
    }
  ];

  const handleCardClick = (path: string) => {
    navigate(path);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 6, textAlign: 'center' }}>
        <Avatar
          sx={{
            width: 80,
            height: 80,
            bgcolor: 'primary.main',
            mx: 'auto',
            mb: 2
          }}
        >
          <RestaurantIcon sx={{ fontSize: 40 }} />
        </Avatar>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          Restaurant Management
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
          Manage your restaurant tables, waiters, and operations with our comprehensive management system
        </Typography>
      </Box>

      {/* Feature Cards */}
      <Grid container spacing={4}>
        {menuCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card
              elevation={3}
              sx={{
                height: '100%',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: 8
                }
              }}
            >
              <CardActionArea
                onClick={() => handleCardClick(card.path)}
                sx={{ height: '100%', p: 3 }}
              >
                <CardContent sx={{ textAlign: 'center' }}>
                  <Box
                    sx={{
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      bgcolor: card.bgColor,
                      color: card.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 3
                    }}
                  >
                    {card.icon}
                  </Box>
                  
                  <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold' }}>
                    {card.title}
                  </Typography>
                  
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    {card.description}
                  </Typography>
                  
                  <Chip
                    label="Access Feature"
                    color="primary"
                    variant="outlined"
                    sx={{ fontWeight: 'bold' }}
                  />
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Quick Stats */}
      <Box sx={{ mt: 6 }}>
        <Typography variant="h4" gutterBottom sx={{ textAlign: 'center', mb: 4 }}>
          Quick Overview
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={2} sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="h4" color="primary" sx={{ fontWeight: 'bold' }}>
                12
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Total Tables
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={2} sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="h4" color="success.main" sx={{ fontWeight: 'bold' }}>
                8
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Available Tables
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={2} sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="h4" color="warning.main" sx={{ fontWeight: 'bold' }}>
                6
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Active Waiters
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Paper elevation={2} sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="h4" color="info.main" sx={{ fontWeight: 'bold' }}>
                4
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Occupied Tables
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Box>

      {/* Features List */}
      <Box sx={{ mt: 6 }}>
        <Typography variant="h4" gutterBottom sx={{ textAlign: 'center', mb: 4 }}>
          Key Features
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                🎯 Table Management
              </Typography>
              <Typography variant="body1" color="text.secondary">
                • Create and customize restaurant tables with different capacities<br/>
                • Assign tables to specific locations (Main Floor, Patio, VIP Area)<br/>
                • Real-time status tracking (Available, Occupied, Reserved, Cleaning)<br/>
                • Easy table editing and deletion
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                👥 Waiter Management
              </Typography>
              <Typography variant="body1" color="text.secondary">
                • Add and manage restaurant waiters with contact information<br/>
                • Assign waiters to specific tables for efficient service<br/>
                • Track waiter assignments and table responsibilities<br/>
                • Active/inactive status management
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                📊 Real-time Dashboard
              </Typography>
              <Typography variant="body1" color="text.secondary">
                • Visual restaurant floor plan with table status<br/>
                • Color-coded table status indicators<br/>
                • Quick statistics and overview<br/>
                • Interactive table details and management
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                🎨 Beautiful Design
              </Typography>
              <Typography variant="body1" color="text.secondary">
                • Modern and intuitive user interface<br/>
                • Responsive design for all devices<br/>
                • Smooth animations and transitions<br/>
                • Professional restaurant management experience
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default RestaurantIndex;

