/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, Fragment } from 'react';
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
    Chip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import SubdirectoryArrowRightIcon from '@mui/icons-material/SubdirectoryArrowRight';
import { IFormulationItems } from './documentPrepareForm';

interface LineitemFormulationFormProps {
    lineitemRowId?: string;
    formulationItems: IFormulationItems[];
    setRowItemDetail?: (
        rowId: string,
        ...rowDetails: {
            [key: string]: any;
        }[]
    ) => void;
    onClose?: () => void;
}

function collectInitialState(items: IFormulationItems[], parentPath = '') {
    const quantities: { [key: string]: number | string } = {};
    const expanded: { [key: string]: boolean } = {};

    const walk = (list: IFormulationItems[], prefix: string) => {
        list.forEach((item, index) => {
            const pathKey = prefix ? `${prefix}.${index}` : String(index);
            quantities[pathKey] = item.quantity ?? '';
            if (Array.isArray(item.consumptions) && item.consumptions.length > 0) {
                expanded[pathKey] = true;
                walk(item.consumptions, pathKey);
            }
        });
    };

    walk(items, parentPath);
    return { quantities, expanded };
}

function applyUpdatedQuantities(
    items: IFormulationItems[],
    quantities: { [key: string]: number | string },
    parentPath = '',
): IFormulationItems[] {
    return items.map((item, index) => {
        const pathKey = parentPath ? `${parentPath}.${index}` : String(index);
        const val = quantities[pathKey];
        const newQty = val !== '' && val !== undefined ? Number(val) : item.quantity;
        const hasConsumptions = Array.isArray(item.consumptions) && item.consumptions.length > 0;

        return {
            ...item,
            quantity: isNaN(newQty) ? item.quantity : newQty,
            ...(hasConsumptions
                ? { consumptions: applyUpdatedQuantities(item.consumptions, quantities, pathKey) }
                : {}),
        };
    });
}

export default function LineitemFormulationForm(props: LineitemFormulationFormProps) {
    const { lineitemRowId, formulationItems = [], setRowItemDetail, onClose } = props;
    // Local state for editable quantities keyed by hierarchical index path (e.g. "0", "0.1")
    const [quantities, setQuantities] = useState<{ [key: string]: number | string }>({});
    const [expandedPaths, setExpandedPaths] = useState<{ [key: string]: boolean }>({});

    useEffect(() => {
        if (!formulationItems) return;
        const { quantities: initialQuantities, expanded } = collectInitialState(formulationItems);
        setQuantities(initialQuantities);
        setExpandedPaths(expanded);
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

    const toggleExpand = (pathKey: string) => {
        setExpandedPaths((prev) => ({
            ...prev,
            [pathKey]: !prev[pathKey],
        }));
    };

    const handleResetDefaults = () => {
        if (!formulationItems) return;
        const { quantities: initialQuantities } = collectInitialState(formulationItems);
        setQuantities(initialQuantities);
    };

    // Track and send updated quantities (including nested base item consumptions) to parent
    const handleSave = () => {
        const updatedFormulationItems = applyUpdatedQuantities(formulationItems, quantities);

        if (setRowItemDetail && lineitemRowId) {
            setRowItemDetail(
                lineitemRowId,
                {
                    name: 'adjustedFormulationItems',
                    value: updatedFormulationItems,
                },
            );
        }

        if (onClose) {
            onClose();
        }
    };

    const renderFormulationRows = (
        items: IFormulationItems[],
        depth = 0,
        parentPath = '',
    ): JSX.Element[] => {
        return items.map((item, index) => {
            const pathKey = parentPath ? `${parentPath}.${index}` : String(index);
            const currentQty = quantities[pathKey] ?? item.quantity ?? '';
            const hasConsumptions = Array.isArray(item.consumptions) && item.consumptions.length > 0;
            const isExpanded = !!expandedPaths[pathKey];
            const isNested = depth > 0;
            const isEven = index % 2 === 0;
            const rowBgColor = isNested
                ? '#F8FAFC'
                : isEven
                ? '#FFFFFF'
                : '#F9FAFB';

            return (
                <Fragment key={pathKey}>
                    <TableRow
                        hover
                        sx={{
                            bgcolor: rowBgColor,
                            '&:hover': {
                                bgcolor: isNested ? '#EEF2FF' : '#F3F4F6',
                            },
                        }}
                    >
                        {/* 1. Article (with expand toggle for base items & indentation for nested consumptions) */}
                        <TableCell
                            sx={{
                                py: 1.15,
                                pl: isNested ? 1.5 + depth * 2.5 : 1.5,
                                fontSize: isNested ? '0.8rem' : '0.85rem',
                                fontWeight: isNested ? 400 : 500,
                                color: isNested ? '#4B5563' : 'inherit',
                                whiteSpace: 'nowrap',
                                borderLeft: isNested ? '3px solid #CBD5E1' : 'none',
                            }}
                        >
                            <Stack direction="row" alignItems="center" spacing={0.5}>
                                {hasConsumptions ? (
                                    <IconButton
                                        size="small"
                                        onClick={() => toggleExpand(pathKey)}
                                        aria-label={isExpanded ? 'Collapse consumptions' : 'Expand consumptions'}
                                        sx={{ p: 0.25, color: '#4B5563' }}
                                    >
                                        {isExpanded ? (
                                            <KeyboardArrowDownIcon sx={{ fontSize: 18 }} />
                                        ) : (
                                            <KeyboardArrowRightIcon sx={{ fontSize: 18 }} />
                                        )}
                                    </IconButton>
                                ) : isNested ? (
                                    <SubdirectoryArrowRightIcon
                                        sx={{ fontSize: 15, color: '#94A3B8', flexShrink: 0 }}
                                    />
                                ) : null}
                                <span>{item.article || item.code || '—'}</span>
                            </Stack>
                        </TableCell>

                        {/* 2. Article Name (with base item badge if applicable) */}
                        <TableCell
                            sx={{
                                py: 1.15,
                                fontSize: isNested ? '0.8rem' : '0.85rem',
                                color: isNested ? '#374151' : '#1F2937',
                            }}
                        >
                            <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
                                <span>{item.articleName || '—'}</span>
                                {(item.isBaseProduct || hasConsumptions) && (
                                    <Chip
                                        label={
                                            hasConsumptions
                                                ? `Base (${item.consumptions.length})`
                                                : 'Base'
                                        }
                                        size="small"
                                        variant="outlined"
                                        onClick={
                                            hasConsumptions ? () => toggleExpand(pathKey) : undefined
                                        }
                                        sx={{
                                            height: 20,
                                            fontSize: '0.68rem',
                                            fontWeight: 500,
                                            borderColor: '#CBD5E1',
                                            color: '#475569',
                                            bgcolor: '#F1F5F9',
                                        }}
                                    />
                                )}
                            </Stack>
                        </TableCell>

                        {/* 3. Quantity (editable with - and +) */}
                        <TableCell align="center" sx={{ py: 0.75 }}>
                            <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.5}>
                                <IconButton
                                    size="small"
                                    onClick={() => handleStepQty(pathKey, -1)}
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
                                    onChange={(e) => handleQtyChange(pathKey, e.target.value)}
                                    inputProps={{
                                        min: 0,
                                        step: 'any',
                                        style: {
                                            textAlign: 'center',
                                            fontSize: isNested ? '0.8rem' : '0.85rem',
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
                                    onClick={() => handleStepQty(pathKey, 1)}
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
                        <TableCell
                            align="center"
                            sx={{
                                py: 1.15,
                                fontSize: isNested ? '0.8rem' : '0.85rem',
                                color: '#6B7280',
                            }}
                        >
                            {item.uomDescription || item.uom || '—'}
                        </TableCell>
                    </TableRow>

                    {hasConsumptions &&
                        isExpanded &&
                        renderFormulationRows(item.consumptions, depth + 1, pathKey)}
                </Fragment>
            );
        });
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
                            renderFormulationRows(formulationItems)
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
