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
import FingerprintOutlinedIcon from '@mui/icons-material/FingerprintOutlined';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import IdSettingsList, { type IdSettingRecord } from './IdSettingsList';
import IdSettingForm from './IdSettingForm';
import { DrawerHeader } from '../../../root';

interface IdSettingsProps {
    reference: string;
}

export default function IdSettings({ reference }: IdSettingsProps) {
    const theme = useTheme();

    // null  → drawer closed
    // false → create mode
    // IdSettingRecord → edit mode
    const [drawerState, setDrawerState] = useState<false | IdSettingRecord | null>(null);
    const drawerOpen = drawerState !== null;
    const isEditMode = drawerState !== null && drawerState !== false;

    const openCreate = () => setDrawerState(false);
    const openEdit = (row: IdSettingRecord) => setDrawerState(row);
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
                            width: 34,
                            height: 34,
                            borderRadius: '9px',
                            bgcolor: alpha(theme.palette.primary.main, 0.1),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: theme.palette.primary.main,
                        }}
                    >
                        <FingerprintOutlinedIcon fontSize="small" />
                    </Box>
                    <Box>
                        <Typography variant="subtitle2" fontWeight={700}>
                            ID Settings
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Define custom unique code patterns for this document type.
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
                    New ID Setting
                </Button>
            </Box>

            <Divider />

            {/* ── List (always visible) ────────────────────────────────────────── */}
            <Box sx={{ flexGrow: 1, overflow: 'auto', mt: 2 }}>
                <IdSettingsList reference={reference} onEdit={openEdit} />
            </Box>

            {/* ── Drawer ───────────────────────────────────────────────────────── */}
            <Drawer
                anchor="right"
                open={drawerOpen}
                onClose={closeDrawer}
                PaperProps={{
                    sx: {
                        width: { xs: '100vw', sm: 520, height: '99vh' },
                        display: 'flex',
                        flexDirection: 'column',
                    },
                }}
            >
                {/* Drawer header */}
                <DrawerHeader />
                <Box
                    sx={{
                        px: 3,
                        py: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'background.paper',
                    }}
                >
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Box
                            sx={{
                                width: 32,
                                height: 32,
                                borderRadius: '8px',
                                bgcolor: isEditMode
                                    ? alpha(theme.palette.warning.main, 0.1)
                                    : alpha(theme.palette.primary.main, 0.1),
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: isEditMode
                                    ? theme.palette.warning.main
                                    : theme.palette.primary.main,
                            }}
                        >
                            {isEditMode
                                ? <EditOutlinedIcon fontSize="small" />
                                : <FingerprintOutlinedIcon fontSize="small" />
                            }
                        </Box>
                        <Box>
                            <Typography variant="subtitle2" fontWeight={700}>
                                {isEditMode ? 'Edit ID Setting' : 'New ID Setting'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {isEditMode
                                    ? (drawerState as IdSettingRecord).idDefinitionDescription
                                    : 'Define a new code pattern for this document type.'}
                            </Typography>
                        </Box>
                    </Stack>
                    <IconButton size="small" onClick={closeDrawer}>
                        <CloseOutlinedIcon fontSize="small" />
                    </IconButton>
                </Box>

                {/* Drawer body — layout managed by form */}
                <Box sx={{ overflow: 'auto', p: 3, display: 'flex', flexDirection: 'column' }}>
                    {drawerOpen && (
                        <IdSettingForm
                            reference={reference}
                            initialData={isEditMode ? (drawerState as IdSettingRecord) : undefined}
                            onSuccess={closeDrawer}
                            onCancel={closeDrawer}
                        />
                    )}
                </Box>
            </Drawer>
        </Stack>
    );
}
