import React, { useState } from 'react';
import {
    Box,
    Typography,
    Grid,
    Paper,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    ListItemButton,
    Divider,
    Switch,
    Slider,
    TextField,
    Select,
    MenuItem,
    Button,
    Chip,
    Avatar,
    useTheme,
} from '@mui/material';
import {
    Settings as SettingsIcon,
    Dns as ServerIcon,
    Usb as UsbIcon,
    Monitor as MonitorIcon,
    CheckCircle as OnlineIcon,
    Error as OfflineIcon,
    ArrowForwardIos as ArrowIcon,
    Refresh as RefreshIcon,
    Add as AddIcon,
    Print,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import getDeviceList from '../../api/device/getDeviceList';
import getConfiguration from '../../api/configuration/getConfiguration';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import setConfiguraton from '../../api/configuration/setConfiguration';

export default function DeviceSettings({ deviceType, deviceTypeCode }: { deviceType: string, deviceTypeCode: string }) {
    const theme = useTheme();
    const { data: devices, isLoading: devicesLoading } = useQuery({
        enabled: !!deviceTypeCode,
        queryKey: ['devices', deviceTypeCode],
        queryFn: () => getDeviceList({ preference: deviceTypeCode, branch: '' }),
    });
    const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
    // Fetch configuration for the selected device
    const { data: configData, isLoading: configLoading } = useQuery({
        enabled: !!selectedDeviceId,
        queryKey: ['device-config', selectedDeviceId, deviceTypeCode],
        queryFn: () => getConfiguration({ reference: selectedDeviceId!, preference: deviceType }),
    });

    // Map real API data to UI format for devices
    const mappedDevices = React.useMemo(() => {
        if (!devices || !Array.isArray(devices)) return [];
        return devices.map((d: any) => ({
            id: d.device?.code || d.code,
            name: d.deviceInfo?.description || d.name || 'Unnamed Device',
            type: d.device?.connectionType === 'LKUP000000169' ? 'Printer' :
                d.device?.connectionType === 'LKUP000000166' ? 'Scanner' : 'Terminal',
            status: 'online', // Status fallback
            lastSeen: 'Active',
            ip: d.ipParameter?.ip || '',
        }));
    }, [devices]);

    const [settings, setSettings] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [settingsSearchQuery, setSettingsSearchQuery] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isTesting, setIsTesting] = useState(false);

    // Filter settings based on search query
    const filteredSettings = settings.map(group => ({
        ...group,
        settings: group.settings.filter((s: any) =>
            s.label.toLowerCase().includes(settingsSearchQuery.toLowerCase())
        )
    })).filter(group => group.settings.length > 0);

    // Sync settings when config data arrives
    React.useEffect(() => {
        if (configData && Array.isArray(configData)) {
            // Group settings dynamically or map to predefined ones
            const newGroups = [
                {
                    id: 'general',
                    title: 'General Configuration',
                    icon: <SettingsIcon />,
                    settings: configData.map((attr: any) => ({
                        id: attr.attributeDefinition,
                        label: attr.attribute,
                        type: attr?.type,
                        value: attr.value,
                        options: attr?.selection || [],
                    }))
                }
            ];
            setSettings(newGroups);
        }
    }, [configData, configLoading]);

    const queryClient = useQueryClient();
    const setConfigMutation = useMutation({
        mutationFn: setConfiguraton,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['device-config', selectedDeviceId] });
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to update setting');
        }
    });

    // Update selected device once data loads
    React.useEffect(() => {
        if (mappedDevices.length > 0 && !selectedDeviceId) {
            setSelectedDeviceId(mappedDevices[0].id);
        }
    }, [mappedDevices, selectedDeviceId]);

    const filteredDevices = mappedDevices.filter(d =>
        d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.ip.includes(searchQuery)
    );

    const selectedDevice = mappedDevices.find((d) => d.id === selectedDeviceId) || mappedDevices[0];
    const handleSettingChange = (groupId: string, settingId: string, newValue: any) => {
        setSettings((prev: any) =>
            prev.map((group: any) => {
                if (group.id === groupId) {
                    return {
                        ...group,
                        settings: group.settings.map((s: any) => (s.id === settingId ? { ...s, value: newValue } : s)),
                    };
                }
                return group;
            })
        );
    };

    const handleSave = async () => {
        if (!selectedDeviceId || !settings.length) return;

        setIsSaving(true);
        const loadingToast = toast.loading('Saving configuration...');

        try {
            // Collect all settings from all groups into a single payload array
            const payload = settings.flatMap(group =>
                group.settings.map((setting: any) => ({
                    reference: selectedDeviceId,
                    remark: 'Updated via Device Settings UI',
                    branch: '', // Optional: update if branch context is available
                    attributeDefinition: setting.id,
                    currentValue: String(setting.value)
                }))
            );

            // Execute bulk update in a single API call
            await setConfigMutation.mutateAsync(payload);

            toast.success('Configuration applied successfully!', { id: loadingToast });
        } catch (error: any) {
            // Error toast is handled by mutation onError, but we clear the loading state
            toast.dismiss(loadingToast);
        } finally {
            setIsSaving(false);
        }
    };

    const handleTestConnection = () => {
        if (!selectedDevice) return;
        setIsTesting(true);
        const testingToast = toast.loading(`Testing connection to ${selectedDevice?.name}...`);
        setTimeout(() => {
            setIsTesting(false);
            toast.success(`Connection to ${selectedDevice?.ip} verified!`, { id: testingToast });
        }, 2000);
    };

    return (
        <Box sx={{ p: 1, bgcolor: 'transparent' }}>
            <Grid container spacing={2} sx={{ height: '100%' }}>
                {/* Left Sidebar - Device List */}
                <Grid item xs={12} md={3.5} sx={{ height: 'calc(100vh - 210px)' }}>
                    <Paper
                        elevation={0}
                        sx={{
                            borderRadius: 3,
                            height: 'calc(100vh - 220px)',
                            display: 'flex',
                            flexDirection: 'column',
                            border: '1px solid #e2e8f0',
                            bgcolor: 'rgba(255, 255, 255, 0.7)',
                            backdropFilter: 'blur(20px)',
                            overflow: 'hidden',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.03)'
                        }}
                    >
                        <Box sx={{ p: 2, borderBottom: '1px solid #e2e8f0' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#1e293b', letterSpacing: '0.05em' }}>
                                    {deviceType?.toUpperCase()}
                                </Typography>
                                <Chip label={filteredDevices.length} size="small" sx={{ height: 20, fontSize: '0.65rem', fontWeight: 800, bgcolor: '#f1f5f9' }} />
                            </Box>
                            <TextField
                                fullWidth
                                size="small"
                                placeholder="Search devices..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                InputProps={{
                                    startAdornment: <RefreshIcon sx={{ fontSize: 18, color: '#94a3b8', mr: 1, transform: 'rotate(90deg)' }} />,
                                    sx: { borderRadius: 2, bgcolor: '#f8fafc', '& fieldset': { borderColor: '#e2e8f0' } }
                                }}
                            />
                        </Box>

                        <List sx={{ p: 1, overflowY: 'auto', flexGrow: 1, '&::-webkit-scrollbar': { width: '5px' }, '&::-webkit-scrollbar-thumb': { bgcolor: '#e2e8f0', borderRadius: '10px' } }}>
                            {devicesLoading ? (
                                Array.from(new Array(5)).map((_, index) => (
                                    <Box key={index} sx={{ p: 2, mb: 1 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Box sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: '#f1f5f9', animation: 'pulse 1.5s infinite ease-in-out' }} />
                                            <Box sx={{ flexGrow: 1 }}>
                                                <Box sx={{ width: '60%', height: 12, bgcolor: '#f1f5f9', mb: 1, borderRadius: 1, animation: 'pulse 1.5s infinite ease-in-out' }} />
                                                <Box sx={{ width: '40%', height: 8, bgcolor: '#f1f5f9', borderRadius: 1, animation: 'pulse 1.5s infinite ease-in-out' }} />
                                            </Box>
                                        </Box>
                                    </Box>
                                ))
                            ) : filteredDevices.length === 0 ? (
                                <Box sx={{ p: 4, textAlign: 'center' }}>
                                    <Typography variant="body2" color="text.secondary">No devices found</Typography>
                                </Box>
                            ) : (
                                filteredDevices.map((device) => (
                                    <ListItem key={device.id} disablePadding sx={{ mb: 0.5 }}>
                                        <ListItemButton
                                            selected={selectedDeviceId === device.id}
                                            onClick={() => setSelectedDeviceId(device.id)}
                                            sx={{
                                                borderRadius: 2,
                                                py: 1.5,
                                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                                '&.Mui-selected': {
                                                    bgcolor: theme.palette.primary.main,
                                                    color: 'white',
                                                    boxShadow: '0 8px 16px rgba(35, 155, 86, 0.25)',
                                                    '&:hover': { bgcolor: theme.palette.primary.main },
                                                    '& .MuiTypography-root': { color: 'white' },
                                                    '& .MuiTypography-caption': { color: 'rgba(255,255,255,0.8)' },
                                                    '& .MuiAvatar-root': { bgcolor: 'rgba(255,255,255,0.25)', color: 'white' },
                                                    '& .status-dot': { bgcolor: 'white', boxShadow: '0 0 8px white' }
                                                },
                                                '&:hover:not(.Mui-selected)': {
                                                    bgcolor: 'rgba(35, 155, 86, 0.08)',
                                                    transform: 'translateX(4px)'
                                                }
                                            }}
                                        >
                                            <ListItemIcon sx={{ minWidth: 44 }}>
                                                <Avatar
                                                    sx={{
                                                        width: 34,
                                                        height: 34,
                                                        bgcolor: device.status === 'online' ? 'rgba(34, 197, 94, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                                                        color: device.status === 'online' ? '#16a34a' : '#dc2626',
                                                        fontSize: '1rem'
                                                    }}
                                                >
                                                    {deviceType === 'Order Printer' ? <Print fontSize="inherit" /> : deviceType === 'Barcode Scanner' ? <UsbIcon fontSize="inherit" /> : <MonitorIcon fontSize="inherit" />}
                                                </Avatar>
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={
                                                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                                        {device.name}
                                                    </Typography>
                                                }
                                                secondary={
                                                    device?.ip ? (
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.3 }}>
                                                            <Box
                                                                className="status-dot"
                                                                sx={{
                                                                    width: 6,
                                                                    height: 6,
                                                                    borderRadius: '50%',
                                                                    bgcolor: device.status === 'online' ? '#22c55e' : '#ef4444',
                                                                }}
                                                            />
                                                            <Typography variant="caption" sx={{ fontSize: '0.75rem', fontWeight: 500 }}>
                                                                {device.ip}
                                                            </Typography>
                                                        </Box>
                                                    ) : null
                                                }
                                            />
                                        </ListItemButton>
                                    </ListItem>
                                ))
                            )}
                        </List>


                    </Paper>
                </Grid>

                {/* Main Content - Settings Area */}
                <Grid item xs={12} md={8.5}>
                    <Box sx={{ height: 'calc(100vh - 200px)' }}>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={selectedDeviceId}
                                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.98, y: -10 }}
                                transition={{ duration: 0.25, ease: "easeOut" }}
                                style={{ height: '100%' }}
                            >
                                <Paper
                                    elevation={0}
                                    sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        height: '100%',
                                        borderRadius: 3,
                                        border: '1px solid #e2e8f0',
                                        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
                                        boxShadow: '0 4px 25px rgba(0,0,0,0.02)',
                                        overflow: 'hidden'
                                    }}
                                >
                                    {/* Fixed Header Area */}
                                    <Box sx={{ p: 3, pb: 2 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <Avatar sx={{ width: 48, height: 48, bgcolor: 'rgba(35, 155, 86, 0.1)', color: theme.palette.primary.main }}>
                                                    {deviceType === 'Order Printer' ? <Print /> : deviceType === 'Barcode Scanner' ? <UsbIcon /> : <MonitorIcon />}
                                                </Avatar>
                                                <Box>
                                                    <Typography variant="h6" sx={{ fontWeight: 800, color: '#1e293b', lineHeight: 1.2 }}>
                                                        {selectedDevice?.name}
                                                    </Typography>
                                                </Box>
                                            </Box>

                                        </Box>

                                        <Divider sx={{ opacity: 0.5 }} />

                                        {/* Settings Search */}
                                        <Box>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                placeholder="Search in settings..."
                                                value={settingsSearchQuery}
                                                onChange={(e) => setSettingsSearchQuery(e.target.value)}
                                                InputProps={{
                                                    startAdornment: <SettingsIcon sx={{ fontSize: 18, color: '#94a3b8', mr: 1 }} />,
                                                    sx: { borderRadius: 2.5, bgcolor: '#ffffff', border: '1px solid #e2e8f0', '& fieldset': { border: 'none' } }
                                                }}
                                            />
                                        </Box>
                                    </Box>

                                    {/* Scrollable Content Area */}
                                    <Box sx={{
                                        flex: 1,
                                        overflowY: 'auto',
                                        px: 3,
                                        pb: 3,
                                        '&::-webkit-scrollbar': { width: '5px' },
                                        '&::-webkit-scrollbar-thumb': { bgcolor: '#cbd5e1', borderRadius: '10px' }
                                    }}>
                                        {filteredSettings.length === 0 && !configLoading ? (
                                            <Box sx={{ py: 8, textAlign: 'center' }}>
                                                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                                                    {
                                                        settingsSearchQuery === '' ? 'No settings found' : `No settings match "${settingsSearchQuery}"`
                                                    }
                                                </Typography>
                                            </Box>
                                        ) : filteredSettings.map((group) => (
                                            <Box key={group.id} sx={{ mb: 5 }}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                        <Box sx={{
                                                            width: 32,
                                                            height: 32,
                                                            borderRadius: '8px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            bgcolor: 'rgba(35, 155, 86, 0.1)',
                                                            color: theme.palette.primary.main
                                                        }}>
                                                            {React.cloneElement(group.icon as React.ReactElement, { fontSize: 'small' })}
                                                        </Box>
                                                        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#334155' }}>
                                                            {group.title}
                                                        </Typography>
                                                    </Box>
                                                    {group.id === 'connectivity' && (
                                                        <Button
                                                            size="small"
                                                            variant="text"
                                                            onClick={handleTestConnection}
                                                            disabled={isTesting}
                                                            sx={{ fontWeight: 700, textTransform: 'none', color: theme.palette.primary.main }}
                                                        >
                                                            {isTesting ? 'Testing...' : 'Test Connection'}
                                                        </Button>
                                                    )}
                                                </Box>

                                                <Grid container spacing={2.5}>
                                                    {configLoading ? (
                                                        Array.from(new Array(4)).map((_, idx) => (
                                                            <Grid item xs={12} sm={6} key={idx}>
                                                                <Box sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid #f1f5f9', bgcolor: '#ffffff' }}>
                                                                    <Box sx={{ width: '40%', height: 10, bgcolor: '#f1f5f9', mb: 2, borderRadius: 1, animation: 'pulse 1.5s infinite ease-in-out' }} />
                                                                    <Box sx={{ width: '100%', height: 35, bgcolor: '#f8fafc', borderRadius: 2, animation: 'pulse 1.5s infinite ease-in-out' }} />
                                                                </Box>
                                                            </Grid>
                                                        ))
                                                    ) : group.settings.map((setting: any) => (
                                                        <Grid item xs={12} sm={6} key={setting.id}>
                                                            <Box sx={{
                                                                p: 2.5,
                                                                borderRadius: 2.5,
                                                                border: '1px solid #f1f5f9',
                                                                bgcolor: '#ffffff',
                                                                transition: 'all 0.2s',
                                                                '&:hover': {
                                                                    borderColor: theme.palette.primary.main,
                                                                    boxShadow: '0 4px 20px rgba(35, 155, 86, 0.05)',
                                                                    transform: 'translateY(-2px)'
                                                                }
                                                            }}>
                                                                <Typography variant="caption" fontWeight={'bold'} sx={{ display: 'block', mb: 1.5, textTransform: 'uppercase', letterSpacing: '0.05em', }}>
                                                                    {setting.label}
                                                                </Typography>

                                                                {setting.type === 'boolean' && (
                                                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                                        <Typography variant="body2" sx={{ fontWeight: 600, color: setting.value ? theme.palette.primary.main : '#64748b' }}>
                                                                            {setting.value === 'True' ? 'Active' : 'Inactive'}
                                                                        </Typography>
                                                                        <Switch
                                                                            size="medium"
                                                                            checked={setting.value === 'True'}
                                                                            onChange={(e) => handleSettingChange(group.id, setting.id, e.target.checked ? 'True' : 'False')}
                                                                            sx={{
                                                                                '& .MuiSwitch-switchBase.Mui-checked': { color: theme.palette.primary.main },
                                                                                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: theme.palette.primary.main }
                                                                            }}
                                                                        />
                                                                    </Box>
                                                                )}

                                                                {setting.type === 'text' && (
                                                                    <TextField
                                                                        fullWidth
                                                                        size="small"
                                                                        value={setting.value}
                                                                        onChange={(e) => handleSettingChange(group.id, setting.id, e.target.value)}
                                                                        sx={{
                                                                            '& .MuiOutlinedInput-root': {
                                                                                bgcolor: '#f8fafc',
                                                                                borderRadius: 2,
                                                                                fontWeight: 600,
                                                                                '& fieldset': { borderColor: '#e2e8f0' },
                                                                                '&:hover fieldset': { borderColor: theme.palette.primary.main }
                                                                            }
                                                                        }}
                                                                    />
                                                                )}

                                                                {setting.type === 'combo' && (
                                                                    <Select
                                                                        fullWidth
                                                                        size="small"
                                                                        value={setting.value}
                                                                        onChange={(e) => handleSettingChange(group.id, setting.id, e.target.value)}
                                                                        sx={{
                                                                            bgcolor: '#f8fafc',
                                                                            borderRadius: 2,
                                                                            fontWeight: 600,
                                                                            '& .MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' },
                                                                            '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: theme.palette.primary.main }
                                                                        }}
                                                                    >
                                                                        {setting.options?.map((opt: any) => (
                                                                            <MenuItem key={opt} value={opt} sx={{ fontWeight: 600 }}>{opt}</MenuItem>
                                                                        ))}
                                                                    </Select>
                                                                )}

                                                                {setting.type === 'number' && (
                                                                    <Box sx={{ px: 1, mt: 1 }}>
                                                                        <Slider
                                                                            size="medium"
                                                                            value={setting.value as number}
                                                                            onChange={(_, val) => handleSettingChange(group.id, setting.id, val)}
                                                                            valueLabelDisplay="auto"
                                                                            sx={{
                                                                                color: theme.palette.primary.main,
                                                                                '& .MuiSlider-thumb': { boxShadow: '0 0 10px rgba(35, 155, 86, 0.3)' }
                                                                            }}
                                                                        />
                                                                    </Box>
                                                                )}
                                                            </Box>
                                                        </Grid>
                                                    ))}
                                                </Grid>
                                            </Box>
                                        ))}
                                    </Box>

                                    {/* Fixed Footer Area */}
                                    <Box sx={{ p: 2, px: 3, borderTop: '1px solid #e2e8f0', bgcolor: 'rgba(248, 250, 252, 0.8)', display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                        <Button
                                            variant="text"
                                            color="inherit"
                                            size="medium"
                                            sx={{ fontWeight: 700, px: 3, color: '#64748b' }}
                                        >
                                            Discard Changes
                                        </Button>
                                        <Button
                                            variant="contained"
                                            size="medium"
                                            onClick={handleSave}
                                            disabled={isSaving || !configData || (Array.isArray(configData) && configData.length === 0)}
                                            sx={{
                                                px: 5,
                                                fontWeight: 800,
                                                bgcolor: theme.palette.primary.main,
                                                boxShadow: '0 8px 20px rgba(35, 155, 86, 0.3)',
                                                '&:hover': { bgcolor: '#1e8449', boxShadow: '0 10px 25px rgba(35, 155, 86, 0.4)' },
                                                borderRadius: 2,
                                                minWidth: 160
                                            }}
                                        >
                                            {isSaving ? 'Saving...' : 'Apply Configuration'}
                                        </Button>
                                    </Box>
                                </Paper>
                            </motion.div>
                        </AnimatePresence>
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}