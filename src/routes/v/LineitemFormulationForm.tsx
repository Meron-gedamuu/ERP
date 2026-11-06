/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from 'react';
import {
    Box,
    Stack,
    Typography,
    TextField,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Button,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { IFormulationItems } from './documentPrepareForm';

interface LineitemFormulationFormProps {
    lineitemRowId?: string;
    formulationItems?: IFormulationItems[];
    setRowItemDetail?: (
        rowId: string,
        ...rowDetails: {
            [key: string]: any;
        }[]
    ) => void;
    onClose?: () => void;
}

export default function LineitemFormulationForm(props: LineitemFormulationFormProps) {
    const { lineitemRowId, formulationItems = [], setRowItemDetail, onClose } = props;

    // Local state for editable quantities
    const [quantities, setQuantities] = useState<{ [key: string]: number | string }>({});

    useEffect(() => {
        if (!formulationItems) return;
        const initial: { [key: string]: number | string } = {};
        formulationItems.forEach((item, index) => {
            const key = item.article || item.code || String(index);
            initial[key] = item.quantity ?? '';
        });
        setQuantities(initial);
    }, [formulationItems]);

    const handleQtyChange = (key: string, value: string) => {
        setQuantities((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const handleStepQty = (key: string, step: number) => {
        setQuantities((prev) => {
            const currentVal = parseFloat(String(prev[key] ?? 0)) || 0;
            const nextVal = Math.max(0, parseFloat((currentVal + step).toFixed(4)));
            return {
                ...prev,
                [key]: nextVal,
            };
        });
    };

    const handleResetDefaults = () => {
        if (!formulationItems) return;
        const initial: { [key: string]: number | string } = {};
        formulationItems.forEach((item, index) => {
            const key = item.article || item.code || String(index);
            initial[key] = item.quantity ?? '';
        });
        setQuantities(initial);
    };

    // Track and send updated quantities to parent via setRowItemDetail
    const handleSave = () => {
        const updatedFormulationItems: IFormulationItems[] = formulationItems.map((item, index) => {
            const key = item.article || item.code || String(index);
            const val = quantities[key];
            const newQty = val !== '' && val !== undefined ? Number(val) : item.quantity;
            return {
                ...item,
                quantity: isNaN(newQty) ? item.quantity : newQty,
            };
        });

        if (setRowItemDetail && lineitemRowId) {
            setRowItemDetail(
                lineitemRowId,
                {
                    name: 'productBaseFormulation',
                    value: {
                        consumptions: updatedFormulationItems,
                    },
                },
                {
                    name: 'adjustedFormulationItems',
                    value: updatedFormulationItems,
                },
                {
                    name: 'formulationItems',
                    value: updatedFormulationItems,
                }
            );
        }

        if (onClose) {
            onClose();
        }
    };

    return (
        <Box
            sx={{
                width: '100%',
                minWidth: { xs: '100%', sm: 560, md: 640 },
                p: 2.5,
            }}
        >
            {/* Header */}
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
                <Box>
                    <Typography variant="h6" sx={{ fontSize: '1.05rem', fontWeight: 600 }}>
                        Formulation Items
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
                        Review components and adjust quantities as needed.
                    </Typography>
                </Box>
                <IconButton
                    size="small"
                    onClick={() => {
                        if (onClose) {
                            onClose();
                        }
                    }}
                    sx={{ color: 'text.secondary' }}
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </Stack>

            {/* Table with Zebra Striping (Alternating row colors) */}
            <TableContainer
                component={Paper}
                variant="outlined"
                sx={{
                    borderRadius: 1,
                    borderColor: '#E5E7EB',
                    maxHeight: 420,
                    overflow: 'auto',
                }}
            >
                <Table size="small" stickyHeader>
                    <TableHead>
                        <TableRow>
                            <TableCell
                                sx={{
                                    bgcolor: '#F9FAFB',
                                    fontWeight: 600,
                                    fontSize: '0.75rem',
                                    color: '#4B5563',
                                    py: 1.25,
                                    width: '26%',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                Article
                            </TableCell>
                            <TableCell
                                sx={{
                                    bgcolor: '#F9FAFB',
                                    fontWeight: 600,
                                    fontSize: '0.75rem',
                                    color: '#4B5563',
                                    py: 1.25,
                                    width: '36%',
                                }}
                            >
                                Article Name
                            </TableCell>
                            <TableCell
                                align="center"
                                sx={{
                                    bgcolor: '#F9FAFB',
                                    fontWeight: 600,
                                    fontSize: '0.75rem',
                                    color: '#4B5563',
                                    py: 1.25,
                                    width: '24%',
                                }}
                            >
                                Quantity
                            </TableCell>
                            <TableCell
                                align="center"
                                sx={{
                                    bgcolor: '#F9FAFB',
                                    fontWeight: 600,
                                    fontSize: '0.75rem',
                                    color: '#4B5563',
                                    py: 1.25,
                                    width: '14%',
                                }}
                            >
                                UOM Description
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {!formulationItems || formulationItems.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                                    No formulation items available
                                </TableCell>
                            </TableRow>
                        ) : (
                            formulationItems.map((item, index) => {
                                const key = item.article || item.code || String(index);
                                const currentQty = quantities[key] ?? item.quantity ?? '';
                                const isEven = index % 2 === 0;

                                return (
                                    <TableRow
                                        key={key}
                                        hover
                                        sx={{
                                            bgcolor: isEven ? '#FFFFFF' : '#F9FAFB',
                                            '&:hover': {
                                                bgcolor: '#F3F4F6',
                                            },
                                        }}
                                    >
                                        {/* 1. Article (read-only, nowrap to keep code on one line) */}
                                        <TableCell sx={{ py: 1.25, fontSize: '0.85rem', fontWeight: 500, whiteSpace: 'nowrap' }}>
                                            {item.article || item.code || '—'}
                                        </TableCell>

                                        {/* 2. Article Name (read-only) */}
                                        <TableCell sx={{ py: 1.25, fontSize: '0.85rem', color: '#1F2937' }}>
                                            {item.articleName || '—'}
                                        </TableCell>

                                        {/* 3. Quantity (editable with - and +) */}
                                        <TableCell align="center" sx={{ py: 0.75 }}>
                                            <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.5}>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleStepQty(key, -1)}
                                                    sx={{
                                                        p: 0.5,
                                                        border: '1px solid #E5E7EB',
                                                        borderRadius: 1,
                                                        bgcolor: '#FFFFFF',
                                                        '&:hover': { bgcolor: '#F3F4F6' },
                                                    }}
                                                >
                                                    <RemoveIcon sx={{ fontSize: 13 }} />
                                                </IconButton>
                                                <TextField
                                                    size="small"
                                                    type="number"
                                                    value={currentQty}
                                                    onChange={(e) => handleQtyChange(key, e.target.value)}
                                                    inputProps={{
                                                        min: 0,
                                                        step: 'any',
                                                        style: {
                                                            textAlign: 'center',
                                                            fontSize: '0.85rem',
                                                            padding: '4px 6px',
                                                            width: 58,
                                                        },
                                                    }}
                                                    sx={{
                                                        width: 68,
                                                        '& .MuiOutlinedInput-root': {
                                                            borderRadius: 1,
                                                            bgcolor: '#FFFFFF',
                                                        },
                                                    }}
                                                />
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleStepQty(key, 1)}
                                                    sx={{
                                                        p: 0.5,
                                                        border: '1px solid #E5E7EB',
                                                        borderRadius: 1,
                                                        bgcolor: '#FFFFFF',
                                                        '&:hover': { bgcolor: '#F3F4F6' },
                                                    }}
                                                >
                                                    <AddIcon sx={{ fontSize: 13 }} />
                                                </IconButton>
                                            </Stack>
                                        </TableCell>

                                        {/* 4. UOM Description (read-only) */}
                                        <TableCell align="center" sx={{ py: 1.25, fontSize: '0.85rem', color: '#6B7280' }}>
                                            {item.uomDescription || item.uom || '—'}
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Bottom Actions */}
            <Stack direction="row" spacing={1.5} justifyContent="flex-end" alignItems="center" sx={{ mt: 2.5 }}>
                <Button
                    size="small"
                    variant="outlined"
                    color="inherit"
                    onClick={handleResetDefaults}
                    sx={{
                        textTransform: 'none',
                        fontSize: '0.825rem',
                        borderColor: '#D1D5DB',
                        color: '#374151',
                    }}
                >
                    Reset to Defaults
                </Button>
                <Button
                    size="small"
                    variant="contained"
                    onClick={handleSave}
                    sx={{
                        textTransform: 'none',
                        fontSize: '0.825rem',
                        px: 2.5,
                        fontWeight: 500,
                    }}
                >
                    Save
                </Button>
            </Stack>
        </Box>
    );
}
