import React, { useState, useMemo, useEffect } from 'react';
import {
    Box,
    Typography,
    Grid,
    Paper,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Switch,
    Slider,
    TextField,
    Select,
    MenuItem,
    Button,
    Chip,
    Avatar,
    useTheme,
    IconButton,
    InputAdornment,
    Tooltip,
    Skeleton,
} from '@mui/material';
import {
    Settings as SettingsIcon,
    Usb as UsbIcon,
    Monitor as MonitorIcon,
    Print as PrintIcon,
    Search as SearchIcon,
    Clear as ClearIcon,
    Tune as TuneIcon,
    Refresh as RefreshIcon,
    PhoneIphone as PhoneIcon,
    Laptop as LaptopIcon,
    Lan as LanIcon,
    Save as SaveIcon,
    RotateLeft as ResetIcon,
    InfoOutlined as InfoIcon,
    Sensors as SensorIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import getDeviceList from '../../api/device/getDeviceList';
import getConfiguration from '../../api/configuration/getConfiguration';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import setConfiguraton from '../../api/configuration/setConfiguration';

// Helper to format setting labels from ALL_CAPS / snake_case to clean Title Case
const formatLabel = (label: string): string => {
    if (!label) return '';
    const cleaned = label.replace(/_/g, ' ').toLowerCase();
    return cleaned.replace(/(^\w|\s\w)/g, (m) => m.toUpperCase());
};

// Helper to provide context-aware descriptions for device settings
const getSettingDescription = (label: string): string => {
    const upper = (label || '').toUpperCase();
    if (upper.includes('PRINT')) return 'Controls automatic printing behavior and receipt generation.';
    if (upper.includes('PAYMENT')) return 'Prompts operator to select a payment method during checkout.';
    if (upper.includes('WAITER')) return 'Requires waiter assignment before completing order transactions.';
    if (upper.includes('TABLE')) return 'Requires valid table number selection for dine-in orders.';
    if (upper.includes('CATEGORY')) return 'Applies table and waiter validation rules by item category.';
    return 'Configure operational preference for this connected device.';
};

// Helper for parsing boolean active states safely (handles 'True', 'False', true, false, 1, 0)
const isSettingActive = (value: any): boolean => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') {
        const lower = value.trim().toLowerCase();
        return lower === 'true' || lower === '1' || lower === 'yes' || lower === 'active';
    }
    return Boolean(value);
};

// Helper for selecting appropriate device icons
const getDeviceIcon = (deviceType: string, name: string) => {
    const lowerName = (name || '').toLowerCase();
    const lowerType = (deviceType || '').toLowerCase();
    if (lowerType.includes('printer') || lowerName.includes('printer')) return <PrintIcon fontSize="small" />;
    if (lowerType.includes('scanner') || lowerName.includes('scanner')) return <UsbIcon fontSize="small" />;
    if (lowerName.includes('phone') || lowerName.includes('mobile')) return <PhoneIcon fontSize="small" />;
    if (lowerName.includes('desktop') || lowerName.includes('pc') || lowerName.includes('pos')) return <LaptopIcon fontSize="small" />;
    return <MonitorIcon fontSize="small" />;
};

export default function DeviceSettings({ deviceType, deviceTypeCode }: { deviceType: string; deviceTypeCode: string }) {
    const theme = useTheme();
    const queryClient = useQueryClient();

    const { data: devices, isLoading: devicesLoading } = useQuery({
        enabled: !!deviceTypeCode,
        queryKey: ['devices', deviceTypeCode],
        queryFn: () => getDeviceList({ preference: deviceTypeCode, branch: '' }),
    });

    const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);

    // Fetch configuration for selected device
    const { data: configData, isLoading: configLoading } = useQuery({
        enabled: !!selectedDeviceId,
        queryKey: ['device-config', selectedDeviceId, deviceTypeCode],
        queryFn: () => getConfiguration({ reference: selectedDeviceId!, preference: deviceType }),
    });

    // Map raw device API data to UI model
    const mappedDevices = useMemo(() => {
        if (!devices || !Array.isArray(devices)) return [];
        return devices.map((d: any) => ({
            id: d.device?.code || d.code,
            name: d.deviceInfo?.description || d.name || 'Unnamed Device',
            type:
                d.device?.connectionType === 'LKUP000000169'
                    ? 'Printer'
                    : d.device?.connectionType === 'LKUP000000166'
                        ? 'Scanner'
                        : 'Terminal',
            status: 'online',
            lastSeen: 'Active',
            ip: d.ipParameter?.ip || '',
        }));
    }, [devices]);

    const [settings, setSettings] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [settingsSearchQuery, setSettingsSearchQuery] = useState('');

    // Auto-select first device if none selected
    useEffect(() => {
        if (mappedDevices.length > 0 && !selectedDeviceId) {
            setSelectedDeviceId(mappedDevices[0].id);
        }
    }, [mappedDevices, selectedDeviceId]);

    // Sync settings when configData updates
    useEffect(() => {
        if (configData && Array.isArray(configData)) {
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
                    })),
                },
            ];
            setSettings(newGroups);
        }
    }, [configData]);

    const setConfigMutation = useMutation({
        mutationFn: setConfiguraton,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['device-config', selectedDeviceId] });
            toast.success('Configuration saved successfully!');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to update setting');
        },
    });

    // Filter devices based on sidebar search input
    const filteredDevices = useMemo(() => {
        return mappedDevices.filter(
            (d) =>
                d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                d.ip.includes(searchQuery)
        );
    }, [mappedDevices, searchQuery]);

    const selectedDevice = useMemo(() => {
        return mappedDevices.find((d) => d.id === selectedDeviceId) || mappedDevices[0];
    }, [mappedDevices, selectedDeviceId]);

    // Filter settings based on settings search input
    const filteredSettings = useMemo(() => {
        return settings
            .map((group) => ({
                ...group,
                settings: group.settings.filter((s: any) => {
                    const formatted = formatLabel(s.label).toLowerCase();
                    const raw = s.label.toLowerCase();
                    const desc = getSettingDescription(s.label).toLowerCase();
                    const query = settingsSearchQuery.toLowerCase();
                    return formatted.includes(query) || raw.includes(query) || desc.includes(query);
                }),
            }))
            .filter((group) => group.settings.length > 0);
    }, [settings, settingsSearchQuery]);

    // Track unsaved changes
    const hasUnsavedChanges = useMemo(() => {
        if (!configData || !Array.isArray(configData) || !settings.length) return false;
        const currentFlat = settings.flatMap((g) => g.settings);
        return currentFlat.some((s: any) => {
            const original = configData.find((attr: any) => attr.attributeDefinition === s.id);
            return original && String(original.value) !== String(s.value);
        });
    }, [configData, settings]);

    const handleSettingChange = (groupId: string, settingId: string, newValue: any) => {
        setSettings((prev: any) =>
            prev.map((group: any) => {
                if (group.id === groupId) {
                    return {
                        ...group,
                        settings: group.settings.map((s: any) =>
                            s.id === settingId ? { ...s, value: newValue } : s
                        ),
                    };
                }
                return group;
            })
        );
    };

    const handleDiscard = () => {
        if (configData && Array.isArray(configData)) {
            const resetGroups = [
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
                    })),
                },
            ];
            setSettings(resetGroups);
            toast.success('Changes discarded');
        }
    };

    const handleSave = () => {
        if (!selectedDeviceId || !settings.length || !configData) return;

        // Filter only settings whose value has changed from original configData
        const payload = settings.flatMap((group) =>
            group.settings
                .filter((setting: any) => {
                    const original = configData.find((attr: any) => attr.attributeDefinition === setting.id);
                    return original && String(original.value) !== String(setting.value);
                })
                .map((setting: any) => ({
                    reference: selectedDeviceId,
                    remark: 'Updated via Device Settings UI',
                    branch: '',
                    attributeDefinition: setting.id,
                    currentValue: String(setting.value),
                }))
        );

        if (payload.length === 0) return;

        setConfigMutation.mutate(payload);
    };
    return (
        <Box sx={{ p: { xs: 1, md: 2 }, bgcolor: 'transparent', height: '100%' }}>
            <Grid container spacing={2.5} sx={{ height: '100%' }}>
                {/* Left Sidebar - Device List */}
                <Grid item xs={12} md={3.8} lg={3.5}>
                    <Paper
                        elevation={0}
                        sx={{
                            borderRadius: 3,
                            height: 'calc(100vh - 195px)',
                            minHeight: 520,
                            display: 'flex',
                            flexDirection: 'column',
                            border: '1px solid #e2e8f0',
                            bgcolor: 'rgba(255, 255, 255, 0.85)',
                            backdropFilter: 'blur(20px)',
                            overflow: 'hidden',
                            boxShadow: '0 4px 24px rgba(0, 0, 0, 0.04)',
                        }}
                    >
                        {/* Sidebar Header */}
                        <Box sx={{ p: 2.5, borderBottom: '1px solid #f1f5f9', bgcolor: '#ffffff' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                    <Avatar
                                        sx={{
                                            width: 32,
                                            height: 32,
                                            bgcolor: 'rgba(35, 155, 86, 0.1)',
                                            color: theme.palette.primary.main,
                                            fontWeight: 700,
                                        }}
                                    >
                                        <SensorIcon fontSize="small" />
                                    </Avatar>
                                    <Box>
                                        <Typography
                                            variant="subtitle1"
                                            sx={{ color: '#0f172a', lineHeight: 1.1 }}
                                        >
                                            {deviceType ? `${deviceType}s` : 'RMS Devices'}
                                        </Typography>
                                        <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 500 }}>
                                            Select device to configure
                                        </Typography>
                                    </Box>
                                </Box>
                                <Chip
                                    label={`${filteredDevices.length} registered`}
                                    size="small"
                                    sx={{
                                        height: 22,
                                        fontSize: '0.7rem',
                                        fontWeight: 700,
                                        bgcolor: '#f1f5f9',
                                        color: '#334155',
                                    }}
                                />
                            </Box>

                            {/* Device Search Bar */}
                            <TextField
                                fullWidth
                                size="small"
                                placeholder="Search by name or IP..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon sx={{ fontSize: 19, color: '#94a3b8' }} />
                                        </InputAdornment>
                                    ),
                                    endAdornment: searchQuery ? (
                                        <InputAdornment position="end">
                                            <IconButton size="small" onClick={() => setSearchQuery('')}>
                                                <ClearIcon sx={{ fontSize: 16 }} />
                                            </IconButton>
                                        </InputAdornment>
                                    ) : null,
                                    sx: {
                                        borderRadius: 2.5,
                                        bgcolor: '#f8fafc',
                                        fontSize: '0.875rem',
                                        '& fieldset': { borderColor: '#e2e8f0' },
                                        '&:hover fieldset': { borderColor: '#cbd5e1' },
                                        '&.Mui-focused fieldset': { borderColor: theme.palette.primary.main },
                                    },
                                }}
                            />
                        </Box>

                        {/* Device List */}
                        <List
                            sx={{
                                p: 1.5,
                                overflowY: 'auto',
                                flexGrow: 1,
                                '&::-webkit-scrollbar': { width: '5px' },
                                '&::-webkit-scrollbar-thumb': { bgcolor: '#cbd5e1', borderRadius: '10px' },
                            }}
                        >
                            {devicesLoading ? (
                                Array.from(new Array(5)).map((_, index) => (
                                    <Box key={index} sx={{ p: 1.5, mb: 1 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Skeleton variant="circular" width={38} height={38} />
                                            <Box sx={{ flexGrow: 1 }}>
                                                <Skeleton variant="text" width="70%" height={20} />
                                                <Skeleton variant="text" width="40%" height={14} />
                                            </Box>
                                        </Box>
                                    </Box>
                                ))
                            ) : filteredDevices.length === 0 ? (
                                <Box sx={{ py: 6, px: 2, textAlign: 'center' }}>
                                    <Avatar
                                        sx={{
                                            width: 48,
                                            height: 48,
                                            mx: 'auto',
                                            mb: 1.5,
                                            bgcolor: '#f1f5f9',
                                            color: '#94a3b8',
                                        }}
                                    >
                                        <SearchIcon />
                                    </Avatar>
                                    <Typography variant="body2" sx={{ fontWeight: 700, color: '#475569' }}>
                                        No devices found
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {searchQuery ? `No matches for "${searchQuery}"` : 'No registered devices available'}
                                    </Typography>
                                </Box>
                            ) : (
                                filteredDevices.map((device) => {
                                    const isSelected = selectedDeviceId === device.id;
                                    return (
                                        <ListItem key={device.id} disablePadding sx={{ mb: 0.8 }}>
                                            <ListItemButton
                                                selected={isSelected}
                                                onClick={() => setSelectedDeviceId(device.id)}
                                                sx={{
                                                    borderRadius: 2.5,
                                                    py: 1.25,
                                                    px: 1.5,
                                                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                                    border: '1px solid',
                                                    borderColor: isSelected ? theme.palette.primary.main : 'transparent',
                                                    bgcolor: isSelected
                                                        ? 'rgba(35, 155, 86, 0.08)'
                                                        : 'transparent',
                                                    '&.Mui-selected': {
                                                        bgcolor: 'rgba(35, 155, 86, 0.1)',
                                                        boxShadow: '0 4px 14px rgba(35, 155, 86, 0.12)',
                                                        '&:hover': {
                                                            bgcolor: 'rgba(35, 155, 86, 0.14)',
                                                        },
                                                    },
                                                    '&:hover:not(.Mui-selected)': {
                                                        bgcolor: '#f8fafc',
                                                        transform: 'translateX(3px)',
                                                    },
                                                }}
                                            >
                                                <ListItemIcon sx={{ minWidth: 44 }}>
                                                    <Avatar
                                                        sx={{
                                                            width: 36,
                                                            height: 36,
                                                            bgcolor: isSelected
                                                                ? theme.palette.primary.main
                                                                : 'rgba(241, 245, 249, 0.9)',
                                                            color: isSelected ? '#ffffff' : '#64748b',
                                                            transition: 'all 0.2s',
                                                        }}
                                                    >
                                                        {getDeviceIcon(deviceType, device.name)}
                                                    </Avatar>
                                                </ListItemIcon>
                                                <ListItemText
                                                    primary={
                                                        <Typography
                                                            variant="body2"
                                                            sx={{
                                                                // fontWeight: isSelected ? 800 : 600,
                                                                color: isSelected ? theme.palette.primary.main : '#1e293b',
                                                                fontSize: '0.875rem',
                                                            }}
                                                        >
                                                            {device.name}
                                                        </Typography>
                                                    }
                                                    secondary={
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.3 }}>
                                                            <Typography
                                                                variant="caption"
                                                                sx={{
                                                                    fontSize: '0.75rem',
                                                                    fontWeight: 500,
                                                                    color: '#64748b',
                                                                }}
                                                            >
                                                                {device.ip ? device.ip : ''}
                                                            </Typography>
                                                        </Box>
                                                    }
                                                />
                                            </ListItemButton>
                                        </ListItem>
                                    );
                                })
                            )}
                        </List>
                    </Paper>
                </Grid>

                {/* Right Content - Settings Configuration Panel */}
                <Grid item xs={12} md={8.2} lg={8.5}>
                    <Box sx={{ height: 'calc(100vh - 195px)', minHeight: 520 }}>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={selectedDeviceId || 'empty'}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                transition={{ duration: 0.2, ease: 'easeOut' }}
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
                                        background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                                        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.03)',
                                        overflow: 'hidden',
                                    }}
                                >
                                    {/* Header Area */}
                                    <Box
                                        sx={{
                                            p: 2.5,
                                            pb: 2,
                                            borderBottom: '1px solid #e2e8f0',
                                            bgcolor: '#ffffff',
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                justify: 'space-between',
                                                alignItems: 'center',
                                                flexWrap: 'wrap',
                                                gap: 2,
                                                mb: 2,
                                            }}
                                        >
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <Avatar
                                                    sx={{
                                                        width: 46,
                                                        height: 46,
                                                        bgcolor: 'rgba(35, 155, 86, 0.1)',
                                                        color: theme.palette.primary.main,
                                                        borderRadius: 2.5,
                                                    }}
                                                >
                                                    {getDeviceIcon(deviceType, selectedDevice?.name || '')}
                                                </Avatar>
                                                <Box>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                        <Typography
                                                            variant="h6"
                                                            sx={{
                                                                fontWeight: 800,
                                                                color: '#0f172a',
                                                                lineHeight: 1.2,
                                                                fontSize: '1.15rem',
                                                            }}
                                                        >
                                                            {selectedDevice?.name || 'Device Configuration'}
                                                        </Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 0.5 }}>
                                                        {selectedDevice?.ip && (
                                                            <Typography
                                                                variant="caption"
                                                                sx={{ color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 0.5 }}
                                                            >
                                                                <LanIcon sx={{ fontSize: 13 }} /> IP: {selectedDevice.ip}
                                                            </Typography>
                                                        )}
                                                        {selectedDeviceId && (
                                                            <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 500 }}>
                                                                ID: {selectedDeviceId}
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                </Box>
                                            </Box>


                                        </Box>

                                        {/* Settings Search Input */}
                                        <TextField
                                            fullWidth
                                            size="small"
                                            placeholder="Search settings by title or keyword..."
                                            value={settingsSearchQuery}
                                            onChange={(e) => setSettingsSearchQuery(e.target.value)}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <TuneIcon sx={{ fontSize: 18, color: '#94a3b8' }} />
                                                    </InputAdornment>
                                                ),
                                                endAdornment: settingsSearchQuery ? (
                                                    <InputAdornment position="end">
                                                        <IconButton size="small" onClick={() => setSettingsSearchQuery('')}>
                                                            <ClearIcon sx={{ fontSize: 16 }} />
                                                        </IconButton>
                                                    </InputAdornment>
                                                ) : null,
                                                sx: {
                                                    borderRadius: 2.5,
                                                    bgcolor: '#f8fafc',
                                                    border: '1px solid #e2e8f0',
                                                    '& fieldset': { border: 'none' },
                                                    '&:hover': { bgcolor: '#f1f5f9' },
                                                },
                                            }}
                                        />
                                    </Box>

                                    {/* Main Scrollable Settings Grid */}
                                    <Box
                                        sx={{
                                            flex: 1,
                                            overflowY: 'auto',
                                            p: 2.5,
                                            '&::-webkit-scrollbar': { width: '5px' },
                                            '&::-webkit-scrollbar-thumb': { bgcolor: '#cbd5e1', borderRadius: '10px' },
                                        }}
                                    >
                                        {filteredSettings.length === 0 && !configLoading ? (
                                            <Box sx={{ py: 8, textAlign: 'center' }}>
                                                <Avatar
                                                    sx={{
                                                        width: 52,
                                                        height: 52,
                                                        mx: 'auto',
                                                        mb: 2,
                                                        bgcolor: '#f1f5f9',
                                                        color: '#94a3b8',
                                                    }}
                                                >
                                                    <TuneIcon />
                                                </Avatar>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#334155' }}>
                                                    {settingsSearchQuery ? `No settings matching "${settingsSearchQuery}"` : 'No settings configured'}
                                                </Typography>
                                                {settingsSearchQuery && (
                                                    <Button
                                                        size="small"
                                                        onClick={() => setSettingsSearchQuery('')}
                                                        sx={{ mt: 1, textTransform: 'none', fontWeight: 600 }}
                                                    >
                                                        Clear search filter
                                                    </Button>
                                                )}
                                            </Box>
                                        ) : (
                                            filteredSettings.map((group) => (
                                                <Box key={group.id} sx={{ mb: 4 }}>
                                                    {/* Group Header */}
                                                    <Box
                                                        sx={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 1.25,
                                                            mb: 2,
                                                        }}
                                                    >
                                                        <Box
                                                            sx={{
                                                                width: 30,
                                                                height: 30,
                                                                borderRadius: 2,
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                bgcolor: 'rgba(35, 155, 86, 0.1)',
                                                                color: theme.palette.primary.main,
                                                            }}
                                                        >
                                                            {React.cloneElement(group.icon as React.ReactElement, { fontSize: 'small' })}
                                                        </Box>
                                                        <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#1e293b' }}>
                                                            {group.title}
                                                        </Typography>
                                                    </Box>

                                                    {/* Settings Grid */}
                                                    <Grid container spacing={2}>
                                                        {configLoading ? (
                                                            Array.from(new Array(4)).map((_, idx) => (
                                                                <Grid item xs={12} sm={6} key={idx}>
                                                                    <Box
                                                                        sx={{
                                                                            p: 2.5,
                                                                            borderRadius: 3,
                                                                            border: '1px solid #f1f5f9',
                                                                            bgcolor: '#ffffff',
                                                                        }}
                                                                    >
                                                                        <Skeleton variant="text" width="60%" height={24} sx={{ mb: 1 }} />
                                                                        <Skeleton variant="rectangular" width="100%" height={38} sx={{ borderRadius: 2 }} />
                                                                    </Box>
                                                                </Grid>
                                                            ))
                                                        ) : (
                                                            group.settings.map((setting: any) => {
                                                                const active = isSettingActive(setting.value);
                                                                const formattedTitle = formatLabel(setting.label);
                                                                const description = getSettingDescription(setting.label);

                                                                return (
                                                                    <Grid item xs={12} sm={6} key={setting.id}>
                                                                        <Paper
                                                                            elevation={0}
                                                                            sx={{
                                                                                p: 2.25,
                                                                                borderRadius: 3,
                                                                                border: '1px solid',
                                                                                borderColor: active && setting.type === 'boolean'
                                                                                    ? 'rgba(34, 197, 94, 0.35)'
                                                                                    : '#e2e8f0',
                                                                                bgcolor: '#ffffff',
                                                                                transition: 'all 0.2s ease-in-out',
                                                                                position: 'relative',
                                                                                boxShadow: active && setting.type === 'boolean'
                                                                                    ? '0 4px 16px rgba(34, 197, 94, 0.06)'
                                                                                    : '0 2px 8px rgba(0,0,0,0.02)',
                                                                                '&:hover': {
                                                                                    borderColor: theme.palette.primary.main,
                                                                                    boxShadow: '0 6px 20px rgba(35, 155, 86, 0.1)',
                                                                                    transform: 'translateY(-1px)',
                                                                                },
                                                                            }}
                                                                        >
                                                                            {/* Header Title & Info Tooltip */}
                                                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                                                                                <Typography
                                                                                    variant="subtitle2"
                                                                                    sx={{
                                                                                        fontWeight: 700,
                                                                                        color: '#0f172a',
                                                                                        fontSize: '0.875rem',
                                                                                        lineHeight: 1.3,
                                                                                    }}
                                                                                >
                                                                                    {formattedTitle}
                                                                                </Typography>
                                                                                <Tooltip title={description} arrow placement="top">
                                                                                    <IconButton size="small" sx={{ p: 0.25, color: '#94a3b8' }}>
                                                                                        <InfoIcon sx={{ fontSize: 16 }} />
                                                                                    </IconButton>
                                                                                </Tooltip>
                                                                            </Box>

                                                                            <Typography
                                                                                variant="caption"
                                                                                sx={{
                                                                                    display: 'block',
                                                                                    color: '#64748b',
                                                                                    fontSize: '0.75rem',
                                                                                    mb: 2,
                                                                                    lineHeight: 1.4,
                                                                                    minHeight: 32,
                                                                                }}
                                                                            >
                                                                                {description}
                                                                            </Typography>

                                                                            {/* Setting Controls */}
                                                                            {setting.type === 'boolean' && (
                                                                                <Box
                                                                                    sx={{
                                                                                        display: 'flex',
                                                                                        alignItems: 'center',
                                                                                        justify: 'space-between',
                                                                                        pt: 1,
                                                                                        borderTop: '1px solid #f1f5f9',
                                                                                    }}
                                                                                >
                                                                                    <Chip
                                                                                        icon={
                                                                                            <Box
                                                                                                sx={{
                                                                                                    width: 6,
                                                                                                    height: 6,
                                                                                                    borderRadius: '50%',
                                                                                                    bgcolor: active ? '#22c55e' : '#94a3b8',
                                                                                                    ml: 1,
                                                                                                }}
                                                                                            />
                                                                                        }
                                                                                        label={active ? 'Active' : 'Inactive'}
                                                                                        size="small"
                                                                                        sx={{
                                                                                            height: 24,
                                                                                            fontWeight: 700,
                                                                                            fontSize: '0.725rem',
                                                                                            bgcolor: active
                                                                                                ? 'rgba(34, 197, 94, 0.1)'
                                                                                                : '#f1f5f9',
                                                                                            color: active ? '#16a34a' : '#64748b',
                                                                                            border: '1px solid',
                                                                                            borderColor: active
                                                                                                ? 'rgba(34, 197, 94, 0.25)'
                                                                                                : '#e2e8f0',
                                                                                        }}
                                                                                    />
                                                                                    <Switch
                                                                                        size="medium"
                                                                                        checked={active}
                                                                                        onChange={(e) =>
                                                                                            handleSettingChange(
                                                                                                group.id,
                                                                                                setting.id,
                                                                                                e.target.checked ? 'True' : 'False'
                                                                                            )
                                                                                        }
                                                                                        sx={{
                                                                                            '& .MuiSwitch-switchBase.Mui-checked': {
                                                                                                color: theme.palette.primary.main,
                                                                                            },
                                                                                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                                                                                bgcolor: theme.palette.primary.main,
                                                                                            },
                                                                                        }}
                                                                                    />
                                                                                </Box>
                                                                            )}

                                                                            {setting.type === 'text' && (
                                                                                <TextField
                                                                                    fullWidth
                                                                                    size="small"
                                                                                    value={setting.value}
                                                                                    onChange={(e) =>
                                                                                        handleSettingChange(group.id, setting.id, e.target.value)
                                                                                    }
                                                                                    sx={{
                                                                                        '& .MuiOutlinedInput-root': {
                                                                                            bgcolor: '#f8fafc',
                                                                                            borderRadius: 2,
                                                                                            fontWeight: 600,
                                                                                            fontSize: '0.875rem',
                                                                                            '& fieldset': { borderColor: '#e2e8f0' },
                                                                                            '&:hover fieldset': {
                                                                                                borderColor: theme.palette.primary.main,
                                                                                            },
                                                                                        },
                                                                                    }}
                                                                                />
                                                                            )}

                                                                            {setting.type === 'combo' && (
                                                                                <Select
                                                                                    fullWidth
                                                                                    size="small"
                                                                                    value={setting.value}
                                                                                    onChange={(e) =>
                                                                                        handleSettingChange(group.id, setting.id, e.target.value)
                                                                                    }
                                                                                    sx={{
                                                                                        bgcolor: '#f8fafc',
                                                                                        borderRadius: 2,
                                                                                        fontWeight: 600,
                                                                                        fontSize: '0.875rem',
                                                                                        '& .MuiOutlinedInput-notchedOutline': {
                                                                                            borderColor: '#e2e8f0',
                                                                                        },
                                                                                        '&:hover .MuiOutlinedInput-notchedOutline': {
                                                                                            borderColor: theme.palette.primary.main,
                                                                                        },
                                                                                    }}
                                                                                >
                                                                                    {setting.options?.map((opt: any) => (
                                                                                        <MenuItem key={opt} value={opt} sx={{ fontWeight: 600 }}>
                                                                                            {opt}
                                                                                        </MenuItem>
                                                                                    ))}
                                                                                </Select>
                                                                            )}

                                                                            {setting.type === 'number' && (
                                                                                <Box sx={{ px: 1, mt: 1 }}>
                                                                                    <Slider
                                                                                        size="medium"
                                                                                        value={setting.value as number}
                                                                                        onChange={(_, val) =>
                                                                                            handleSettingChange(group.id, setting.id, val)
                                                                                        }
                                                                                        valueLabelDisplay="auto"
                                                                                        sx={{
                                                                                            color: theme.palette.primary.main,
                                                                                            '& .MuiSlider-thumb': {
                                                                                                boxShadow: '0 0 10px rgba(35, 155, 86, 0.3)',
                                                                                            },
                                                                                        }}
                                                                                    />
                                                                                </Box>
                                                                            )}
                                                                        </Paper>
                                                                    </Grid>
                                                                );
                                                            })
                                                        )}
                                                    </Grid>
                                                </Box>
                                            ))
                                        )}
                                    </Box>

                                    {/* Sticky Footer Bar */}
                                    <Box
                                        sx={{
                                            p: 2,
                                            px: 3,
                                            borderTop: '1px solid #e2e8f0',
                                            bgcolor: 'rgba(255, 255, 255, 0.95)',
                                            backdropFilter: 'blur(10px)',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                        }}
                                    >
                                        {/* Status / Modification Badge */}
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            {hasUnsavedChanges && (
                                                <Chip
                                                    label="Unsaved Changes"
                                                    size="small"
                                                    sx={{
                                                        height: 24,
                                                        fontWeight: 700,
                                                        fontSize: '0.725rem',
                                                        bgcolor: '#fff7ed',
                                                        color: '#ea580c',
                                                        border: '1px solid #ffedd5',
                                                    }}
                                                />
                                            )}
                                        </Box>

                                        {/* Actions */}
                                        <Box sx={{ display: 'flex', gap: 1.5 }}>
                                            <Button
                                                variant="outlined"
                                                color="inherit"
                                                size="medium"
                                                onClick={handleDiscard}
                                                disabled={!hasUnsavedChanges}
                                                startIcon={<ResetIcon fontSize="small" />}
                                                sx={{
                                                    fontWeight: 700,
                                                    px: 2.5,
                                                    borderRadius: 2.5,
                                                    textTransform: 'none',
                                                    color: '#64748b',
                                                    borderColor: '#cbd5e1',
                                                    '&:hover': {
                                                        bgcolor: '#f1f5f9',
                                                        borderColor: '#94a3b8',
                                                    },
                                                }}
                                            >
                                                Discard Changes
                                            </Button>

                                            <Button
                                                variant="contained"
                                                size="medium"
                                                onClick={handleSave}
                                                disabled={
                                                    setConfigMutation.isPending ||
                                                    !hasUnsavedChanges ||
                                                    !configData ||
                                                    (Array.isArray(configData) && configData.length === 0)
                                                }
                                                startIcon={<SaveIcon fontSize="small" />}
                                                sx={{
                                                    px: 3.5,
                                                    py: 1,
                                                    fontWeight: 800,
                                                    textTransform: 'none',
                                                    borderRadius: 2.5,
                                                    bgcolor: theme.palette.primary.main,
                                                    boxShadow: '0 6px 18px rgba(35, 155, 86, 0.25)',
                                                    '&:hover': {
                                                        bgcolor: '#1e8449',
                                                        boxShadow: '0 8px 22px rgba(35, 155, 86, 0.35)',
                                                    },
                                                    minWidth: 170,
                                                }}
                                            >
                                                {setConfigMutation.isPending ? 'Applying...' : 'Apply Configuration'}
                                            </Button>
                                        </Box>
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