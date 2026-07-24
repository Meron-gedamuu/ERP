import {
    alpha,
    Autocomplete,
    Box,
    Button,
    CircularProgress,
    FormControlLabel,
    InputAdornment,
    MenuItem,
    Paper,
    Select,
    Stack,
    Switch,
    TextField,
    Tooltip,
    Typography,
    useTheme,
} from '@mui/material';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import setConfiguration from '../../../../api/settings/idSettings/createIdSetting';
import updateIdSetting from '../../../../api/settings/idSettings/updateIdSetting';
import getDevicesByType from '../../../../api/device/getDevicesByType';
import getOrganizationDef from '../../../../api/User/getOrganizationDef';
import toast from 'react-hot-toast';
import FingerprintOutlinedIcon from '@mui/icons-material/FingerprintOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import type { IdSettingRecord } from './IdSettingsList';

const COMPONENT = 'CoMP000000188';

// ── Types ─────────────────────────────────────────────────────────────────────
interface IdDefForm {
    description: string;
    prefix: string;
    prefixSeparator: string;
    length: number | '';
    suffix: string;
    suffixSeparator: string;
}

interface DeviceOption {
    code: string;
    name: string;
    branch: string;
    branchName: string;
    hostName: string;
    [key: string]: any;
}

interface BranchOption {
    code: string;
    description: string;
    [key: string]: any;
}

interface IdSetForm {
    startFrom: number | '';
    isFlexible: boolean;
    device: DeviceOption | null;
    organizationUnit: BranchOption | null;
    currentValue: number | '';
}

const SUFFIX_OPTIONS = [
    { value: 'YY', label: 'YY — Current Year (2-digit)' },
    { value: 'OU', label: 'OU — Organisation Unit' },
];

const DEVICE_TYPE = 'PREFE000000027';

export interface IdSettingFormProps {
    reference: string;
    initialData?: IdSettingRecord;
    onSuccess?: () => void;
    onCancel?: () => void;
}

// ── Live preview of code pattern ──────────────────────────────────────────────
function CodePreview({ def }: { def: IdDefForm }) {
    const theme = useTheme();
    const digits = '0'.repeat(Math.max(1, Number(def.length) || 4));
    const parts: string[] = [];
    if (def.prefix) parts.push(def.prefix + (def.prefixSeparator || ''));
    parts.push(digits);
    if (def.suffix) parts.push((def.suffixSeparator || '') + def.suffix);
    const preview = parts.join('');

    return (
        <Box
            sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                bgcolor: alpha(theme.palette.primary.main, 0.08),
                border: '1px solid',
                borderColor: alpha(theme.palette.primary.main, 0.25),
                borderRadius: '8px',
                px: 1.5,
                py: 0.6,
                fontFamily: 'monospace',
                fontSize: 13,
                fontWeight: 700,
                color: theme.palette.primary.main,
                letterSpacing: '0.06em',
                transition: 'all 0.2s ease',
            }}
        >
            <FingerprintOutlinedIcon sx={{ fontSize: 15, mr: 0.5, opacity: 0.7 }} />
            {preview || '…'}
        </Box>
    );
}

// ── Section wrapper ───────────────────────────────────────────────────────────
function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <Paper
            elevation={0}
            sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '12px',
                // overflow: 'hidden',
            }}
        >
            <Box sx={{ px: 2.5, py: 1.5, bgcolor: 'background.default', borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography variant="caption" fontWeight={700} color="text.secondary"
                    sx={{ textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                    {title}
                </Typography>
            </Box>
            <Box sx={{ p: 2.5 }}>
                {children}
            </Box>
        </Paper>
    );
}

// ── Field label with optional tooltip ────────────────────────────────────────
function FieldLabel({ label, tip }: { label: string; tip?: string }) {
    return (
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 0.5 }}>
            <Typography variant="caption" fontWeight={600} color="text.secondary">
                {label}
            </Typography>
            {tip && (
                <Tooltip title={tip} placement="top">
                    <HelpOutlineIcon sx={{ fontSize: 13, color: 'text.disabled', cursor: 'help' }} />
                </Tooltip>
            )}
        </Stack>
    );
}

// ── Main form ─────────────────────────────────────────────────────────────────
export default function IdSettingForm({ reference, initialData, onSuccess, onCancel }: IdSettingFormProps) {
    const theme = useTheme();
    const queryClient = useQueryClient();
    const isEditMode = !!initialData;

    // ── Initial state (pre-populate from row in edit mode) ────────────────────
    const [def, setDef] = useState<IdDefForm>({
        description: initialData?.idDefinitionDescription ?? '',
        prefix: initialData?.prefix ?? '',
        prefixSeparator: initialData?.prefixSeparator ?? '-',
        length: initialData?.length ?? 6,
        suffix: initialData?.suffix ?? '',
        suffixSeparator: initialData?.suffixSeparator ?? '-',
    });

    const [set, setSet] = useState<IdSetForm>({
        startFrom: initialData?.startFrom ?? 1,
        isFlexible: initialData?.isFlexible ?? false,
        device: initialData?.device
            ? { code: initialData.device, name: initialData.deviceDescription, branch: '', branchName: '', hostName: '' }
            : null,
        organizationUnit: initialData?.organizationUnit
            ? { code: initialData.organizationUnit, description: initialData.orgUnitDescription }
            : null,
        currentValue: initialData?.currentValue ?? 0,
    });

    // ── Lazy device fetch ─────────────────────────────────────────────────────
    const [deviceOpen, setDeviceOpen] = useState(false);
    const { data: devices = [], isFetching: devicesLoading } = useQuery<DeviceOption[]>({
        queryKey: ['devicesByType', DEVICE_TYPE],
        queryFn: () => getDevicesByType(DEVICE_TYPE),
        enabled: deviceOpen,
        staleTime: 5 * 60 * 1000,
    });

    // ── Lazy branch fetch ─────────────────────────────────────────────────────
    const [branchSelectOpen, setBranchSelectOpen] = useState(false);
    const { data: branches = [], isFetching: branchesLoading } = useQuery<BranchOption[]>({
        queryKey: ['orgDef', 'LKUP000000491'],
        queryFn: () => getOrganizationDef('LKUP000000491'),
        enabled: branchSelectOpen,
        staleTime: 5 * 60 * 1000,
    });

    // ── Validation ────────────────────────────────────────────────────────────
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const touch = (field: string) => setTouched((t) => ({ ...t, [field]: true }));

    const errors = {
        description: !def.description.trim() ? 'Description is required' : '',
        prefix: !def.prefix.trim() ? 'Prefix is required' : '',
        length: !def.length || Number(def.length) < 1 ? 'Must be at least 1' : '',
        startFrom: set.startFrom === '' || Number(set.startFrom) < 0 ? 'Must be ≥ 0' : '',
        organizationUnit: !set.organizationUnit ? 'Branch is required' : '',
    };
    const isValid = !Object.values(errors).some(Boolean);

    // ── Mutations ─────────────────────────────────────────────────────────────
    const invalidate = () =>
        queryClient.invalidateQueries({ queryKey: ['idSettings', COMPONENT, reference] });

    const createMutation = useMutation({
        mutationFn: setConfiguration,
        onSuccess: () => {
            toast.success('ID setting created successfully');
            invalidate();
            onSuccess?.();
        },
        onError: (err: Error) => toast.error(err.message ?? 'Failed to create ID setting'),
    });

    const updateMutation = useMutation({
        mutationFn: updateIdSetting,
        onSuccess: () => {
            toast.success('ID setting updated successfully');
            invalidate();
            onSuccess?.();
        },
        onError: (err: Error) => toast.error(err.message ?? 'Failed to update ID setting'),
    });

    const isPending = createMutation.isPending || updateMutation.isPending;

    // ── Submit ────────────────────────────────────────────────────────────────
    const handleSubmit = () => {
        setTouched({ description: true, prefix: true, length: true, startFrom: true, organizationUnit: true });
        if (!isValid) return;

        if (isEditMode) {
            updateMutation.mutate({
                idDef: {
                    code: initialData!.idDefinition,
                    component: COMPONENT,
                    description: def.description.trim(),
                    prefix: def.prefix.trim(),
                    prefixSeparator: def.prefixSeparator,
                    length: Number(def.length),
                    suffix: def.suffix,
                    suffixSeparator: def.suffixSeparator,
                    remark: '',
                },
                idSet: {
                    reference: initialData!.reference,
                    startFrom: Number(set.startFrom),
                    isFlexible: set.isFlexible,
                    device: set.device?.code ?? '',
                    organizationUnit: set.organizationUnit?.code ?? '',
                    currentValue: Number(set.currentValue),
                    remark: '',
                },
            });
        } else {
            createMutation.mutate({
                idDef: {
                    component: COMPONENT,
                    description: def.description.trim(),
                    prefix: def.prefix.trim(),
                    prefixSeparator: def.prefixSeparator,
                    length: Number(def.length),
                    suffix: def.suffix,
                    suffixSeparator: def.suffixSeparator,
                },
                idSet: {
                    reference,
                    startFrom: Number(set.startFrom),
                    isFlexible: set.isFlexible,
                    device: set.device?.code ?? '',
                    organizationUnit: set.organizationUnit?.code ?? '',
                    currentValue: Number(set.currentValue),
                },
            });
        }
    };

    return (
        <>
            {/* ── Scrollable fields ──────────────────────────────────────────── */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pb: 2, overflow: 'auto' }}>

                {/* Live preview strip */}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        p: 2,
                        borderRadius: '12px',
                        bgcolor: alpha(theme.palette.primary.main, 0.04),
                        border: '1px solid',
                        borderColor: alpha(theme.palette.primary.main, 0.12),
                    }}
                >
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        PREVIEW
                    </Typography>
                    <CodePreview def={def} />
                    <Typography variant="caption" color="text.disabled">
                        Updates live as you type
                    </Typography>
                    {isEditMode && (
                        <Box
                            sx={{
                                ml: 'auto',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 0.5,
                                bgcolor: alpha(theme.palette.warning.main, 0.1),
                                color: theme.palette.warning.main,
                                border: '1px solid',
                                borderColor: alpha(theme.palette.warning.main, 0.25),
                                borderRadius: '6px',
                                px: 1,
                                py: 0.4,
                                fontSize: 11,
                                fontWeight: 700,
                                letterSpacing: '0.06em',
                            }}
                        >
                            <EditOutlinedIcon sx={{ fontSize: 12 }} />
                            EDITING
                        </Box>
                    )}
                </Box>

                {/* Section 1 – ID Definition */}
                <Section title="ID Definition">
                    <Stack spacing={2}>
                        <Box>
                            <FieldLabel label="Description *" tip="Human-readable name for this ID setting" />
                            <TextField
                                fullWidth
                                placeholder="e.g. Sales Invoice Voucher ID"
                                value={def.description}
                                onChange={(e) => setDef((d) => ({ ...d, description: e.target.value }))}
                                onBlur={() => touch('description')}
                                error={touched.description && !!errors.description}
                                helperText={touched.description ? errors.description : ''}
                            />
                        </Box>

                        <Stack direction="row" spacing={2}>
                            {/* Prefix */}
                            <Box sx={{ flex: 1 }}>
                                <FieldLabel label="Prefix *" tip="Characters prepended before the numeric counter" />
                                <TextField
                                    fullWidth
                                    placeholder="e.g. INV"
                                    inputProps={{ style: { fontFamily: 'monospace', fontWeight: 700, letterSpacing: '0.05em' } }}
                                    value={def.prefix}
                                    onChange={(e) => setDef((d) => ({ ...d, prefix: e.target.value }))}
                                    onBlur={() => touch('prefix')}
                                    error={touched.prefix && !!errors.prefix}
                                    helperText={touched.prefix ? errors.prefix : ''}
                                />
                            </Box>

                            {/* Prefix Separator */}
                            <Box sx={{ width: 110 }}>
                                <FieldLabel label="Sep." tip="Separator between prefix and counter (e.g. -, /)" />
                                <TextField
                                    fullWidth
                                    placeholder="-"
                                    inputProps={{ style: { fontFamily: 'monospace', textAlign: 'center' } }}
                                    value={def.prefixSeparator}
                                    onChange={(e) => setDef((d) => ({ ...d, prefixSeparator: e.target.value }))}
                                />
                            </Box>

                            {/* Counter Length */}
                            <Box sx={{ width: 130 }}>
                                <FieldLabel label="Counter Length *" tip="Number of digits in the auto-increment counter" />
                                <TextField
                                    fullWidth
                                    type="number"
                                    inputProps={{ min: 1, max: 20, style: { fontFamily: 'monospace' } }}
                                    value={def.length}
                                    onChange={(e) => setDef((d) => ({ ...d, length: e.target.value === '' ? '' : Number(e.target.value) }))}
                                    onBlur={() => touch('length')}
                                    error={touched.length && !!errors.length}
                                    helperText={touched.length ? errors.length : ''}
                                />
                            </Box>
                        </Stack>

                        <Stack direction="row" spacing={2}>
                            {/* Suffix Separator */}
                            <Box sx={{ width: 110 }}>
                                <FieldLabel label="Sep." tip="Separator between counter and suffix" />
                                <TextField
                                    fullWidth
                                    placeholder="-"
                                    inputProps={{ style: { fontFamily: 'monospace', textAlign: 'center' } }}
                                    value={def.suffixSeparator}
                                    onChange={(e) => setDef((d) => ({ ...d, suffixSeparator: e.target.value }))}
                                />
                            </Box>

                            {/* Suffix — Select */}
                            <Box sx={{ flex: 1 }}>
                                <FieldLabel label="Suffix" tip="Dynamic suffix appended after the counter" />
                                <Select
                                    fullWidth
                                    displayEmpty
                                    value={def.suffix}
                                    onChange={(e) => setDef((d) => ({ ...d, suffix: e.target.value }))}
                                    renderValue={(v) =>
                                        v ? (
                                            <Typography variant="body2" fontFamily="monospace" fontWeight={700}>{v}</Typography>
                                        ) : (
                                            <Typography variant="body2" color="text.disabled">None</Typography>
                                        )
                                    }
                                >
                                    <MenuItem value="">
                                        <Typography variant="body2" color="text.disabled">None</Typography>
                                    </MenuItem>
                                    {SUFFIX_OPTIONS.map((opt) => (
                                        <MenuItem key={opt.value} value={opt.value}>
                                            <Stack spacing={0}>
                                                <Typography variant="body2" fontFamily="monospace" fontWeight={700}>{opt.value}</Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {opt.label.split('—')[1].trim()}
                                                </Typography>
                                            </Stack>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </Box>
                        </Stack>
                    </Stack>
                </Section>

                {/* Section 2 – Counter Settings */}
                <Section title="Counter Settings">
                    <Stack spacing={2}>
                        {/* Branch */}
                        <Box>
                            <FieldLabel label="Branch *" tip="Select the branch for this ID setting" />
                            <Autocomplete<BranchOption>
                                options={branches}
                                value={set.organizationUnit}
                                open={branchSelectOpen}
                                onOpen={() => setBranchSelectOpen(true)}
                                onClose={() => setBranchSelectOpen(false)}
                                loading={branchesLoading}
                                getOptionLabel={(opt) => opt.description ?? ''}
                                isOptionEqualToValue={(opt, val) => opt.code === val.code}
                                onChange={(_, newVal) => setSet((s) => ({ ...s, organizationUnit: newVal }))}
                                onBlur={() => touch('organizationUnit')}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        placeholder="Search branches…"
                                        error={touched.organizationUnit && !!errors.organizationUnit}
                                        helperText={touched.organizationUnit ? errors.organizationUnit : ''}
                                        InputProps={{
                                            ...params.InputProps,
                                            endAdornment: (
                                                <>
                                                    {branchesLoading && <CircularProgress size={14} />}
                                                    {params.InputProps.endAdornment}
                                                </>
                                            ),
                                        }}
                                    />
                                )}
                                renderOption={(props, option) => (
                                    <Box component="li" {...props} key={option.code}>
                                        <Typography variant="body2">{option.description}</Typography>
                                    </Box>
                                )}
                            />
                        </Box>

                        <Stack direction="row" spacing={2}>
                            {/* Start From */}
                            <Box sx={{ flex: 1 }}>
                                <FieldLabel label="Start From *" tip="The first value the counter will use" />
                                <TextField
                                    fullWidth
                                    type="number"
                                    inputProps={{ min: 0, style: { fontFamily: 'monospace' } }}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Typography variant="caption" color="text.disabled">#</Typography>
                                            </InputAdornment>
                                        ),
                                    }}
                                    value={set.startFrom}
                                    onChange={(e) => setSet((s) => ({ ...s, startFrom: e.target.value === '' ? '' : Number(e.target.value) }))}
                                    onBlur={() => touch('startFrom')}
                                    error={touched.startFrom && !!errors.startFrom}
                                    helperText={touched.startFrom ? errors.startFrom : ''}
                                />
                            </Box>

                            {/* Current Value — read-only in edit mode */}
                            <Box sx={{ flex: 1 }}>
                                <FieldLabel
                                    label="Current Value"
                                    tip={isEditMode ? 'Current counter value — read-only' : 'Override the starting current counter value'}
                                />
                                <TextField
                                    fullWidth
                                    type="number"
                                    inputProps={{ min: 0, style: { fontFamily: 'monospace' } }}
                                    InputProps={{
                                        readOnly: isEditMode,
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Typography variant="caption" color="text.disabled">#</Typography>
                                            </InputAdornment>
                                        ),
                                    }}
                                    value={set.currentValue}
                                    onChange={(e) =>
                                        !isEditMode && setSet((s) => ({ ...s, currentValue: e.target.value === '' ? '' : Number(e.target.value) }))
                                    }
                                    sx={isEditMode ? { '& .MuiOutlinedInput-root': { bgcolor: 'action.hover' } } : {}}
                                />
                                {isEditMode && (
                                    <Typography variant="caption" color="text.disabled" sx={{ mt: 0.5, display: 'block' }}>
                                        Counter value is managed by the system
                                    </Typography>
                                )}
                            </Box>
                        </Stack>

                        {/* Device — lazy Autocomplete */}
                        <Box>
                            <FieldLabel label="Device (optional)" tip="Restrict this ID setting to a specific device. Leave blank for all devices." />
                            <Autocomplete<DeviceOption>
                                options={devices}
                                value={set.device}
                                open={deviceOpen}
                                onOpen={() => setDeviceOpen(true)}
                                onClose={() => setDeviceOpen(false)}
                                loading={devicesLoading}
                                getOptionLabel={(opt) => opt.name ?? ''}
                                isOptionEqualToValue={(opt, val) => opt.code === val.code}
                                onChange={(_, newVal) => setSet((s) => ({ ...s, device: newVal }))}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        placeholder="Search devices…"
                                        InputProps={{
                                            ...params.InputProps,
                                            endAdornment: (
                                                <>
                                                    {devicesLoading && <CircularProgress size={14} />}
                                                    {params.InputProps.endAdornment}
                                                </>
                                            ),
                                        }}
                                    />
                                )}
                                renderOption={(props, option) => (
                                    <Box component="li" {...props} key={option.code}>
                                        <Typography variant="body2">{option.name}</Typography>
                                    </Box>
                                )}
                            />
                        </Box>

                        {/* Flexible toggle */}
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                justifyContent: 'space-between',
                                p: 1.5,
                                borderRadius: '8px',
                                bgcolor: 'background.default',
                                border: '1px solid',
                                borderColor: 'divider',
                            }}
                        >
                            <Box>
                                <Typography variant="body2" fontWeight={600}>Flexible</Typography>
                                <Typography variant="caption" color="text.secondary">
                                    Allow the counter value to be manually overridden when creating documents.
                                </Typography>
                            </Box>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={set.isFlexible}
                                        onChange={(e) => setSet((s) => ({ ...s, isFlexible: e.target.checked }))}
                                        color="primary"
                                    />
                                }
                                label=""
                                sx={{ m: 0 }}
                            />
                        </Box>
                    </Stack>
                </Section>
            </Box>

            {/* ── Fixed footer ──────────────────────────────────────────────── */}
            <Box
                sx={{
                    flexShrink: 0,
                    pt: 2,
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 1.5,
                    bgcolor: 'background.paper',
                }}
            >
                {onCancel && (
                    <Button
                        variant="outlined"
                        color="inherit"
                        onClick={onCancel}
                        disabled={isPending}
                        sx={{ color: 'text.secondary', borderColor: 'divider' }}
                    >
                        Cancel
                    </Button>
                )}
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={isPending}
                    startIcon={
                        isPending
                            ? <CircularProgress size={15} color="inherit" />
                            : isEditMode ? <EditOutlinedIcon /> : <FingerprintOutlinedIcon />
                    }
                    sx={{ minWidth: 160 }}
                >
                    {isPending
                        ? (isEditMode ? 'Saving…' : 'Creating…')
                        : (isEditMode ? 'Save Changes' : 'Create ID Setting')}
                </Button>
            </Box>
        </>
    );
}
