/* eslint-disable @typescript-eslint/no-empty-interface */
import React, { useState, useEffect, FC } from 'react';
import {
  CssBaseline,
  ThemeProvider,
  createTheme,
  Container,
  Box,
  Typography,
  List,
  ListItemText,
  Checkbox,
  Button,
  Paper,
  Snackbar,
  Alert,
  Grid,
  Autocomplete,
  TextField,
  Stack,
  ListItemIcon,
  ListItemButton,
  ToggleButtonGroup,
  ToggleButton,
  AlertColor,
} from '@mui/material';
import { 
    Category, 
    Devices, 
    Storefront, 
    Save, 
    Checklist,
    Ballot
} from '@mui/icons-material';

// --- Type Definitions for Type Safety ---
interface Entity {
  id: string;
  name: string;
}

interface Device extends Entity {}
interface Store extends Entity {}
interface Category extends Entity {}

type EntityType = 'device' | 'store';

interface SnackbarState {
  open: boolean;
  message: string;
  severity: AlertColor;
}

// --- Mock Data ---
const mockDevices: Device[] = [
  { id: 'pos-001', name: 'Main Counter POS' },
  { id: 'pos-002', name: 'Self-Checkout 1' },
  { id: 'pos-003', name: 'Mobile POS Tablet' },
];

const mockStores: Store[] = [
  { id: 'store-101', name: 'Downtown Flagship' },
  { id: 'store-102', name: 'Westside Mall Branch' },
  { id: 'store-103', name: 'Online Warehouse' },
];

const mockCategories: Category[] = [
  { id: 'cat-01', name: 'Beverages' },
  { id: 'cat-02', name: 'Snacks & Confectionery' },
  { id: 'cat-03', name: 'Bakery' },
  { id: 'cat-04', name: 'Dairy & Eggs' },
  { id: 'cat-05', name: 'Fresh Produce' },
  { id: 'cat-06', name: 'Electronics' },
  { id: 'cat-07', name: 'Apparel' },
];

// --- Main App Component ---
const App: FC = () => {
  const theme = createTheme({
    palette: {
      mode: 'light',
      primary: {
        main: '#007aff', // A modern blue
      },
      secondary: {
        main: '#ff3b30', // A modern red for contrast
      },
      background: {
        default: '#f9f9f9', // A slightly off-white for a softer look
        paper: '#ffffff',
      },
      text: {
          primary: '#1c1c1e',
          secondary: '#8e8e93'
      }
    },
    typography: {
      fontFamily: '"SF Pro Display", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h4: {
        fontWeight: 700,
        letterSpacing: '-0.5px'
      },
      h6: {
          fontWeight: 600,
      }
    },
    shape: {
        borderRadius: 12,
    },
    components: {
        MuiPaper: {
            styleOverrides: {
                root: {
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                }
            }
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    fontWeight: 600,
                }
            }
        },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderWidth: '1px',
                    },
                }
            }
        },
        MuiToggleButtonGroup: {
            styleOverrides: {
                grouped: {
                    '&:not(:first-of-type)': {
                        marginLeft: -1,
                        borderLeft: '1px solid rgba(0, 0, 0, 0.12)',
                    },
                },
            },
        },
    }
  });

  // State for the entire application with types
  const [entityType, setEntityType] = useState<EntityType>('device');
  const [selectedItems, setSelectedItems] = useState<Entity[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  
  const [deviceMappings, setDeviceMappings] = useState<Record<string, string[]>>({
    'pos-001': ['cat-01', 'cat-02', 'cat-03'],
  });
  const [storeMappings, setStoreMappings] = useState<Record<string, string[]>>({
    'store-102': ['cat-06', 'cat-07'],
  });

  const [snackbar, setSnackbar] = useState<SnackbarState>({ open: false, message: '', severity: 'success' });

  // Reset selections when entity type changes
  useEffect(() => {
    setSelectedItems([]);
    setSelectedCategories([]);
  }, [entityType]);

  const handleEntityTypeChange = (event: React.MouseEvent<HTMLElement>, newEntityType: EntityType | null) => {
    if (newEntityType !== null) {
        setEntityType(newEntityType);
    }
  };
  
  const handleSelectedItemsChange = (event: React.SyntheticEvent, newValue: Entity[]) => {
    setSelectedItems(newValue);
    setSelectedCategories([]);
  };

  const handleCategoryToggle = (categoryId: string) => {
    setSelectedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };
  
  const handleSelectAllCategories = () => {
    if (selectedCategories.length === mockCategories.length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(mockCategories.map(c => c.id));
    }
  };

  const handleSave = () => {
    if (selectedItems.length === 0) return;

    const newMappings: Record<string, string[]> = {};
    selectedItems.forEach(item => {
        newMappings[item.id] = selectedCategories;
    });

    if (entityType === 'device') {
      setDeviceMappings(prev => ({ ...prev, ...newMappings }));
    } else {
      setStoreMappings(prev => ({ ...prev, ...newMappings }));
    }
    
    setSnackbar({ open: true, message: `Mappings for ${selectedItems.length} ${entityType}(s) saved!`, severity: 'success' });
  };

  const handleCloseSnackbar = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  const isAllCategoriesSelected = mockCategories.length > 0 && selectedCategories.length === mockCategories.length;
  const options = entityType === 'device' ? mockDevices : mockStores;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Stack spacing={1} sx={{ mb: 4, textAlign: 'center' }}>
            <Typography variant="h4" component="h1">
              Entity Category Mapping
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Assign product categories to devices or stores in bulk.
            </Typography>
        </Stack>
        
        <Grid container spacing={3} alignItems="flex-start">
            {/* Left Column: Configuration */}
            <Grid item xs={12} md={5}>
                <Paper sx={{ p: 3 }}>
                    <Stack spacing={3}>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                            <Ballot color="primary"/>
                            <Typography variant="h6">Step 1: Select Entity</Typography>
                        </Stack>
                        <ToggleButtonGroup
                            value={entityType}
                            exclusive
                            onChange={handleEntityTypeChange}
                            aria-label="entity type"
                            fullWidth
                        >
                            <ToggleButton value="device" aria-label="device" sx={{flexGrow: 1}}>
                                <Devices sx={{ mr: 1 }} />
                                Device
                            </ToggleButton>
                            <ToggleButton value="store" aria-label="store" sx={{flexGrow: 1}}>
                                <Storefront sx={{ mr: 1 }} />
                                Store
                            </ToggleButton>
                        </ToggleButtonGroup>
                        <Autocomplete
                            multiple
                            id="entity-select-autocomplete"
                            options={options}
                            getOptionLabel={(option) => option.name}
                            value={selectedItems}
                            onChange={handleSelectedItemsChange}
                            isOptionEqualToValue={(option, value) => option.id === value.id}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label={`Select ${entityType === 'device' ? 'Devices' : 'Stores'}`}
                                />
                            )}
                        />
                    </Stack>
                </Paper>
            </Grid>

            {/* Right Column: Category Assignment */}
            <Grid item xs={12} md={7}>
                <Paper sx={{ p: 3 }}>
                    <Stack spacing={2}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                            <Stack direction="row" spacing={1.5} alignItems="center">
                                <Checklist color="primary"/>
                                <Typography variant="h6">Step 2: Assign Categories</Typography>
                            </Stack>
                            <Button onClick={handleSelectAllCategories} disabled={selectedItems.length === 0}>
                                {isAllCategoriesSelected ? 'Deselect All' : 'Select All'}
                            </Button>
                        </Stack>
                        <Paper variant="outlined" sx={{ height: 350, overflow: 'auto', borderColor: '#e0e0e0' }} >
                            {selectedItems.length > 0 ? (
                                <List dense>
                                    {mockCategories.map(category => {
                                        const labelId = `checkbox-list-label-${category.id}`;
                                        return (
                                            <ListItemButton
                                                key={category.id}
                                                onClick={() => handleCategoryToggle(category.id)}
                                            >
                                                <ListItemIcon sx={{minWidth: 40}}>
                                                    <Checkbox
                                                        edge="start"
                                                        checked={selectedCategories.includes(category.id)}
                                                        tabIndex={-1}
                                                        disableRipple
                                                        inputProps={{ 'aria-labelledby': labelId }}
                                                    />
                                                </ListItemIcon>
                                                <ListItemText id={labelId} primary={category.name} />
                                            </ListItemButton>
                                        );
                                    })}
                                </List>
                            ) : (
                                <Stack sx={{ height: '100%', color: 'text.secondary' }} alignItems="center" justifyContent="center" spacing={1}>
                                    <Category sx={{fontSize: 40}}/>
                                    <Typography>Select one or more items</Typography>
                                    <Typography variant="body2">to begin assigning categories.</Typography>
                                </Stack>
                            )}
                        </Paper>
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={handleSave}
                                disabled={selectedItems.length === 0}
                                size="large"
                                startIcon={<Save />}
                            >
                                Save Mapping
                            </Button>
                        </Box>
                    </Stack>
                </Paper>
            </Grid>
        </Grid>
        
         <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
            <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%', borderRadius: 2 }} elevation={6} variant="filled">
                {snackbar.message}
            </Alert>
        </Snackbar>
      </Container>
    </ThemeProvider>
  );
};

export default App;
