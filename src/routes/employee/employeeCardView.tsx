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
    Edit as EditIcon,
    Fingerprint as FingerprintIcon,
    LockReset as LockResetIcon,
    Visibility as VisibilityIcon,
    Person as PersonIcon,
    CheckCircleOutline as ActiveIcon,
    HighlightOff as InactiveIcon,
} from '@mui/icons-material';
import { useVirtualizer } from '@tanstack/react-virtual';
import { useDebounce } from 'use-debounce';
import * as XLSX from 'xlsx';

export interface EmployeeCardViewProps {
    data: any[];
    loading?: boolean;
    selectedRowIds?: string[];
    onSelectionChange?: (selectedIds: string[]) => void;
    onEmployeeClick?: (employee: any) => void;
    onEmployeeEdit?: (employee: any) => void;
    onAssignBioId?: (employee: any) => void;
    onResetPassword?: (employee: any) => void;
    onToggleActiveStatus?: (employeeIds: string[], isActive: boolean) => void;
    height?: string | number;
    exportFileName?: string;
    viewMode?: 'grid' | 'card';
    onViewModeChange?: (mode: 'grid' | 'card') => void;
}

interface EmployeeCardProps {
    employee: any;
    isSelected: boolean;
    onToggleSelect: (id: string, e: React.MouseEvent) => void;
    onClick: (employee: any) => void;
    onOpenMenu: (event: React.MouseEvent<HTMLElement>, employee: any) => void;
}

// Individual employee card with zero border-radius, left-border status color, and DataGrid typography
const EmployeeCard = React.memo(function EmployeeCard({
    employee,
    isSelected,
    onToggleSelect,
    onClick,
    onOpenMenu,
}: EmployeeCardProps) {
    const theme = useTheme();
    const personCode = employee?.personcode || '';
    const isActive = employee?.isActive ?? true;

    // Full name
    const fullName = useMemo(() => {
        const title = employee?.titleDescription ? `${employee.titleDescription} ` : '';
        const parts = [employee?.firstName, employee?.middleName, employee?.lastName].filter(Boolean);
        return `${title}${parts.join(' ')}`.trim() || '—';
    }, [employee]);

    // Department description
    const department = useMemo(() => {
        return employee?.department?.description || '';
    }, [employee]);

    // Branch descriptions
    const branches = useMemo(() => {
        return employee?.organizationunitdefinition?.map((org: any) => org?.branchdesc)?.filter(Boolean)?.join(', ') || '';
    }, [employee]);

    // Biometric ID
    const bioId = useMemo(() => {
        const bio = employee?.identification?.find((id: any) => id?.typeDescription === 'Biometric Id');
        return bio?.idNumber || '';
    }, [employee]);

    // State descriptions
    const stateDesc = useMemo(() => {
        return employee?.objectStateDefinition?.map((s: any) => s?.description)?.filter(Boolean)?.join(', ') || '';
    }, [employee]);

    // Left border accent color: green for active, red for inactive
    const leftAccentColor = isActive ? theme.palette.success.main : theme.palette.error.main;

    const detailFields = useMemo(() => {
        const fields: Array<{ label: string; value: string }> = [];
        if (department) fields.push({ label: 'DEPARTMENT', value: department });
        if (branches) fields.push({ label: 'BRANCH', value: branches });
        if (bioId) fields.push({ label: 'BIO ID', value: bioId });
        if (stateDesc) fields.push({ label: 'STATE', value: stateDesc });
        if (employee?.genderdesc) fields.push({ label: 'GENDER', value: employee.genderdesc });
        return fields;
    }, [department, branches, bioId, stateDesc, employee]);

    return (
        <Paper
            elevation={1}
            onClick={() => onClick(employee)}
            sx={{
                p: 1.5,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderRadius: 0,
                border: `1px solid ${isSelected ? theme.palette.primary.main : alpha(theme.palette.divider, 0.12)}`,
                borderLeft: `4px solid ${leftAccentColor}`,
                backgroundColor: isSelected
                    ? alpha(theme.palette.primary.main, 0.04)
                    : theme.palette.background.paper,
                cursor: 'pointer',
                transition: 'all 0.15s ease-in-out',
                boxShadow: isSelected
                    ? `0 0 0 1px ${theme.palette.primary.main}, 0 4px 12px ${alpha(theme.palette.primary.main, 0.1)}`
                    : `0 2px 8px ${alpha(theme.palette.common.black, 0.04)}`,
                '&:hover': {
                    boxShadow: `0 6px 16px ${alpha(theme.palette.common.black, 0.08)}`,
                    borderColor: alpha(theme.palette.primary.main, 0.4),
                    borderLeft: `4px solid ${leftAccentColor}`,
                    transform: 'translateY(-1px)',
                },
            }}
        >
            {/* Header: Checkbox + PersonCode + Active Chip + 3-dot Menu */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, gap: 0.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0 }}>
                    <Checkbox
                        size="small"
                        checked={isSelected}
                        onClick={(e) => onToggleSelect(personCode, e)}
                        sx={{ p: 0.25 }}
                    />
                    <PersonIcon sx={{ fontSize: 18, color: theme.palette.text.secondary }} />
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
                        {personCode}
                    </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
                    <Chip
                        label={isActive ? 'Active' : 'Inactive'}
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
                    <IconButton
                        size="small"
                        onClick={(e) => {
                            e.stopPropagation();
                            onOpenMenu(e, employee);
                        }}
                        sx={{ p: 0.5, color: 'text.secondary' }}
                    >
                        <MoreVertIcon fontSize="small" />
                    </IconButton>
                </Box>
            </Box>

            {/* Subtitle: Full Name */}
            <Typography
                variant="body2"
                noWrap
                title={fullName}
                sx={{
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    color: 'text.primary',
                    mb: 1.5,
                }}
            >
                {fullName}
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

export default function EmployeeCardView({
    data = [],
    loading = false,
    selectedRowIds = [],
    onSelectionChange,
    onEmployeeClick,
    onEmployeeEdit,
    onAssignBioId,
    onResetPassword,
    onToggleActiveStatus,
    height = 'calc(100vh - 130px)',
    exportFileName = 'employees',
    viewMode = 'card',
    onViewModeChange,
}: EmployeeCardViewProps) {
    const theme = useTheme();
    const isLg = useMediaQuery(theme.breakpoints.up('md'));
    const isSm = useMediaQuery(theme.breakpoints.up('sm'));
    const cardColumns = isLg ? 3 : isSm ? 2 : 1;

    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch] = useDebounce(searchQuery, 250);

    // Context menu state
    const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
    const [activeEmployee, setActiveEmployee] = useState<any>(null);

    const handleOpenMenu = useCallback((event: React.MouseEvent<HTMLElement>, employee: any) => {
        setMenuAnchorEl(event.currentTarget);
        setActiveEmployee(employee);
    }, []);

    const handleCloseMenu = useCallback(() => {
        setMenuAnchorEl(null);
        setActiveEmployee(null);
    }, []);

    // Filter data client-side based on debounced search
    const filteredData = useMemo(() => {
        if (!debouncedSearch.trim()) return data;
        const q = debouncedSearch.toLowerCase().trim();
        return data.filter((item: any) => {
            const code = String(item?.personcode || '').toLowerCase();
            const first = String(item?.firstName || '').toLowerCase();
            const middle = String(item?.middleName || '').toLowerCase();
            const last = String(item?.lastName || '').toLowerCase();
            const dept = String(item?.department?.description || '').toLowerCase();
            const branch = String(item?.organizationunitdefinition?.map((org: any) => org?.branchdesc)?.join(' ') || '').toLowerCase();
            const bio = item?.identification?.find((id: any) => id?.typeDescription === 'Biometric Id')?.idNumber || '';
            const bioStr = String(bio).toLowerCase();

            return (
                code.includes(q) ||
                first.includes(q) ||
                middle.includes(q) ||
                last.includes(q) ||
                dept.includes(q) ||
                branch.includes(q) ||
                bioStr.includes(q)
            );
        });
    }, [data, debouncedSearch]);

    // Selection management
    const selectedSet = useMemo(() => new Set(selectedRowIds), [selectedRowIds]);
    const isAllSelected = useMemo(() => {
        if (filteredData.length === 0) return false;
        return filteredData.every((item) => selectedSet.has(item.personcode));
    }, [filteredData, selectedSet]);

    const isSomeSelected = useMemo(() => {
        if (filteredData.length === 0) return false;
        const count = filteredData.filter((item) => selectedSet.has(item.personcode)).length;
        return count > 0 && count < filteredData.length;
    }, [filteredData, selectedSet]);

    const handleToggleSelectAll = useCallback(() => {
        if (!onSelectionChange) return;
        if (isAllSelected) {
            const currentIds = new Set(filteredData.map((item) => item.personcode));
            const newSelected = selectedRowIds.filter((id) => !currentIds.has(id));
            onSelectionChange(newSelected);
        } else {
            const allIds = Array.from(new Set([...selectedRowIds, ...filteredData.map((item) => item.personcode)]));
            onSelectionChange(allIds);
        }
    }, [filteredData, isAllSelected, onSelectionChange, selectedRowIds]);

    const handleToggleSelect = useCallback(
        (id: string, e: React.MouseEvent) => {
            e.stopPropagation();
            if (!onSelectionChange) return;
            if (selectedSet.has(id)) {
                onSelectionChange(selectedRowIds.filter((item) => item !== id));
            } else {
                onSelectionChange([...selectedRowIds, id]);
            }
        },
        [onSelectionChange, selectedRowIds, selectedSet]
    );

    // Handle export to Excel
    const handleExport = useCallback(() => {
        if (!filteredData.length) return;
        const rowsToExport = filteredData.map((item) => {
            const bio = item?.identification?.find((id: any) => id?.typeDescription === 'Biometric Id')?.idNumber || '';
            const branchesStr = item?.organizationunitdefinition?.map((org: any) => org?.branchdesc)?.filter(Boolean)?.join(', ') || '';
            const stateStr = item?.objectStateDefinition?.map((s: any) => s?.description)?.filter(Boolean)?.join(', ') || '';
            return {
                Code: item.personcode || '',
                Title: item.titleDescription || '',
                'First Name': item.firstName || '',
                'Middle Name': item.middleName || '',
                'Last Name': item.lastName || '',
                Gender: item.genderdesc || '',
                'Is Active': item.isActive ? 'Active' : 'Inactive',
                Department: item?.department?.description || '',
                Branch: branchesStr,
                State: stateStr,
                'Bio ID': bio,
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(rowsToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Employees');
        XLSX.writeFile(workbook, `${exportFileName}.xlsx`);
    }, [filteredData, exportFileName]);

    // Multi-column Virtualization
    const cardRowCount = Math.ceil(filteredData.length / cardColumns);
    const parentRef = useRef<HTMLDivElement>(null);
    const virtualizer = useVirtualizer({
        count: cardRowCount,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 180,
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
                {/* Left: Select All Checkbox & Count */}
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
                        placeholder="Search employees..."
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
                        <PersonIcon sx={{ fontSize: 48, opacity: 0.3 }} />
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                            No employees found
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
                                        {rowItems.map((employee: any) => {
                                            const key = employee?.personcode || Math.random();
                                            const isSelected = selectedSet.has(employee?.personcode);
                                            return (
                                                <Grid item xs={12} sm={cardColumns === 1 ? 12 : 6} md={12 / cardColumns} key={key}>
                                                    <EmployeeCard
                                                        employee={employee}
                                                        isSelected={isSelected}
                                                        onToggleSelect={handleToggleSelect}
                                                        onClick={(emp) => onEmployeeClick && onEmployeeClick(emp)}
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
                            minWidth: 170,
                        },
                    },
                }}
            >
                <MenuItem
                    onClick={() => {
                        const target = activeEmployee;
                        handleCloseMenu();
                        if (target && onEmployeeClick) {
                            onEmployeeClick(target);
                        }
                    }}
                    sx={{ gap: 1.5, py: 1, fontSize: '0.85rem' }}
                >
                    <VisibilityIcon fontSize="small" color="primary" />
                    View Details
                </MenuItem>

                <MenuItem
                    onClick={() => {
                        const target = activeEmployee;
                        handleCloseMenu();
                        if (target && onEmployeeEdit) {
                            onEmployeeEdit(target);
                        }
                    }}
                    sx={{ gap: 1.5, py: 1, fontSize: '0.85rem' }}
                >
                    <EditIcon fontSize="small" color="primary" />
                    Edit
                </MenuItem>

                <MenuItem
                    onClick={() => {
                        const target = activeEmployee;
                        handleCloseMenu();
                        if (target && onAssignBioId) {
                            onAssignBioId(target);
                        }
                    }}
                    sx={{ gap: 1.5, py: 1, fontSize: '0.85rem' }}
                >
                    <FingerprintIcon fontSize="small" color="primary" />
                    Assign Bio ID
                </MenuItem>

                <MenuItem
                    disabled={!activeEmployee?.usercode}
                    onClick={() => {
                        const target = activeEmployee;
                        handleCloseMenu();
                        if (target && onResetPassword) {
                            onResetPassword(target);
                        }
                    }}
                    sx={{ gap: 1.5, py: 1, fontSize: '0.85rem' }}
                >
                    <LockResetIcon fontSize="small" color="primary" />
                    Reset Password
                </MenuItem>

                {onToggleActiveStatus && (
                    <MenuItem
                        onClick={() => {
                            const target = activeEmployee;
                            handleCloseMenu();
                            if (target?.personcode) {
                                onToggleActiveStatus([target.personcode], !target.isActive);
                            }
                        }}
                        sx={{ gap: 1.5, py: 1, fontSize: '0.85rem' }}
                    >
                        {activeEmployee?.isActive ? (
                            <>
                                <InactiveIcon fontSize="small" color="error" />
                                Mark as Inactive
                            </>
                        ) : (
                            <>
                                <ActiveIcon fontSize="small" color="success" />
                                Mark as Active
                            </>
                        )}
                    </MenuItem>
                )}
            </Menu>
        </Paper>
    );
}
