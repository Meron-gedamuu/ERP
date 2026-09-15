import React, { useState, useMemo, useCallback, useRef } from 'react';
import {
    Box,
    Paper,
    Grid,
    Typography,
    TextField,
    InputAdornment,
    IconButton,
    Button,
    Checkbox,
    Chip,
    Tooltip,
    Menu,
    MenuItem,
    Skeleton,
    ToggleButtonGroup,
    ToggleButton,
    useTheme,
    useMediaQuery,
    alpha,
} from '@mui/material';
import {
    Search as SearchIcon,
    FileDownload as FileDownloadIcon,
    MoreVert as MoreVertIcon,
    TableRows as TableRowsIcon,
    ViewAgenda as ViewAgendaIcon,
    Clear as ClearIcon,
    Visibility as VisibilityIcon,
    Edit as EditIcon,
    EditOutlined as EditOutlinedIcon,
    CheckCircleOutline as ActiveIcon,
    HighlightOff as InactiveIcon,
} from '@mui/icons-material';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useDebounce } from 'use-debounce';
import * as XLSX from 'xlsx';

export interface ItemCardViewProps {
    data: any[];
    loading?: boolean;
    onSelectionChange?: (selectedRowIds: string[]) => void;
    selectedRowIds?: string[];
    onItemClick?: (item: any) => void;
    onItemEdit?: (item: any) => void;
    onToggleActiveStatus?: (codes: string[], isActive: boolean) => void;
    enablePriceUpdateOnRow?: boolean;
    enableWeightUpdateOnRow?: boolean;
    enableAreaUpdateOnRow?: boolean;
    enableUnitAreaPriceUpdateOnRow?: boolean;
    onProcessRowUpdate?: (newRow: any, oldRow: any) => Promise<any> | void;
    height?: string | number;
    exportFileName?: string;
    viewMode?: 'grid' | 'card';
    onViewModeChange?: (mode: 'grid' | 'card') => void;
    reference?: number;
}

interface ItemCardProps {
    item: any;
    isSelected: boolean;
    onToggleSelect: (id: string, e: React.MouseEvent) => void;
    onClick: (item: any) => void;
    onOpenMenu: (event: React.MouseEvent<HTMLElement>, item: any) => void;
    enablePriceUpdateOnRow?: boolean;
    enableWeightUpdateOnRow?: boolean;
    enableAreaUpdateOnRow?: boolean;
    enableUnitAreaPriceUpdateOnRow?: boolean;
    onProcessRowUpdate?: (newRow: any, oldRow: any) => Promise<any> | void;
}

// Individual card component with zero border-radius, left-border status color, and DataGrid typography
const ItemCard = React.memo(function ItemCard({
    item,
    isSelected,
    onToggleSelect,
    onClick,
    onOpenMenu,
    enablePriceUpdateOnRow,
    enableWeightUpdateOnRow,
    enableAreaUpdateOnRow,
    enableUnitAreaPriceUpdateOnRow,
    onProcessRowUpdate,
}: ItemCardProps) {
    const theme = useTheme();
    const itemCode = item?.ArticleCode || '';
    const isActive = item?.isActive ?? true;
    const itemColor = item?.color ? item.color.toLowerCase() : null;

    const isAnyUpdateEnabled = Boolean(
        enablePriceUpdateOnRow ||
        enableWeightUpdateOnRow ||
        enableAreaUpdateOnRow ||
        enableUnitAreaPriceUpdateOnRow
    );

    const [localPrice, setLocalPrice] = useState<string | number>(item?.defaultPriceValue ?? '');
    const [localWeight, setLocalWeight] = useState<string | number>(item?.weight ?? '');
    const [localArea, setLocalArea] = useState<string | number>(item?.area ?? item?.physical_dimension?.area ?? '');
    const [localUnitPrice, setLocalUnitPrice] = useState<string | number>(
        item?.unitPrice ?? item?.unit_price ?? item?.physical_dimension?.unitPrice ?? item?.physical_dimension?.unit_price ?? ''
    );
    const [savingField, setSavingField] = useState<string | null>(null);

    React.useEffect(() => {
        setLocalPrice(item?.defaultPriceValue ?? '');
        setLocalWeight(item?.weight ?? '');
        setLocalArea(item?.area ?? item?.physical_dimension?.area ?? '');
        setLocalUnitPrice(
            item?.unitPrice ?? item?.unit_price ?? item?.physical_dimension?.unitPrice ?? item?.physical_dimension?.unit_price ?? ''
        );
    }, [item]);

    const handleSaveField = async (fieldKey: string) => {
        if (!onProcessRowUpdate) return;

        let hasChanged = false;
        const newRow = { ...item };

        if (fieldKey === 'price') {
            if (String(localPrice) !== String(item?.defaultPriceValue ?? '')) {
                newRow.defaultPriceValue = localPrice === '' ? null : Number(localPrice);
                hasChanged = true;
            }
        } else if (fieldKey === 'weight') {
            if (String(localWeight) !== String(item?.weight ?? '')) {
                newRow.weight = localWeight === '' ? null : Number(localWeight);
                hasChanged = true;
            }
        } else if (fieldKey === 'area') {
            const origArea = item?.area ?? item?.physical_dimension?.area ?? '';
            if (String(localArea) !== String(origArea)) {
                newRow.area = localArea === '' ? null : Number(localArea);
                hasChanged = true;
            }
        } else if (fieldKey === 'unitPrice') {
            const origUnitPrice = item?.unitPrice ?? item?.unit_price ?? item?.physical_dimension?.unitPrice ?? item?.physical_dimension?.unit_price ?? '';
            if (String(localUnitPrice) !== String(origUnitPrice)) {
                newRow.unitPrice = localUnitPrice === '' ? null : Number(localUnitPrice);
                hasChanged = true;
            }
        }

        if (hasChanged) {
            try {
                setSavingField(fieldKey);
                await onProcessRowUpdate(newRow, item);
            } catch (err) {
                console.error(err);
            } finally {
                setSavingField(null);
            }
        }
    };

    // Left border color accent
    const leftAccentColor = itemColor || (isActive ? theme.palette.success.main : theme.palette.error.main);

    // Formatted key-value fields matching initialColumns of DataGrid, supporting inline editing
    const detailFields = useMemo(() => {
        const fields: Array<{
            key: string;
            label: string;
            formattedValue?: any;
            isEditable?: boolean;
            localVal?: any;
            setVal?: (val: any) => void;
        }> = [];

        if (item?.preferenceDesc) {
            fields.push({ key: 'category', label: 'Category', formattedValue: item.preferenceDesc });
        }
        if (item?.uomDesc) {
            fields.push({ key: 'uom', label: 'Default UOM', formattedValue: item.uomDesc });
        }
        if (enablePriceUpdateOnRow || (item?.defaultPriceValue != null && item?.defaultPriceValue !== '')) {
            fields.push({
                key: 'price',
                label: 'Default Price',
                formattedValue: item?.defaultPriceValue != null ? Number(item.defaultPriceValue).toLocaleString() : '—',
                isEditable: Boolean(enablePriceUpdateOnRow),
                localVal: localPrice,
                setVal: setLocalPrice,
            });
        }
        if (item?.ObjectStateDefnDesc) {
            fields.push({ key: 'state', label: 'State', formattedValue: item.ObjectStateDefnDesc });
        }
        if (enableWeightUpdateOnRow || (item?.weight != null && item?.weight !== '')) {
            fields.push({
                key: 'weight',
                label: 'Weight',
                formattedValue: item?.weight ?? '—',
                isEditable: Boolean(enableWeightUpdateOnRow),
                localVal: localWeight,
                setVal: setLocalWeight,
            });
        }
        const areaVal = item?.area ?? item?.physical_dimension?.area;
        if (enableAreaUpdateOnRow || (areaVal != null && areaVal !== '')) {
            fields.push({
                key: 'area',
                label: 'Area',
                formattedValue: areaVal ?? '—',
                isEditable: Boolean(enableAreaUpdateOnRow),
                localVal: localArea,
                setVal: setLocalArea,
            });
        }
        const unitPriceVal = item?.unitPrice ?? item?.unit_price ?? item?.physical_dimension?.unitPrice ?? item?.physical_dimension?.unit_price;
        if (enableUnitAreaPriceUpdateOnRow || (unitPriceVal != null && unitPriceVal !== '')) {
            fields.push({
                key: 'unitPrice',
                label: 'Unit Area Price',
                formattedValue: unitPriceVal != null ? Number(unitPriceVal).toLocaleString() : '—',
                isEditable: Boolean(enableUnitAreaPriceUpdateOnRow),
                localVal: localUnitPrice,
                setVal: setLocalUnitPrice,
            });
        }

        return fields;
    }, [
        item,
        enablePriceUpdateOnRow,
        enableWeightUpdateOnRow,
        enableAreaUpdateOnRow,
        enableUnitAreaPriceUpdateOnRow,
        localPrice,
        localWeight,
        localArea,
        localUnitPrice,
    ]);

    return (
        <Paper
            elevation={0}
            onClick={() => {
                if (!isAnyUpdateEnabled) {
                    onClick(item);
                }
            }}
            sx={{
                p: 1.75,
                borderRadius: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: `1px solid ${isSelected ? theme.palette.primary.main : alpha(theme.palette.divider, 0.14)}`,
                borderLeft: `4px solid ${leftAccentColor}`,
                backgroundColor: isSelected
                    ? alpha(theme.palette.primary.main, 0.035)
                    : theme.palette.background.paper,
                boxShadow: isSelected
                    ? `0 0 0 1px ${theme.palette.primary.main}, 0 2px 8px rgba(0,0,0,0.05)`
                    : '0 1px 3px rgba(0,0,0,0.03)',
                cursor: 'pointer',
                position: 'relative',
                transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                '&:hover': {
                    borderColor: isSelected ? theme.palette.primary.main : alpha(theme.palette.text.primary, 0.28),
                    boxShadow: '0 3px 10px rgba(0,0,0,0.06)',
                },
            }}
        >
            <Box>
                {/* Header: Checkbox + ArticleCode + Active Badge + Action Menu */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                        <Checkbox
                            size="small"
                            checked={isSelected}
                            onClick={(e) => {
                                e.stopPropagation();
                                onToggleSelect(itemCode, e);
                            }}
                            sx={{
                                p: 0,
                                color: alpha(theme.palette.text.secondary, 0.35),
                                '&.Mui-checked': {
                                    color: theme.palette.primary.main,
                                },
                            }}
                        />

                        {/* Article Code in standard bold text */}
                        <Typography
                            variant="subtitle2"
                            sx={{
                                fontWeight: 700,
                                fontSize: '0.875rem',
                                color: theme.palette.text.primary,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                            }}
                        >
                            {itemCode}
                        </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                        {/* Status Chip */}
                        <Chip
                            label={isActive ? 'Active' : 'Inactive'}
                            size="small"
                            color={isActive ? 'success' : 'error'}
                            variant="outlined"
                            sx={{
                                fontWeight: 700,
                                fontSize: '0.67rem',
                                height: 20,
                                borderRadius: 0.5,
                                textTransform: 'uppercase',
                                letterSpacing: 0.5,
                            }}
                        />

                        {/* Context Action Menu */}
                        <IconButton
                            size="small"
                            aria-label="Item options"
                            onClick={(e) => {
                                e.stopPropagation();
                                onOpenMenu(e, item);
                            }}
                            sx={{
                                p: 0.25,
                                color: alpha(theme.palette.text.secondary, 0.7),
                                '&:hover': {
                                    color: theme.palette.text.primary,
                                    backgroundColor: alpha(theme.palette.action.active, 0.05),
                                },
                            }}
                        >
                            <MoreVertIcon fontSize="small" />
                        </IconButton>
                    </Box>
                </Box>

                {/* Subtitle: Article Name */}
                {item?.ArticleName && (
                    <Typography
                        variant="body2"
                        sx={{
                            display: 'block',
                            fontSize: '0.825rem',
                            fontWeight: 600,
                            color: 'text.primary',
                            mt: 0.5,
                            ml: 3.25,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                        title={item.ArticleName}
                    >
                        {item.ArticleName}
                    </Typography>
                )}

                {/* Detail Key-Value Rows matching Datagrid cell typography */}
                {detailFields.length > 0 && (
                    <Box
                        sx={{
                            mt: 1.5,
                            pt: 1.25,
                            borderTop: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 0.75,
                        }}
                    >
                        {detailFields.map((field) => (
                            <Box
                                key={field.key}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 1.5,
                                    minHeight: field.isEditable ? 32 : 'auto',
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: field.isEditable ? 'primary.main' : theme.palette.text.secondary,
                                            fontSize: '0.75rem',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            letterSpacing: 0.5,
                                        }}
                                    >
                                        {field.label}:
                                    </Typography>
                                    {field.isEditable && (
                                        <EditOutlinedIcon color="primary" sx={{ fontSize: 13 }} />
                                    )}
                                </Box>

                                {field.isEditable ? (
                                    <TextField
                                        size="small"
                                        type="number"
                                        value={field.localVal}
                                        disabled={savingField === field.key}
                                        onChange={(e) => field.setVal?.(e.target.value)}
                                        onBlur={() => handleSaveField(field.key)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                (e.target as HTMLElement).blur();
                                            }
                                        }}
                                        onClick={(e) => e.stopPropagation()}
                                        InputProps={{
                                            endAdornment: savingField === field.key ? (
                                                <InputAdornment position="end">
                                                    <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'primary.main' }}>Saving...</Typography>
                                                </InputAdornment>
                                            ) : null,
                                            sx: {
                                                height: 28,
                                                fontSize: '0.85rem',
                                                fontWeight: 600,
                                                backgroundColor: alpha(theme.palette.primary.main, 0.04),
                                                '& input': {
                                                    textAlign: 'right',
                                                    py: 0.25,
                                                    px: 0.75,
                                                },
                                                '& fieldset': {
                                                    borderColor: alpha(theme.palette.primary.main, 0.35),
                                                },
                                                '&:hover fieldset': {
                                                    borderColor: theme.palette.primary.main,
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: theme.palette.primary.main,
                                                },
                                            },
                                        }}
                                        sx={{ width: { xs: 110, sm: 130 } }}
                                    />
                                ) : (
                                    <Typography
                                        variant="body2"
                                        sx={{
                                            fontWeight: 500,
                                            fontSize: '0.875rem',
                                            color: theme.palette.text.primary,
                                            textAlign: 'right',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                        }}
                                    >
                                        {field.formattedValue}
                                    </Typography>
                                )}
                            </Box>
                        ))}
                    </Box>
                )}
            </Box>
        </Paper>
    );
});

export default function ItemCardView({
    data = [],
    loading = false,
    onSelectionChange,
    selectedRowIds = [],
    onItemClick,
    onItemEdit,
    onToggleActiveStatus,
    enablePriceUpdateOnRow,
    enableWeightUpdateOnRow,
    enableAreaUpdateOnRow,
    enableUnitAreaPriceUpdateOnRow,
    onProcessRowUpdate,
    height = 'calc(100vh - 195px)',
    exportFileName = 'item-export',
    viewMode = 'card',
    onViewModeChange,
}: ItemCardViewProps) {
    const theme = useTheme();
    // Device-width aware: 3 cards on desktop (>= md), 2 cards on medium (sm to md), 1 card on small (< sm)
    const isSmall = useMediaQuery(theme.breakpoints.down('sm'));
    const isMedium = useMediaQuery(theme.breakpoints.between('sm', 'md'));
    const cardColumns = isSmall ? 1 : isMedium ? 2 : 3;

    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch] = useDebounce(searchQuery, 150);

    // Context menu anchor
    const [menuAnchor, setMenuAnchor] = useState<{ el: HTMLElement; item: any } | null>(null);

    const handleOpenMenu = useCallback((event: React.MouseEvent<HTMLElement>, item: any) => {
        setMenuAnchor({ el: event.currentTarget, item });
    }, []);

    const handleCloseMenu = useCallback(() => {
        setMenuAnchor(null);
    }, []);

    const selectedSet = useMemo(() => new Set(selectedRowIds), [selectedRowIds]);

    // Client-side fuzzy filter across item fields
    const filteredData = useMemo(() => {
        if (!debouncedSearch.trim()) return data;
        const q = debouncedSearch.toLowerCase().trim();

        return data.filter((item) => {
            if (!item) return false;
            return (
                (item.ArticleCode && String(item.ArticleCode).toLowerCase().includes(q)) ||
                (item.ArticleName && String(item.ArticleName).toLowerCase().includes(q)) ||
                (item.preferenceDesc && String(item.preferenceDesc).toLowerCase().includes(q)) ||
                (item.uomDesc && String(item.uomDesc).toLowerCase().includes(q)) ||
                (item.ObjectStateDefnDesc && String(item.ObjectStateDefnDesc).toLowerCase().includes(q)) ||
                (item.defaultPriceValue != null && String(item.defaultPriceValue).includes(q))
            );
        });
    }, [data, debouncedSearch]);

    const isAllSelected = filteredData.length > 0 && filteredData.every((item) => selectedSet.has(item.ArticleCode));
    const isSomeSelected = !isAllSelected && filteredData.some((item) => selectedSet.has(item.ArticleCode));

    // Select All / Deselect All
    const handleToggleSelectAll = useCallback(() => {
        if (!onSelectionChange) return;

        if (isAllSelected) {
            const toRemove = new Set(filteredData.map((item) => item.ArticleCode));
            const next = selectedRowIds.filter((id) => !toRemove.has(id));
            onSelectionChange(next);
        } else {
            const toAdd = filteredData.map((item) => item.ArticleCode);
            const nextSet = new Set([...selectedRowIds, ...toAdd]);
            onSelectionChange(Array.from(nextSet));
        }
    }, [isAllSelected, filteredData, selectedRowIds, onSelectionChange]);

    // Toggle individual item selection
    const handleToggleSelect = useCallback(
        (id: string) => {
            if (!onSelectionChange) return;
            if (selectedSet.has(id)) {
                onSelectionChange(selectedRowIds.filter((item) => item !== id));
            } else {
                onSelectionChange([...selectedRowIds, id]);
            }
        },
        [selectedSet, selectedRowIds, onSelectionChange]
    );

    // Export items to Excel
    const handleExport = useCallback(() => {
        if (!filteredData.length) return;
        const rowsToExport = filteredData.map((item) => ({
            Code: item.ArticleCode || '',
            Name: item.ArticleName || '',
            'Is Active': item.isActive ? 'Active' : 'Inactive',
            Category: item.preferenceDesc || '',
            'Default UOM': item.uomDesc || '',
            'Default Price': item.defaultPriceValue ?? '',
            State: item.ObjectStateDefnDesc || '',
            Weight: item.weight ?? '',
            Area: item.area ?? item?.physical_dimension?.area ?? '',
            'Unit Area Price': item.unitPrice ?? item?.unit_price ?? item?.physical_dimension?.unitPrice ?? '',
        }));

        const worksheet = XLSX.utils.json_to_sheet(rowsToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Items');
        XLSX.writeFile(workbook, `${exportFileName}.xlsx`);
    }, [filteredData, exportFileName]);

    // Responsive multi-column row virtualizer
    const cardRowCount = Math.ceil(filteredData.length / cardColumns);
    const parentRef = useRef<HTMLDivElement>(null);
    const virtualizer = useVirtualizer({
        count: cardRowCount,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 140,
        overscan: 4,
        getItemKey: (index) => index,
    });

    return (
        <Paper
            elevation={0}
            sx={{
                width: '100%',
                overflow: 'hidden',
                borderRadius: 0,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                background: alpha(theme.palette.background.paper, 0.7),
                backdropFilter: 'blur(20px)',
                display: 'flex',
                flexDirection: 'column',
                height: height,
                boxShadow: `0 8px 32px 0 ${alpha(theme.palette.common.black, 0.08)}`,
            }}
        >
            {/* Header & Controls Toolbar */}
            <Box
                sx={{
                    p: 0.75,
                    px: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 1.5,
                    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}
            >
                {/* Left: Select All & Counter */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Checkbox
                        size="small"
                        checked={isAllSelected}
                        indeterminate={isSomeSelected}
                        onChange={handleToggleSelectAll}
                        disabled={filteredData.length === 0}
                        sx={{ p: 0.5 }}
                    />
                    <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.85rem' }}>
                        Select All
                        {selectedRowIds.length > 0 && (
                            <Typography component="span" sx={{ fontWeight: 700, color: 'primary.main', ml: 0.5 }}>
                                ({selectedRowIds.length} selected)
                            </Typography>
                        )}
                    </Typography>
                </Box>

                {/* Right: Search + Export + View Toggle */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap', flexGrow: { xs: 1, sm: 0 }, justifyContent: 'flex-end' }}>
                    <TextField
                        size="small"
                        placeholder="Search items..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon fontSize="small" color="action" />
                                </InputAdornment>
                            ),
                            endAdornment: searchQuery ? (
                                <InputAdornment position="end">
                                    <IconButton size="small" onClick={() => setSearchQuery('')} edge="end">
                                        <ClearIcon fontSize="small" />
                                    </IconButton>
                                </InputAdornment>
                            ) : null,
                            sx: {
                                borderRadius: 3,
                                backgroundColor: alpha(theme.palette.background.default, 0.5),
                                '& fieldset': { borderColor: 'transparent' },
                                '&:hover fieldset': { borderColor: alpha(theme.palette.primary.main, 0.2) },
                                height: 36,
                            },
                        }}
                        sx={{
                            width: { xs: '100%', sm: 260, md: 350 },
                        }}
                    />

                    <Button
                        variant="contained"
                        disableElevation
                        size="small"
                        startIcon={<FileDownloadIcon />}
                        onClick={handleExport}
                        disabled={filteredData.length === 0}
                        sx={{
                            borderRadius: 3,
                            textTransform: 'none',
                            px: 2.5,
                            height: 36,
                            fontWeight: 600,
                            backgroundColor: theme.palette.primary.main,
                            '&:hover': { backgroundColor: theme.palette.primary.dark },
                            display: { xs: 'none', sm: 'inline-flex' },
                        }}
                    >
                        Export to Excel
                    </Button>

                    <Tooltip title="Export to Excel">
                        <IconButton
                            size="small"
                            onClick={handleExport}
                            disabled={filteredData.length === 0}
                            sx={{
                                display: { xs: 'inline-flex', sm: 'none' },
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                color: theme.palette.primary.main,
                                borderRadius: 2,
                                p: 1,
                            }}
                        >
                            <FileDownloadIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>

                    {/* View Switcher Toggle */}
                    {onViewModeChange && (
                        <ToggleButtonGroup
                            size="small"
                            value={viewMode}
                            exclusive
                            onChange={(_, val) => val && onViewModeChange(val)}
                            sx={{ height: 36 }}
                        >
                            <ToggleButton value="grid" aria-label="Grid View" sx={{ px: 1 }}>
                                <Tooltip title="Grid View">
                                    <TableRowsIcon fontSize="small" />
                                </Tooltip>
                            </ToggleButton>
                            <ToggleButton value="card" aria-label="Card View" sx={{ px: 1 }}>
                                <Tooltip title="Card View">
                                    <ViewAgendaIcon fontSize="small" />
                                </Tooltip>
                            </ToggleButton>
                        </ToggleButtonGroup>
                    )}
                </Box>
            </Box>

            {/* Virtualized Cards Container */}
            <Box
                ref={parentRef}
                sx={{
                    flexGrow: 1,
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    p: 1.5,
                    backgroundColor: alpha(theme.palette.background.default, 0.4),
                    position: 'relative',
                    WebkitOverflowScrolling: 'touch',
                    '&::-webkit-scrollbar': { width: 6 },
                    '&::-webkit-scrollbar-thumb': {
                        backgroundColor: alpha(theme.palette.divider, 0.2),
                        borderRadius: 3,
                    },
                }}
            >
                {loading ? (
                    <Grid container spacing={1.5}>
                        {[...Array(6)].map((_, i) => (
                            <Grid item xs={12} sm={6} md={4} key={i}>
                                <Skeleton
                                    variant="rectangular"
                                    height={120}
                                    sx={{ borderRadius: 0, transform: 'none' }}
                                />
                            </Grid>
                        ))}
                    </Grid>
                ) : filteredData.length === 0 ? (
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: '100%',
                            gap: 1.5,
                            p: 4,
                        }}
                    >
                        <Typography color="text.secondary" variant="h6" sx={{ fontWeight: 600 }}>
                            No items found
                        </Typography>
                        <Typography color="text.secondary" variant="body2">
                            {searchQuery ? 'Try clearing or changing your search terms' : 'No records match current criteria'}
                        </Typography>
                        {searchQuery && (
                            <Button variant="text" size="small" onClick={() => setSearchQuery('')} sx={{ textTransform: 'none' }}>
                                Clear search
                            </Button>
                        )}
                    </Box>
                ) : (
                    <div
                        style={{
                            height: `${virtualizer.getTotalSize()}px`,
                            width: '100%',
                            position: 'relative',
                        }}
                    >
                        {virtualizer.getVirtualItems().map((virtualRow) => {
                            const startIndex = virtualRow.index * cardColumns;
                            const rowItems = filteredData.slice(startIndex, startIndex + cardColumns);

                            return (
                                <div
                                    key={String(virtualRow.key)}
                                    ref={virtualizer.measureElement}
                                    data-index={virtualRow.index}
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        transform: `translateY(${virtualRow.start}px)`,
                                        paddingBottom: '12px',
                                        boxSizing: 'border-box',
                                        willChange: 'transform',
                                    }}
                                >
                                    <Grid container spacing={1.5}>
                                        {rowItems.map((item) => {
                                            const itemCode = item.ArticleCode;
                                            const isSelected = selectedSet.has(itemCode);

                                            return (
                                                <Grid item xs={12} sm={6} md={4} key={itemCode} sx={{ display: 'flex' }}>
                                                    <ItemCard
                                                        item={item}
                                                        isSelected={isSelected}
                                                        onToggleSelect={handleToggleSelect}
                                                        onClick={(it) => onItemClick?.(it)}
                                                        onOpenMenu={handleOpenMenu}
                                                        enablePriceUpdateOnRow={enablePriceUpdateOnRow}
                                                        enableWeightUpdateOnRow={enableWeightUpdateOnRow}
                                                        enableAreaUpdateOnRow={enableAreaUpdateOnRow}
                                                        enableUnitAreaPriceUpdateOnRow={enableUnitAreaPriceUpdateOnRow}
                                                        onProcessRowUpdate={onProcessRowUpdate}
                                                    />
                                                </Grid>
                                            );
                                        })}
                                    </Grid>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Box>

            {/* Context Actions Menu */}
            <Menu
                anchorEl={menuAnchor?.el}
                open={Boolean(menuAnchor)}
                onClose={handleCloseMenu}
                slotProps={{
                    paper: {
                        sx: {
                            minWidth: 190,
                            borderRadius: 0,
                            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        },
                    },
                }}
            >
                <MenuItem
                    onClick={() => {
                        const item = menuAnchor?.item;
                        handleCloseMenu();
                        if (item) onItemClick?.(item);
                    }}
                >
                    <VisibilityIcon fontSize="small" sx={{ mr: 1.5, color: 'primary.main' }} />
                    <Typography variant="body2">View Details</Typography>
                </MenuItem>

                {onItemEdit && (
                    <MenuItem
                        onClick={() => {
                            const item = menuAnchor?.item;
                            handleCloseMenu();
                            if (item) onItemEdit(item);
                        }}
                    >
                        <EditIcon fontSize="small" sx={{ mr: 1.5, color: 'info.main' }} />
                        <Typography variant="body2">Edit</Typography>
                    </MenuItem>
                )}

                {onToggleActiveStatus && menuAnchor?.item && (
                    <MenuItem
                        onClick={() => {
                            const item = menuAnchor?.item;
                            handleCloseMenu();
                            if (item) onToggleActiveStatus([item.ArticleCode], !item.isActive);
                        }}
                    >
                        {menuAnchor.item.isActive ? (
                            <>
                                <InactiveIcon fontSize="small" sx={{ mr: 1.5, color: 'error.main' }} />
                                <Typography variant="body2" color="error.main">Mark as Inactive</Typography>
                            </>
                        ) : (
                            <>
                                <ActiveIcon fontSize="small" sx={{ mr: 1.5, color: 'success.main' }} />
                                <Typography variant="body2" color="success.main">Mark as Active</Typography>
                            </>
                        )}
                    </MenuItem>
                )}
            </Menu>
        </Paper>
    );
}
