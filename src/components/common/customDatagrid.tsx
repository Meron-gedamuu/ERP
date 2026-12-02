import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFacetedMinMaxValues,
    getExpandedRowModel,
    ExpandedState,
    VisibilityState,
    ColumnDef,
    flexRender,
    SortingState,
    FilterFn,
    ColumnFiltersState,
    RowSelectionState,
    Column,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TableFooter,
    Paper,
    Checkbox,
    IconButton,
    TextField,
    InputAdornment,
    Typography,
    Skeleton,
    Button,
    Tooltip,
    alpha,
    useTheme,
    Popover,
    Badge,
    ToggleButtonGroup,
    ToggleButton,
} from '@mui/material';
import {
    Search as SearchIcon,
    FileDownload as FileDownloadIcon,
    FilterList as FilterListIcon,
    KeyboardArrowUp as ArrowUpIcon,
    KeyboardArrowDown as ArrowDownIcon,
    KeyboardArrowRight as KeyboardArrowRightIcon,
    UnfoldMore as UnfoldMoreIcon,
    Close as CloseIcon,
    TableRows as TableRowsIcon,
    ViewAgenda as ViewAgendaIcon,
    ViewColumn as ViewColumnIcon,
} from '@mui/icons-material';
import * as XLSX from 'xlsx';

// Custom Global Search Filter Function
const fuzzyFilter: FilterFn<any> = (row, columnId, value) => {
    const itemValue = row.getValue(columnId);
    // Skip null / undefined
    if (itemValue == null) return false;
    // Stringify robustly: arrays and objects become JSON, primitives become strings
    let strValue: string;
    if (typeof itemValue === 'object') {
        try {
            strValue = JSON.stringify(itemValue);
        } catch {
            strValue = String(itemValue);
        }
    } else {
        strValue = String(itemValue);
    }
    return strValue.toLowerCase().includes(String(value).toLowerCase());
};

function Filter({
    column,
    table,
}: {
    column: Column<any, any>;
    table: any;
}) {
    const columnFilterValue = column.getFilterValue();
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);

    return (
        <>
            <IconButton size="small" onClick={handleClick} color={columnFilterValue ? 'primary' : 'default'}>
                <Badge color="primary" variant="dot" invisible={!columnFilterValue}>
                    <FilterListIcon fontSize="inherit" />
                </Badge>
            </IconButton>
            <Popover
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                PaperProps={{
                    sx: {
                        mt: 1,
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                        borderRadius: 2,
                        border: theme => `1px solid ${theme.palette.divider}`
                    }
                }}
            >
                <Box sx={{ p: 2, minWidth: 220 }}>
                    <TextField
                        size="small"
                        autoFocus
                        fullWidth
                        label={`Filter ${typeof column.columnDef.header === 'string' ? column.columnDef.header : ''}`}
                        placeholder="Type to filter..."
                        value={(columnFilterValue ?? '') as string}
                        onChange={e => column.setFilterValue(e.target.value)}
                        variant="outlined"
                        InputProps={{
                            endAdornment: columnFilterValue ? (
                                <InputAdornment position="end">
                                    <IconButton size="small" onClick={() => column.setFilterValue(undefined)}>
                                        <CloseIcon fontSize="inherit" />
                                    </IconButton>
                                </InputAdornment>
                            ) : null,
                            sx: { borderRadius: 2 }
                        }}
                    />
                </Box>
            </Popover>
        </>
    );
}

export interface CustomDataGridProps<TData> {
    columns: ColumnDef<TData, any>[];
    data: TData[];
    loading?: boolean;
    onSelectionChange?: (selectedRowIds: string[]) => void;
    selectedRowIds?: string[];
    isRowSelectable?: (row: TData) => boolean;
    enableRowSelection?: boolean;
    onRowDoubleClick?: (row: TData) => void;
    getRowId?: (row: TData) => string;
    getRowSx?: (row: TData) => any;
    title?: string;
    exportFileName?: string;
    height?: string | number;
    showFooter?: boolean;
    viewMode?: 'grid' | 'card';
    onViewModeChange?: (mode: 'grid' | 'card') => void;
    showToolbar?: boolean;
    renderSubComponent?: (props: { row: any; original: TData }) => React.ReactNode;
    getRowCanExpand?: (row: TData) => boolean;
    enableExpanding?: boolean;
    defaultExpanded?: boolean | 'auto';
    virtualize?: boolean;
    initialColumnVisibility?: Record<string, boolean>;
    toolbarActions?: React.ReactNode;
}

export default function CustomDataGrid<TData>({
    columns: userColumns,
    data,
    loading = false,
    onSelectionChange,
    selectedRowIds,
    isRowSelectable,
    enableRowSelection = true,
    onRowDoubleClick,
    getRowId,
    getRowSx,
    title,
    exportFileName = 'data-export',
    height = '650px',
    showFooter = false,
    viewMode = 'grid',
    onViewModeChange,
    showToolbar = true,
    renderSubComponent,
    getRowCanExpand,
    enableExpanding = false,
    defaultExpanded = false,
    virtualize,
    initialColumnVisibility,
    toolbarActions,
}: CustomDataGridProps<TData>) {
    const theme = useTheme();
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [globalFilter, setGlobalFilter] = useState('');
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [expanded, setExpanded] = useState<ExpandedState>(() => {
        if (defaultExpanded === true || defaultExpanded === 'auto') {
            return true;
        }
        return {};
    });
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(initialColumnVisibility || {});
    const [colMenuAnchor, setColMenuAnchor] = useState<null | HTMLElement>(null);

    // Map selectedRowIds prop to RowSelectionState if provided, otherwise use local rowSelection state
    const activeRowSelection = useMemo<RowSelectionState>(() => {
        if (selectedRowIds !== undefined) {
            const sel: RowSelectionState = {};
            selectedRowIds.forEach(id => {
                sel[id] = true;
            });
            return sel;
        }
        return rowSelection;
    }, [selectedRowIds, rowSelection]);

    // Track selected IDs efficiently
    const selectedIds = useMemo(() => {
        return Object.keys(activeRowSelection).filter(key => activeRowSelection[key]);
    }, [activeRowSelection]);

    // Add Expander & Select Checkbox Columns
    const columns = useMemo<ColumnDef<TData, any>[]>(() => {
        let cols = [...userColumns];

        if (renderSubComponent || enableExpanding) {
            const hasExpander = cols.some(c => c.id === 'expander');
            if (!hasExpander) {
                cols = [
                    {
                        id: 'expander',
                        header: ({ table }) => (
                            <IconButton
                                size="small"
                                onClick={table.getToggleAllRowsExpandedHandler()}
                                sx={{ p: 0.25 }}
                                title={table.getIsAllRowsExpanded() ? 'Collapse All' : 'Expand All'}
                            >
                                {table.getIsAllRowsExpanded() ? (
                                    <ArrowDownIcon fontSize="small" />
                                ) : (
                                    <KeyboardArrowRightIcon fontSize="small" />
                                )}
                            </IconButton>
                        ),
                        cell: ({ row }) => {
                            if (!row.getCanExpand()) return null;
                            const isRowExp = row.getIsExpanded();
                            return (
                                <IconButton
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        row.toggleExpanded();
                                    }}
                                    sx={{
                                        p: 0.25,
                                        width: 24,
                                        height: 24,
                                        color: theme.palette.primary.main,
                                        backgroundColor: isRowExp
                                            ? alpha(theme.palette.primary.main, 0.15)
                                            : alpha(theme.palette.primary.main, 0.08),
                                        '&:hover': {
                                            backgroundColor: alpha(theme.palette.primary.main, 0.2),
                                        },
                                        transition: 'all 0.15s ease-in-out',
                                    }}
                                    title={isRowExp ? 'Collapse' : 'Expand'}
                                >
                                    {isRowExp ? (
                                        <ArrowDownIcon sx={{ fontSize: 16 }} />
                                    ) : (
                                        <KeyboardArrowRightIcon sx={{ fontSize: 16 }} />
                                    )}
                                </IconButton>
                            );
                        },
                        size: 45,
                        enableResizing: false,
                        enableSorting: false,
                        enableHiding: false,
                    },
                    ...cols,
                ];
            }
        }

        if (enableRowSelection) {
            cols = [
                {
                    id: 'select',
                    header: ({ table }) => (
                        <Checkbox
                            checked={table.getIsAllRowsSelected()}
                            indeterminate={table.getIsSomeRowsSelected()}
                            onChange={table.getToggleAllRowsSelectedHandler()}
                            size="small"
                            sx={{ color: 'inherit' }}
                        />
                    ),
                    cell: ({ row }) => (
                        <Checkbox
                            checked={row.getIsSelected()}
                            disabled={!row.getCanSelect()}
                            indeterminate={row.getIsSomeSelected()}
                            onChange={row.getToggleSelectedHandler()}
                            size="small"
                        />
                    ),
                    size: 50,
                    enableResizing: false,
                    enableSorting: false,
                    enableHiding: false,
                },
                ...cols,
            ];
        }

        return cols;
    }, [userColumns, enableRowSelection, renderSubComponent, enableExpanding, theme]);

    const table = useReactTable({
        data,
        columns,
        state: {
            sorting,
            columnFilters,
            globalFilter,
            rowSelection: activeRowSelection,
            expanded,
            columnVisibility,
        },
        getRowId: getRowId as any,
        enableRowSelection: enableRowSelection ? (isRowSelectable ? (row) => isRowSelectable(row.original) : true) : false,
        onRowSelectionChange: (updater) => {
            if (selectedRowIds !== undefined) {
                const nextSelection = typeof updater === 'function' ? updater(activeRowSelection) : updater;
                const nextIds = Object.keys(nextSelection).filter(key => nextSelection[key]);
                onSelectionChange?.(nextIds);
            } else {
                setRowSelection(updater);
            }
        },
        onExpandedChange: setExpanded,
        getRowCanExpand: (row) => {
            if (getRowCanExpand) return getRowCanExpand(row.original);
            if (renderSubComponent) return true;
            return false;
        },
        getExpandedRowModel: getExpandedRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: fuzzyFilter,
        getColumnCanGlobalFilter: (column) => !!column.accessorFn || !!(column as any).accessorKey,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        getFacetedMinMaxValues: getFacetedMinMaxValues(),
        columnResizeMode: 'onChange',
    });

    const prevSelectedIdsRef = useRef<string[]>([]);

    // Notify selection changes (only in uncontrolled mode)
    useEffect(() => {
        if (selectedRowIds === undefined && onSelectionChange) {
            // Compare with previous selection to avoid redundant updates
            const isSame =
                selectedIds.length === prevSelectedIdsRef.current.length &&
                selectedIds.every((id, idx) => id === prevSelectedIdsRef.current[idx]);

            if (!isSame) {
                prevSelectedIdsRef.current = selectedIds;
                onSelectionChange(selectedIds);
            }
        }
    }, [selectedIds, onSelectionChange, selectedRowIds]);

    // Handle Excel Export
    const handleExport = () => {
        const rowsToExport = table.getRowModel().rows.map(row => {
            const original = row.original as any;
            const exportedRow: any = {};
            columns.forEach(col => {
                if (col.id !== 'select' && col.id !== 'expander' && col.id !== 'actions') {
                    const header = typeof col.header === 'string' ? col.header : (col.id || 'Column');
                    let value = '';
                    if (typeof (col as any).accessorFn === 'function') {
                        value = (col as any).accessorFn(original);
                    } else if ((col as any).accessorKey) {
                        value = original[(col as any).accessorKey];
                    }
                    exportedRow[header] = value ?? '';
                }
            });
            return exportedRow;
        });

        const worksheet = XLSX.utils.json_to_sheet(rowsToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
        XLSX.writeFile(workbook, `${exportFileName}.xlsx`);
    };

    // Virtualization setup
    const shouldVirtualize = virtualize !== undefined ? virtualize : !renderSubComponent;
    const tableContainerRef = useRef<HTMLDivElement>(null);
    const { rows } = table.getRowModel();

    const rowVirtualizer = useVirtualizer({
        count: shouldVirtualize ? rows.length : 0,
        getScrollElement: () => tableContainerRef.current,
        estimateSize: () => 30, // Ultra-compact row height
        overscan: 10,
    });

    const { getVirtualItems, getTotalSize } = rowVirtualizer;
    const virtualRows = shouldVirtualize ? getVirtualItems() : [];
    const totalSize = shouldVirtualize ? getTotalSize() : 0;

    const paddingTop = shouldVirtualize && virtualRows.length > 0 ? virtualRows?.[0]?.start || 0 : 0;
    const paddingBottom = shouldVirtualize && virtualRows.length > 0 ? totalSize - (virtualRows?.[virtualRows.length - 1]?.end || 0) : 0;

    const hideableColumns = table.getAllLeafColumns().filter(col => col.id !== 'select' && col.id !== 'expander' && col.id !== 'actions' && col.getCanHide());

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
            {/* Header / Toolbar */}
            {showToolbar && (
            <Box sx={{ p: 0.75, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}>
                {title && (
                    <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: -0.5 }}>
                        {title}
                    </Typography>
                )}

                {/* Spacer to push search and button to the right */}
                <Box sx={{ flexGrow: 1 }} />

                <TextField
                    size="small"
                    placeholder="Search anything..."
                    value={globalFilter ?? ''}
                    onChange={e => setGlobalFilter(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon fontSize="small" color="action" />
                            </InputAdornment>
                        ),
                        sx: {
                            borderRadius: 3,
                            backgroundColor: alpha(theme.palette.background.default, 0.5),
                            '& fieldset': { borderColor: 'transparent' },
                            '&:hover fieldset': { borderColor: alpha(theme.palette.primary.main, 0.2) },
                            height: 36,
                        }
                    }}
                    sx={{ width: { xs: '100%', sm: 260, md: 350 } }}
                />

                {hideableColumns.length > 0 && (
                    <>
                        <Tooltip title="Show/Hide Columns">
                            <IconButton
                                size="small"
                                onClick={e => setColMenuAnchor(e.currentTarget)}
                                sx={{
                                    height: 36,
                                    width: 36,
                                    border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                                    borderRadius: 3,
                                }}
                            >
                                <ViewColumnIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Popover
                            open={Boolean(colMenuAnchor)}
                            anchorEl={colMenuAnchor}
                            onClose={() => setColMenuAnchor(null)}
                            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                            PaperProps={{
                                sx: {
                                    p: 1.5,
                                    maxHeight: 350,
                                    minWidth: 220,
                                    borderRadius: 2,
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                }
                            }}
                        >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, pb: 0.5, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.2)}` }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Toggle Columns</Typography>
                                <Button
                                    size="small"
                                    onClick={() => table.toggleAllColumnsVisible(true)}
                                    sx={{ textTransform: 'none', fontSize: '0.75rem', p: 0, minWidth: 0 }}
                                >
                                    Show All
                                </Button>
                            </Box>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, overflowY: 'auto', maxHeight: 260 }}>
                                {hideableColumns.map(col => {
                                    const headerText = typeof col.columnDef.header === 'string'
                                        ? col.columnDef.header
                                        : (col.id || 'Column');
                                    return (
                                        <Box
                                            key={col.id}
                                            component="label"
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 1,
                                                cursor: 'pointer',
                                                userSelect: 'none',
                                                borderRadius: 1,
                                                px: 0.5,
                                                py: 0.25,
                                                '&:hover': { backgroundColor: alpha(theme.palette.action.hover, 0.08) }
                                            }}
                                        >
                                            <Checkbox
                                                size="small"
                                                checked={col.getIsVisible()}
                                                onChange={col.getToggleVisibilityHandler()}
                                                sx={{ p: 0.25 }}
                                            />
                                            <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>{headerText}</Typography>
                                        </Box>
                                    );
                                })}
                            </Box>
                        </Popover>
                    </>
                )}

                {toolbarActions}

                <Button
                    variant="contained"
                    disableElevation
                    size="small"
                    startIcon={<FileDownloadIcon />}
                    onClick={handleExport}
                    sx={{
                        borderRadius: 3,
                        textTransform: 'none',
                        px: 2.5,
                        height: 36,
                        fontWeight: 600,
                        backgroundColor: theme.palette.primary.main,
                        '&:hover': { backgroundColor: theme.palette.primary.dark }
                    }}
                >
                    Export to Excel
                </Button>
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
            )}

            {/* Table Container */}
            <TableContainer
                ref={tableContainerRef}
                sx={{
                    flexGrow: 1,
                    position: 'relative',
                    overflow: 'auto',
                    overflowAnchor: 'none', // Prevent "shaking" effect during virtualization
                    '&::-webkit-scrollbar': { width: 8, height: 8 },
                    '&::-webkit-scrollbar-thumb': { backgroundColor: alpha(theme.palette.divider, 0.2), borderRadius: 4 },
                }}
            >
                {loading ? (
                    <Box sx={{ p: 2 }}>
                        {[...Array(12)].map((_, i) => (
                            <Skeleton key={i} height={48} sx={{ mb: 0.5, borderRadius: 1, transform: 'none' }} />
                        ))}
                    </Box>
                ) : rows.length === 0 ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 2, p: 4 }}>
                        <Typography color="text.secondary" variant="h6" sx={{ fontWeight: 600 }}>No results found</Typography>
                        <Typography color="text.secondary" variant="body2">Try adjusting your filters or search terms</Typography>
                        {(globalFilter || columnFilters.length > 0) && (
                            <Button
                                variant="text"
                                size="small"
                                onClick={() => { setGlobalFilter(''); setColumnFilters([]); }}
                                sx={{ textTransform: 'none' }}
                            >
                                Clear all filters
                            </Button>
                        )}
                    </Box>
                ) : (
                    <Table stickyHeader sx={{ borderCollapse: 'separate', tableLayout: 'fixed' }}>
                        <TableHead>
                            {table?.getHeaderGroups()?.map(headerGroup => (
                                <TableRow key={headerGroup.id}>
                                    {headerGroup?.headers?.map(header => (
                                        <TableCell
                                            key={header.id}
                                            sx={{
                                                fontWeight: 800,
                                                color: theme.palette.text.secondary,
                                                backgroundColor: alpha(theme.palette.background.paper, 0.95),
                                                width: header.getSize(),
                                                minWidth: header.column.columnDef.minSize,
                                                maxWidth: header.column.columnDef.maxSize,
                                                position: 'sticky',
                                                top: 0,
                                                borderBottom: `1px solid ${alpha(theme.palette.divider, 0.3)}`,
                                                borderRight: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                                                fontSize: '0.75rem',
                                                textTransform: 'uppercase',
                                                letterSpacing: 1,
                                                py: 0.5,
                                                px: 1,
                                                zIndex: 2, // Higher z-index to stay above virtual rows and resizers
                                                '&:last-of-type': {
                                                    borderRight: 'none',
                                                },
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    gap: 1,
                                                }}
                                            >
                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 1,
                                                        cursor: header.column.getCanSort() ? 'pointer' : 'default',
                                                        userSelect: 'none',
                                                        flexGrow: 1,
                                                        overflow: 'hidden',
                                                    }}
                                                    onClick={header.column.getToggleSortingHandler()}
                                                >
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            fontWeight: 800,
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis'
                                                        }}
                                                    >
                                                        {flexRender(header.column.columnDef.header, header.getContext())}
                                                    </Typography>
                                                    {header.column.getCanSort() && (
                                                        <Box sx={{ display: 'flex', flexShrink: 0 }}>
                                                            {{
                                                                asc: <ArrowUpIcon sx={{ fontSize: 16 }} color="primary" />,
                                                                desc: <ArrowDownIcon sx={{ fontSize: 16 }} color="primary" />,
                                                            }[header.column.getIsSorted() as string] ?? <UnfoldMoreIcon sx={{ fontSize: 14, opacity: 0.2 }} />}
                                                        </Box>
                                                    )}
                                                </Box>

                                                {header.column.getCanFilter() && header.id !== 'select' && header.id !== 'expander' && (
                                                    <Filter column={header.column} table={table} />
                                                )}
                                            </Box>

                                            {/* Resizer handle */}
                                            {header.column.getCanResize() && (
                                                <Box
                                                    onMouseDown={header.getResizeHandler()}
                                                    onTouchStart={header.getResizeHandler()}
                                                    sx={{
                                                        position: 'absolute',
                                                        right: 0,
                                                        top: '25%',
                                                        height: '50%',
                                                        width: '4px',
                                                        cursor: 'col-resize',
                                                        userSelect: 'none',
                                                        touchAction: 'none',
                                                        backgroundColor: header.column.getIsResizing() ? theme.palette.primary.main : 'transparent',
                                                        transition: 'background-color 0.2s',
                                                        '&:hover': { backgroundColor: alpha(theme.palette.primary.main, 0.5) },
                                                        borderRadius: 2,
                                                    }}
                                                />
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableHead>
                        <TableBody sx={{ position: 'relative' }}>
                            {shouldVirtualize ? (
                                <>
                                    {paddingTop > 0 && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={columns.length}
                                                sx={{
                                                    height: `${paddingTop}px`,
                                                    padding: 0,
                                                    border: 0,
                                                    pointerEvents: 'none',
                                                    backgroundColor: 'transparent'
                                                }}
                                            />
                                        </TableRow>
                                    )}
                                    {virtualRows.map(virtualRow => {
                                        const row = rows[virtualRow.index];
                                        const isExpanded = row.getIsExpanded();
                                        const isEven = row.index % 2 === 0;
                                        const rowBg = isEven
                                            ? 'transparent'
                                            : alpha(theme.palette.action.hover, theme.palette.mode === 'dark' ? 0.08 : 0.04);

                                        return (
                                            <React.Fragment key={row.id}>
                                                <TableRow
                                                    selected={row.getIsSelected()}
                                                    onDoubleClick={() => onRowDoubleClick?.(row.original)}
                                                    sx={{
                                                        backgroundColor: rowBg,
                                                        transition: 'background-color 0.15s ease-in-out',
                                                        cursor: onRowDoubleClick ? 'pointer' : 'default',
                                                        '&:hover': {
                                                            backgroundColor: alpha(theme.palette.primary.main, 0.05),
                                                        },
                                                        '&.Mui-selected': {
                                                            backgroundColor: alpha(theme.palette.primary.main, 0.08),
                                                            '&:hover': {
                                                                backgroundColor: alpha(theme.palette.primary.main, 0.12),
                                                            },
                                                        },
                                                        // Spread custom row styles last for maximum priority
                                                        ...(getRowSx ? getRowSx(row.original) : {}),
                                                    }}
                                                >
                                                    {row.getVisibleCells().map(cell => (
                                                        <TableCell
                                                            key={cell.id}
                                                            sx={{
                                                                py: 0.25,
                                                                px: 1,
                                                                color: 'inherit',
                                                                fontWeight: 'inherit',
                                                                borderBottom: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                                                                borderRight: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
                                                                whiteSpace: 'nowrap',
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis',
                                                                '&:last-of-type': {
                                                                    borderRight: 'none',
                                                                },
                                                            }}
                                                        >
                                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                                {isExpanded && renderSubComponent && (
                                                    <TableRow
                                                        key={`${row.id}-expanded`}
                                                        sx={{
                                                            backgroundColor: alpha(theme.palette.primary.main, 0.02),
                                                        }}
                                                    >
                                                        <TableCell
                                                            colSpan={columns.length}
                                                            sx={{
                                                                p: 0,
                                                                borderBottom: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                                                            }}
                                                        >
                                                            {renderSubComponent({ row, original: row.original })}
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </React.Fragment>
                                        );
                                    })}
                                    {paddingBottom > 0 && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={columns.length}
                                                sx={{
                                                    height: `${paddingBottom}px`,
                                                    padding: 0,
                                                    border: 0,
                                                    pointerEvents: 'none',
                                                    backgroundColor: 'transparent'
                                                }}
                                            />
                                        </TableRow>
                                    )}
                                </>
                            ) : (
                                rows.map(row => {
                                    const isExpanded = row.getIsExpanded();
                                    const isEven = row.index % 2 === 0;
                                    const rowBg = isEven
                                        ? 'transparent'
                                        : alpha(theme.palette.action.hover, theme.palette.mode === 'dark' ? 0.08 : 0.04);

                                    return (
                                        <React.Fragment key={row.id}>
                                            <TableRow
                                                selected={row.getIsSelected()}
                                                onDoubleClick={() => onRowDoubleClick?.(row.original)}
                                                sx={{
                                                    backgroundColor: rowBg,
                                                    transition: 'background-color 0.15s ease-in-out',
                                                    cursor: onRowDoubleClick ? 'pointer' : 'default',
                                                    '&:hover': {
                                                        backgroundColor: alpha(theme.palette.primary.main, 0.05),
                                                    },
                                                    '&.Mui-selected': {
                                                        backgroundColor: alpha(theme.palette.primary.main, 0.08),
                                                        '&:hover': {
                                                            backgroundColor: alpha(theme.palette.primary.main, 0.12),
                                                        },
                                                    },
                                                    // Spread custom row styles last for maximum priority
                                                    ...(getRowSx ? getRowSx(row.original) : {}),
                                                }}
                                            >
                                                {row.getVisibleCells().map(cell => (
                                                    <TableCell
                                                        key={cell.id}
                                                        sx={{
                                                            py: 0.25,
                                                            px: 1,
                                                            color: 'inherit',
                                                            fontWeight: 'inherit',
                                                            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                                                            borderRight: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            '&:last-of-type': {
                                                                borderRight: 'none',
                                                            },
                                                        }}
                                                    >
                                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                            {isExpanded && renderSubComponent && (
                                                <TableRow
                                                    key={`${row.id}-expanded`}
                                                    sx={{
                                                        backgroundColor: alpha(theme.palette.primary.main, 0.02),
                                                    }}
                                                >
                                                    <TableCell
                                                        colSpan={columns.length}
                                                        sx={{
                                                            p: 0,
                                                            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                                                        }}
                                                    >
                                                        {renderSubComponent({ row, original: row.original })}
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </React.Fragment>
                                    );
                                })
                            )}
                        </TableBody>
                        {showFooter && (
                            <TableFooter sx={{ position: 'sticky', bottom: 0, zIndex: 3, backgroundColor: theme.palette.background.paper }}>
                                {table.getFooterGroups().map(footerGroup => (
                                    <TableRow key={footerGroup.id}>
                                        {footerGroup.headers.map(header => (
                                            <TableCell
                                                key={header.id}
                                                sx={{
                                                    py: 1,
                                                    px: 1,
                                                    fontWeight: 700,
                                                    color: theme.palette.primary.main,
                                                    backgroundColor: alpha(theme.palette.background.paper, 0.98),
                                                    borderTop: `2px solid ${alpha(theme.palette.divider, 0.2)}`,
                                                    borderRight: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
                                                    fontSize: '0.85rem',
                                                    '&:last-of-type': {
                                                        borderRight: 'none',
                                                    },
                                                }}
                                            >
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                        header.column.columnDef.footer,
                                                        header.getContext()
                                                    )}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableFooter>
                        )}
                    </Table>
                )}
            </TableContainer>
        </Paper>
    );
}
