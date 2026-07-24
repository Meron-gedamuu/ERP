import { alpha, Box, Button, Drawer, Paper, Stack, Typography, useTheme } from '@mui/material';
import { useState } from 'react';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import UserList from './userList';
import CreateUserForm from './createUserForm';
import { DrawerHeader } from '../../root';

export default function Users() {
    const theme = useTheme();
    const [drawerOpen, setDrawerOpen] = useState(false);

    return (
        <Box
            sx={{
                height: 'calc(100vh - 73px)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                bgcolor: 'background.default',
            }}
        >
            {/* ── Page header ─────────────────────────────────────────────── */}
            <Box
                sx={{
                    px: 3,
                    py: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    flexShrink: 0,
                }}
            >
                <Box
                    sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '10px',
                        bgcolor: alpha(theme.palette.primary.main, 0.12),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: theme.palette.primary.main,
                    }}
                >
                    <ManageAccountsOutlinedIcon fontSize="small" />
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="subtitle1" fontWeight={700} lineHeight={1.2}>
                        Users
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Manage system users and their roles
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    size="small"
                    startIcon={<PersonAddAltOutlinedIcon />}
                    onClick={() => setDrawerOpen(true)}
                    sx={{
                        borderRadius: '8px',
                        textTransform: 'none',
                        px: 2,
                        py: 0.75,
                        fontWeight: 600,
                    }}
                >
                    New User
                </Button>
            </Box>

            {/* ── Content ─────────────────────────────────────────────────── */}
            <Box sx={{ flexGrow: 1, overflow: 'auto', p: 3 }}>
                <Stack spacing={2}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Typography variant="body2" color="text.secondary">
                            All registered users in the system
                        </Typography>
                    </Stack>

                    <Paper
                        elevation={0}
                        sx={{
                            borderRadius: '12px',
                            border: '1px solid',
                            borderColor: 'divider',
                            overflow: 'hidden',
                        }}
                    >
                        <UserList />
                    </Paper>
                </Stack>
            </Box>

            {/* ── Create User Drawer ───────────────────────────────────────── */}
            <Drawer
                anchor="right"
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                PaperProps={{
                    sx: {
                        width: { xs: '100%', sm: 460 },
                        borderRadius: { sm: '16px 0 0 16px' },
                        overflow: 'hidden',
                    },
                }}
            >
                <DrawerHeader />
                <CreateUserForm
                    onSuccess={() => setDrawerOpen(false)}
                    onCancel={() => setDrawerOpen(false)}
                />
            </Drawer>
        </Box>
    );
}