import {
    alpha,
    Autocomplete,
    Box,
    Button,
    CircularProgress,
    FormControlLabel,
    Paper,
    Stack,
    Switch,
    TextField,
    Tooltip,
    Typography,
    useTheme,
} from '@mui/material';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import createWorkflow from '../../../../api/settings/workflow/createWorkflow';
import updateWorkflow from '../../../../api/settings/workflow/updateWorkflow';
import getLookups from '../../../../api/common/getLookups';
import getObjectStateDefinition from '../../../../api/common/getObjectStateDefinition';
import toast from 'react-hot-toast';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import type { WorkflowRecord } from './WorkflowList';

// Constants requested
const COMPONENT = 'CoMP000000098';
const TIME_FACTOR = 'LKUP000000849';
const MAX_REPEAT = 1;

export interface WorkflowFormProps {
    reference: string;
    initialData?: WorkflowRecord;
    onSuccess?: () => void;
    onCancel?: () => void;
}

interface LookupOption {
    code: string;
    description: string;
    [key: string]: any;
}

interface OsdOption {
    code: string;
    description: string;
    [key: string]: any;
}

interface FormState {
    description: LookupOption | null;
    index: number | '';
    hasIssuingEffect: boolean;
    isManual: boolean;
    sequence: boolean;
    isPrint: boolean;
    osd: OsdOption | null;
    remark: string;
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

// ── Toggle Switch Item ────────────────────────────────────────────────────────
function ToggleItem({
    label,
    description,
    checked,
    onChange,
}: {
    label: string;
    description: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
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
            <Box sx={{ pr: 2 }}>
                <Typography variant="body2" fontWeight={600}>{label}</Typography>
                <Typography variant="caption" color="text.secondary">
                    {description}
                </Typography>
            </Box>
            <FormControlLabel
                control={
                    <Switch
                        checked={checked}
                        onChange={(e) => onChange(e.target.checked)}
                        color="primary"
                    />
                }
                label=""
                sx={{ m: 0 }}
            />
        </Box>
    );
}

export default function WorkflowForm({ reference, initialData, onSuccess, onCancel }: WorkflowFormProps) {
    const theme = useTheme();
    const queryClient = useQueryClient();
    const isEditMode = !!initialData;

    // ── Form State ────────────────────────────────────────────────────────────
    const [form, setForm] = useState<FormState>({
        description: initialData
            ? { code: initialData.description, description: initialData.lookup_name }
            : null,
        index: initialData ? initialData.Index : '',
        hasIssuingEffect: initialData ? initialData.hasIssuingEffect : false,
        isManual: initialData ? initialData.isManual : false,
        sequence: initialData ? initialData.sequence : false,
        isPrint: initialData ? initialData.isPrint : false,
        osd: initialData && initialData.objectStateCode
            ? { code: initialData.objectStateCode, description: initialData.objectStateName }
            : null,
        remark: initialData ? (initialData.remark || '') : '',
    });

    // ── Autocomplete lazy open states ─────────────────────────────────────────
    const [lookupsOpen, setLookupsOpen] = useState(false);
    const [osdOpen, setOsdOpen] = useState(false);

    // ── Fetch Lookups (type: Activity, component: CoMP000000002) ──────────────
    const { data: lookups = [], isFetching: lookupsLoading } = useQuery<LookupOption[]>({
        queryKey: ['lookups', 'Activity', 'CoMP000000002'],
        queryFn: () => getLookups('Activity', 'CoMP000000002'),
        enabled: lookupsOpen || isEditMode, // enable immediately in edit mode to support mapping display if not cached
        staleTime: 5 * 60 * 1000,
    });

    // ── Fetch Object State Definitions ────────────────────────────────────────
    const { data: osdList = [], isFetching: osdLoading } = useQuery<OsdOption[]>({
        queryKey: ['osdList'],
        queryFn: () => getObjectStateDefinition('999'),
        enabled: osdOpen || isEditMode,
        staleTime: 5 * 60 * 1000,
    });

    // ── Validation ────────────────────────────────────────────────────────────
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const touch = (field: string) => setTouched((t) => ({ ...t, [field]: true }));

    const errors = {
        description: !form.description ? 'Description is required' : '',
        index: form.index === '' || Number(form.index) < 1 ? 'Index must be at least 1' : '',
        osd: !form.osd ? 'State is required' : '',
    };
    const isValid = !Object.values(errors).some(Boolean);

    // ── Mutation ──────────────────────────────────────────────────────────────
    const mutation = useMutation({
        mutationFn: (payload: any) => {
            if (isEditMode) {
                return updateWorkflow({
                    ...payload,
                    code: initialData.code,
                    requiredTime: initialData.requiredTime ?? 0,
                });
            }
            return createWorkflow(payload);
        },
        onSuccess: () => {
            toast.success(isEditMode ? 'Workflow updated successfully' : 'Workflow created successfully');
            queryClient.invalidateQueries({ queryKey: ['workflows', reference] });
            onSuccess?.();
        },
        onError: (err: Error) => {
            toast.error(err.message ?? `Failed to ${isEditMode ? 'update' : 'create'} workflow`);
        },
    });

    const handleSubmit = () => {
        setTouched({ description: true, index: true, osd: true });
        if (!isValid) return;

        mutation.mutate({
            description: form.description!.code,
            component: COMPONENT,
            reference,
            index: Number(form.index),
            hasIssuingEffect: form.hasIssuingEffect,
            isManual: form.isManual,
            timeFactor: TIME_FACTOR,
            maxRepeat: MAX_REPEAT,
            sequence: form.sequence ? 1 : 0,
            isPrint: form.isPrint,
            remark: form.remark || '',
            osd: form.osd!.code,
            requiredTime:0,
        });
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* ── Scrollable Fields ──────────────────────────────────────────── */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pb: 2, overflow: 'auto' }}>

                {/* Section 1 – Core Details */}
                <Section title="Workflow Step Details">
                    <Stack spacing={2.5}>
                        {/* Description Autocomplete */}
                        <Box>
                            <FieldLabel label="Description *" tip="Activity type for this workflow step" />
                            <Autocomplete<LookupOption>
                                options={lookups}
                                value={form.description}
                                open={lookupsOpen}
                                onOpen={() => setLookupsOpen(true)}
                                onClose={() => setLookupsOpen(false)}
                                loading={lookupsLoading}
                                getOptionLabel={(opt) => opt.description ?? ''}
                                isOptionEqualToValue={(opt, val) => opt.code === val.code}
                                onChange={(_, newVal) => setForm((f) => ({ ...f, description: newVal }))}
                                onBlur={() => touch('description')}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        placeholder="Search activities…"
                                        error={touched.description && !!errors.description}
                                        helperText={touched.description ? errors.description : ''}
                                        InputProps={{
                                            ...params.InputProps,
                                            endAdornment: (
                                                <>
                                                    {lookupsLoading && <CircularProgress size={14} />}
                                                    {params.InputProps.endAdornment}
                                                </>
                                            ),
                                        }}
                                    />
                                )}
                                renderOption={(props, option) => (
                                    <Box component="li" {...props} key={option.code}>
                                        <Stack spacing={0.2}>
                                            <Typography variant="body2">{option.description}</Typography>
                                        </Stack>
                                    </Box>
                                )}
                            />
                        </Box>

                        {/* Object State Autocomplete */}
                        <Box>
                            <FieldLabel label="State *" tip="Desired state when this workflow step runs" />
                            <Autocomplete<OsdOption>
                                options={osdList}
                                value={form.osd}
                                open={osdOpen}
                                onOpen={() => setOsdOpen(true)}
                                onClose={() => setOsdOpen(false)}
                                loading={osdLoading}
                                getOptionLabel={(opt) => opt.description ?? ''}
                                isOptionEqualToValue={(opt, val) => opt.code === val.code}
                                onChange={(_, newVal) => setForm((f) => ({ ...f, osd: newVal }))}
                                onBlur={() => touch('osd')}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        placeholder="Search states…"
                                        error={touched.osd && !!errors.osd}
                                        helperText={touched.osd ? errors.osd : ''}
                                        InputProps={{
                                            ...params.InputProps,
                                            endAdornment: (
                                                <>
                                                    {osdLoading && <CircularProgress size={14} />}
                                                    {params.InputProps.endAdornment}
                                                </>
                                            ),
                                        }}
                                    />
                                )}
                                renderOption={(props, option) => (
                                    <Box component="li" {...props} key={option.code}>
                                        <Stack spacing={0.2}>
                                            <Typography variant="body2">{option.description}</Typography>
                                        </Stack>
                                    </Box>
                                )}
                            />
                        </Box>

                        {/* Index Number */}
                        <Box>
                            <FieldLabel label="Index *" tip="Sequence/order index of this workflow step" />
                            <TextField
                                fullWidth
                                type="number"
                                placeholder="e.g. 1"
                                inputProps={{ min: 1, style: { fontFamily: 'monospace' } }}
                                value={form.index}
                                onChange={(e) => setForm((f) => ({ ...f, index: e.target.value === '' ? '' : Number(e.target.value) }))}
                                onBlur={() => touch('index')}
                                error={touched.index && !!errors.index}
                                helperText={touched.index ? errors.index : ''}
                            />
                        </Box>
                    </Stack>
                </Section>

                {/* Section 2 – Behavior Toggles */}
                <Section title="Behavior & Rules">
                    <Stack spacing={2}>
                        <ToggleItem
                            label="Has Issuing Effect"
                            description="Determines if this workflow step triggers actual issuing/movement effects."
                            checked={form.hasIssuingEffect}
                            onChange={(val) => setForm((f) => ({ ...f, hasIssuingEffect: val }))}
                        />

                        <ToggleItem
                            label="Manual"
                            description="Specifies if the workflow step requires manual execution by an authorized user."
                            checked={form.isManual}
                            onChange={(val) => setForm((f) => ({ ...f, isManual: val }))}
                        />

                        <ToggleItem
                            label="Sequence"
                            description="Forces strict execution sequence relative to other workflow steps."
                            checked={form.sequence}
                            onChange={(val) => setForm((f) => ({ ...f, sequence: val }))}
                        />

                        <ToggleItem
                            label="Print"
                            description="Prompts or triggers document printing automatically at this step."
                            checked={form.isPrint}
                            onChange={(val) => setForm((f) => ({ ...f, isPrint: val }))}
                        />
                    </Stack>
                </Section>

                {/* Section 3 – Remarks */}
                <Section title="Additional Notes">
                    <Box>
                        <FieldLabel label="Remarks" tip="Optional description or note regarding this workflow" />
                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            placeholder="Add remark here…"
                            value={form.remark}
                            onChange={(e) => setForm((f) => ({ ...f, remark: e.target.value }))}
                        />
                    </Box>
                </Section>
            </Box>

            {/* ── Fixed Footer ──────────────────────────────────────────────── */}
            <Box
                sx={{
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
                        disabled={mutation.isPending}
                        sx={{ color: 'text.secondary', borderColor: 'divider' }}
                    >
                        Cancel
                    </Button>
                )}
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={mutation.isPending}
                    startIcon={
                        mutation.isPending
                            ? <CircularProgress size={15} color="inherit" />
                            : <AccountTreeOutlinedIcon />
                    }
                    sx={{ minWidth: 160 }}
                >
                    {mutation.isPending ? (isEditMode ? 'Saving…' : 'Creating…') : (isEditMode ? 'Save Changes' : 'Create Workflow')}
                </Button>
            </Box>
        </Box>
    );
}
