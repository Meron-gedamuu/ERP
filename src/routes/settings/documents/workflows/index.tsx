import {
    alpha,
    Box,
    Button,
    Divider,
    Drawer,
    IconButton,
    Stack,
    Typography,
    useTheme,
} from '@mui/material';
import { useState } from 'react';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import WorkflowList, { type WorkflowRecord } from './WorkflowList';
import WorkflowForm from './WorkflowForm';
import { DrawerHeader } from '../../../root';

interface WorkflowsProps {
    reference: string;
}

export default function Workflows({ reference }: WorkflowsProps) {
    const theme = useTheme();

    // null → closed | false → create | WorkflowRecord → edit
    const [drawerState, setDrawerState] = useState<false | WorkflowRecord | null>(null);
    const drawerOpen = drawerState !== null;
    const isEditMode = drawerState !== null && drawerState !== false;

    const openCreate = () => setDrawerState(false);
    const openEdit = (row: WorkflowRecord) => setDrawerState(row);
    const closeDrawer = () => setDrawerState(null);

    return (
        <Stack spacing={0} sx={{ height: '100%' }}>
            {/* ── Section header ──────────────────────────────────────────────── */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    pb: 2,
                }}
            >
                <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Box
                        sx={{
                            width: 34, height: 34, borderRadius: '9px',
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: theme.palette.primary.main,
                        }}
                    >
                        <AccountTreeOutlinedIcon fontSize="small" />
                    </Box>
                    <Box>
                        <Typography variant="subtitle2" fontWeight={700}>Workflows</Typography>
                        <Typography variant="caption" color="text.secondary">
                            Define activities and state transitions for this document type.
                        </Typography>
                    </Box>
                </Stack>

                <Button
                    variant="contained"
                    size="small"
                    startIcon={<AddOutlinedIcon />}
                    onClick={openCreate}
                    sx={{ borderRadius: '8px', fontWeight: 600 }}
                >
                    New Workflow
                </Button>
            </Box>

            <Divider />

            {/* ── List (always visible) ────────────────────────────────────────── */}
            <Box sx={{ flexGrow: 1, overflow: 'auto', mt: 2 }}>
                <WorkflowList reference={reference} onEdit={openEdit} />
            </Box>

            {/* ── Drawer ───────────────────────────────────────────────────────── */}
            <Drawer
                anchor="right"
                open={drawerOpen}
                onClose={closeDrawer}
                PaperProps={{
                    sx: {
                        width: { xs: '100vw', sm: 560 },
                        display: 'flex',
                        flexDirection: 'column',
                    },
                }}
            >
                {/* Header */}
                <DrawerHeader />
                <Box
                    sx={{
                        px: 3, py: 2,
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        borderBottom: '1px solid', borderColor: 'divider',
                        flexShrink: 0, bgcolor: 'background.paper',
                    }}
                >
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Box
                            sx={{
                                width: 32, height: 32, borderRadius: '8px',
                                bgcolor: isEditMode
                                    ? alpha(theme.palette.warning.main, 0.1)
                                    : alpha(theme.palette.primary.main, 0.1),
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: isEditMode ? theme.palette.warning.main : theme.palette.primary.main,
                            }}
                        >
                            {isEditMode
                                ? <EditOutlinedIcon fontSize="small" />
                                : <AccountTreeOutlinedIcon fontSize="small" />
                            }
                        </Box>
                        <Box>
                            <Typography variant="subtitle2" fontWeight={700}>
                                {isEditMode ? 'Edit Workflow' : 'New Workflow'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {isEditMode
                                    ? (drawerState as WorkflowRecord).lookup_name
                                    : 'Define a new workflow step for this document type.'}
                            </Typography>
                        </Box>
                    </Stack>
                    <IconButton size="small" onClick={closeDrawer}>
                        <CloseOutlinedIcon fontSize="small" />
                    </IconButton>
                </Box>

                {/* Body */}
                <Box sx={{ flexGrow: 1, overflow: 'hidden', p: 3, display: 'flex', flexDirection: 'column' }}>
                    {drawerOpen && (
                        <WorkflowForm
                            reference={reference}
                            initialData={isEditMode ? (drawerState as WorkflowRecord) : undefined}
                            onSuccess={closeDrawer}
                            onCancel={closeDrawer}
                        />
                    )}
                </Box>
            </Drawer>
        </Stack>
    );
}
