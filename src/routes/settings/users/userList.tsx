import {
    alpha,
    Avatar,
    Box,
    Button,
    Checkbox,
    Chip,
    CircularProgress,
    InputAdornment,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Typography,
    useTheme,
} from '@mui/material';
import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import getUsersOnly from '../../../api/User/getUsersOnly';
import employeeBulkUpdate from '../../../api/User/employeeBulkUpdate';
import toast from 'react-hot-toast';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import SearchIcon from '@mui/icons-material/Search';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined';
import CloseIcon from '@mui/icons-material/Close';

// ── Types ─────────────────────────────────────────────────────────────────────
interface User {
    id: string;
    code: string;
    isActive: boolean;
    person: string;
    userName: string;
    firstName: string;
    lastName: string | null;
    middleName: string | null;
    roleDescription: string;
}

type SortDirection = 'asc' | 'desc' | 'default';
type SortableColumn = 'fullName' | 'userName' | 'roleDescription' | 'isActive';

// ── Helpers ───────────────────────────────────────────────────────────────────
function getFullName(user: User): string {
    return [user.firstName, user.middleName, user.lastName]
        .filter(Boolean)
        .join(' ');
}

function getInitials(user: User): string {
    const first = user.firstName?.[0] ?? '';
    const last = user.lastName?.[0] ?? '';
    return (first + last).toUpperCase() || '?';
}

function getSortValue(user: User, col: SortableColumn): string | number {
    switch (col) {
        case 'fullName': return getFullName(user).toLowerCase();
        case 'userName': return user.userName?.toLowerCase() ?? '';
        case 'roleDescription': return user.roleDescription?.toLowerCase() ?? '';
        case 'isActive': return user.isActive ? 0 : 1;
        default: return '';
    }
}

function nextDirection(current: SortDirection): SortDirection {
    if (current === 'default') return 'asc';
    if (current === 'asc') return 'desc';
    return 'default';
}

// ── Column definitions ────────────────────────────────────────────────────────
const columns: { id: SortableColumn; label: string; minWidth: number }[] = [
    { id: 'fullName', label: 'Full Name', minWidth: 200 },
    { id: 'userName', label: 'Username', minWidth: 130 },
    { id: 'roleDescription', label: 'Role', minWidth: 130 },
    { id: 'isActive', label: 'Status', minWidth: 100 },
];

// ── Avatar colour palette ─────────────────────────────────────────────────────
const avatarColors = [
    '#2e7d32', '#1565c0', '#6a1b9a', '#ad1457',
    '#e65100', '#00695c', '#0277bd', '#4527a0',
];

// ── Sort icon sub-component ───────────────────────────────────────────────────
function SortIcon({ direction }: { direction: SortDirection }) {
    const theme = useTheme();
    const active = direction !== 'default';
    const color = active ? theme.palette.primary.main : theme.palette.text.disabled;

    if (direction === 'asc') return <ArrowUpwardIcon sx={{ fontSize: 14, color, ml: 0.5 }} />;
    if (direction === 'desc') return <ArrowDownwardIcon sx={{ fontSize: 14, color, ml: 0.5 }} />;
    return <UnfoldMoreIcon sx={{ fontSize: 14, color, ml: 0.5, opacity: 0.45 }} />;
}

// ── Status dot ────────────────────────────────────────────────────────────────
function StatusBadge({ isActive }: { isActive: boolean }) {
    const theme = useTheme();
    return (
        <Box
            sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.6,
                px: 1,
                py: 0.3,
                borderRadius: '20px',
                bgcolor: isActive
                    ? alpha('#2e7d32', 0.1)
                    : alpha(theme.palette.text.disabled, 0.1),
            }}
        >
            <Box
                sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    bgcolor: isActive ? '#2e7d32' : 'text.disabled',
                    flexShrink: 0,
                }}
            />
            <Typography
                variant="caption"
                fontWeight={600}
                sx={{ color: isActive ? '#2e7d32' : 'text.disabled', lineHeight: 1 }}
            >
                {isActive ? 'Active' : 'Inactive'}
            </Typography>
        </Box>
    );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function UserList() {
    const theme = useTheme();
    const queryClient = useQueryClient();

    // ── Query ─────────────────────────────────────────────────────────────────
    const { data: users, isLoading, isError, error } = useQuery<User[]>({
        queryKey: ['users'],
        queryFn: () => getUsersOnly(),
    });

    // ── Search & sort state ───────────────────────────────────────────────────
    const [search, setSearch] = useState('');
    const [sortCol, setSortCol] = useState<SortableColumn>('fullName');
    const [sortDir, setSortDir] = useState<SortDirection>('default');

    // ── Selection state (Set of person codes) ────────────────────────────────
    const [selected, setSelected] = useState<Set<string>>(new Set());

    const handleColumnClick = (col: SortableColumn) => {
        if (sortCol === col) {
            setSortDir(nextDirection(sortDir));
        } else {
            setSortCol(col);
            setSortDir('asc');
        }
    };

    // ── Derived list: filter → sort ───────────────────────────────────────────
    const displayedUsers = useMemo(() => {
        if (!users) return [];

        const q = search.trim().toLowerCase();
        const filtered = q
            ? users.filter((u) =>
                getFullName(u).toLowerCase().includes(q) ||
                u.userName?.toLowerCase().includes(q) ||
                u.roleDescription?.toLowerCase().includes(q)
            )
            : users;

        if (sortDir === 'default') return filtered;

        return [...filtered].sort((a, b) => {
            const av = getSortValue(a, sortCol);
            const bv = getSortValue(b, sortCol);
            if (av < bv) return sortDir === 'asc' ? -1 : 1;
            if (av > bv) return sortDir === 'asc' ? 1 : -1;
            return 0;
        });
    }, [users, search, sortCol, sortDir]);

    // ── Selection helpers ─────────────────────────────────────────────────────
    const displayedPersonCodes = displayedUsers.map((u) => u.person);
    const allDisplayedSelected =
        displayedPersonCodes.length > 0 &&
        displayedPersonCodes.every((code) => selected.has(code));
    const someDisplayedSelected =
        displayedPersonCodes.some((code) => selected.has(code)) && !allDisplayedSelected;

    const handleSelectAll = () => {
        if (allDisplayedSelected) {
            // deselect all currently displayed
            setSelected((prev) => {
                const next = new Set(prev);
                displayedPersonCodes.forEach((c) => next.delete(c));
                return next;
            });
        } else {
            setSelected((prev) => {
                const next = new Set(prev);
                displayedPersonCodes.forEach((c) => next.add(c));
                return next;
            });
        }
    };

    const handleToggleRow = (personCode: string) => {
        setSelected((prev) => {
            const next = new Set(prev);
            if (next.has(personCode)) next.delete(personCode);
            else next.add(personCode);
            return next;
        });
    };

    const clearSelection = () => setSelected(new Set());

    // ── Bulk update mutation ──────────────────────────────────────────────────
    const bulkMutation = useMutation({
        mutationFn: (isActive: boolean) =>
            employeeBulkUpdate({
                employee: Array.from(selected),
                onlyUser: true,
                isActive,
            }),
        onSuccess: (_, isActive) => {
            toast.success(
                `${selected.size} user${selected.size > 1 ? 's' : ''} ${isActive ? 'activated' : 'deactivated'} successfully`
            );
            clearSelection();
            queryClient.invalidateQueries({ queryKey: ['users'] });
        },
        onError: (err: Error) => {
            toast.error(err.message ?? 'Bulk update failed');
        },
    });

    // ── Loading ───────────────────────────────────────────────────────────────
    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, py: 10 }}>
                <CircularProgress size={36} thickness={4} />
                <Typography variant="body2" color="text.secondary">Loading users…</Typography>
            </Box>
        );
    }

    // ── Error ─────────────────────────────────────────────────────────────────
    if (isError) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5, py: 10, color: 'error.main' }}>
                <ErrorOutlineIcon sx={{ fontSize: 40 }} />
                <Typography variant="body2" color="error">
                    {(error as Error)?.message ?? 'Failed to load users.'}
                </Typography>
            </Box>
        );
    }

    // ── Empty ─────────────────────────────────────────────────────────────────
    if (!users || users.length === 0) {
        return (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, py: 10, opacity: 0.5 }}>
                <Box sx={{ width: 64, height: 64, borderRadius: '16px', bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <PeopleAltOutlinedIcon sx={{ fontSize: 32 }} />
                </Box>
                <Typography variant="body2" color="text.secondary">No users found.</Typography>
            </Box>
        );
    }

    const hasSelection = selected.size > 0;

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <Stack spacing={1.5}>
            {/* ── Toolbar ───────────────────────────────────────────────── */}
            <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} flexWrap="wrap">
                <TextField
                    size="small"
                    placeholder="Search by name, username, or role…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
                            </InputAdornment>
                        ),
                    }}
                    sx={{
                        width: 320,
                        '& .MuiOutlinedInput-root': {
                            borderRadius: '10px',
                            fontSize: 13,
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                borderColor: theme.palette.primary.main,
                                borderWidth: 1.5,
                            },
                        },
                    }}
                />

                <Stack direction="row" alignItems="center" spacing={1}>
                    {/* Bulk action bar — appears when rows are selected */}
                    {hasSelection && (
                        <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                            sx={{
                                px: 1.5,
                                py: 0.75,
                                borderRadius: '10px',
                                border: '1px solid',
                                borderColor: alpha(theme.palette.primary.main, 0.3),
                                bgcolor: alpha(theme.palette.primary.main, 0.05),
                                animation: 'fadeIn 0.15s ease',
                                '@keyframes fadeIn': { from: { opacity: 0 }, to: { opacity: 1 } },
                            }}
                        >
                            <Typography variant="caption" fontWeight={600} color="primary">
                                {selected.size} selected
                            </Typography>
                            <Box sx={{ width: '1px', height: 16, bgcolor: 'divider' }} />
                            <Button
                                size="small"
                                variant="text"
                                color="success"
                                startIcon={
                                    bulkMutation.isPending
                                        ? <CircularProgress size={13} color="inherit" />
                                        : <CheckCircleOutlineIcon sx={{ fontSize: 16 }} />
                                }
                                onClick={() => bulkMutation.mutate(true)}
                                disabled={bulkMutation.isPending}
                                sx={{ textTransform: 'none', fontWeight: 600, fontSize: 12, py: 0.5, px: 1 }}
                            >
                                Activate
                            </Button>
                            <Button
                                size="small"
                                variant="text"
                                color="error"
                                startIcon={
                                    bulkMutation.isPending
                                        ? <CircularProgress size={13} color="inherit" />
                                        : <BlockOutlinedIcon sx={{ fontSize: 16 }} />
                                }
                                onClick={() => bulkMutation.mutate(false)}
                                disabled={bulkMutation.isPending}
                                sx={{ textTransform: 'none', fontWeight: 600, fontSize: 12, py: 0.5, px: 1 }}
                            >
                                Deactivate
                            </Button>
                            <Box
                                onClick={clearSelection}
                                sx={{ cursor: 'pointer', color: 'text.disabled', display: 'flex', alignItems: 'center', '&:hover': { color: 'text.secondary' } }}
                            >
                                <CloseIcon sx={{ fontSize: 15 }} />
                            </Box>
                        </Stack>
                    )}

                    <Typography variant="caption" color="text.disabled">
                        {displayedUsers.length} of {users.length} user{users.length !== 1 ? 's' : ''}
                    </Typography>
                </Stack>
            </Stack>

            {/* ── Table ─────────────────────────────────────────────────── */}
            <TableContainer
                component={Paper}
                elevation={0}
                sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: '12px',
                    overflow: 'hidden',
                }}
            >
                <Table size="small" stickyHeader>
                    {/* Header */}
                    <TableHead>
                        <TableRow>
                            {/* Select-all checkbox */}
                            <TableCell
                                padding="checkbox"
                                sx={{
                                    bgcolor: hasSelection
                                        ? alpha(theme.palette.primary.main, 0.06)
                                        : alpha(theme.palette.action.hover, 0.04),
                                    borderBottom: '1px solid',
                                    borderColor: 'divider',
                                    width: 48,
                                }}
                            >
                                <Checkbox
                                    size="small"
                                    checked={allDisplayedSelected}
                                    indeterminate={someDisplayedSelected}
                                    onChange={handleSelectAll}
                                    disabled={displayedUsers.length === 0}
                                />
                            </TableCell>

                            {columns.map((col) => {
                                const isActive = sortCol === col.id && sortDir !== 'default';
                                return (
                                    <TableCell
                                        key={col.id}
                                        onClick={() => handleColumnClick(col.id)}
                                        sx={{
                                            minWidth: col.minWidth,
                                            fontWeight: 700,
                                            fontSize: 12,
                                            letterSpacing: '0.06em',
                                            textTransform: 'uppercase',
                                            color: isActive ? theme.palette.primary.main : 'text.secondary',
                                            bgcolor: isActive
                                                ? alpha(theme.palette.primary.main, 0.06)
                                                : alpha(theme.palette.action.hover, 0.04),
                                            borderBottom: '1px solid',
                                            borderColor: 'divider',
                                            py: 1.5,
                                            cursor: 'pointer',
                                            userSelect: 'none',
                                            transition: 'background 0.15s ease, color 0.15s ease',
                                            '&:hover': {
                                                bgcolor: alpha(theme.palette.primary.main, 0.08),
                                                color: theme.palette.primary.main,
                                            },
                                        }}
                                    >
                                        <Stack direction="row" alignItems="center">
                                            {col.label}
                                            <SortIcon direction={sortCol === col.id ? sortDir : 'default'} />
                                        </Stack>
                                    </TableCell>
                                );
                            })}
                        </TableRow>
                    </TableHead>

                    {/* Body */}
                    <TableBody>
                        {displayedUsers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={columns.length + 1} sx={{ py: 6, textAlign: 'center' }}>
                                    <Typography variant="body2" color="text.disabled">
                                        No users match your search.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            displayedUsers.map((user, index) => {
                                const isSelected = selected.has(user.person);
                                return (
                                    <TableRow
                                        key={user.id}
                                        hover
                                        selected={isSelected}
                                        onClick={() => handleToggleRow(user.person)}
                                        sx={{
                                            cursor: 'pointer',
                                            transition: 'background 0.15s ease',
                                            '&:last-child td': { border: 0 },
                                            '&.Mui-selected': {
                                                bgcolor: alpha(theme.palette.primary.main, 0.06),
                                                '&:hover': {
                                                    bgcolor: alpha(theme.palette.primary.main, 0.09),
                                                },
                                            },
                                            '&:hover': {
                                                bgcolor: alpha(theme.palette.primary.main, 0.04),
                                            },
                                        }}
                                    >
                                        {/* Row checkbox */}
                                        <TableCell
                                            padding="checkbox"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <Checkbox
                                                size="small"
                                                checked={isSelected}
                                                onChange={() => handleToggleRow(user.person)}
                                            />
                                        </TableCell>

                                        {/* Full Name */}
                                        <TableCell sx={{ py: 1.25 }}>
                                            <Stack direction="row" alignItems="center" spacing={1.5}>
                                                <Avatar
                                                    sx={{
                                                        width: 32,
                                                        height: 32,
                                                        fontSize: 12,
                                                        fontWeight: 700,
                                                        bgcolor: avatarColors[index % avatarColors.length],
                                                        flexShrink: 0,
                                                    }}
                                                >
                                                    {getInitials(user)}
                                                </Avatar>
                                                <Typography variant="body2" fontWeight={500} noWrap>
                                                    {getFullName(user)}
                                                </Typography>
                                            </Stack>
                                        </TableCell>

                                        {/* Username */}
                                        <TableCell sx={{ py: 1.25 }}>
                                            <Typography
                                                variant="body2"
                                                sx={{ fontFamily: 'monospace', fontSize: 13, color: 'text.primary' }}
                                            >
                                                {user.userName}
                                            </Typography>
                                        </TableCell>

                                        {/* Role */}
                                        <TableCell sx={{ py: 1.25 }}>
                                            <Chip
                                                label={user.roleDescription}
                                                size="small"
                                                sx={{
                                                    height: 22,
                                                    fontSize: 11,
                                                    fontWeight: 600,
                                                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                                                    color: theme.palette.primary.main,
                                                    border: 'none',
                                                }}
                                                variant="outlined"
                                            />
                                        </TableCell>

                                        {/* Status */}
                                        <TableCell sx={{ py: 1.25 }}>
                                            <StatusBadge isActive={user.isActive} />
                                        </TableCell>
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Stack>
    );
}