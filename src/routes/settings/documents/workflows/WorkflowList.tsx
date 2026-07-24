import {
    alpha,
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
    Tooltip,
    Typography,
    useTheme,
} from '@mui/material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import getWorkflows from '../../../../api/settings/workflow/getWorkflows';
import deleteWorkflow from '../../../../api/settings/workflow/deleteWorkflow';
import toast from 'react-hot-toast';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import { useState } from 'react';

// ── Types ─────────────────────────────────────────────────────────────────────
export interface WorkflowRecord {
    id: string;
    code: string;
    component: string;
    reference: string;
    description: string;
    Index: number;
    hasIssuingEffect: boolean;
    isManual: boolean;
    timeFactor: string;
    requiredTime: number;
    maxRepeat: number;
    sequence: boolean;
    isPrint: boolean;
    remark: string;
    voucher_definition_name: string;
    lookup_name: string;
    objectStateCode: string;
    objectStateName: string;
}

interface WorkflowListProps {
    reference: string;
    onEdit: (row: WorkflowRecord) => void;
}

// ── Boolean cell ──────────────────────────────────────────────────────────────
function BoolCell({ value }: { value: boolean }) {
    const theme = useTheme();
    return value ? (
        <CheckCircleOutlineIcon
            sx={{ fontSize: 18, color: theme.palette.primary.main }}
        />
    ) : (
        <CancelOutlinedIcon
            sx={{ fontSize: 18, color: theme.palette.text.disabled }}
        />
    );
}

const COLUMNS = [
    { label: 'Description', width: 200 },
    { label: 'Has Issuing Effect', width: 140 },
    { label: 'Manual', width: 90 },
    { label: 'Index', width: 80 },
    { label: 'Sequence', width: 100 },
    { label: 'Print', width: 80 },
    { label: 'Max Repeat', width: 100 },
    { label: 'State', width: 130 },
    { label: 'Actions', width: 90 },
];

export default function WorkflowList({ reference, onEdit }: WorkflowListProps) {
    const theme = useTheme();
    const queryClient = useQueryClient();

    // ── Delete state ──────────────────────────────────────────────────────────
    const [deletingRow, setDeletingRow] = useState<WorkflowRecord | null>(null);

    const deleteMutation = useMutation({
        mutationFn: (row: WorkflowRecord) => deleteWorkflow(row.code),
        onSuccess: () => {
            toast.success('Workflow step deleted');
            queryClient.invalidateQueries({ queryKey: ['workflows', reference] });
            setDeletingRow(null);
        },
        onError: (err: Error) => {
            toast.error(err.message ?? 'Failed to delete workflow step');
        },
    });

    const { data, isLoading, isError, error, refetch, isFetching } = useQuery<WorkflowRecord[]>({
        queryKey: ['workflows', reference],
        queryFn: () => getWorkflows({ reference }),
    });

    // ── Loading ───────────────────────────────────────────────────────────────
    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 10 }}>
                <Stack alignItems="center" spacing={1.5}>
                    <CircularProgress size={32} />
                    <Typography variant="body2" color="text.secondary">Loading workflows…</Typography>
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
                    <Typography variant="subtitle2" color="error">Failed to load workflows</Typography>
                    <Typography variant="caption" color="text.secondary" textAlign="center">
                        {(error as Error)?.message ?? 'An unexpected error occurred.'}
                    </Typography>
                </Stack>
            </Box>
        );
    }

    const rows: WorkflowRecord[] = Array.isArray(data) ? data : [];

    return (
        <Stack spacing={0} sx={{ height: '100%' }}>
            {/* ── Toolbar ──────────────────────────────────────────────────────── */}
            <Stack
                direction="row"
                alignItems="center"
                justifyContent="flex-end"
                spacing={1}
                sx={{ pb: 1.5 }}
            >
                {isFetching && !isLoading && <CircularProgress size={14} />}
                <Typography variant="body2" color="text.secondary">
                    {rows.length} workflow{rows.length !== 1 ? 's' : ''}
                </Typography>
                <Tooltip title="Refresh">
                    <span>
                        <IconButton size="small" onClick={() => refetch()} disabled={isFetching}>
                            <RefreshOutlinedIcon fontSize="small" />
                        </IconButton>
                    </span>
                </Tooltip>
            </Stack>

            <Divider />

            {/* ── Empty state ───────────────────────────────────────────────────── */}
            {rows.length === 0 && (
                <Box sx={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    py: 10, flexDirection: 'column', gap: 2, opacity: 0.6,
                }}>
                    <Box
                        sx={{
                            width: 64, height: 64, borderRadius: '20px',
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: theme.palette.primary.main,
                        }}
                    >
                        <AccountTreeOutlinedIcon sx={{ fontSize: 32 }} />
                    </Box>
                    <Stack alignItems="center" spacing={0.5}>
                        <Typography variant="subtitle2" fontWeight={600} color="text.secondary">
                            No workflows found
                        </Typography>
                        <Typography variant="caption" color="text.disabled">
                            Use the "New Workflow" button to create one.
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
                                {COLUMNS.map((col) => (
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
                                    {/* Description */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <Typography variant="body2" noWrap>
                                            {row.lookup_name || '—'}
                                        </Typography>

                                    </TableCell>

                                    {/* Has Issuing Effect */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <BoolCell value={row.hasIssuingEffect} />
                                    </TableCell>

                                    {/* isManual */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <BoolCell value={row.isManual} />
                                    </TableCell>

                                    {/* Index */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <Typography variant="body2" fontFamily="monospace" fontWeight={600}>
                                            {row.Index ?? '—'}
                                        </Typography>
                                    </TableCell>

                                    {/* Sequence */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <BoolCell value={row.sequence} />
                                    </TableCell>

                                    {/* isPrint */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <BoolCell value={row.isPrint} />
                                    </TableCell>

                                    {/* Max Repeat */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        <Typography variant="body2" fontFamily="monospace">
                                            {row.maxRepeat ?? '—'}
                                        </Typography>
                                    </TableCell>

                                    {/* Object State */}
                                    <TableCell sx={{ py: 1.2 }}>
                                        {row.objectStateName ? (
                                            <Chip
                                                label={row.objectStateName}
                                                size="small"
                                                sx={{
                                                    height: 20,
                                                    fontSize: 11,
                                                    fontWeight: 600,
                                                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                                                    color: theme.palette.primary.main,
                                                }}
                                            />
                                        ) : (
                                            <Typography variant="body2" color="text.disabled">—</Typography>
                                        )}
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
                                                        '&:hover': {
                                                            color: 'primary.main',
                                                            bgcolor: alpha(theme.palette.primary.main, 0.08),
                                                        },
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
                                                        '&:hover': {
                                                            color: 'error.main',
                                                            bgcolor: alpha(theme.palette.error.main, 0.08),
                                                        },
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
                        <Typography variant="subtitle1" fontWeight={700}>Delete Workflow Step</Typography>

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
                            You are about to permanently delete the workflow step:
                        </Typography>
                        <Typography variant="body2" fontWeight={700}>
                            {deletingRow?.lookup_name}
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
