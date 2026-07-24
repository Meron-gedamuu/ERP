import { useState } from 'react';
import {
    Box,
    Grid,
    Button,
    Typography,
    Stack,
    Paper,
    useTheme,
    alpha,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import FileCopyOutlinedIcon from '@mui/icons-material/FileCopyOutlined';
import toast from 'react-hot-toast';

import RoleList from './RoleList';
import PrivilegeManager from './PrivilegeManager';
import CloneRoleDialog from './CloneRoleDialog';
import { MOCK_ROLES, MOCK_PRIVILEGE_SECTIONS, MOCK_ROLE_PRIVILEGES } from './mockData';
import type { Role, RolePrivilegeMap, PrivilegeState } from './types';

export default function Roles() {
    const theme = useTheme();
    const [roles, setRoles] = useState<Role[]>(MOCK_ROLES);
    const [selectedRoleId, setSelectedRoleId] = useState<string>(MOCK_ROLES[0]?.id || '');
    const [rolePrivileges, setRolePrivileges] = useState<RolePrivilegeMap>(MOCK_ROLE_PRIVILEGES);
    const [cloneDialogOpen, setCloneDialogOpen] = useState(false);

    const activeRole = roles.find((r) => r.id === selectedRoleId);
    const activePrivileges = rolePrivileges[selectedRoleId] || {};

    const handleSelectRole = (id: string) => {
        setSelectedRoleId(id);
    };

    const handlePrivilegeChange = (updatedPrivs: PrivilegeState) => {
        setRolePrivileges((prev) => ({
            ...prev,
            [selectedRoleId]: updatedPrivs,
        }));
    };

    const handleAddRole = (name: string, code: string) => {
        const newId = `role-${Date.now()}`;
        const newRole: Role = {
            id: newId,
            code,
            description: name,
            isActive: true,
            userCount: 0,
        };

        setRoles((prev) => [...prev, newRole]);
        setRolePrivileges((prev) => ({
            ...prev,
            [newId]: {},
        }));
        setSelectedRoleId(newId);
        toast.success(`Role "${name}" created successfully`);
    };

    const handleClone = (sourceId: string, targetId: string) => {
        const sourcePrivs = rolePrivileges[sourceId] || {};
        const sourceRole = roles.find((r) => r.id === sourceId);
        const targetRole = roles.find((r) => r.id === targetId);

        setRolePrivileges((prev) => ({
            ...prev,
            [targetId]: { ...sourcePrivs },
        }));

        toast.success(
            `Privileges cloned from "${sourceRole?.description}" to "${targetRole?.description}"`
        );
    };

    const handleSaveChanges = () => {
        // Mock save action
        toast.success(`Privileges for "${activeRole?.description}" saved successfully!`);
    };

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
            {/* ── Page Header ─────────────────────────────────────────────── */}
            <Box
                sx={{
                    px: 3,
                    py: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 2,
                    flexShrink: 0,
                }}
            >
                <Stack direction="row" alignItems="center" spacing={2}>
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
                    <Box>
                        <Typography variant="subtitle1" fontWeight={700} lineHeight={1.2}>
                            Role & Access Privileges
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Grant module permissions, operational tasks, and report access parameters
                        </Typography>
                    </Box>
                </Stack>

                <Stack direction="row" spacing={1.5}>
                    <Button
                        variant="outlined"
                        color="primary"
                        startIcon={<FileCopyOutlinedIcon />}
                        onClick={() => setCloneDialogOpen(true)}
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 2,
                            py: 0.75,
                            fontWeight: 600,
                        }}
                    >
                        Clone Privilege
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<SaveIcon />}
                        onClick={handleSaveChanges}
                        sx={{
                            borderRadius: '8px',
                            textTransform: 'none',
                            px: 2.5,
                            py: 0.75,
                            fontWeight: 600,
                        }}
                    >
                        Save Configurations
                    </Button>
                </Stack>
            </Box>

            {/* ── Content Grid ────────────────────────────────────────────── */}
            <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
                <Grid container sx={{ height: '100%' }}>
                    {/* Left Pane - Role Selection & Creation */}
                    <Grid item xs={12} sm={4} md={3.5} lg={3} sx={{ height: '100%' }}>
                        <RoleList
                            roles={roles}
                            selectedRoleId={selectedRoleId}
                            onSelectRole={handleSelectRole}
                            onCloneTrigger={() => setCloneDialogOpen(true)}
                            onAddRole={handleAddRole}
                        />
                    </Grid>

                    {/* Right Pane - Privilege Toggling */}
                    <Grid item xs={12} sm={8} md={8.5} lg={9} sx={{ height: '100%', overflow: 'hidden' }}>
                        {activeRole ? (
                            <PrivilegeManager
                                sections={MOCK_PRIVILEGE_SECTIONS}
                                privileges={activePrivileges}
                                onChange={handlePrivilegeChange}
                                roleName={activeRole.description}
                            />
                        ) : (
                            <Box
                                sx={{
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    bgcolor: 'background.default',
                                    p: 3,
                                }}
                            >
                                <Typography variant="body2" color="text.secondary">
                                    Please select a role to configure privileges.
                                </Typography>
                            </Box>
                        )}
                    </Grid>
                </Grid>
            </Box>

            {/* Clone Privilege Dialog */}
            <CloneRoleDialog
                open={cloneDialogOpen}
                onClose={() => setCloneDialogOpen(false)}
                roles={roles}
                selectedRoleId={selectedRoleId}
                onClone={handleClone}
            />
        </Box>
    );
}