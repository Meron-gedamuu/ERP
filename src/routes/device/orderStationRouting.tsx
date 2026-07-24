import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  FormControlLabel,
  Checkbox,
  Button,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Autocomplete,
  TextField,
  IconButton,
  CircularProgress,
  Divider,
  Card,
  Chip,
  Tabs,
  Tab,
  InputAdornment,
} from '@mui/material';
import { TreeView } from '@mui/x-tree-view/TreeView';
import { TreeItem } from '@mui/x-tree-view/TreeItem';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import getDevicesByType from '../../api/device/getDevicesByType';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FadingBalls } from 'react-cssfx-loading';
import getCategories from '../../api/Warehouse/category/getCategories';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import PrintIcon from '@mui/icons-material/Print';
import MonitorIcon from '@mui/icons-material/Monitor';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import GslTypeSelect from '../../components/report/gslTypeSelect';
import getOrderStation from '../../api/device/getOrderRouting';
import createOrderStation from '../../api/device/createOrderStation';
import deleteOrderStation from '../../api/device/deleteOrderStation';
import { toast, Toaster } from 'react-hot-toast';
import groupByPosAndStation from '../../Utils/groupOrderStationMap';

// Define Interfaces for data structures
interface Device {
  code: string;
  name: string;
}

interface Category {
  code: string;
  description: string;
  parent: string | null; // Parent category code
}

interface HierarchicalCategory extends Category {
  children?: HierarchicalCategory[];
}

interface RoutingRule {
  code: string;
  posCode: string;
  printerCode: string;
  categoryCodes: string[];
}

// Custom theme for Inter font
// Main App Component
const OrderStationRouting: React.FC = () => {
  const queryClient = useQueryClient();
  const [type, setType] = useState<1 | 2 | 0>(2)
  const { data: posDevices, isLoading: posDevicesLoading } = useQuery({
    queryKey: ['posDevices'],
    queryFn: () => getDevicesByType('PREFE000000027')
  });
  const { data: printers, isLoading: printersLoading } = useQuery({
    queryKey: ['orderPrinters'],
    queryFn: () => getDevicesByType('PREFE000000036,PREFE000000037')
  });
  const { data: orderStation, isLoading: orderStationLoading } = useQuery({
    queryKey: ['orderStation'],
    queryFn: () => getOrderStation()
  });
  const groupedOrderStation = useMemo(() => groupByPosAndStation(orderStation || []), [orderStation])

  const { data: allCategories, isLoading: allCategoriesLoading } = useQuery({
    queryKey: ['allCategories', type],
    queryFn: () => getCategories({ component: 'CoMP000000060', reference: type.toString() })
  })
  const { mutate: saveOrderStation, isPending: isSavingOrderStation } = useMutation({
    mutationFn: createOrderStation,
    mutationKey: ['createOrderStation'],
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orderStation'] })
      toast.success('Order Station created successfully')
    },
    onError: (error) => {
      toast.error(error.message)
    }
  })

  const { mutate: deleteRule, isPending: isDeleting } = useMutation({
    mutationFn: deleteOrderStation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orderStation'] })
      toast.success('Routing rule deleted successfully')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete routing rule')
    }
  })
  // Helper function to get all descendant codes recursively
  const getAllDescendantCodes = (parentCode: string, categories: Category[]): string[] => {
    let descendants: string[] = [];
    const directChildren = categories.filter(cat => cat.parent === parentCode);

    directChildren.forEach(child => {
      descendants.push(child.code);
      descendants = descendants.concat(getAllDescendantCodes(child.code, categories));
    });
    return descendants;
  };

  // Build the hierarchical category tree for TreeView
  const buildCategoryTree = (categories: Category[], parentCode: string | null = null): HierarchicalCategory[] => {
    return categories
      .filter(category => category.parent === parentCode)
      .map(category => ({
        ...category,
        children: buildCategoryTree(categories, category.code)
      }));
  };

  const categoryTree = useMemo(() => buildCategoryTree(allCategories || []), [allCategories]);

  // State for the current rule being configured
  const [selectedPos, setSelectedPos] = useState<any>(null);
  const [selectedPosInputValue, setSelectedPosInputValue] = useState('');
  const [selectedPrinter, setSelectedPrinter] = useState<any>(null);
  const [selectedPrinterInputValue, setSelectedPrinterInputValue] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // State for all saved rules
  const [savedRules, setSavedRules] = useState<RoutingRule[]>([]);
  const [editingRuleCode, setEditingRuleCode] = useState<string | null>(null); // To track if we are editing an existing rule
  // State for custom alert/confirm dialogs
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [confirmResolver, setConfirmResolver] = useState<((value: boolean) => void) | null>(null);

  // Tabs state
  const [tabValue, setTabValue] = useState(0);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // State for cloning
  const [cloneDialogOpen, setCloneDialogOpen] = useState(false);
  const [cloneSourcePos, setCloneSourcePos] = useState<Device | null>(null);
  const [cloneTargetPos, setCloneTargetPos] = useState<Device | null>(null);
  const [isCloning, setIsCloning] = useState(false);

  const sourcePosOptions = useMemo(() => {
    const posWithRules = new Set(savedRules.map(r => r.posCode));
    return posDevices?.filter((p: Device) => posWithRules.has(p.code)) || [];
  }, [posDevices, savedRules]);

  const targetPosOptions = useMemo(() => {
    return posDevices?.filter((p: Device) => p.code !== cloneSourcePos?.code) || [];
  }, [posDevices, cloneSourcePos]);

  // Effect to load a rule into the form when editing
  useEffect(() => {
    if (editingRuleCode) {
      const ruleToEdit = savedRules.find((rule: RoutingRule) => rule.code === editingRuleCode);
      if (ruleToEdit) {
        setSelectedPos(posDevices?.find((p: Device) => p.code === ruleToEdit.posCode));
        setSelectedPrinter(printers?.find((p: Device) => p.code === ruleToEdit.printerCode));
        setSelectedCategories(ruleToEdit.categoryCodes);
      }
    } else {
      // Clear form when not editing
      setSelectedPos(null);
      setSelectedPrinter(null);
      setSelectedCategories([]);
    }
  }, [editingRuleCode, savedRules]);

  // Custom alert function using MUI Dialog
  const customAlert = (message: string) => {
    setAlertMessage(message);
    setAlertOpen(true);
  };

  const handleAlertClose = () => {
    setAlertOpen(false);
  };

  // Custom confirm function using MUI Dialog
  const customConfirm = (message: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setConfirmMessage(message);
      setConfirmOpen(true);
      setConfirmResolver(() => resolve);
    });
  };

  const handleConfirmClose = (result: boolean) => {
    setConfirmOpen(false);
    if (confirmResolver) {
      confirmResolver(result);
      setConfirmResolver(null);
    }
  };

  // Handlers
  const handleCategoryToggle = (categoryCode: string) => {
    const category = allCategories?.find((c: Category) => c.code === categoryCode);
    if (!category) return;

    const descendants = getAllDescendantCodes(categoryCode, allCategories);
    const isParent = descendants.length > 0;

    setSelectedCategories(prevSelected => {
      const newSelected = new Set(prevSelected);

      if (isParent) {
        // Determine if all children are currently selected (to decide whether to select or deselect)
        const allChildrenCurrentlySelected = descendants.every(descCode => prevSelected.includes(descCode));

        if (allChildrenCurrentlySelected) {
          // If all children are selected, unselect them all
          descendants.forEach(descCode => newSelected.delete(descCode));
        } else {
          // If not all children are selected, select them all
          descendants.forEach(descCode => newSelected.add(descCode));
        }
        // Ensure the parent itself is NEVER in the selectedCategories list,
        // as its checkbox controls its children, not its own selection.
        newSelected.delete(categoryCode);
      } else {
        // If it's a leaf node, just toggle its own selection
        if (newSelected.has(categoryCode)) {
          newSelected.delete(categoryCode);
        } else {
          newSelected.add(categoryCode);
        }
      }
      return Array.from(newSelected);
    });
  };

  const handleSaveRule = () => {
    if (!selectedPos || !selectedPrinter || selectedCategories.length === 0) {
      customAlert('Please select a POS device, an order printer, and at least one category.');
      return;
    }
    saveOrderStation({
      posDevice: selectedPos?.code,
      preference: selectedCategories,
      stationDevice: selectedPrinter?.code
    })

    // Clear the form and exit editing mode (if applicable)
    setSelectedPos(null);
    setSelectedPrinter(null);
    setSelectedCategories([]);
    setEditingRuleCode(null);
  };

  const handleEditRule = (ruleCode: string) => {
    setEditingRuleCode(ruleCode);
    setTabValue(0);
  };

  const handleDeleteRule = async (ruleCode: string) => {
    const ruleToDelete = savedRules.find(r => r.code === ruleCode);
    if (!ruleToDelete) return;

    if (await customConfirm(`Are you sure you want to delete the routing rule for printer "${getPrinterName(ruleToDelete.printerCode)}" on POS "${getPosName(ruleToDelete.posCode)}"?`)) {
      deleteRule({
        posDevice: ruleToDelete.posCode,
        stationDevice: ruleToDelete.printerCode
      });
    }
  };

  const getPosName = (code: string): string => posDevices?.find((p: Device) => p.code === code)?.name || 'N/A';
  const getPrinterName = (code: string): string => printers?.find((p: Device) => p.code === code)?.name || 'N/A';
  const getCategoryNames = (codes: string[]): string => codes?.map((code: string) => allCategories?.find((c: Category) => c.code === code)?.description).filter(Boolean).join(', ');

  const posGroupedRules = useMemo(() => {
    const groups: Record<string, any> = {};

    savedRules?.forEach(rule => {
      if (!groups[rule.posCode]) {
        groups[rule.posCode] = {
          posCode: rule.posCode,
          posName: getPosName(rule.posCode),
          rules: []
        };
      }
      groups[rule.posCode].rules.push({
        ...rule,
        printerName: getPrinterName(rule.printerCode),
      });
    });

    return Object.values(groups);
  }, [savedRules, posDevices, printers, allCategories]);

  const filteredPosGroupedRules = useMemo(() => {
    if (!searchQuery.trim()) return posGroupedRules;
    const query = searchQuery.toLowerCase();
    return posGroupedRules.filter(group =>
      group.posName.toLowerCase().includes(query) ||
      group.posCode.toLowerCase().includes(query)
    );
  }, [posGroupedRules, searchQuery]);

  const handleCloneRules = async () => {
    if (!cloneSourcePos || !cloneTargetPos) {
      toast.error('Please select both source and target POS devices');
      return;
    }

    const rulesToClone = savedRules.filter(rule => rule.posCode === cloneSourcePos.code);
    if (rulesToClone.length === 0) {
      toast.error('Source POS has no routing rules to clone');
      return;
    }

    setIsCloning(true);
    try {
      for (const rule of rulesToClone) {
        await createOrderStation({
          posDevice: cloneTargetPos.code,
          preference: rule.categoryCodes,
          stationDevice: rule.printerCode
        });
      }
      toast.success('Rules cloned successfully');
      setCloneDialogOpen(false);
      setCloneSourcePos(null);
      setCloneTargetPos(null);
      queryClient.invalidateQueries({ queryKey: ['orderStation'] });
    } catch (error: any) {
      toast.error('Error cloning rules: ' + error.message);
    } finally {
      setIsCloning(false);
    }
  };

  // Recursive render function for TreeItems
  const renderTree = (nodes: HierarchicalCategory[]) => (
    nodes.map((node) => {
      const isParent = Array.isArray(node.children) && node.children.length > 0;
      const allDescendants = isParent ? getAllDescendantCodes(node.code, allCategories || []) : [];

      // Determine if the checkbox should be checked:
      // For parents: checked if ALL its descendants are selected.
      // For leaves: checked if the leaf itself is selected.
      const isChecked = isParent
        ? allDescendants.length > 0 && allDescendants.every(descCode => selectedCategories.includes(descCode))
        : selectedCategories.includes(node.code);

      return (
        <TreeItem
          key={node.code}
          nodeId={node.code}
          label={
            <FormControlLabel
              control={
                <Checkbox
                  checked={isChecked} // Use the calculated isChecked state
                  onChange={() => handleCategoryToggle(node.code)}
                  onClick={(e) => e.stopPropagation()} // Prevent TreeItem expansion on checkbox click
                />
              }
              label={<Typography variant="body1">{node.description}</Typography>}
            />
          }
        >
          {isParent ? renderTree(node.children!) : null}
        </TreeItem>
      );
    })
  );
  useEffect(() => {
    setSavedRules(groupedOrderStation)
  }, [groupedOrderStation])
  return (
    <>
      <Stack>
        {
          posDevicesLoading || printersLoading ? (
            <Box sx={{ alignSelf: 'center', }}>
              <FadingBalls color="black" />
            </Box>
          ) :
            (
              <Box sx={{ minHeight: '100vh', bgcolor: 'grey.100', py: 4, fontFamily: 'Inter, sans-serif' }}>
                <Box sx={{ maxWidth: '4xl', mx: 'auto' }}>
                  <Paper elevation={3} sx={{ borderRadius: 4, overflow: 'hidden' }}>
                    <Tabs
                      value={tabValue}
                      onChange={(_, newValue) => setTabValue(newValue)}
                      variant="fullWidth"
                      indicatorColor="primary"
                      textColor="primary"
                      sx={{
                        bgcolor: 'background.paper',
                        borderBottom: 1,
                        borderColor: 'divider',
                        '& .MuiTab-root': { py: 2, fontWeight: 'bold' }
                      }}
                    >
                      <Tab icon={<AddCircleOutlineIcon />} label={editingRuleCode ? "Edit Rule" : "Configuration"} iconPosition="start" />
                      <Tab icon={<FormatListBulletedIcon />} label="Existing Rules" iconPosition="start" />
                    </Tabs>

                    <Box sx={{ p: { xs: 2, sm: 4 } }}>
                      {tabValue === 0 && (
                        <Box>
                          <Typography color="secondary" sx={{ mb: 3, fontWeight: 'semibold' }}>
                            {editingRuleCode ? 'Edit Routing Rule' : 'Create New Routing Rule'}
                          </Typography>

                          {/* Section 1: Select POS Device */}
                          <Box sx={{ mb: 3 }}>
                            <Autocomplete
                              fullWidth
                              options={posDevices || []}
                              getOptionLabel={(option: Device) => option.name}
                              value={selectedPos}
                              onChange={(_, newValue) => setSelectedPos(newValue)}
                              onInputChange={(_, newvalue) => setSelectedPosInputValue(newvalue)}
                              inputValue={selectedPosInputValue}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="1. Select Point of Sale (POS) Device"
                                  variant="outlined"
                                />
                              )}
                              isOptionEqualToValue={(option, value) => option.code === value.code}
                              disabled={posDevicesLoading}
                            />
                          </Box>

                          {/* Section 2: Select Order Printer */}
                          <Box sx={{ mb: 3 }}>
                            <Autocomplete
                              fullWidth
                              options={printers || []}
                              getOptionLabel={(option: Device) => option.name}
                              value={selectedPrinter}
                              onChange={(_, newValue) => setSelectedPrinter(newValue)}
                              onInputChange={(_, newvalue) => setSelectedPrinterInputValue(newvalue)}
                              inputValue={selectedPrinterInputValue}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="2. Select Order Printer"
                                  variant="outlined"
                                />
                              )}
                              isOptionEqualToValue={(option, value) => option.code === value.code}
                              disabled={printersLoading}
                            />
                          </Box>

                          {/* Section 3: Assign Categories */}
                          <Box sx={{ mb: 4 }}>
                            <Typography variant="h6" component="h3" color="text.secondary" sx={{ mb: 1.5, fontWeight: 'medium' }}>
                              3. Assign Categories to this Routing Rule
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                              Select categories whose items should be printed at the chosen printer when an order originates from the selected POS device.
                            </Typography>

                            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
                              {/* Available Categories */}
                              <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  justifyContent="space-between"
                                  sx={{
                                    mb: 1,
                                  }}
                                >
                                  <Typography variant="subtitle1" sx={{ fontWeight: 'semibold' }}>Available Categories:</Typography>
                                  <GslTypeSelect type={type} onChange={(e) => setType(e.target.value as 1 | 2 | 0)} fullWidth={false} />
                                </Stack>
                                <Divider />
                                <Box sx={{ maxHeight: 240, overflowY: 'auto' }}>
                                  {
                                    allCategoriesLoading ? (
                                      <Box sx={{ alignSelf: 'center', }}>
                                        <CircularProgress size={20} />
                                      </Box>
                                    ) : (
                                      <TreeView
                                        defaultCollapseIcon={<ExpandMoreIcon />}
                                        defaultExpandIcon={<ChevronRightIcon />}
                                        multiSelect
                                        sx={{ flexGrow: 1, maxWidth: 400 }}
                                      >
                                        {renderTree(categoryTree)}
                                      </TreeView>
                                    )
                                  }
                                </Box>
                              </Paper>

                              {/* Selected Categories */}
                              <Paper variant="outlined" sx={{ p: 2, bgcolor: 'blue.50', borderRadius: 2 }}>
                                <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 'semibold' }}>
                                  Selected Categories:
                                </Typography>
                                <Box sx={{ maxHeight: 240, overflowY: 'auto', '& > div': { mb: 1 } }}>
                                  {selectedCategories.length === 0 ? (
                                    <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>No categories selected.</Typography>
                                  ) : (
                                    selectedCategories.map((categoryCode: string) => {
                                      const category = allCategories?.find((c: Category) => c.code === categoryCode);
                                      return category ? (
                                        <Paper key={category.code} elevation={1} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1, borderRadius: 1.5 }}>
                                          <Typography variant="body2">{category?.description}</Typography>
                                          <IconButton
                                            onClick={() => handleCategoryToggle(category.code)}
                                            color="error"
                                            size="small"
                                          >
                                            <CloseIcon fontSize="small" />
                                          </IconButton>
                                        </Paper>
                                      ) : null;
                                    })
                                  )}
                                </Box>
                              </Paper>
                            </Box>
                          </Box>

                          {/* Section 4: Review and Save */}
                          <Paper variant="outlined" sx={{ mb: 4, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
                            <Typography variant="h6" component="h3" color="text.secondary" sx={{ mb: 1.5, fontWeight: 'medium' }}>4. Review Routing Rule</Typography>
                            <Stack spacing={1}>
                              <Typography variant="body2">
                                <strong>POS Device:</strong> {selectedPos ? getPosName(selectedPos?.code) : 'Not selected'}
                              </Typography>
                              <Typography variant="body2">
                                <strong>Order Printer:</strong> {selectedPrinter ? getPrinterName(selectedPrinter?.code) : 'Not selected'}
                              </Typography>
                              <Typography variant="body2">
                                <strong>Categories:</strong> {selectedCategories.length > 0 ? getCategoryNames(selectedCategories) : 'No categories selected'}
                              </Typography>
                            </Stack>
                          </Paper>

                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                            <Button
                              variant="outlined"
                              color="secondary"
                              onClick={() => {
                                setSelectedPos(null);
                                setSelectedPrinter(null);
                                setSelectedCategories([]);
                                setEditingRuleCode(null);
                              }}
                            >
                              {editingRuleCode ? 'Cancel Edit' : 'Clear Form'}
                            </Button>
                            <Button
                              variant="contained"
                              color="primary"
                              onClick={() => handleSaveRule()}
                              disabled={isSavingOrderStation}
                            >
                              {isSavingOrderStation ? <CircularProgress size={20} /> : editingRuleCode ? 'Update Rule' : 'Save Rule'}
                            </Button>
                          </Box>
                        </Box>
                      )}

                      {tabValue === 1 && (
                        <Box sx={{ height: 600, display: 'flex', flexDirection: 'column' }}>
                          {/* Fixed Header */}
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            sx={{
                              pb: 2,
                              mb: 2,
                              borderBottom: '1px solid',
                              borderColor: 'grey.200',
                              flexShrink: 0
                            }}
                          >
                            <Typography color="primary" sx={{ fontWeight: 'bold' }}>
                              Existing Routing Rules
                            </Typography>
                            <Stack direction="row" spacing={2} alignItems="center">
                              <TextField
                                size="small"
                                placeholder="Search POS Device..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                InputProps={{
                                  startAdornment: (
                                    <InputAdornment position="start">
                                      <SearchIcon fontSize="small" color="action" />
                                    </InputAdornment>
                                  ),
                                }}
                                sx={{
                                  width: { xs: 200, sm: 300 },
                                  '& .MuiOutlinedInput-root': {
                                    borderRadius: 2,
                                    bgcolor: 'background.paper'
                                  }
                                }}
                              />
                              <Button
                                variant="contained"
                                color="primary"
                                startIcon={<FileCopyIcon />}
                                size="small"
                                onClick={() => setCloneDialogOpen(true)}
                                sx={{ borderRadius: 2, textTransform: 'none', height: 40 }}
                              >
                                Clone POS Rules
                              </Button>
                            </Stack>
                          </Stack>

                          {/* Scrollable List Area */}
                          <Box sx={{
                            flexGrow: 1,
                            overflowY: 'auto',
                            pr: 1, // Space for scrollbar
                            '&::-webkit-scrollbar': { width: '6px' },
                            '&::-webkit-scrollbar-track': { background: '#f1f1f1' },
                            '&::-webkit-scrollbar-thumb': { background: '#ccc', borderRadius: '10px' },
                            '&::-webkit-scrollbar-thumb:hover': { background: '#999' },
                          }}>
                            {filteredPosGroupedRules.length === 0 ? (
                              <Typography variant="body1" color="text.secondary" align="center" sx={{ fontStyle: 'italic', py: 2 }}>
                                {searchQuery ? `No POS devices found matching "${searchQuery}"` : "No routing rules defined yet."}
                              </Typography>
                            ) : (
                              <Stack spacing={3} sx={{ width: '100%', pb: 2 }}>
                                {filteredPosGroupedRules.map((group) => (
                                  <Card
                                    key={group.posCode}
                                    variant="outlined"
                                    sx={{
                                      borderRadius: 3,
                                      overflow: 'hidden',
                                      border: '1px solid',
                                      borderColor: 'divider',
                                      '&:hover': { boxShadow: 4, borderColor: 'primary.light' },
                                      transition: 'all 0.3s ease'
                                    }}
                                  >
                                    <Box sx={{
                                      bgcolor: 'grey.50',
                                      p: 2,
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      borderBottom: '1px solid',
                                      borderColor: 'divider'
                                    }}>
                                      <Stack direction="row" spacing={1.5} alignItems="center">
                                        <Box sx={{
                                          bgcolor: 'primary.main',
                                          color: 'white',
                                          p: 0.8,
                                          borderRadius: 2,
                                          display: 'flex'
                                        }}>
                                          <MonitorIcon fontSize="small" />
                                        </Box>
                                        <Box>
                                          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', lineHeight: 1.2 }}>
                                            {group.posName}
                                          </Typography>
                                          <Typography variant="caption" color="text.secondary">
                                            Device Code: {group.posCode}
                                          </Typography>
                                        </Box>
                                      </Stack>
                                      <Chip
                                        label={`${group.rules.length} Printer ${group.rules.length === 1 ? 'Rule' : 'Rules'}`}
                                        size="small"
                                        color="primary"
                                        variant="filled"
                                        sx={{ fontWeight: 'medium' }}
                                      />
                                    </Box>
                                    <Box sx={{ p: 0 }}>
                                      {group.rules.map((rule: any, index: number) => (
                                        <Box
                                          key={rule.code}
                                          sx={{
                                            p: 2.5,
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            justifyContent: 'space-between',
                                            borderBottom: index < group.rules.length - 1 ? '1px solid' : 0,
                                            borderColor: 'grey.100',
                                            '&:hover': { bgcolor: 'rgba(0, 0, 0, 0.01)' }
                                          }}
                                        >
                                          <Box sx={{ flex: 1 }}>
                                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                                              <PrintIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                                              <Typography variant="body1" sx={{ fontWeight: 'semibold', color: 'primary.dark' }}>
                                                {rule.printerName}
                                              </Typography>
                                            </Stack>
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                                              {rule.categoryCodes.map((catCode: string) => {
                                                const category = allCategories?.find((c: Category) => c.code === catCode);
                                                return (
                                                  <Chip
                                                    key={catCode}
                                                    label={category?.description || catCode}
                                                    size="small"
                                                    variant="outlined"
                                                    sx={{
                                                      borderRadius: 1.5,
                                                      fontSize: '0.75rem',
                                                      bgcolor: 'background.paper'
                                                    }}
                                                  />
                                                );
                                              })}
                                            </Box>
                                          </Box>
                                          <Stack direction="row" spacing={1} sx={{ ml: 2 }}>
                                            <IconButton
                                              onClick={() => handleEditRule(rule.code)}
                                              color="primary"
                                              size="small"
                                              sx={{ bgcolor: 'primary.50', '&:hover': { bgcolor: 'primary.100' } }}
                                            >
                                              <EditIcon fontSize="small" />
                                            </IconButton>
                                            <IconButton
                                              onClick={() => handleDeleteRule(rule.code)}
                                              color="error"
                                              size="small"
                                              sx={{ bgcolor: 'error.50', '&:hover': { bgcolor: 'error.100' } }}
                                            >
                                              <DeleteIcon fontSize="small" />
                                            </IconButton>
                                          </Stack>
                                        </Box>
                                      ))}
                                    </Box>
                                  </Card>
                                ))}
                              </Stack>
                            )}
                          </Box>
                        </Box>
                      )}
                    </Box>
                  </Paper>
                </Box>

                {/* Custom Alert Dialog */}
                <Dialog
                  open={alertOpen}
                  onClose={handleAlertClose}
                  aria-labelledby="alert-dialog-title"
                  aria-describedby="alert-dialog-description"
                >
                  <DialogTitle id="alert-dialog-title">{"Notification"}</DialogTitle>
                  <DialogContent>
                    <Typography id="alert-dialog-description">{alertMessage}</Typography>
                  </DialogContent>
                  <DialogActions>
                    <Button onClick={handleAlertClose} autoFocus>
                      OK
                    </Button>
                  </DialogActions>
                </Dialog>

                {/* Custom Confirm Dialog */}
                <Dialog
                  open={confirmOpen}
                  onClose={() => handleConfirmClose(false)}
                  aria-labelledby="confirm-dialog-title"
                  aria-describedby="confirm-dialog-description"
                >
                  <DialogTitle id="confirm-dialog-title">{"Confirm Action"}</DialogTitle>
                  <DialogContent>
                    <Typography id="confirm-dialog-description">{confirmMessage}</Typography>
                  </DialogContent>
                  <DialogActions>
                    <Button onClick={() => handleConfirmClose(false)} color="secondary">
                      Cancel
                    </Button>
                    <Button onClick={() => handleConfirmClose(true)} color="error" autoFocus>
                      OK
                    </Button>
                  </DialogActions>
                </Dialog>

                {/* Clone Rules Dialog */}
                <Dialog
                  open={cloneDialogOpen}
                  onClose={() => !isCloning && setCloneDialogOpen(false)}
                  fullWidth
                  maxWidth="sm"
                >
                  <DialogTitle>Clone POS Routing Rules</DialogTitle>
                  <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      Copy all routing rules from one POS device to another. This will add the rules to the target device.
                    </Typography>
                    <Stack spacing={3} sx={{ mt: 1 }}>
                      <Autocomplete
                        options={sourcePosOptions}
                        getOptionLabel={(option: Device) => option.name}
                        value={cloneSourcePos}
                        onChange={(_, newValue) => setCloneSourcePos(newValue)}
                        renderInput={(params) => (
                          <TextField {...params} label="Source POS Device (Copy from)" variant="outlined" />
                        )}
                        isOptionEqualToValue={(option, value) => option.code === value.code}
                      />
                      <Autocomplete
                        options={targetPosOptions}
                        getOptionLabel={(option: Device) => option.name}
                        value={cloneTargetPos}
                        onChange={(_, newValue) => setCloneTargetPos(newValue)}
                        renderInput={(params) => (
                          <TextField {...params} label="Target POS Device (Paste to)" variant="outlined" />
                        )}
                        isOptionEqualToValue={(option, value) => option.code === value.code}
                      />
                    </Stack>
                  </DialogContent>
                  <DialogActions sx={{ p: 3 }}>
                    <Button
                      onClick={() => setCloneDialogOpen(false)}
                      disabled={isCloning}
                      color="secondary"
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="contained"
                      onClick={handleCloneRules}
                      disabled={isCloning || !cloneSourcePos || !cloneTargetPos}
                      startIcon={isCloning ? <CircularProgress size={20} /> : <FileCopyIcon />}
                    >
                      {isCloning ? 'Cloning...' : 'Clone Now'}
                    </Button>
                  </DialogActions>
                </Dialog>
              </Box>
            )
        }
      </Stack>
      <Toaster />
    </>
  );
};

export default OrderStationRouting;
