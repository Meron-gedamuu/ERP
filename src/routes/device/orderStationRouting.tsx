import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  FormControlLabel,
  Checkbox,
  Button,
  Paper,
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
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
  } from '@mui/material';
import { TreeView } from '@mui/x-tree-view/TreeView';
import { TreeItem } from '@mui/x-tree-view/TreeItem';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import getDevicesByType from '../../api/device/getDevicesByType';
import { useMutation, useQuery } from '@tanstack/react-query';
import { FadingBalls } from 'react-cssfx-loading';
import getCategories from '../../api/Warehouse/category/getCategories';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';
import GslTypeSelect from '../../components/report/gslTypeSelect';
import getOrderStation from '../../api/device/getOrderRouting';
import createOrderStation from '../../api/device/createOrderStation';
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
  const [type,setType] = useState<1|2|0>(2)
  const {data:posDevices,isLoading:posDevicesLoading} = useQuery({
    queryKey:['posDevices'],
     queryFn:()=>getDevicesByType('PREFE000000027')
  });
  const {data:printers,isLoading:printersLoading} = useQuery({
    queryKey:['orderPrinters'],
     queryFn:()=>getDevicesByType('PREFE000000036')
  });
  const {data:orderStation,isLoading:orderStationLoading} = useQuery({
    queryKey:['orderStation'],
     queryFn:()=>getOrderStation()
  });
const groupedOrderStation = useMemo(()=>groupByPosAndStation(orderStation || []),[orderStation])

const {data:allCategories,isLoading:allCategoriesLoading} = useQuery({
  queryKey:['allCategories',type],
  queryFn:()=>getCategories({component:'CoMP000000060',reference:type.toString()})
})
const {mutate:saveOrderStation,isPending:isSavingOrderStation} = useMutation({
  mutationFn:createOrderStation,
  mutationKey:['createOrderStation'],
  onSuccess:(data)=>{
    toast.success('Order Station created successfully')
  },
  onError:(error)=>{
    toast.error(error.message)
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

  // Effect to load a rule into the form when editing
  useEffect(() => {
    if (editingRuleCode) {
      const ruleToEdit = savedRules.find((rule: RoutingRule) => rule.code === editingRuleCode);
      if (ruleToEdit) {
        setSelectedPos(posDevices?.find((p:Device)=>p.code === ruleToEdit.posCode));
        setSelectedPrinter(printers?.find((p:Device)=>p.code === ruleToEdit.printerCode));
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
    const category = allCategories?.find((c:Category) => c.code === categoryCode);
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
      posDevice:selectedPos?.code,
      preference:selectedCategories,
      stationDevice:selectedPrinter?.code
    })

    // Clear the form and exit editing mode (if applicable)
    setSelectedPos(null);
    setSelectedPrinter(null);
    setSelectedCategories([]);
    setEditingRuleCode(null);
  };

  const handleEditRule = (ruleCode: string) => {
    setEditingRuleCode(ruleCode);
  };

  const handleDeleteRule = async (ruleCode: string) => {
    if (await customConfirm('Are you sure you want to delete this rule?')) {
      setSavedRules((prev: RoutingRule[]) => prev.filter((rule: RoutingRule) => rule.code !== ruleCode));
    }
  };

  const getPosName = (code: string): string => posDevices.find((p: Device) => p.code === code)?.name || 'N/A';
  const getPrinterName = (code: string): string => printers.find((p: Device) => p.code === code)?.name || 'N/A';
  const getCategoryNames = (codes: string[]): string => codes.map((code: string) => allCategories?.find((c: Category) => c.code === code)?.description).filter(Boolean).join(', ');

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
useEffect(()=>{
  setSavedRules(groupedOrderStation)
},[groupedOrderStation])
  return (
    <>
      <Stack>
        {
          posDevicesLoading || printersLoading  ? (
              <Box sx={{alignSelf:'center',}}>
                <FadingBalls color="black"/>
              </Box>
          ):
          (
            <Box sx={{ minHeight: '100vh', bgcolor: 'grey.100', fontFamily: 'Inter, sans-serif' }}>
            <Paper elevation={3} sx={{ maxWidth: '4xl', mx: 'auto', p: { xs: 3, sm: 4 }, mb: 4 }}>
              <Typography   color="secondary" sx={{ mb: 3, fontWeight: 'semibold' }}>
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
                  onInputChange={(_,newvalue)=>setSelectedPosInputValue(newvalue)}
                  inputValue={selectedPosInputValue}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="1. Select Point of Sale (POS) Device"
                      variant="outlined"
                    />
                  )}
                  isOptionEqualToValue={(option, value) => option.code === value.code}
                  // size="medium"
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
                  onInputChange={(_,newvalue)=>setSelectedPrinterInputValue(newvalue)}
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
    
              {/* Section 3: Assign Product Categories */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" component="h3" color="text.secondary" sx={{ mb: 1.5, fontWeight: 'medium' }}>
                  3. Assign Product Categories to this Routing Rule
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                  Select the product categories whose items should be printed at the chosen printer when an order originates from the selected POS device.
                </Typography>
    
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
                  {/* Available Categories */}
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'grey.50' }}>
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      sx={{
                        mb:1,
                      }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: 'semibold' }}>Available Categories:</Typography>
                      <GslTypeSelect type={type} onChange={(e)=>setType(e.target.value as 1|2|0)} fullWidth={false}/>
                    </Stack>
                    <Divider/>
                    <Box sx={{ maxHeight: 240, overflowY: 'auto' }}>
                       {
                        allCategoriesLoading ? (
                          <Box sx={{alignSelf:'center',}}>
                            <CircularProgress size={20} />
                          </Box>
                        ):(
                          <TreeView
                        defaultCollapseIcon={<ExpandMoreIcon />}
                        defaultExpandIcon={<ChevronRightIcon />}
                        multiSelect // Allow  s selecting multiple items, though checkboxes handle direct selection
                        sx={{ flexGrow: 1, maxWidth: 400 }}
                      >
                        {renderTree(categoryTree)}
                      </TreeView>
                        )
                       }
                    </Box>
                  </Paper>
    
                  {/* Selected Categories */}
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'blue.50' }}>
                    <Typography variant="subtitle1" sx={{ mb: 1.5, fontWeight: 'semibold' }}>
                      Categories to be Printed at{' '}
                      <Typography component="span" color="primary" sx={{ fontWeight: 'bold' }}>
                        {selectedPrinter ? getPrinterName(selectedPrinter?.code) : '[Selected Printer]'}
                      </Typography>:
                    </Typography>
                    <Box sx={{ maxHeight: 240, overflowY: 'auto', '& > div': { mb: 1 } }}>
                      {selectedCategories.length === 0 ? (
                        <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>No categories selected.</Typography>
                      ) : (
                        selectedCategories.map((categoryCode: string) => {
                          const category = allCategories?.find((c: Category) => c.code === categoryCode);
                          return category ? (
                            <Paper key={category.code} elevation={1} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1 }}>
                              <Typography>{category?.description}</Typography>
                              <IconButton
                                onClick={() => handleCategoryToggle(category.code)}
                                color="error"
                                size="small"
                              >
                                <CloseIcon />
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
              <Paper variant="outlined" sx={{ mb: 4, p: 2, bgcolor: 'grey.50' }}>
                <Typography variant="h6" component="h3" color="text.secondary" sx={{ mb: 1.5, fontWeight: 'medium' }}>4. Review Routing Rule</Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <Typography component="span" sx={{ fontWeight: 'semibold' }}>POS Device:</Typography> {selectedPos ? getPosName(selectedPos?.code) : 'Not selected'}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <Typography component="span" sx={{ fontWeight: 'semibold' }}>Order Printer:</Typography> {selectedPrinter ? getPrinterName(selectedPrinter?.code) : 'Not selected'}
                </Typography>
                <Typography variant="body1" sx={{ mb: 1 }}>
                  <Typography component="span" sx={{ fontWeight: 'semibold' }}>Categories to Print:</Typography>{' '}
                  {selectedCategories.length > 0 ? getCategoryNames(selectedCategories) : 'No categories selected'}
                </Typography>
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
                  onClick={()=>handleSaveRule()}
                  disabled={isSavingOrderStation}
                >
                  {isSavingOrderStation ? <CircularProgress size={20} /> : editingRuleCode ? 'Update Rule' : 'Save Rule'}
                </Button>
              </Box>
            </Paper>
    
            {/* Existing Rules Display */}
            <Paper elevation={3} sx={{ maxWidth: '4xl', mx: 'auto', p: { xs: 1, sm: 2 } }}>
              <Typography  color="secondary" sx={{ mb: 3, fontWeight: 'semibold' }}>Existing Routing Rules</Typography>
                {
                  orderStationLoading ? (
                    <Box sx={{alignSelf:'center',}}>
                      <CircularProgress size={20} />
                    </Box>
                  ):(
                    <>
                    {savedRules.length === 0 ? (
                <Typography variant="body1" color="text.secondary" align="center" sx={{ fontStyle: 'italic', py: 2 }}>No routing rules defined yet.</Typography>
              ) : (
                <TableContainer>
                  <Table size='small'>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold' }}>POS Device</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Order Printer</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Categories</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {savedRules.map((rule: RoutingRule) => (
                        <TableRow key={rule.code}>
                          <TableCell>{getPosName(rule.posCode)}</TableCell>
                          <TableCell>{getPrinterName(rule.printerCode)}</TableCell>
                          <TableCell>{getCategoryNames(rule.categoryCodes)}</TableCell>
                          <TableCell align="right">
                            <IconButton
                              onClick={() => handleEditRule(rule.code)}
                              color="primary"
                              size="small"
                              sx={{ mr: 1 }}
                            >
                              <EditIcon />
                            </IconButton>
                            <IconButton
                              onClick={() => handleDeleteRule(rule.code)}
                              color="error"
                              size="small"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
                    </>
                  )
                }
            </Paper>
    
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
          </Box>
          )
        }
      </Stack>
      <Toaster/>
    </>
  );
};

export default OrderStationRouting;
