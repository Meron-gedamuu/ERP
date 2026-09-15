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
    Edit as EditIcon,
    Business as BusinessIcon,
} from '@mui/icons-material';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useDebounce } from 'use-debounce';
import * as XLSX from 'xlsx';

export interface ConsigneeCardViewProps {
    data: any[];
    loading?: boolean;
    onConsigneeClick?: (consignee: any) => void;
    onConsigneeEdit?: (consignee: any) => void;
    height?: string | number;
    exportFileName?: string;
    viewMode?: 'grid' | 'card';
    onViewModeChange?: (mode: 'grid' | 'card') => void;
    type?: 6 | 7 | 8 | 9;
}

interface ConsigneeCardProps {
    consignee: any;
    onClick: (consignee: any) => void;
    onOpenMenu: (event: React.MouseEvent<HTMLElement>, consignee: any) => void;
}

// Individual card component with zero border-radius, left-border status color, and DataGrid typography
const ConsigneeCard = React.memo(function ConsigneeCard({
    consignee,
    onClick,
    onOpenMenu,
}: ConsigneeCardProps) {
    const theme = useTheme();
    const orgCode = consignee?.OrganizationCode || '';
    const tradeName = consignee?.tradeName || '';
    const tin = consignee?.TIN || '';
    const taxType = consignee?.taxTypeDesc || '';
    const stateDesc = consignee?.objectStateDefnDesc || '';
    
    // Extract phone number
    const phone = useMemo(() => {
        if (consignee?.PhoneNumber) return consignee.PhoneNumber;
        const phoneObj = consignee?.address?.find((ad: any) => ad?.preference === 'PREFE000000442');
        return phoneObj?.value || '';
    }, [consignee]);

    // Left border accent color
    const leftAccentColor = useMemo(() => {
        if (consignee?.color) return consignee.color.toLowerCase();
        const upper = stateDesc.toUpperCase();
        if (upper === 'APPROVED' || upper === 'ACTIVE') return theme.palette.success.main;
        if (upper === 'VOID' || upper === 'INACTIVE') return theme.palette.error.main;
        return theme.palette.primary.main;
    }, [consignee, stateDesc, theme]);

    const detailFields = useMemo(() => {
        const fields: Array<{ label: string; value: string }> = [];
        if (tin) fields.push({ label: 'TIN NUMBER', value: tin });
        if (taxType) fields.push({ label: 'TAX', value: taxType });
        if (phone) fields.push({ label: 'PHONE NUMBER', value: phone });
        if (stateDesc) fields.push({ label: 'STATE', value: stateDesc });
        return fields;
    }, [tin, taxType, phone, stateDesc]);

    return (
        <Paper
            elevation={1}
            onClick={() => onClick(consignee)}
            sx={{
                p: 1.5,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderRadius: 0,
                border: `1px solid ${alpha(theme.palette.divider, 0.12)}`,
                borderLeft: `4px solid ${leftAccentColor}`,
                backgroundColor: theme.palette.background.paper,
                cursor: 'pointer',
                transition: 'all 0.15s ease-in-out',
                boxShadow: `0 2px 8px ${alpha(theme.palette.common.black, 0.04)}`,
                '&:hover': {
                    boxShadow: `0 6px 16px ${alpha(theme.palette.common.black, 0.08)}`,
                    borderColor: alpha(theme.palette.primary.main, 0.3),
                    borderLeft: `4px solid ${leftAccentColor}`,
                    transform: 'translateY(-1px)',
                },
            }}
        >
            {/* Header: Code + State chip + Context Menu */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, gap: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                    <BusinessIcon sx={{ fontSize: 18, color: theme.palette.text.secondary }} />
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: 700,
                            fontFamily: 'inherit',
                            fontSize: '0.875rem',
                            color: 'text.primary',
                            letterSpacing: '0.2px',
                        }}
                    >
                        {orgCode}
                    </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                    {stateDesc && (
                        <Chip
                            label={stateDesc}
                            size="small"
                            sx={{
                                height: 22,
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                borderRadius: 0,
                                backgroundColor: alpha(leftAccentColor, 0.1),
                                color: leftAccentColor,
                                border: `1px solid ${alpha(leftAccentColor, 0.25)}`,
                            }}
                        />
                    )}
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            onOpenMenu(e, consignee);
                        }}
                        sx={{ p: 0.5, color: 'text.secondary' }}
                    >
                        <MoreVertIcon fontSize="small" />
                    </IconButton>
                </Box>
            </Box>

            {/* Subtitle / Trade Name */}
            <Typography
                variant="body2"
                noWrap
                title={tradeName}
                sx={{
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    color: 'text.primary',
                    mb: 1.5,
                }}
            >
                {tradeName || '—'}
            </Typography>

            {/* Key-Value Details */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, flexGrow: 1 }}>
                {detailFields.map((field) => (
                    <Box
                        key={field.label}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            minHeight: 22,
                            gap: 1,
                        }}
                    >
                        <Typography
                            variant="caption"
                            sx={{
                                color: 'text.secondary',
                                fontWeight: 700,
                                fontSize: '0.725rem',
                                letterSpacing: '0.3px',
                                textTransform: 'uppercase',
                                flexShrink: 0,
                            }}
                        >
                            {field.label}
                        </Typography>
                        <Typography
                            variant="body2"
                            noWrap
                            title={field.value}
                            sx={{
                                fontWeight: 500,
                                fontSize: '0.825rem',
                                color: 'text.primary',
                                textAlign: 'right',
                            }}
                        >
                            {field.value}
                        </Typography>
                    </Box>
                ))}
            </Box>
        </Paper>
    );
});

export default function ConsigneeCardView({
    data = [],
    loading = false,
    onConsigneeClick,
    onConsigneeEdit,
    height = 'calc(100vh - 130px)',
    exportFileName,
    viewMode = 'card',
    onViewModeChange,
    type = 6,
}: ConsigneeCardViewProps) {
    const theme = useTheme();
    const isLg = useMediaQuery(theme.breakpoints.up('md'));
    const isSm = useMediaQuery(theme.breakpoints.up('sm'));
    const cardColumns = isLg ? 3 : isSm ? 2 : 1;

    const defaultExportName = useMemo(() => {
        if (exportFileName) return exportFileName;
        return type === 6 ? 'customers' : type === 7 ? 'suppliers' : 'tenants';
    }, [exportFileName, type]);

    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch] = useDebounce(searchQuery, 250);

    // Context menu state
    const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
    const [activeConsignee, setActiveConsignee] = useState<any>(null);

    const handleOpenMenu = useCallback((event: React.MouseEvent<HTMLElement>, consignee: any) => {
        setMenuAnchorEl(event.currentTarget);
        setActiveConsignee(consignee);
    }, []);

    const handleCloseMenu = useCallback(() => {
        setMenuAnchorEl(null);
        setActiveConsignee(null);
    }, []);

    // Filter data client-side based on debounced search
    const filteredData = useMemo(() => {
        if (!debouncedSearch.trim()) return data;
        const q = debouncedSearch.toLowerCase().trim();
        return data.filter((item: any) => {
            const code = String(item?.OrganizationCode || '').toLowerCase();
            const name = String(item?.tradeName || '').toLowerCase();
            const tin = String(item?.TIN || '').toLowerCase();
            const tax = String(item?.taxTypeDesc || '').toLowerCase();
            const state = String(item?.objectStateDefnDesc || '').toLowerCase();
            const phone = item?.PhoneNumber || item?.address?.find((ad: any) => ad?.preference === 'PREFE000000442')?.value || '';
            const phoneStr = String(phone).toLowerCase();

            return (
                code.includes(q) ||
                name.includes(q) ||
                tin.includes(q) ||
                tax.includes(q) ||
                state.includes(q) ||
                phoneStr.includes(q)
            );
        });
    }, [data, debouncedSearch]);

    // Handle export to Excel
    const handleExport = useCallback(() => {
        if (!filteredData.length) return;
        const rowsToExport = filteredData.map((item) => {
            const phone = item?.PhoneNumber || item?.address?.find((ad: any) => ad?.preference === 'PREFE000000442')?.value || '';
            return {
                Code: item.OrganizationCode || '',
                'Trade Name': item.tradeName || '',
                TIN: item.TIN || '',
                Tax: item.taxTypeDesc || '',
                'Phone Number': phone,
                State: item.objectStateDefnDesc || '',
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(rowsToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Consignees');
        XLSX.writeFile(workbook, `${defaultExportName}.xlsx`);
    }, [filteredData, defaultExportName]);

    // Card Row Virtualization via @tanstack/react-virtual
    const cardRowCount = Math.ceil(filteredData.length / cardColumns);
    const parentRef = useRef<HTMLDivElement>(null);
    const virtualizer = useVirtualizer({
        count: cardRowCount,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 180,
        overscan: 4,
        getItemKey: (index) => index,
    });

    const handleCardClick = useCallback((consignee: any) => {
        if (onConsigneeClick) {
            onConsigneeClick(consignee);
        } else if (onConsigneeEdit) {
            onConsigneeEdit(consignee);
        }
    }, [onConsigneeClick, onConsigneeEdit]);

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
            {/* Header & Right-Aligned Toolbar */}
            <Box
                sx={{
                    p: 1,
                    px: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    flexWrap: 'wrap',
                    gap: 1.5,
                    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                }}
            >
                <TextField
                    size="small"
                    placeholder={`Search ${type === 6 ? 'customers' : type === 7 ? 'suppliers' : 'consignees'}...`}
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
                            borderRadius: 0,
                            backgroundColor: alpha(theme.palette.background.default, 0.5),
                            height: 34,
                        },
                    }}
                    sx={{
                        width: { xs: '100%', sm: 260, md: 320 },
                    }}
                />

                <Button
                    variant="outlined"
                    color="inherit"
                    size="small"
                    startIcon={<FileDownloadIcon fontSize="small" />}
                    onClick={handleExport}
                    disabled={filteredData.length === 0}
                    sx={{
                        borderRadius: 0,
                        textTransform: 'none',
                        px: 2,
                        height: 34,
                        fontWeight: 600,
                        borderColor: alpha(theme.palette.divider, 0.3),
                    }}
                >
                    Export
                </Button>

                {onViewModeChange && (
                    <ToggleButtonGroup
                        size="small"
                        value={viewMode}
                        exclusive
                        onChange={(_, val) => val && onViewModeChange(val)}
                        sx={{ height: 34 }}
                    >
                        <ToggleButton value="grid" aria-label="Grid View" sx={{ px: 1, borderRadius: 0 }}>
                            <Tooltip title="Grid View">
                                <TableRowsIcon fontSize="small" />
                            </Tooltip>
                        </ToggleButton>
                        <ToggleButton value="card" aria-label="Card View" sx={{ px: 1, borderRadius: 0 }}>
                            <Tooltip title="Card View">
                                <ViewAgendaIcon fontSize="small" />
                            </Tooltip>
                        </ToggleButton>
                    </ToggleButtonGroup>
                )}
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
                        borderRadius: 0,
                    },
                }}
            >
                {loading ? (
                    <Grid container spacing={1.5}>
                        {[...Array(6)].map((_, i) => (
                            <Grid item xs={12} sm={6} md={4} key={i}>
                                <Skeleton
                                    variant="rectangular"
                                    height={180}
                                    sx={{ borderRadius: 0, backgroundColor: alpha(theme.palette.text.primary, 0.06) }}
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
                            height: 300,
                            gap: 1.5,
                            color: 'text.secondary',
                        }}
                    >
                        <BusinessIcon sx={{ fontSize: 48, opacity: 0.3 }} />
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            No consignees found
                        </Typography>
                        {debouncedSearch && (
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>
                                No results matching &quot;{debouncedSearch}&quot;
                            </Typography>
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
                                    key={virtualRow.key}
                                    data-index={virtualRow.index}
                                    ref={virtualizer.measureElement}
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        transform: `translateY(${virtualRow.start}px)`,
                                        paddingBottom: 12,
                                    }}
                                >
                                    <Grid container spacing={1.5}>
                                        {rowItems.map((consignee: any) => {
                                            const key = consignee?.OrganizationCode || Math.random();
                                            return (
                                                <Grid item xs={12} sm={cardColumns === 1 ? 12 : 6} md={12 / cardColumns} key={key}>
                                                    <ConsigneeCard
                                                        consignee={consignee}
                                                        onClick={handleCardClick}
                                                        onOpenMenu={handleOpenMenu}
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
                anchorEl={menuAnchorEl}
                open={Boolean(menuAnchorEl)}
                onClose={handleCloseMenu}
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: 0,
                            boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.15)}`,
                            minWidth: 150,
                        },
                    },
                }}
            >
                <MenuItem
                    onClick={() => {
                        const target = activeConsignee;
                        handleCloseMenu();
                        if (target && onConsigneeEdit) {
                            onConsigneeEdit(target);
                        }
                    }}
                    sx={{ gap: 1.5, py: 1, fontSize: '0.85rem' }}
                >
                    <EditIcon fontSize="small" color="primary" />
                    Edit
                </MenuItem>
            </Menu>
        </Paper>
    );
}
