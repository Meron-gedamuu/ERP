import { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Typography,
    Stack,
    Box,
    useTheme,
    alpha,
} from '@mui/material';
import FileCopyOutlinedIcon from '@mui/icons-material/FileCopyOutlined';
import type { Role } from './types';

interface CloneRoleDialogProps {
    open: boolean;
    onClose: () => void;
    roles: Role[];
    selectedRoleId: string;
    onClone: (sourceRoleId: string, targetRoleId: string) => void;
}

export default function CloneRoleDialog({
    open,
    onClose,
    roles,
    selectedRoleId,
    onClone,
}: CloneRoleDialogProps) {
    const theme = useTheme();
    const [sourceRoleId, setSourceRoleId] = useState(selectedRoleId || '');
    const [targetRoleId, setTargetRoleId] = useState('');

    const handleConfirm = () => {
        if (sourceRoleId && targetRoleId && sourceRoleId !== targetRoleId) {
            onClone(sourceRoleId, targetRoleId);
            onClose();
            setTargetRoleId('');
        }
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="xs"
            PaperProps={{
                sx: {
                    borderRadius: '16px',
                    p: 1.5,
                },
            }}
        >
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pb: 1 }}>
                <Box
                    sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '8px',
                        bgcolor: alpha(theme.palette.primary.main, 0.12),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: theme.palette.primary.main,
                    }}
                >
                    <FileCopyOutlinedIcon fontSize="small" />
                </Box>
                <Typography variant="h6" fontWeight={700}>
                    Clone Privilege
                </Typography>
            </DialogTitle>

            <DialogContent>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Copy all privileges and access control settings from a source role to a destination role. This will overwrite existing permissions on the destination role.
                </Typography>

                <Stack spacing={2.5}>
                    <FormControl fullWidth size="small">
                        <InputLabel id="source-role-label">Source Role (Copy From)</InputLabel>
                        <Select
                            labelId="source-role-label"
                            value={sourceRoleId}
                            label="Source Role (Copy From)"
                            onChange={(e) => setSourceRoleId(e.target.value)}
                        >
                            {roles.map((role) => (
                                <MenuItem key={role.id} value={role.id}>
                                    {role.description} ({role.code})
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl fullWidth size="small">
                        <InputLabel id="target-role-label">Destination Role (Apply To)</InputLabel>
                        <Select
                            labelId="target-role-label"
                            value={targetRoleId}
                            label="Destination Role (Apply To)"
                            onChange={(e) => setTargetRoleId(e.target.value)}
                        >
                            {roles
                                .filter((role) => role.id !== sourceRoleId)
                                .map((role) => (
                                    <MenuItem key={role.id} value={role.id}>
                                        {role.description} ({role.code})
                                    </MenuItem>
                                ))}
                        </Select>
                    </FormControl>
                </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 1.5 }}>
                <Button
                    onClick={onClose}
                    variant="outlined"
                    color="inherit"
                    sx={{
                        borderRadius: '8px',
                        textTransform: 'none',
                    }}
                >
                    Cancel
                </Button>
                <Button
                    onClick={handleConfirm}
                    disabled={!sourceRoleId || !targetRoleId || sourceRoleId === targetRoleId}
                    variant="contained"
                    color="primary"
                    sx={{
                        borderRadius: '8px',
                        textTransform: 'none',
                        fontWeight: 600,
                    }}
                >
                    Clone Privileges
                </Button>
            </DialogActions>
        </Dialog>
    );
}
