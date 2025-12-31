import React, { useState, useContext } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Stack,
    TextField,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Autocomplete,
    Tooltip,
    Paper,
    Divider
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { useQuery } from '@tanstack/react-query';
import getItems from '../../../api/Warehouse/item/getItems';
import { BranchContext } from '../../../components/context/branchContext';
import { randomId } from '@mui/x-data-grid-generator';
import match from 'autosuggest-highlight/match';
import parse from 'autosuggest-highlight/parse';
import { useTheme } from '@mui/material/styles';
import { motion, AnimatePresence } from 'framer-motion';

export interface SetItem {
    id: string;
    itemCode: string;
    itemName: string;
    quantity: number;
    uomCode?: string;
    uomDesc?: string;
}

export interface VariantGroup {
    id: string;
    name: string;
    items: SetItem[];
}

interface SetItemDetailsProps {
    open: boolean;
    onClose: () => void;
    baseItems: SetItem[];
    setBaseItems: (items: SetItem[]) => void;
    variantItems: VariantGroup[];
    setVariantItems: (groups: VariantGroup[]) => void;
}

export default function SetItemDetails(props: SetItemDetailsProps) {
    const { open, onClose, baseItems, setBaseItems, variantItems, setVariantItems } = props;
    const { activeBranch } = useContext(BranchContext);
    const theme = useTheme();

    const { data: items, isLoading: itemsLoading } = useQuery({
        queryKey: ['allItems', activeBranch],
        queryFn: () => getItems({ branch: activeBranch }),
        enabled: open
    });

    const handleAddBaseItem = () => {
        setBaseItems([...baseItems, { id: randomId(), itemCode: '', itemName: '', quantity: 1 }]);
    };

    const handleRemoveBaseItem = (id: string) => {
        setBaseItems(baseItems.filter(item => item.id !== id));
    };

    const handleBaseItemChange = (id: string, newItem: any) => {
        const updatedItems = baseItems.map(item => item.id === id ? { ...item, ...newItem } : item);
        setBaseItems(updatedItems);

        // Auto-add new row when an item is selected
        if (newItem.itemCode && !baseItems.find(item => item.id === id)?.itemCode) {
            const currentIndex = baseItems.findIndex(item => item.id === id);
            const hasEmptyRowAfter = baseItems.slice(currentIndex + 1).some(item => !item.itemCode);

            if (!hasEmptyRowAfter) {
                setBaseItems([...updatedItems, { id: randomId(), itemCode: '', itemName: '', quantity: 1 }]);
            }
        }
    };

    const handleAddVariantGroup = () => {
        setVariantItems([...variantItems, { id: randomId(), name: '', items: [] }]);
    };

    const handleRemoveVariantGroup = (id: string) => {
        setVariantItems(variantItems.filter(group => group.id !== id));
    };

    const handleVariantGroupNameChange = (id: string, name: string) => {
        setVariantItems(variantItems.map(group => group.id === id ? { ...group, name } : group));
    };

    const handleAddVariantItem = (groupId: string) => {
        setVariantItems(variantItems.map(group => {
            if (group.id === groupId) {
                return { ...group, items: [...group.items, { id: randomId(), itemCode: '', itemName: '', quantity: 1 }] };
            }
            return group;
        }));
    };

    const handleRemoveVariantItem = (groupId: string, itemId: string) => {
        setVariantItems(variantItems.map(group => {
            if (group.id === groupId) {
                return { ...group, items: group.items.filter(item => item.id !== itemId) };
            }
            return group;
        }));
    };

    const handleVariantItemChange = (groupId: string, itemId: string, newItem: any) => {
        const targetGroup = variantItems.find(group => group.id === groupId);
        const targetItem = targetGroup?.items.find(item => item.id === itemId);

        const updatedVariantItems = variantItems.map(group => {
            if (group.id === groupId) {
                return {
                    ...group,
                    items: group.items.map(item => item.id === itemId ? { ...item, ...newItem } : item)
                };
            }
            return group;
        });

        setVariantItems(updatedVariantItems);

        // Auto-add new row when an item is selected
        if (newItem.itemCode && targetItem && !targetItem.itemCode) {
            const currentIndex = targetGroup!.items.findIndex(item => item.id === itemId);
            const hasEmptyRowAfter = targetGroup!.items.slice(currentIndex + 1).some(item => !item.itemCode);

            if (!hasEmptyRowAfter) {
                setVariantItems(updatedVariantItems.map(group => {
                    if (group.id === groupId) {
                        return {
                            ...group,
                            items: [...group.items, { id: randomId(), itemCode: '', itemName: '', quantity: 1 }]
                        };
                    }
                    return group;
                }));
            }
        }
    };

    const renderItemSelector = (item: SetItem, onChange: (newItem: any) => void) => {
        if (item.itemCode) {
            return (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    <Box>
                        <Typography variant="body2">{item.itemName}</Typography>
                        <Typography variant="caption" color="text.secondary">{item.itemCode}</Typography>
                    </Box>
                    <IconButton size="small" onClick={() => onChange({ itemCode: '', itemName: '', quantity: 1, uomCode: '', uomDesc: '' })}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </Box>
            );
        }

        return (
            <Autocomplete
                options={items || []}
                getOptionLabel={(option: any) => option.ArticleName || ''}
                loading={itemsLoading}
                onChange={(event, newValue: any) => {
                    if (newValue) {
                        onChange({
                            itemCode: newValue.ArticleCode,
                            itemName: newValue.ArticleName,
                            quantity: 1,
                            uomCode: newValue.uom,
                            uomDesc: newValue.Unit
                        });
                    }
                }}
                renderInput={(params) => <TextField {...params} placeholder="Select Item" size="small" variant="standard" />}
                renderOption={(props, option, { inputValue }) => {
                    const matches = match(option.ArticleName, inputValue, { insideWords: true });
                    const parts = parse(option.ArticleName, matches);
                    return (
                        <li {...props}>
                            <div>
                                {parts.map((part, index) => (
                                    <span
                                        key={index}
                                        style={{
                                            fontWeight: part.highlight ? 700 : 400,
                                            color: part.highlight ? theme.palette.primary.main : 'inherit',
                                        }}
                                    >
                                        {part.text}
                                    </span>
                                ))}
                            </div>
                        </li>
                    );
                }}
            />
        );
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6">Set Item Details</Typography>
                    <IconButton onClick={onClose}>
                        <CloseIcon />
                    </IconButton>
                </Stack>
            </DialogTitle>
            <DialogContent dividers>
                <Stack spacing={3}>
                    {/* Base Items Section */}
                    <Box>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                            <Typography variant="subtitle1" fontWeight="bold">Base Items</Typography>
                            <Button startIcon={<AddIcon />} size="small" onClick={handleAddBaseItem}>
                                Add Base Item
                            </Button>
                        </Stack>
                        <TableContainer component={Paper} variant="outlined">
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Item</TableCell>
                                        <TableCell width="120px">Quantity</TableCell>
                                        <TableCell width="100px">Action</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    <AnimatePresence mode="popLayout">
                                        {baseItems.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={3} align="center">
                                                    <Typography variant="body2" color="text.secondary">No base items added</Typography>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            baseItems.map((item, index) => (
                                                <TableRow
                                                    key={item.id}
                                                    component={motion.tr}
                                                    initial={{ opacity: 0, y: -10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, x: -20, height: 0 }}
                                                    transition={{ duration: 0.2, delay: index * 0.05 }}
                                                    layout
                                                >
                                                    <TableCell>
                                                        {renderItemSelector(item, (newItem) => handleBaseItemChange(item.id, newItem))}
                                                    </TableCell>
                                                    <TableCell>
                                                        <TextField
                                                            type="number"
                                                            size="small"
                                                            value={item.quantity || 1}
                                                            onChange={(e) => handleBaseItemChange(item.id, { quantity: Number(e.target.value) || 1 })}
                                                            inputProps={{ min: 1, step: 1 }}
                                                            sx={{ width: '100px' }}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <IconButton size="small" color="error" onClick={() => handleRemoveBaseItem(item.id)}>
                                                            <DeleteIcon fontSize="small" />
                                                        </IconButton>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </AnimatePresence>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>

                    <Divider />

                    {/* Variant Items Section */}
                    <Box>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                            <Typography variant="subtitle1" fontWeight="bold">Variant Items</Typography>
                            <Button startIcon={<AddIcon />} size="small" onClick={handleAddVariantGroup}>
                                Add Variant Group
                            </Button>
                        </Stack>

                        {variantItems.length === 0 && (
                            <Typography variant="body2" color="text.secondary" align="center" py={2}>No variant groups added</Typography>
                        )}

                        <Stack spacing={2}>
                            <AnimatePresence mode="popLayout">
                                {variantItems.map((group) => (
                                    <Paper
                                        key={group.id}
                                        variant="outlined"
                                        sx={{ p: 2 }}
                                        component={motion.div}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95, height: 0 }}
                                        transition={{ duration: 0.3 }}
                                        layout
                                    >
                                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                                            <TextField
                                                label="Group Name"
                                                size="small"
                                                value={group.name}
                                                onChange={(e) => handleVariantGroupNameChange(group.id, e.target.value)}
                                                placeholder="e.g. Variant 1"
                                            />
                                            <Stack direction="row" spacing={1}>
                                                <Button startIcon={<AddIcon />} size="small" onClick={() => handleAddVariantItem(group.id)}>
                                                    Add Item
                                                </Button>
                                                <IconButton size="small" color="error" onClick={() => handleRemoveVariantGroup(group.id)}>
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Stack>
                                        </Stack>

                                        <TableContainer>
                                            <Table size="small">
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell>Item</TableCell>
                                                        <TableCell width="120px">Quantity</TableCell>
                                                        <TableCell width="100px">Action</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    <AnimatePresence mode="popLayout">
                                                        {group.items.length === 0 ? (
                                                            <TableRow>
                                                                <TableCell colSpan={3} align="center">
                                                                    <Typography variant="body2" color="text.secondary">No items in this group</Typography>
                                                                </TableCell>
                                                            </TableRow>
                                                        ) : (
                                                            group.items.map((item, index) => (
                                                                <TableRow
                                                                    key={item.id}
                                                                    component={motion.tr}
                                                                    initial={{ opacity: 0, y: -10 }}
                                                                    animate={{ opacity: 1, y: 0 }}
                                                                    exit={{ opacity: 0, x: -20, height: 0 }}
                                                                    transition={{ duration: 0.2, delay: index * 0.05 }}
                                                                    layout
                                                                >
                                                                    <TableCell>
                                                                        {renderItemSelector(item, (newItem) => handleVariantItemChange(group.id, item.id, newItem))}
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <TextField
                                                                            type="number"
                                                                            size="small"
                                                                            value={item.quantity || 1}
                                                                            onChange={(e) => handleVariantItemChange(group.id, item.id, { quantity: Number(e.target.value) || 1 })}
                                                                            inputProps={{ min: 1, step: 1 }}
                                                                            sx={{ width: '100px' }}
                                                                        />
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <IconButton size="small" color="error" onClick={() => handleRemoveVariantItem(group.id, item.id)}>
                                                                            <DeleteIcon fontSize="small" />
                                                                        </IconButton>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))
                                                        )}
                                                    </AnimatePresence>
                                                </TableBody>
                                            </Table>
                                        </TableContainer>
                                    </Paper>
                                ))}
                            </AnimatePresence>
                        </Stack>
                    </Box>
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Done</Button>
            </DialogActions>
        </Dialog>
    );
}
