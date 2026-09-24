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
    Divider,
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
    Block as BlockIcon,
    Handshake as HandshakeIcon,
} from '@mui/icons-material';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useDebounce } from 'use-debounce';
import dayjs from 'dayjs';
import * as XLSX from 'xlsx';
import BASE_URL from '../../api/apiConfig';

export interface DocumentCardViewProps {
    data: any[];
    fieldFormat?: any[];
    loading?: boolean;
    onSelectionChange?: (selectedRowIds: string[]) => void;
    selectedRowIds?: string[];
    isRowSelectable?: (row: any) => boolean;
    onDocumentClick?: (row: any) => void;
    getRowId?: (row: any) => string;
    getRowSx?: (row: any) => any;
    height?: string | number;
    exportFileName?: string;
    dId?: string | number;
    viewMode?: 'grid' | 'card';
    onViewModeChange?: (mode: 'grid' | 'card') => void;
    filteredActivities?: any[];
    onActivityClick?: (activity: { stateCode: string; hasEffect: boolean; activityDef: string }, docId: string) => void;
    onDocumentEdit?: (doc: any) => void;
    onVoidDocument?: (doc: any) => void;
    onPreviewReference?: (code: string) => void;
    title?: string;
    showToolbar?: boolean;
}

interface DocumentCardProps {
    document: any;
    fieldFormat?: any[];
    hasStateInFieldFormat: boolean;
    isSelected: boolean;
    isSelectable: boolean;
    onToggleSelect: (id: string, e: React.MouseEvent) => void;
    onClick: (doc: any) => void;
    onOpenMenu: (event: React.MouseEvent<HTMLElement>, doc: any) => void;
    onPreviewReference?: (code: string) => void;
    dId?: string | number;
    customSx?: any;
}

// Individual card component with datagrid-matching typography and left-border color coding
const DocumentCard = React.memo(function DocumentCard({
    document,
    fieldFormat = [],
    hasStateInFieldFormat,
    isSelected,
    isSelectable,
    onToggleSelect,
    onClick,
    onOpenMenu,
    onPreviewReference,
    dId,
    customSx,
}: DocumentCardProps) {
    const theme = useTheme();
    const docId = document?.voucherCode || '';
    const isVoid = document?.LastObjectStateDesc === 'VOID' || document?.IsVoid === true;
    const docColor = document?.color ? document.color.toLowerCase() : null;

    // Formatted issued date
    const formattedDate = useMemo(() => {
        if (!document?.IssuedDate) return '';
        try {
            return dayjs(document.IssuedDate).utc().format('YYYY-MM-DD HH:mm:ss');
        } catch {
            return String(document.IssuedDate);
        }
    }, [document?.IssuedDate]);

    // Detail fields configured in fieldFormat (excluding primary fields already in header)
    const detailFields = useMemo(() => {
        if (!Array.isArray(fieldFormat) || fieldFormat.length === 0) return [];
        return fieldFormat.filter((f: any) => {
            const comp = (f?.fieldComponent || '').toLowerCase();
            const cap = (f?.caption || '').toLowerCase();
            if (
                comp === 'vouchercode' ||
                comp === 'issueddate' ||
                comp === 'lastobjectstatedesc' ||
                comp === 'lastobjectstate' ||
                comp === 'objectstatedescription' ||
                comp === 'state' ||
                comp === 'status' ||
                cap.includes('status') ||
                cap.includes('state')
            ) {
                return false;
            }
            return true;
        });
    }, [fieldFormat]);

    const getStatusColor = (status?: string) => {
        if (!status) return 'default';
        const s = status.toUpperCase();
        if (s === 'ISSUED') return 'success';
        if (s === 'VOID') return 'error';
        if (s === 'PREPARED') return 'info';
        if (s === 'AUTHORIZED' || s === 'APPROVED') return 'primary';
        return 'default';
    };

    return (
        <Paper
            elevation={0}
            onClick={() => onClick(document)}
            sx={{
                p: 1.75,
                borderRadius: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: `1px solid ${isSelected ? theme.palette.primary.main : alpha(theme.palette.divider, 0.14)}`,
                borderLeft: `4px solid ${docColor || (isVoid ? theme.palette.error.main : theme.palette.divider)}`,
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
                ...customSx,
            }}
        >
            <Box>
                {/* Header: Checkbox + Document Code (NO pipe) + Actions */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                        <Checkbox
                            size="small"
                            checked={isSelected}
                            disabled={!isSelectable}
                            onClick={(e) => {
                                e.stopPropagation();
                                onToggleSelect(docId, e);
                            }}
                            sx={{
                                p: 0,
                                color: isSelectable ? alpha(theme.palette.text.secondary, 0.35) : theme.palette.action.disabled,
                                '&.Mui-checked': {
                                    color: theme.palette.primary.main,
                                },
                            }}
                        />

                        {/* Document Code in clean standard text color (NO docColor, NO pipe/bar) */}
                        <Typography
                            variant="subtitle2"
                            sx={{
                                fontWeight: 700,
                                fontSize: '0.875rem',
                                color: isVoid ? theme.palette.text.disabled : theme.palette.text.primary,
                                textDecoration: isVoid ? 'line-through' : 'none',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                            }}
                        >
                            {docId}
                        </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                        {/* Only show state chip if in fieldFormat or if VOID */}
                        {((hasStateInFieldFormat && document?.LastObjectStateDesc) || isVoid) && (
                            <Chip
                                label={isVoid ? 'VOID' : document?.LastObjectStateDesc}
                                size="small"
                                color={isVoid ? 'error' : (getStatusColor(document?.LastObjectStateDesc) as any)}
                                variant={isVoid ? 'outlined' : 'filled'}
                                sx={{
                                    fontWeight: 700,
                                    fontSize: '0.67rem',
                                    height: 20,
                                    borderRadius: 1,
                                    textTransform: 'uppercase',
                                    letterSpacing: 0.5,
                                }}
                            />
                        )}

                        {dId === '209' && (
                            <IconButton
                                size="small"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    window.open(`${BASE_URL}render/agreement/${docId}`, '_blank', 'noopener,noreferrer');
                                }}
                                sx={{ p: 0.25 }}
                            >
                                <HandshakeIcon fontSize="small" color="primary" />
                            </IconButton>
                        )}

                        <IconButton
                            size="small"
                            aria-label="Document options"
                            onClick={(e) => {
                                e.stopPropagation();
                                onOpenMenu(e, document);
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

                {/* Subtitle: Date */}
                {formattedDate && (
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                            display: 'block',
                            fontSize: '0.75rem',
                            fontWeight: 400,
                            mt: 0.4,
                            ml: 3.25,
                        }}
                    >
                        {formattedDate}
                    </Typography>
                )}

                {/* Structured Key-Value Rows matching Datagrid typography */}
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
                        {detailFields.map((field: any) => {
                            const val = document?.[field.fieldComponent];
                            if (val === undefined || val === null || val === '') return null;

                            const caption = field.caption || field.fieldComponent;

                            // Referring / Referenced link pills
                            if (field.fieldComponent === 'referring' || field.fieldComponent === 'referenced') {
                                const codes = Array.isArray(val) ? (val.map((r: any) => r?.code).filter(Boolean) as string[]) : [];
                                if (codes.length === 0) return null;

                                return (
                                    <Box
                                        key={field.fieldComponent}
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'baseline',
                                            justifyContent: 'space-between',
                                            gap: 1,
                                            pt: 0.25,
                                        }}
                                    >
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                color: theme.palette.text.secondary,
                                                fontSize: '0.75rem',
                                                fontWeight: 700,
                                                textTransform: 'uppercase',
                                                letterSpacing: 0.5,
                                                flexShrink: 0,
                                            }}
                                        >
                                            {caption}:
                                        </Typography>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, justifyContent: 'flex-end' }}>
                                            {codes.map((code) => (
                                                <Typography
                                                    key={code}
                                                    component="span"
                                                    variant="body2"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onPreviewReference?.(code.trim());
                                                    }}
                                                    sx={{
                                                        fontSize: '0.875rem',
                                                        fontWeight: 500,
                                                        color: 'primary.main',
                                                        textDecoration: 'underline',
                                                        cursor: 'pointer',
                                                        '&:hover': {
                                                            color: 'primary.dark',
                                                        },
                                                    }}
                                                >
                                                    {code.trim()}
                                                </Typography>
                                            ))}
                                        </Box>
                                    </Box>
                                );
                            }

                            const strVal = typeof val === 'object' ? JSON.stringify(val) : String(val);

                            return (
                                <Box
                                    key={field.fieldComponent}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'baseline',
                                        justifyContent: 'space-between',
                                        gap: 1.5,
                                    }}
                                >
                                    {/* Caption styled like datagrid header */}
                                    <Typography
                                        variant="caption"
                                        sx={{
                                            color: theme.palette.text.secondary,
                                            fontSize: '0.75rem',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            letterSpacing: 0.5,
                                            flexShrink: 0,
                                        }}
                                    >
                                        {caption}:
                                    </Typography>
                                    {/* Value styled like datagrid cell */}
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
                                        {strVal}
                                    </Typography>
                                </Box>
                            );
                        })}
                    </Box>
                )}
            </Box>
        </Paper>
    );
});

export default function DocumentCardView({
    data = [],
    fieldFormat = [],
    loading = false,
    onSelectionChange,
    selectedRowIds = [],
    isRowSelectable,
    onDocumentClick,
    getRowId = (row) => row?.voucherCode,
    getRowSx,
    height = 'calc(100vh - 195px)',
    exportFileName = 'document-export',
    dId,
    viewMode = 'card',
    onViewModeChange,
    filteredActivities = [],
    onActivityClick,
    onDocumentEdit,
    onVoidDocument,
    onPreviewReference,
    title,
    showToolbar = true,
}: DocumentCardViewProps) {
    const theme = useTheme();
    // Device-width aware: 3 cards on large screens (>= md), 2 cards on medium (sm to md), 1 card on small (< sm)
    const isSmall = useMediaQuery(theme.breakpoints.down('sm'));
    const isMedium = useMediaQuery(theme.breakpoints.between('sm', 'md'));
    const cardColumns = isSmall ? 1 : isMedium ? 2 : 3;

    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch] = useDebounce(searchQuery, 150);

    // Context menu state for individual card actions
    const [menuAnchor, setMenuAnchor] = useState<{ el: HTMLElement; doc: any } | null>(null);

    const handleOpenMenu = useCallback((event: React.MouseEvent<HTMLElement>, doc: any) => {
        setMenuAnchor({ el: event.currentTarget, doc });
    }, []);

    const handleCloseMenu = useCallback(() => {
        setMenuAnchor(null);
    }, []);

    // Set of selected IDs for O(1) membership check
    const selectedSet = useMemo(() => new Set(selectedRowIds), [selectedRowIds]);

    // Check if status/state field is explicitly present in fieldFormat
    const hasStateInFieldFormat = useMemo(() => {
        if (!Array.isArray(fieldFormat)) return false;
        return fieldFormat.some((f: any) => {
            const comp = (f?.fieldComponent || '').toLowerCase();
            const cap = (f?.caption || '').toLowerCase();
            return (
                comp === 'lastobjectstatedesc' ||
                comp === 'lastobjectstate' ||
                comp === 'objectstatedescription' ||
                comp === 'state' ||
                comp === 'status' ||
                cap.includes('status') ||
                cap.includes('state')
            );
        });
    }, [fieldFormat]);

    // Fast client-side fuzzy filter across documents
    const filteredData = useMemo(() => {
        if (!debouncedSearch.trim()) return data;
        const q = debouncedSearch.toLowerCase().trim();

        return data.filter((doc) => {
            if (!doc) return false;
            return Object.values(doc).some((val) => {
                if (val == null) return false;
                if (typeof val === 'object') {
                    try {
                        return JSON.stringify(val).toLowerCase().includes(q);
                    } catch {
                        return false;
                    }
                }
                return String(val).toLowerCase().includes(q);
            });
        });
    }, [data, debouncedSearch]);

    // Selectable items in current filtered view
    const selectableItems = useMemo(() => {
        return filteredData.filter((item) => (isRowSelectable ? isRowSelectable(item) : true));
    }, [filteredData, isRowSelectable]);

    const isAllSelected = selectableItems.length > 0 && selectableItems.every((item) => selectedSet.has(getRowId(item)));
    const isSomeSelected = !isAllSelected && selectableItems.some((item) => selectedSet.has(getRowId(item)));

    // Handle Select All / Deselect All
    const handleToggleSelectAll = useCallback(() => {
        if (!onSelectionChange) return;

        if (isAllSelected) {
            const toRemove = new Set(selectableItems.map((item) => getRowId(item)));
            const next = selectedRowIds.filter((id) => !toRemove.has(id));
            onSelectionChange(next);
        } else {
            const toAdd = selectableItems.map((item) => getRowId(item));
            const nextSet = new Set([...selectedRowIds, ...toAdd]);
            onSelectionChange(Array.from(nextSet));
        }
    }, [isAllSelected, selectableItems, selectedRowIds, onSelectionChange, getRowId]);

    // Handle individual card selection toggle
    const handleToggleSelect = useCallback(
        (id: string, e: React.MouseEvent) => {
            if (!onSelectionChange) return;
            if (selectedSet.has(id)) {
                onSelectionChange(selectedRowIds.filter((item) => item !== id));
            } else {
                onSelectionChange([...selectedRowIds, id]);
            }
        },
        [selectedSet, selectedRowIds, onSelectionChange]
    );

    // Excel Export handler
    const handleExport = useCallback(() => {
        if (!filteredData.length) return;
        const rowsToExport = filteredData.map((row) => {
            const exportedRow: any = {};
            if (Array.isArray(fieldFormat) && fieldFormat.length > 0) {
                fieldFormat.forEach((fmt) => {
                    const header = fmt.caption || fmt.fieldComponent;
                    const val = row[fmt.fieldComponent];
                    if (fmt.fieldComponent === 'IssuedDate' && val) {
                        try {
                            exportedRow[header] = dayjs(val).utc().format('YYYY-MM-DD HH:mm:ss');
                        } catch {
                            exportedRow[header] = String(val);
                        }
                    } else if (fmt.fieldComponent === 'referring' || fmt.fieldComponent === 'referenced') {
                        exportedRow[header] = Array.isArray(val) ? val.map((r: any) => r?.code).join(', ') : '';
                    } else {
                        exportedRow[header] = val ?? '';
                    }
                });
            } else {
                Object.assign(exportedRow, row);
            }
            return exportedRow;
        });

        const worksheet = XLSX.utils.json_to_sheet(rowsToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Documents');
        XLSX.writeFile(workbook, `${exportFileName}.xlsx`);
    }, [filteredData, fieldFormat, exportFileName]);

    // Multi-column virtualizer setup aware of device width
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
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                background: alpha(theme.palette.background.paper, 0.7),
                backdropFilter: 'blur(20px)',
                display: 'flex',
                flexDirection: 'column',
                height: height,
                boxShadow: `0 8px 32px 0 ${alpha(theme.palette.common.black, 0.08)}`,
            }}
        >
            {/* Header & Controls Toolbar (matches CustomDataGrid toolbar exactly) */}
            {showToolbar && (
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
                            disabled={selectableItems.length === 0}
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
                            placeholder="Search anything..."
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

                        {/* Compact Export Icon Button on mobile */}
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
            )}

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
                            No documents found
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
                                    {/* Grid container aware of device width: 3 on large (md={4}), 2 on medium (sm={6}), 1 on small (xs={12}) */}
                                    <Grid container spacing={1.5}>
                                        {rowItems.map((doc) => {
                                            const docId = getRowId(doc);
                                            const isSelected = selectedSet.has(docId);
                                            const isSelectable = isRowSelectable ? isRowSelectable(doc) : true;
                                            const customSx = getRowSx ? getRowSx(doc) : undefined;

                                            return (
                                                <Grid item xs={12} sm={6} md={4} key={docId} sx={{ display: 'flex' }}>
                                                    <DocumentCard
                                                        document={doc}
                                                        fieldFormat={fieldFormat}
                                                        hasStateInFieldFormat={hasStateInFieldFormat}
                                                        isSelected={isSelected}
                                                        isSelectable={isSelectable}
                                                        onToggleSelect={handleToggleSelect}
                                                        onClick={(d) => onDocumentClick?.(d)}
                                                        onOpenMenu={handleOpenMenu}
                                                        onPreviewReference={onPreviewReference}
                                                        dId={dId}
                                                        customSx={customSx}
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

            {/* Mobile / Card Context Actions Menu */}
            <Menu
                anchorEl={menuAnchor?.el}
                open={Boolean(menuAnchor)}
                onClose={handleCloseMenu}
                slotProps={{
                    paper: {
                        sx: {
                            minWidth: 190,
                            borderRadius: 2,
                            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        },
                    },
                }}
            >
                <MenuItem
                    onClick={() => {
                        const doc = menuAnchor?.doc;
                        handleCloseMenu();
                        if (doc && onDocumentClick) onDocumentClick?.(doc);
                    }}
                >
                    <VisibilityIcon fontSize="small" sx={{ mr: 1.5, color: 'primary.main' }} />
                    <Typography variant="body2">View Details</Typography>
                </MenuItem>
                {/* {menuAnchor?.doc?.LastObjectStateDesc !== 'VOID' && onDocumentEdit && (
                    <MenuItem
                        onClick={() => {
                            const doc = menuAnchor?.doc;
                            handleCloseMenu();
                            if (doc) onDocumentEdit(doc);
                        }}
                    >
                        <EditIcon fontSize="small" sx={{ mr: 1.5, color: 'info.main' }} />
                        <Typography variant="body2">Edit</Typography>
                    </MenuItem>
                )} */}
                {/* Role-specific activities (e.g., Prepared, Issued, Authorize, Void) */}
                {filteredActivities && filteredActivities.length > 0 && <Divider sx={{ my: 0.5 }} />}
                {filteredActivities?.map((act: any) => {
                    const isVoidAction = act?.objectstateCode === 'OSD000000044';
                    return (
                        <MenuItem
                            key={act.activityDefinition}
                            onClick={() => {
                                const doc = menuAnchor?.doc;
                                handleCloseMenu();
                                if (doc && onActivityClick) {
                                    onActivityClick(
                                        {
                                            stateCode: act.objectstateCode,
                                            activityDef: act.activityDefinition,
                                            hasEffect: act.hasIssuingEffect,
                                        },
                                        doc.voucherCode
                                    );
                                }
                            }}
                            sx={{
                                color: isVoidAction ? 'error.main' : 'inherit',
                                textTransform: 'capitalize',
                            }}
                        >
                            {isVoidAction ? (
                                <BlockIcon fontSize="small" sx={{ mr: 1.5, color: 'error.main' }} />
                            ) : null}
                            <Typography variant="body2">{act.ADdescription || act.objectstate?.toLowerCase()}</Typography>
                        </MenuItem>
                    );
                })}
            </Menu>
        </Paper>
    );
}
