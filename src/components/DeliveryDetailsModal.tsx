import * as React from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, DialogContentText,
    Button, Stack, Typography, Box, Paper,
    Table, TableBody, TableContainer, TableHead, TableRow, TableCell,
    Autocomplete, TextField, IconButton,
    FormControl, FormLabel, RadioGroup, FormControlLabel, Radio,
    styled, tableCellClasses, Tabs, Tab, Checkbox, useMediaQuery, useTheme
} from '@mui/material';
import LocalShipping from '@mui/icons-material/LocalShipping';
import AddIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import DeleteIcon from '@mui/icons-material/Delete';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { randomId } from '@mui/x-data-grid-generator';
import createShipmentForLineitems from '../api/document/createShipmentForLineitems';
import toast from 'react-hot-toast';
import getOrganizationDef from '../api/User/getOrganizationDef';
import deleteShipments from '../api/document/deleteShipments';

export const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        color: theme.palette.common.black,
        padding: 7,
        fontSize: '.8rem',
        border: '1px solid #C6C6C6',
    },
    [`&.${tableCellClasses.body}`]: {
        fontSize: 13,
        border: '1px solid #C6C6C6',
    },
}));

export const StyledTableRow = styled(TableRow)(({ theme }) => ({
    '&:last-child td, &:last-child th': {
    },
}));

export interface Assignment {
    id: string;
    dbId?: number;
    storeCode: string;
    storeName: string;
    quantity: number;
}

export interface StoreAssignment {
    lineItemId: string;
    itemCode: string;
    itemName: string;
    itemCategory?: string;
    assignments: Assignment[];
}

interface DeliveryDetailsModalProps {
    open: boolean;
    onClose: () => void;
    items: { id: string; itemCode: string; description: string; quantity: number; category?: string, lineItemCode?: string }[];
    initialAssignments: StoreAssignment[];
    initialShippingType: 'from' | 'to';
    onSave?: (assignments: StoreAssignment[], shippingType: 'from' | 'to') => void;
    activeBranch: string;
    documentCode?: string;
}

export default function DeliveryDetailsModal({
    open,
    onClose,
    items,
    initialAssignments,
    initialShippingType,
    documentCode,
    onSave,
    activeBranch
}: DeliveryDetailsModalProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [shippingType, setShippingType] = React.useState<'from' | 'to'>(initialShippingType);
    const [storeAssignments, setStoreAssignments] = React.useState<StoreAssignment[]>([]);
    const [viewMode, setViewMode] = React.useState<'detailed' | 'bulk'>('bulk');
    const [bulkStore, setBulkStore] = React.useState<any>(null);
    const [selectedItems, setSelectedItems] = React.useState<string[]>([]);
    const [dbIdsToDelete, setDbIdsToDelete] = React.useState<number[]>([]);
    const [confirmDeleteData, setConfirmDeleteData] = React.useState<{ lineItemId: string, assignment: Assignment } | null>(null);
    const queryClient = useQueryClient();
    const { data: stores, isLoading: storesLoading } = useQuery({
        queryKey: ['stores', activeBranch],
        queryFn: () => getOrganizationDef('LKUP000000491'),
        enabled: open
    });
    const shipmentMutation = useMutation({
        mutationFn: createShipmentForLineitems,
        onSuccess: () => {
            toast.success('Shipment created successfully');
            queryClient.invalidateQueries({
                predicate: (query) =>
                    query.queryKey[0] === 'document_info' && query.queryKey[1] === documentCode
            })
            onClose();
        },
        onError: (error) => {
            toast.error(error.message)
        }
    });
    const deleteShipmentMutation = useMutation({
        mutationFn: deleteShipments,
        onSuccess: () => {
            queryClient.invalidateQueries({
                predicate: (query) =>
                    query.queryKey[0] === 'document_info' && query.queryKey[1] === documentCode
            })
        },
        onError: (error) => {
            toast.error(error.message)
        }
    });
    // Helper function to group items by category
    const groupByCategory = (assignments: StoreAssignment[]) => {
        const grouped: Record<string, StoreAssignment[]> = {};

        assignments.forEach(assignment => {
            const category = assignment.itemCategory || 'Uncategorized';
            if (!grouped[category]) {
                grouped[category] = [];
            }
            grouped[category].push(assignment);
        });

        return grouped;
    };

    const handleAddStoreAssignment = (lineItemId: string) => {
        const updatedAssignments = storeAssignments.map(assignment => {
            if (assignment.lineItemId === lineItemId) {
                return {
                    ...assignment,
                    assignments: [...assignment.assignments, {
                        id: randomId(),
                        storeCode: '',
                        storeName: '',
                        quantity: 1,
                    }]
                };
            }
            return assignment;
        });
        setStoreAssignments(updatedAssignments);
    };

    const handleRemoveStoreAssignment = (lineItemId: string, assignmentId: string) => {
        const updatedAssignments = storeAssignments.map(assignment => {
            if (assignment.lineItemId === lineItemId) {
                return {
                    ...assignment,
                    assignments: assignment.assignments.filter(a => a.id !== assignmentId)
                };
            }
            return assignment;
        });
        setStoreAssignments(updatedAssignments);
    };

    const handleDeleteAssignment = (lineItemId: string, assignment: Assignment) => {
        if (assignment.dbId) {
            setConfirmDeleteData({ lineItemId, assignment });
        } else {
            handleRemoveStoreAssignment(lineItemId, assignment.id);
        }
    };

    const handleStoreChange = (lineItemId: string, assignmentId: string, storeValue: any) => {
        const updatedAssignments = storeAssignments.map(assignment => {
            if (assignment.lineItemId === lineItemId) {
                return {
                    ...assignment,
                    assignments: assignment.assignments.map(a =>
                        a.id === assignmentId
                            ? { ...a, storeCode: storeValue?.code, storeName: storeValue?.description }
                            : a
                    )
                };
            }
            return assignment;
        });
        setStoreAssignments(updatedAssignments);
    };

    const handleQuantityChange = (lineItemId: string, assignmentId: string, quantity: number) => {
        const updatedAssignments = storeAssignments.map(assignment => {
            if (assignment.lineItemId === lineItemId) {
                return {
                    ...assignment,
                    assignments: assignment.assignments.map(a =>
                        a.id === assignmentId
                            ? { ...a, quantity }
                            : a
                    )
                };
            }
            return assignment;
        });
        setStoreAssignments(updatedAssignments);
    };

    const handleBulkAssign = () => {
        if (!bulkStore) return;

        const assignmentsToReplace = storeAssignments.filter(assignment => selectedItems.includes(assignment.lineItemId));
        const dbIdsToDeleteCurrent: number[] = [];
        assignmentsToReplace.forEach(assignment => {
            assignment.assignments.forEach(a => {
                if (a.dbId) {
                    dbIdsToDeleteCurrent.push(a.dbId);
                }
            });
        });

        if (dbIdsToDeleteCurrent.length > 0) {
            setDbIdsToDelete(prev => [...new Set([...prev, ...dbIdsToDeleteCurrent])]);
        }

        const updatedAssignments = storeAssignments.map(assignment => {
            if (selectedItems.includes(assignment.lineItemId)) {
                const lineItem = items.find(i => i.id === assignment.lineItemId);
                const totalQty = lineItem?.quantity || 0;

                return {
                    ...assignment,
                    assignments: [{
                        id: randomId(),
                        storeCode: bulkStore.code,
                        storeName: bulkStore.description,
                        quantity: totalQty,
                    }]
                };
            }
            return assignment;
        });
        setStoreAssignments(updatedAssignments);
        setSelectedItems([]);
        setBulkStore(null);
    };

    const handleBulkClear = () => {
        const updatedAssignments = storeAssignments.map(assignment => {
            if (selectedItems.includes(assignment.lineItemId)) {
                const lineItem = items.find(i => i.id === assignment.lineItemId);
                const totalQty = lineItem?.quantity || 0;

                return {
                    ...assignment,
                    assignments: [{
                        id: randomId(),
                        storeCode: '',
                        storeName: '',
                        quantity: totalQty
                    }]
                };
            }
            return assignment;
        });
        const assignmentsToRemove = storeAssignments.filter(assignment => selectedItems.includes(assignment.lineItemId));
        const dbIds: number[] = []
        assignmentsToRemove.forEach(assignment => {
            assignment.assignments.forEach(a => {
                if (a.dbId) {
                    dbIds.push(a.dbId)
                }
            })
        })
        if (dbIds.length > 0) {
            setDbIdsToDelete(prev => [...new Set([...prev, ...dbIds])]);
        }
        setStoreAssignments(updatedAssignments);
        setSelectedItems([]);
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedItems(items.map(i => i.id));
        } else {
            setSelectedItems([]);
        }
    };
    const handleSelectUnassigned = () => {
        const unassignedItems = storeAssignments
            .filter(item => {
                const hasValidAssignment = item.assignments.some(a => a.storeCode && a.storeName);
                return !hasValidAssignment;
            })
            .map(item => item.lineItemId);

        setSelectedItems(unassignedItems);
    };

    const handleAssignToUnassigned = () => {
        if (!bulkStore) return;

        const updatedAssignments = storeAssignments.map(assignment => {
            const hasValidAssignment = assignment.assignments.some(a => a.storeCode && a.storeName);

            // Only update items that don't have valid assignments
            if (!hasValidAssignment) {
                const lineItem = items.find(i => i.id === assignment.lineItemId);
                const totalQty = lineItem?.quantity || 0;

                return {
                    ...assignment,
                    assignments: [{
                        id: randomId(),
                        storeCode: bulkStore.code,
                        storeName: bulkStore.description,
                        quantity: totalQty
                    }]
                };
            }
            return assignment;
        });
        setStoreAssignments(updatedAssignments);
        setBulkStore(null);
    };

    const handleSelectItem = (id: string) => {
        if (selectedItems.includes(id)) {
            setSelectedItems(selectedItems.filter(i => i !== id));
        } else {
            setSelectedItems([...selectedItems, id]);
        }
    };

    const handleSelectCategory = (categoryItems: StoreAssignment[], checked: boolean) => {
        const categoryItemIds = categoryItems.map(item => item.lineItemId);

        if (checked) {
            // Add all category items to selection (avoiding duplicates)
            const newSelection = [...new Set([...selectedItems, ...categoryItemIds])];
            setSelectedItems(newSelection);
        } else {
            // Remove all category items from selection
            setSelectedItems(selectedItems.filter(id => !categoryItemIds.includes(id)));
        }
    };

    const isCategorySelected = (categoryItems: StoreAssignment[]) => {
        const categoryItemIds = categoryItems.map(item => item.lineItemId);
        return categoryItemIds.every(id => selectedItems.includes(id));
    };

    const isCategoryIndeterminate = (categoryItems: StoreAssignment[]) => {
        const categoryItemIds = categoryItems.map(item => item.lineItemId);
        const selectedCount = categoryItemIds.filter(id => selectedItems.includes(id)).length;
        return selectedCount > 0 && selectedCount < categoryItemIds.length;
    };

    const handleSave = async () => {
        const cleanedAssignments = storeAssignments.map(item => ({
            ...item,
            assignments: item.assignments.filter(a => a.storeCode && a.storeName)
        }));

        const hasAnyAssignments = cleanedAssignments.some(item => item.assignments.length > 0);

        // Perform deferred deletions if any
        if (dbIdsToDelete.length > 0) {
            try {
                await deleteShipmentMutation.mutateAsync(dbIdsToDelete.join(','));
                setDbIdsToDelete([]); // Clear after successful deletion
            } catch (error) {
                // Error is already handled by mutation's onError, but we should stop saving
                return;
            }
        }

        if (onSave) {
            onSave(hasAnyAssignments ? cleanedAssignments : [], shippingType);
            onClose();
            return;
        }
        console.log('cleand assignments', cleanedAssignments)
        let shipping_info: any[] = [];
        cleanedAssignments.forEach(item => {
            item.assignments.forEach(assignment => {
                if (assignment.storeCode) {
                    shipping_info.push({
                        lineItem: item.lineItemId,
                        quantity: assignment.quantity,
                        type: shippingType,
                        branch: assignment.storeCode,
                        id: assignment.dbId || null
                    })
                }
            })
        })
        const payload = {
            voucherCode: documentCode as string,
            shipping_info,
        }
        if (shipping_info.length > 0) {
            shipmentMutation.mutate(payload);
        }
    };
    React.useEffect(() => {
        if (open) {
            setShippingType(initialShippingType);
            const mergedAssignments = items.map(item => {
                const existing = initialAssignments.find(a => a.lineItemId === item.id);
                if (existing) {
                    return {
                        ...existing,
                        itemName: item.description,
                        itemCode: item.itemCode,
                        itemCategory: item.category
                    };
                }
                return {
                    lineItemId: item.id,
                    itemCode: item.itemCode,
                    itemName: item.description,
                    itemCategory: item.category,
                    assignments: [{
                        id: randomId(),
                        storeCode: '',
                        storeName: '',
                        quantity: item.quantity,
                    }]
                };
            });
            setStoreAssignments(mergedAssignments);
            setDbIdsToDelete([]);
        }
    }, [open, items, initialAssignments, initialShippingType]);

    return (
        <>
            <Dialog
                open={open}
                onClose={onClose}
                maxWidth="lg"
                fullWidth
                fullScreen={isMobile}
            >
                <DialogTitle>
                    <Stack direction="row" alignItems="center" spacing={1}>
                        <LocalShipping color="primary" />
                        <Typography variant="h6">Shipment Details</Typography>
                    </Stack>
                </DialogTitle>
                <DialogContent dividers>
                    <Stack spacing={isMobile ? 2 : 3}>
                        {/* Global Shipping Type Selection */}
                        <FormControl>
                            <FormLabel id="shipping-type-group-label">Shipping Type</FormLabel>
                            <RadioGroup
                                row={!isMobile}
                                aria-labelledby="shipping-type-group-label"
                                name="shipping-type-group"
                                value={shippingType}
                                onChange={(e) => setShippingType(e.target.value as 'from' | 'to')}
                            >
                                <FormControlLabel value="from" control={<Radio />} label="Shipped From" />
                                <FormControlLabel value="to" control={<Radio />} label="Shipped To" />
                            </RadioGroup>
                        </FormControl>

                        <Tabs
                            value={viewMode}
                            onChange={(_, v) => setViewMode(v)}
                            sx={{ borderBottom: 1, borderColor: 'divider' }}
                            variant={isMobile ? 'fullWidth' : 'standard'}
                        >
                            <Tab label={isMobile ? "Bulk" : "Bulk Assignment"} value="bulk" />
                            <Tab label={isMobile ? "Detailed" : "Detailed View"} value="detailed" />
                        </Tabs>

                        {viewMode === 'detailed' ? (
                            <Stack spacing={isMobile ? 2 : 3}>
                                {isMobile ? (
                                    // MOBILE: Card-based layout
                                    <>
                                        {(() => {
                                            const grouped = groupByCategory(storeAssignments);
                                            return Object.entries(grouped).map(([category, categoryItems]) => (
                                                <Box key={category}>
                                                    {/* Category Header */}
                                                    <Typography
                                                        variant="subtitle2"
                                                        fontWeight="bold"
                                                        color="primary"
                                                        sx={{
                                                            mb: 2,
                                                            pb: 1,
                                                            borderBottom: 2,
                                                            borderColor: 'primary.main',
                                                            textTransform: 'uppercase',
                                                            letterSpacing: 0.5
                                                        }}
                                                    >
                                                        {category}
                                                    </Typography>

                                                    {/* Items in this category */}
                                                    <Stack spacing={2}>
                                                        {categoryItems.map((item) => {
                                                            const lineItem = items.find(i => i.id === item.lineItemId);
                                                            const totalQuantity = lineItem?.quantity || 0;
                                                            const assignedQuantity = item.assignments.reduce((sum, a) => sum + a.quantity, 0);
                                                            const hasQuantityMismatch = assignedQuantity !== totalQuantity;
                                                            const isFullyAssigned = assignedQuantity >= totalQuantity;

                                                            return (
                                                                <Paper key={item.lineItemId} sx={{ p: isMobile ? 1.5 : 2, border: '1px solid #e0e0e0' }} elevation={0}>
                                                                    <Stack spacing={2}>
                                                                        <Box>
                                                                            <Typography variant="subtitle1" fontWeight="bold">
                                                                                {item.itemName}
                                                                            </Typography>
                                                                            <Stack direction={isMobile ? "column" : "row"} spacing={isMobile ? 0.5 : 2} alignItems={isMobile ? "flex-start" : "center"}>
                                                                                <Typography variant="caption" color="text.secondary">
                                                                                    Item Code: {item.itemCode}
                                                                                </Typography>
                                                                                <Typography variant="caption" fontWeight="bold">
                                                                                    Total Quantity: {totalQuantity}
                                                                                </Typography>
                                                                                {hasQuantityMismatch && (
                                                                                    <Typography variant="caption" color="error" fontWeight="bold">
                                                                                        ⚠ Assigned: {assignedQuantity} / {totalQuantity}
                                                                                    </Typography>
                                                                                )}
                                                                            </Stack>
                                                                        </Box>

                                                                        {/* Assignment Cards */}
                                                                        <Stack spacing={1.5}>
                                                                            {item.assignments.map((assignment, index) => (
                                                                                <Paper
                                                                                    key={assignment.id}
                                                                                    variant="outlined"
                                                                                    sx={{
                                                                                        p: isMobile ? 1.5 : 2,
                                                                                        bgcolor: 'background.default',
                                                                                        position: 'relative'
                                                                                    }}
                                                                                >
                                                                                    <Stack spacing={2}>
                                                                                        {/* Assignment Header */}
                                                                                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                                                            <Typography variant="caption" color="text.secondary" fontWeight="medium">
                                                                                                Assignment {index + 1}
                                                                                            </Typography>
                                                                                            <IconButton
                                                                                                size="small"
                                                                                                onClick={() => handleDeleteAssignment(item.lineItemId, assignment)}
                                                                                                color="error"
                                                                                                disabled={(item.assignments.length === 1 && !Boolean(assignment.dbId)) || deleteShipmentMutation.isPending}
                                                                                                sx={{ ml: 1 }}
                                                                                            >
                                                                                                <DeleteIcon fontSize="small" />
                                                                                            </IconButton>
                                                                                        </Stack>

                                                                                        {/* Store Selection */}
                                                                                        <Box>
                                                                                            <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                                                                                                Branch
                                                                                            </Typography>
                                                                                            <Autocomplete
                                                                                                size="small"
                                                                                                options={(stores || []).filter((s: any) =>
                                                                                                    !item.assignments.some((a, idx) => a.storeCode === s.code && index !== idx)
                                                                                                )}
                                                                                                getOptionLabel={(option: any) => option?.description || ''}
                                                                                                value={stores?.find((s: any) => s.code === assignment.storeCode) || null}
                                                                                                onChange={(_, newValue) => handleStoreChange(item.lineItemId, assignment.id, newValue)}
                                                                                                renderInput={(params) => (
                                                                                                    <TextField {...params} placeholder="Select Branch" variant="outlined" />
                                                                                                )}
                                                                                                loading={storesLoading}
                                                                                                fullWidth
                                                                                            />
                                                                                        </Box>

                                                                                        {/* Quantity Input */}
                                                                                        <Box>
                                                                                            <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
                                                                                                Quantity
                                                                                            </Typography>
                                                                                            <TextField
                                                                                                type="number"
                                                                                                size="small"
                                                                                                variant="outlined"
                                                                                                value={assignment.quantity}
                                                                                                onChange={(e) => handleQuantityChange(item.lineItemId, assignment.id, Number(e.target.value))}
                                                                                                inputProps={{ min: 0 }}
                                                                                                fullWidth
                                                                                            />
                                                                                        </Box>
                                                                                    </Stack>
                                                                                </Paper>
                                                                            ))}
                                                                        </Stack>

                                                                        <Button
                                                                            size="small"
                                                                            startIcon={<AddIcon />}
                                                                            onClick={() => handleAddStoreAssignment(item.lineItemId)}
                                                                            sx={{ alignSelf: 'flex-start' }}
                                                                            disabled={isFullyAssigned}
                                                                            fullWidth={isMobile}
                                                                        >
                                                                            Add Store Assignment
                                                                        </Button>
                                                                    </Stack>
                                                                </Paper>
                                                            );
                                                        })}
                                                    </Stack>
                                                </Box>
                                            ));
                                        })()}

                                        {storeAssignments.length === 0 && (
                                            <Box sx={{ textAlign: 'center', py: 4 }}>
                                                <Typography variant="body2" color="text.secondary">
                                                    No items to assign.
                                                </Typography>
                                            </Box>
                                        )}
                                    </>
                                ) : (
                                    // DESKTOP: Table-based layout
                                    <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: '60vh' }}>
                                        <Table size="small" stickyHeader>
                                            <TableHead>
                                                <TableRow>
                                                    <StyledTableCell width="30%">Item Details</StyledTableCell>
                                                    <StyledTableCell width="10%">Total Qty</StyledTableCell>
                                                    <StyledTableCell width="60%">Assignments</StyledTableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {(() => {
                                                    const grouped = groupByCategory(storeAssignments);
                                                    return Object.entries(grouped).flatMap(([category, categoryItems]) => [
                                                        // Category Header Row
                                                        <StyledTableRow key={`category-${category}`}>
                                                            <StyledTableCell colSpan={3} sx={{ backgroundColor: 'action.hover', py: 1 }}>
                                                                <Typography variant="subtitle2" color="primary" fontWeight="bold">
                                                                    {category}
                                                                </Typography>
                                                            </StyledTableCell>
                                                        </StyledTableRow>,
                                                        // Items in this category
                                                        ...categoryItems.map(item => {
                                                            const lineItem = items.find(i => i.id === item.lineItemId);
                                                            const totalQuantity = lineItem?.quantity || 0;
                                                            const assignedQuantity = item.assignments.reduce((sum, a) => sum + a.quantity, 0);
                                                            const hasQuantityMismatch = assignedQuantity !== totalQuantity;
                                                            const isFullyAssigned = assignedQuantity >= totalQuantity;

                                                            return (
                                                                <StyledTableRow key={item.lineItemId} sx={{ verticalAlign: 'top' }}>
                                                                    <StyledTableCell>
                                                                        <Typography variant="body2" fontWeight="medium">{item.itemName}</Typography>
                                                                        <Typography variant="caption" color="text.secondary" display="block">{item.itemCode}</Typography>
                                                                        {hasQuantityMismatch && (
                                                                            <Typography variant="caption" color="error" fontWeight="bold" sx={{ mt: 0.5, display: 'block' }}>
                                                                                ⚠ Assigned: {assignedQuantity} / {totalQuantity}
                                                                            </Typography>
                                                                        )}
                                                                    </StyledTableCell>
                                                                    <StyledTableCell>
                                                                        <Typography variant="body2">{totalQuantity}</Typography>
                                                                    </StyledTableCell>
                                                                    <StyledTableCell>
                                                                        <Stack spacing={1}>
                                                                            {item.assignments.map((assignment, index) => (
                                                                                <Stack key={assignment.id} direction="row" spacing={1} alignItems="center">
                                                                                    <Autocomplete
                                                                                        size="small"
                                                                                        options={(stores || []).filter((s: any) =>
                                                                                            !item.assignments.some((a, idx) => a.storeCode === s.code && index !== idx)
                                                                                        )}
                                                                                        getOptionLabel={(option: any) => option?.description || ''}
                                                                                        value={stores?.find((s: any) => s.code === assignment.storeCode) || null}
                                                                                        onChange={(_, newValue) => handleStoreChange(item.lineItemId, assignment.id, newValue)}
                                                                                        renderInput={(params) => (
                                                                                            <TextField {...params} placeholder="Select Store" variant="outlined" />
                                                                                        )}
                                                                                        loading={storesLoading}
                                                                                        fullWidth
                                                                                    />
                                                                                    <TextField
                                                                                        type="number"
                                                                                        size="small"
                                                                                        variant="outlined"
                                                                                        value={assignment.quantity}
                                                                                        onChange={(e) => handleQuantityChange(item.lineItemId, assignment.id, Number(e.target.value))}
                                                                                        inputProps={{ min: 0 }}
                                                                                        sx={{ width: 100 }}
                                                                                    />
                                                                                    <IconButton
                                                                                        size="small"
                                                                                        onClick={() => handleDeleteAssignment(item.lineItemId, assignment)}
                                                                                        color="error"
                                                                                        disabled={(item.assignments.length === 1 && !Boolean(assignment.dbId)) || deleteShipmentMutation.isPending}
                                                                                    >
                                                                                        <DeleteIcon fontSize="small" />
                                                                                    </IconButton>
                                                                                </Stack>
                                                                            ))}
                                                                            <Button
                                                                                size="small"
                                                                                startIcon={<AddIcon />}
                                                                                onClick={() => handleAddStoreAssignment(item.lineItemId)}
                                                                                sx={{ alignSelf: 'flex-start' }}
                                                                                disabled={isFullyAssigned}
                                                                            >
                                                                                Add Assignment
                                                                            </Button>
                                                                        </Stack>
                                                                    </StyledTableCell>
                                                                </StyledTableRow>
                                                            );
                                                        })
                                                    ]);
                                                })()}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                )}
                            </Stack>
                        ) : (
                            <Stack spacing={isMobile ? 2 : 3}>
                                <Stack spacing={2}>
                                    <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: 2, alignItems: isMobile ? 'stretch' : 'center' }}>
                                        <Autocomplete
                                            size="small"
                                            options={stores || []}
                                            getOptionLabel={(option: any) => option?.description || ''}
                                            value={bulkStore}
                                            onChange={(_, newValue) => setBulkStore(newValue)}
                                            renderInput={(params) => (
                                                <TextField {...params} placeholder="Select branch to Assign" variant="outlined" label="Target Branch" />
                                            )}
                                            sx={{ minWidth: isMobile ? 'auto' : 300, flex: isMobile ? 1 : 'initial' }}
                                            loading={storesLoading}
                                        />
                                        <Button
                                            variant="contained"
                                            onClick={handleBulkAssign}
                                            disabled={!bulkStore || selectedItems.length === 0}
                                            fullWidth={isMobile}
                                        >
                                            {isMobile ? "Assign" : "Assign to Selected"}
                                        </Button>
                                        <Button
                                            variant="outlined"
                                            color="error"
                                            onClick={handleBulkClear}
                                            disabled={selectedItems.length === 0 || deleteShipmentMutation.isPending}
                                            fullWidth={isMobile}
                                        >
                                            {isMobile ? "Clear" : "Clear Assignments"}
                                        </Button>
                                    </Box>
                                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                                        {bulkStore && storeAssignments.some(item => !item.assignments.some(a => a.storeCode && a.storeName)) && (
                                            <Button
                                                size="small"
                                                variant="contained"
                                                color="secondary"
                                                onClick={handleAssignToUnassigned}
                                            >
                                                Assign to Unassigned
                                            </Button>
                                        )}
                                        <Typography variant="caption" color="text.secondary">
                                            {selectedItems.length} item{selectedItems.length !== 1 ? 's' : ''} selected
                                        </Typography>
                                    </Box>
                                </Stack>

                                <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 400 }}>
                                    <Table size="small" stickyHeader>
                                        <TableHead>
                                            <TableRow>
                                                <StyledTableCell padding="checkbox">
                                                    <Checkbox
                                                        checked={selectedItems.length === items.length && items.length > 0}
                                                        indeterminate={selectedItems.length > 0 && selectedItems.length < items.length}
                                                        onChange={(e) => handleSelectAll(e.target.checked)}
                                                    />
                                                </StyledTableCell>
                                                <StyledTableCell>Item</StyledTableCell>
                                                <StyledTableCell>Total Qty</StyledTableCell>
                                                <StyledTableCell>Assigned To</StyledTableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {(() => {
                                                const grouped = groupByCategory(storeAssignments);
                                                return Object.entries(grouped).flatMap(([category, categoryItems]) => [
                                                    // Category Header Row with Checkbox
                                                    <StyledTableRow key={`category-${category}`}>
                                                        <StyledTableCell
                                                            padding="checkbox"
                                                            sx={{ backgroundColor: 'action.hover' }}
                                                        >
                                                            <Checkbox
                                                                checked={isCategorySelected(categoryItems)}
                                                                indeterminate={isCategoryIndeterminate(categoryItems)}
                                                                onChange={(e) => handleSelectCategory(categoryItems, e.target.checked)}
                                                                onClick={(e) => e.stopPropagation()}
                                                            />
                                                        </StyledTableCell>
                                                        <StyledTableCell
                                                            colSpan={3}
                                                            sx={{ backgroundColor: 'action.hover', fontWeight: 'bold', py: 1 }}
                                                        >
                                                            <Typography variant="subtitle2" color="primary" fontWeight="bold">
                                                                {category}
                                                            </Typography>
                                                        </StyledTableCell>
                                                    </StyledTableRow>,
                                                    // Items in this category
                                                    ...categoryItems.map(item => {
                                                        const lineItem = items.find(i => i.id === item.lineItemId);
                                                        const assignedStores = item.assignments
                                                            .filter(a => a.storeName)
                                                            .map(a => `${a.storeName} (${a.quantity})`)
                                                            .join(', ');

                                                        return (
                                                            <StyledTableRow
                                                                key={item.lineItemId}
                                                                onClick={() => handleSelectItem(item.lineItemId)}
                                                                sx={{
                                                                    cursor: 'pointer',
                                                                    '&:hover': {
                                                                        backgroundColor: 'action.hover'
                                                                    }
                                                                }}
                                                            >
                                                                <StyledTableCell padding="checkbox">
                                                                    <Checkbox
                                                                        checked={selectedItems.includes(item.lineItemId)}
                                                                        onChange={() => handleSelectItem(item.lineItemId)}
                                                                    />
                                                                </StyledTableCell>
                                                                <StyledTableCell>
                                                                    <Typography variant="body2">{item.itemName}</Typography>
                                                                    <Typography variant="caption" color="text.secondary">{item.itemCode}</Typography>
                                                                </StyledTableCell>
                                                                <StyledTableCell>{lineItem?.quantity}</StyledTableCell>
                                                                <StyledTableCell>{assignedStores || 'Unassigned'}</StyledTableCell>
                                                            </StyledTableRow>
                                                        );
                                                    })
                                                ]);
                                            })()}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Stack >
                        )
                        }
                    </Stack >
                </DialogContent >
                <DialogActions>
                    <Button onClick={onClose} color="inherit">
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        onClick={handleSave}
                        disabled={storeAssignments.some(item => {
                            const lineItem = items.find(i => i.id === item.lineItemId);
                            const totalQty = lineItem?.quantity || 0;
                            const assignedQty = item.assignments.reduce((sum, a) => sum + a.quantity, 0);
                            return assignedQty !== totalQty;
                        }) || shipmentMutation.isPending || deleteShipmentMutation.isPending}
                    >
                        Save
                    </Button>
                </DialogActions>
            </Dialog >

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={Boolean(confirmDeleteData)}
                onClose={() => setConfirmDeleteData(null)}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this assignment? This action will permanently remove it from the database.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmDeleteData(null)} color="inherit">
                        Cancel
                    </Button>
                    <Button
                        onClick={async () => {
                            if (confirmDeleteData?.assignment.dbId) {
                                try {
                                    await deleteShipmentMutation.mutateAsync(confirmDeleteData.assignment.dbId.toString());
                                    handleRemoveStoreAssignment(confirmDeleteData.lineItemId, confirmDeleteData.assignment.id);
                                    toast.success('Assignment deleted successfully');
                                    setConfirmDeleteData(null);
                                } catch (error) {
                                    // Error handled by mutation
                                }
                            }
                        }}
                        color="error"
                        variant="contained"
                        disabled={deleteShipmentMutation.isPending}
                    >
                        {deleteShipmentMutation.isPending ? 'Deleting...' : 'Confirm'}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
