import { useState } from 'react';
import {
    Box,
    Typography,
    Stack,
    Paper,
    List,
    ListItemButton,
    ListItemText,
    Chip,
    Button,
    IconButton,
    TextField,
    InputAdornment,
    alpha,
    useTheme,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import FileCopyOutlinedIcon from '@mui/icons-material/FileCopyOutlined';
import type { Role } from './types';

interface RoleListProps {
    roles: Role[];
    selectedRoleId: string;
    onSelectRole: (id: string) => void;
    onCloneTrigger: () => void;
    onAddRole: (name: string, code: string) => void;
}

export default function RoleList({
    roles,
    selectedRoleId,
    onSelectRole,
    onCloneTrigger,
    onAddRole,
}: RoleListProps) {
    const theme = useTheme();
    const [search, setSearch] = useState('');
    const [newRoleMode, setNewRoleMode] = useState(false);
    const [newRoleName, setNewRoleName] = useState('');
    const [newRoleCode, setNewRoleCode] = useState('');

    const filteredRoles = roles.filter(
        (r) =>
            r.description.toLowerCase().includes(search.toLowerCase()) ||
            r.code.toLowerCase().includes(search.toLowerCase())
    );

    const handleCreateRole = () => {
        if (newRoleName.trim() && newRoleCode.trim()) {
            onAddRole(newRoleName.trim(), newRoleCode.trim().toUpperCase());
            setNewRoleName('');
            setNewRoleCode('');
            setNewRoleMode(false);
        }
    };

    return (
        <Paper
            elevation={0}
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                borderRight: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
            }}
        >
            {/* Search and Action Header */}
            <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                <Stack spacing={2}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Typography color="text.primary">
                            System Roles
                        </Typography>
                        {/* <IconButton
                            size="small"
                            onClick={onCloneTrigger}
                            title="Clone Privileges"
                            sx={{
                                color: 'primary.main',
                                bgcolor: alpha(theme.palette.primary.main, 0.08),
                                '&:hover': {
                                    bgcolor: alpha(theme.palette.primary.main, 0.15),
                                },
                            }}
                        >
                            <FileCopyOutlinedIcon fontSize="small" />
                        </IconButton> */}
                    </Stack>

                    <TextField
                        placeholder="Search roles..."
                        size="small"
                        fullWidth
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
                            '& .MuiOutlinedInput-root': {
                                borderRadius: '10px',
                                fontSize: 13,
                            },
                        }}
                    />
                </Stack>
            </Box>

            {/* Role List */}
            <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 1.5 }}>
                {newRoleMode ? (
                    <Paper
                        variant="outlined"
                        sx={{
                            p: 2,
                            mb: 2,
                            borderRadius: '12px',
                            borderColor: 'primary.main',
                            bgcolor: alpha(theme.palette.primary.main, 0.01),
                        }}
                    >
                        <Typography variant="caption" color="primary" sx={{ mb: 1, display: 'block' }}>
                            NEW ROLE DETAILS
                        </Typography>
                        <Stack spacing={1.5}>
                            <TextField
                                label="Role Name"
                                size="small"
                                fullWidth
                                value={newRoleName}
                                onChange={(e) => setNewRoleName(e.target.value)}
                                placeholder="e.g. Sales Executive"
                            />
                            <Stack direction="row" spacing={1} justifyContent="flex-end">
                                <Button
                                    size="small"
                                    variant="outlined"
                                    color="inherit"
                                    onClick={() => setNewRoleMode(false)}
                                    sx={{ textTransform: 'none', borderRadius: '6px' }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    size="small"
                                    variant="contained"
                                    onClick={handleCreateRole}
                                    disabled={!newRoleName.trim() || !newRoleCode.trim()}
                                    sx={{ textTransform: 'none', borderRadius: '6px' }}
                                >
                                    Save
                                </Button>
                            </Stack>
                        </Stack>
                    </Paper>
                ) : (
                    <Button
                        fullWidth
                        variant="outlined"
                        color="primary"
                        startIcon={<AddIcon />}
                        onClick={() => setNewRoleMode(true)}
                        sx={{
                            mb: 2,
                            borderRadius: '10px',
                            borderStyle: 'dashed',
                            textTransform: 'none',
                            py: 1,
                        }}
                    >
                        Create Custom Role
                    </Button>
                )}

                <List disablePadding>
                    {filteredRoles.map((role) => {
                        const isSelected = role.id === selectedRoleId;
                        return (
                            <ListItemButton
                                key={role.id}
                                selected={isSelected}
                                onClick={() => onSelectRole(role.id)}
                                sx={{
                                    borderRadius: '10px',
                                    mb: 0.75,
                                    py: 1.25,
                                    px: 2,
                                    border: '1px solid transparent',
                                    transition: 'all 0.15s ease',
                                    '&.Mui-selected': {
                                        bgcolor: alpha(theme.palette.primary.main, 0.08),
                                        borderColor: alpha(theme.palette.primary.main, 0.25),
                                        '&:hover': {
                                            bgcolor: alpha(theme.palette.primary.main, 0.12),
                                        },
                                        '& .role-icon': {
                                            color: 'primary.main',
                                        },
                                    },
                                    '&:hover': {
                                        bgcolor: alpha(theme.palette.action.hover, 0.05),
                                    },
                                }}
                            >
                                <ShieldOutlinedIcon
                                    className="role-icon"
                                    sx={{
                                        mr: 2,
                                        fontSize: 20,
                                        color: 'text.disabled',
                                        transition: 'color 0.15s ease',
                                    }}
                                />
                                <ListItemText
                                    primary={role.description}
                                    secondary={`${role.userCount || 0} users mapped`}
                                    primaryTypographyProps={{
                                        fontSize: 14,
                                        color: isSelected ? 'primary.main' : 'text.primary',
                                    }}
                                    secondaryTypographyProps={{
                                        fontSize: 11,
                                        color: 'text.secondary',
                                    }}
                                />
                                <Chip
                                    label={role.code}
                                    size="small"
                                    sx={{
                                        height: 20,
                                        fontSize: 10,
                                        borderRadius: '6px',
                                        bgcolor: role.isActive
                                            ? alpha(theme.palette.success.main, 0.08)
                                            : alpha(theme.palette.text.disabled, 0.1),
                                        color: role.isActive ? 'success.dark' : 'text.secondary',
                                        border: 'none',
                                    }}
                                />
                            </ListItemButton>
                        );
                    })}
                </List>
            </Box>
        </Paper>
    );
}
