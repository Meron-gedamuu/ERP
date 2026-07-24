import {
    alpha,
    Autocomplete,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
    useTheme,
} from '@mui/material';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import getIdSettings from '../../../../api/settings/idSettings/getIdSettings';
import getOrganizationDef from '../../../../api/User/getOrganizationDef';
import deleteIdSetting from '../../../../api/settings/idSettings/deleteIdSetting';
import toast from 'react-hot-toast';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import FingerprintOutlinedIcon from '@mui/icons-material/FingerprintOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';

const COMPONENT = 'CoMP000000188';
const BRANCH_TYPE = 'LKUP000000491';

// ── API response shapes ───────────────────────────────────────────────────────
export interface IdSettingRecord {
    code: string;
    reference: string;
    idDefinition: string;
    idDefinitionDescription: string;
    prefix: string;
    prefixSeparator: string;
    suffixSeparator: string;
    suffix?: string;
    length: number;
    startFrom: number;
    isFlexible: boolean;
    device: string;
    deviceDescription: string;
    organizationUnit: string;
    orgUnitDescription: string;
    currentValue: number;
    remark: string;
    component: string;
}

interface BranchOption {
    code: string;
    description: string;
    [key: string]: any;
}

interface IdSettingsListProps {
    reference: string;
    onEdit: (row: IdSettingRecord) => void;
}

export default function IdSettingsList({ reference, onEdit }: IdSettingsListProps) {
    const theme = useTheme();
    const queryClient = useQueryClient();

    // ── Delete state ──────────────────────────────────────────────────────────
    const [deletingRow, setDeletingRow] = useState<IdSettingRecord | null>(null);

    const deleteMutation = useMutation({
        mutationFn: (row: IdSettingRecord) => deleteIdSetting(row.idDefinition),
        onSuccess: () => {
            toast.success('ID setting deleted');
            queryClient.invalidateQueries({ queryKey: ['idSettings', COMPONENT, reference] });
            setDeletingRow(null);
        },
        onError: (err: Error) => {
            toast.error(err.message ?? 'Failed to delete ID setting');
        },
    });

    // ── Branch filter state ───────────────────────────────────────────────────
    const [branchOpen, setBranchOpen] = useState(false);
    const [selectedBranch, setSelectedBranch] = useState<BranchOption | null>(null);

    const { data: branches = [], isFetching: branchesLoading } = useQuery<BranchOption[]>({
        queryKey: ['orgDef', BRANCH_TYPE],
        queryFn: () => getOrganizationDef(BRANCH_TYPE),
        enabled: branchOpen,
        staleTime: 5 * 60 * 1000,
    });

    // ── ID settings query ─────────────────────────────────────────────────────
    const { data, isLoading, isError, error, refetch, isFetching } = useQuery<IdSettingRecord[]>({
        queryKey: ['idSettings', COMPONENT, reference, selectedBranch?.code ?? ''],
        queryFn: () =>
            getIdSettings({
                component: COMPONENT,
                reference,
                organizationUnit: selectedBranch?.code ?? '',
            }),
    }
    );

    // ── Loading ───────────────────────────────────────────────────────────────
    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 10 }}>
                <Stack alignItems="center" spacing={1.5}>
                    <CircularProgress size={32} />
                    <Typography variant="body2" color="text.secondary">
                        Loading ID settings…
                    </Typography>
                </Stack>
            </Box>
        );
    }

    // ── Error ─────────────────────────────────────────────────────────────────
    if (isError) {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 10 }}>
                <Stack alignItems="center" spacing={1.5}>
                    <Box
                        sx={{
                            width: 56, height: 56, borderRadius: '16px',
                            bgcolor: alpha(theme.palette.error.main, 0.1),
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: theme.palette.error.main,
                        }}
                    >
                        <InfoOutlinedIcon />
                    </Box>
                    <Typography variant="subtitle2" color="error">Failed to load ID settings</Typography>
                    <Typography variant="caption" color="text.secondary" textAlign="center">
                        {(error as Error)?.message ?? 'An unexpected error occurred.'}
                    </Typography>
                </Stack>
            </Box>
        );
    }

    const rows: IdSettingRecord[] = Array.isArray(data) ? data : [];

    return (
        <Stack spacing={0} sx={{ height: '100%' }}>
            {/* ── Toolbar ──────────────────────────────────────────────────────── */}
            <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={2}
                sx={{ pb: 1.5 }}
            >
                {/* Branch filter */}
                <Stack direction="row" alignItems="center" spacing={1} sx={{ flex: 1, maxWidth: 320 }}>
                    <Box
                        sx={{
                            width: 30, height: 30, flexShrink: 0,
                            borderRadius: '7px',
                            bgcolor: selectedBranch
                                ? alpha(theme.palette.primary.main, 0.1)
                                : alpha(theme.palette.text.disabled, 0.08),
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: selectedBranch ? theme.palette.primary.main : theme.palette.text.disabled,
                        }}
                    >
                        <AccountBalanceOutlinedIcon sx={{ fontSize: 16 }} />
                    </Box>
                    <Autocomplete<BranchOption>
                        sx={{ flex: 1 }}
                        options={branches}
                        value={selectedBranch}
                        open={branchOpen}
                        onOpen={() => setBranchOpen(true)}
                        onClose={() => setBranchOpen(false)}
                        loading={branchesLoading}
                        getOptionLabel={(opt) => opt.description ?? ''}
                        isOptionEqualToValue={(opt, val) => opt.code === val.code}
                        onChange={(_, newVal) => setSelectedBranch(newVal)}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                size="small"
                                placeholder="All branches"
                                InputProps={{
                                    ...params.InputProps,
                                    endAdornment: (
                                        <>
                                            {branchesLoading && <CircularProgress size={13} />}
                                            {params.InputProps.endAdornment}
                                        </>
                                    ),
                                }}
                            />
                        )}
                        renderOption={(props, option) => (
                            <Box component="li" {...props} key={option.code}>
                                <Stack spacing={0}>
                                    <Typography variant="body2" fontWeight={500}>
                                        {option.description}
                                    </Typography>
                                </Stack>
                            </Box>
                        )}
                    />
                </Stack>

                {/* Record count + refresh */}
                <Stack direction="row" alignItems="center" spacing={1}>
                    {isFetching && !isLoading && <CircularProgress size={14} />}
                    <Typography variant="body2" color="text.secondary">
                        {rows.length} record{rows.length !== 1 ? 's' : ''}
                    </Typography>
                    <Tooltip title="Refresh">
                        <span>
                            <IconButton size="small" onClick={() => refetch()} disabled={isFetching}>
                                <RefreshOutlinedIcon fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                </Stack>
            </Stack>

            <Divider />

            {/* ── Empty state ───────────────────────────────────────────────────── */}
            {rows.length === 0 && !isLoading && (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 10, flexDirection: 'column', gap: 2, opacity: 0.6 }}>
                    <Box
                        sx={{
                            width: 64, height: 64, borderRadius: '20px',
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: theme.palette.primary.main,
                        }}
                    >
                        <FingerprintOutlinedIcon sx={{ fontSize: 32 }} />
                    </Box>
                    <Stack alignItems="center" spacing={0.5}>
                        <Typography variant="subtitle2" fontWeight={600} color="text.secondary">
                            No ID settings found
                        </Typography>
                        <Typography variant="caption" color="text.disabled">
                            {selectedBranch
                                ? `No records for "${selectedBranch.description}".`
                                : 'Use the "New ID Setting" button to create one.'}
                        </Typography>
                    </Stack>
                </Box>
            )}

            {/* ── Table ─────────────────────────────────────────────────────────── */}
            {rows.length > 0 && (
                <TableContainer
                    component={Paper}
                    elevation={0}
                    sx={{
                        mt: 1.5,
                        flexGrow: 1,
                        overflow: 'auto',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '10px',
                    }}
                >
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                {[
                                    { label: 'ID Definition', width: 200 },
                                    { label: 'Prefix', width: 100 },
                                    { label: 'Start From', width: 100 },
                                    { label: 'Current Value', width: 110 },
                                    { label: 'Flexible', width: 90 },
                                    { label: 'Device', width: 180 },
                                    { label: 'Org Unit', width: 160 },
                                    { label: 'Remark', width: 150 },
                                    { label: 'Actions', width: 90 },
                                ].map((col) => (
                                    <TableCell
                                        key={col.label}
                                        sx={{
                                            width: col.width,
                                            fontWeight: 700,
                                            fontSize: 11,
                                            letterSpacing: '0.06em',
                                            textTransform: 'uppercase',
                                            color: 'text.secondary',
                                            bgcolor: 'background.default',
                                            whiteSpace: 'nowrap',
                                            borderBottom: '2px solid',
                                            borderColor: 'divider',
                                            py: 1.2,
                                        }}
                                    >
                                        {col.label}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {rows.map((row) => (
                                <TableRow
                                    key={row.code}
                                    hover
                                    sx={{ '&:last-child td': { borderBottom: 0 }, transition: 'background 0.15s ease' }}
                                >
                                    {/* ID Definition */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <Typography variant="body2" fontWeight={500} noWrap>
                                            {row.idDefinitionDescription || '—'}
                                        </Typography>
                                    </TableCell>

                                    {/* Prefix */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        {row.prefix ? (
                                            <Box
                                                sx={{
                                                    display: 'inline-flex',
                                                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                                                    color: theme.palette.primary.main,
                                                    border: '1px solid',
                                                    borderColor: alpha(theme.palette.primary.main, 0.2),
                                                    borderRadius: '6px',
                                                    px: 1, py: 0.3,
                                                    fontFamily: 'monospace',
                                                    fontSize: 12,
                                                    fontWeight: 700,
                                                    letterSpacing: '0.04em',
                                                }}
                                            >
                                                {row.prefix}
                                            </Box>
                                        ) : (
                                            <Typography variant="body2" color="text.disabled">—</Typography>
                                        )}
                                    </TableCell>

                                    {/* Start From */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <Typography variant="body2" fontFamily="monospace">
                                            {row.startFrom ?? '—'}
                                        </Typography>
                                    </TableCell>

                                    {/* Current Value */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <Typography
                                            variant="body2"
                                            fontFamily="monospace"
                                            fontWeight={600}
                                            sx={{ color: theme.palette.primary.main }}
                                        >
                                            {row.currentValue ?? '—'}
                                        </Typography>
                                    </TableCell>

                                    {/* Flexible */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <Chip
                                            label={row.isFlexible ? 'Yes' : 'No'}
                                            size="small"
                                            sx={{
                                                height: 20, fontSize: 11, fontWeight: 600,
                                                bgcolor: row.isFlexible
                                                    ? alpha(theme.palette.primary.main, 0.12)
                                                    : alpha(theme.palette.text.disabled, 0.1),
                                                color: row.isFlexible
                                                    ? theme.palette.primary.main
                                                    : theme.palette.text.disabled,
                                            }}
                                        />
                                    </TableCell>

                                    {/* Device */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <Typography variant="body2" noWrap>
                                            {row.deviceDescription || '—'}
                                        </Typography>
                                    </TableCell>

                                    {/* Org Unit */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <Typography variant="body2" noWrap>
                                            {row.orgUnitDescription || '—'}
                                        </Typography>
                                    </TableCell>

                                    {/* Remark */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <Typography variant="body2" color="text.secondary" noWrap>
                                            {row.remark || '—'}
                                        </Typography>
                                    </TableCell>

                                    {/* Actions */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <Stack direction="row" spacing={0.5}>
                                            <Tooltip title="Edit">
                                                <IconButton
                                                    size="small"
                                                    onClick={() => onEdit(row)}
                                                    sx={{
                                                        color: 'text.secondary',
                                                        '&:hover': { color: 'primary.main', bgcolor: (t) => alpha(t.palette.primary.main, 0.08) },
                                                    }}
                                                >
                                                    <EditOutlinedIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Delete">
                                                <IconButton
                                                    size="small"
                                                    onClick={() => setDeletingRow(row)}
                                                    sx={{
                                                        color: 'text.secondary',
                                                        '&:hover': { color: 'error.main', bgcolor: (t) => alpha(t.palette.error.main, 0.08) },
                                                    }}
                                                >
                                                    <DeleteOutlineOutlinedIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
            {/* ── Delete confirmation dialog ─────────────────────────────────────── */}
            <Dialog
                open={!!deletingRow}
                onClose={() => !deleteMutation.isPending && setDeletingRow(null)}
                PaperProps={{ sx: { borderRadius: '14px', minWidth: 380 } }}
            >
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pb: 1 }}>
                    <Box
                        sx={{
                            width: 36, height: 36, borderRadius: '9px', flexShrink: 0,
                            bgcolor: (t) => alpha(t.palette.error.main, 0.1),
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: 'error.main',
                        }}
                    >
                        <DeleteOutlineOutlinedIcon fontSize="small" />
                    </Box>
                    <Box>
                        <Typography variant="subtitle1" fontWeight={700}>Delete ID Setting</Typography>
                        <Typography variant="caption" color="text.secondary">
                            This action cannot be undone.
                        </Typography>
                    </Box>
                </DialogTitle>

                <DialogContent sx={{ pt: 0 }}>
                    <Box
                        sx={{
                            p: 1.5,
                            borderRadius: '10px',
                            bgcolor: 'background.default',
                            border: '1px solid',
                            borderColor: 'divider',
                        }}
                    >
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                            You are about to permanently delete:
                        </Typography>
                        <Typography variant="body2" fontWeight={700}>
                            {deletingRow?.idDefinitionDescription}
                        </Typography>
                        <Typography variant="caption" color="text.disabled">
                            Prefix: {deletingRow?.prefix} · Branch: {deletingRow?.orgUnitDescription}
                        </Typography>
                    </Box>
                </DialogContent>

                <DialogActions sx={{ px: 2.5, pb: 2.5, gap: 1 }}>
                    <Button
                        variant="outlined"
                        color="inherit"
                        onClick={() => setDeletingRow(null)}
                        disabled={deleteMutation.isPending}
                        sx={{ color: 'text.secondary', borderColor: 'divider' }}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        color="error"
                        onClick={() => deletingRow && deleteMutation.mutate(deletingRow)}
                        disabled={deleteMutation.isPending}
                        startIcon={deleteMutation.isPending
                            ? <CircularProgress size={14} color="inherit" />
                            : <DeleteOutlineOutlinedIcon />
                        }
                    >
                        {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Stack>
    );
}
