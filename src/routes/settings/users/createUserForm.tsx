import {
    alpha,
    Autocomplete,
    Box,
    Button,
    CircularProgress,
    IconButton,
    InputAdornment,
    Paper,
    Stack,
    TextField,
    Tooltip,
    Typography,
    useTheme,
} from '@mui/material';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import CloseIcon from '@mui/icons-material/Close';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import getOrganizationDef from '../../../api/User/getOrganizationDef';
import getPersonWithoutUserByBranch from '../../../api/User/getPersonsWithOutUserByBranch';
import createUser from '../../../api/User/createUser';

// ── Lookup type codes ─────────────────────────────────────────────────────────
const BRANCH_TYPE = 'LKUP000000491';
const ROLE_TYPE   = 'LKUP000000500';

// ── Types ─────────────────────────────────────────────────────────────────────
interface OrgOption {
    code: string;
    description: string;
    [key: string]: any;
}

interface PersonOption {
    code: string;
    firstName: string;
    lastName: string | null;
    middleName: string | null;
    [key: string]: any;
}

function getPersonLabel(p: PersonOption): string {
    return [p.firstName, p.middleName, p.lastName].filter(Boolean).join(' ');
}

// ── Sub-components ────────────────────────────────────────────────────────────
function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <Paper
            elevation={0}
            sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '12px' }}
        >
            <Box sx={{ px: 2.5, py: 1.5, bgcolor: 'background.default', borderBottom: '1px solid', borderColor: 'divider' }}>
                <Typography
                    variant="caption"
                    fontWeight={700}
                    color="text.secondary"
                    sx={{ textTransform: 'uppercase', letterSpacing: '0.07em' }}
                >
                    {title}
                </Typography>
            </Box>
            <Box sx={{ p: 2.5 }}>{children}</Box>
        </Paper>
    );
}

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

// ── Props ─────────────────────────────────────────────────────────────────────
export interface CreateUserFormProps {
    onSuccess?: () => void;
    onCancel?: () => void;
}

// ── Form state ────────────────────────────────────────────────────────────────
interface FormState {
    branch: OrgOption | null;
    person: PersonOption | null;
    role: OrgOption | null;
    username: string;
    password: string;
    confirmPassword: string;
}

const EMPTY_FORM: FormState = {
    branch: null,
    person: null,
    role: null,
    username: '',
    password: '',
    confirmPassword: '',
};

// ── Main Component ────────────────────────────────────────────────────────────
export default function CreateUserForm({ onSuccess, onCancel }: CreateUserFormProps) {
    const theme = useTheme();
    const queryClient = useQueryClient();

    const [form, setForm] = useState<FormState>(EMPTY_FORM);
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    // ── Open states for lazy queries ──────────────────────────────────────────
    const [branchOpen, setBranchOpen] = useState(false);
    const [roleOpen, setRoleOpen]     = useState(false);
    const [personOpen, setPersonOpen] = useState(false);

    const touch = (field: string) => setTouched((t) => ({ ...t, [field]: true }));
    const set = <K extends keyof FormState>(key: K, val: FormState[K]) =>
        setForm((f) => ({ ...f, [key]: val }));

    // ── Queries ───────────────────────────────────────────────────────────────
    const { data: branches = [], isFetching: branchesLoading } = useQuery<OrgOption[]>({
        queryKey: ['orgDef', BRANCH_TYPE],
        queryFn: () => getOrganizationDef(BRANCH_TYPE),
        enabled: branchOpen,
        staleTime: 5 * 60 * 1000,
    });

    const { data: roles = [], isFetching: rolesLoading } = useQuery<OrgOption[]>({
        queryKey: ['orgDef', ROLE_TYPE],
        queryFn: () => getOrganizationDef(ROLE_TYPE),
        enabled: roleOpen,
        staleTime: 5 * 60 * 1000,
    });

    const { data: persons = [], isFetching: personsLoading } = useQuery<PersonOption[]>({
        queryKey: ['personsWithoutUser', form.branch?.code],
        queryFn: () => getPersonWithoutUserByBranch(form.branch!.code),
        enabled: personOpen && !!form.branch,
        staleTime: 2 * 60 * 1000,
    });

    // ── Validation ────────────────────────────────────────────────────────────
    const errors = {
        branch:          !form.branch          ? 'Branch is required'          : '',
        person:          !form.person          ? 'Person is required'          : '',
        role:            !form.role            ? 'Role is required'            : '',
        username:        !form.username.trim() ? 'Username is required'        : '',
        password:        form.password.length < 6 ? 'Minimum 6 characters'   : '',
        confirmPassword: form.confirmPassword !== form.password
                            ? 'Passwords do not match' : '',
    };
    const isValid = !Object.values(errors).some(Boolean);

    // ── Mutation ──────────────────────────────────────────────────────────────
    const mutation = useMutation({
        mutationFn: () =>
            createUser({
                username: form.username.trim(),
                password: form.password,
                role:     form.role!.code,
                person:   form.person!.code,
            }),
        onSuccess: () => {
            toast.success('User created successfully');
            queryClient.invalidateQueries({ queryKey: ['users'] });
            onSuccess?.();
        },
        onError: (err: Error) => {
            toast.error(err.message ?? 'Failed to create user');
        },
    });

    const handleSubmit = () => {
        setTouched({
            branch: true, person: true, role: true,
            username: true, password: true, confirmPassword: true,
        });
        if (!isValid) return;
        mutation.mutate();
    };

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

            {/* ── Drawer header ─────────────────────────────────────────────── */}
            <Box
                sx={{
                    px: 2.5,
                    py: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    flexShrink: 0,
                }}
            >
                <Box
                    sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '9px',
                        bgcolor: alpha(theme.palette.primary.main, 0.12),
                        color: theme.palette.primary.main,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <PersonAddAltOutlinedIcon fontSize="small" />
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="subtitle2" fontWeight={700} lineHeight={1.2}>
                        New User
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Fill in the details to create a system user
                    </Typography>
                </Box>
                {onCancel && (
                    <IconButton size="small" onClick={onCancel} disabled={mutation.isPending}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                )}
            </Box>

            {/* ── Scrollable form body ───────────────────────────────────────── */}
            <Box
                sx={{
                    flexGrow: 1,
                    overflowY: 'auto',
                    p: 2.5,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2.5,
                }}
            >
                {/* ── Section 1: Assignment ─────────────────────────────────── */}
                <Section title="Assignment">
                    <Stack spacing={2.5}>

                        {/* Branch */}
                        <Box>
                            <FieldLabel label="Branch *" tip="Select the branch this user belongs to" />
                            <Autocomplete<OrgOption>
                                options={branches}
                                value={form.branch}
                                open={branchOpen}
                                onOpen={() => setBranchOpen(true)}
                                onClose={() => setBranchOpen(false)}
                                loading={branchesLoading}
                                getOptionLabel={(o) => o.description ?? ''}
                                isOptionEqualToValue={(o, v) => o.code === v.code}
                                onChange={(_, val) => {
                                    set('branch', val);
                                    // reset dependent person when branch changes
                                    set('person', null);
                                }}
                                onBlur={() => touch('branch')}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        size="small"
                                        placeholder="Search branches…"
                                        error={touched.branch && !!errors.branch}
                                        helperText={touched.branch ? errors.branch : ''}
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

                        {/* Person */}
                        <Box>
                            <FieldLabel
                                label="Person *"
                                tip="Only persons without an existing user account are listed"
                            />
                            <Autocomplete<PersonOption>
                                options={persons}
                                value={form.person}
                                open={personOpen}
                                onOpen={() => setPersonOpen(true)}
                                onClose={() => setPersonOpen(false)}
                                loading={personsLoading}
                                disabled={!form.branch}
                                getOptionLabel={(o) => getPersonLabel(o)}
                                isOptionEqualToValue={(o, v) => o.code === v.code}
                                onChange={(_, val) => set('person', val)}
                                onBlur={() => touch('person')}
                                noOptionsText={
                                    !form.branch
                                        ? 'Select a branch first'
                                        : 'No persons available'
                                }
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        size="small"
                                        placeholder={form.branch ? 'Search persons…' : 'Select a branch first'}
                                        error={touched.person && !!errors.person}
                                        helperText={touched.person ? errors.person : ''}
                                        InputProps={{
                                            ...params.InputProps,
                                            endAdornment: (
                                                <>
                                                    {personsLoading && <CircularProgress size={14} />}
                                                    {params.InputProps.endAdornment}
                                                </>
                                            ),
                                        }}
                                    />
                                )}
                                renderOption={(props, option) => (
                                    <Box component="li" {...props} key={option.code}>
                                        <Stack spacing={0}>
                                            <Typography variant="body2">{getPersonLabel(option)}</Typography>
                                            <Typography variant="caption" color="text.disabled">
                                                {option.code}
                                            </Typography>
                                        </Stack>
                                    </Box>
                                )}
                            />
                        </Box>

                        {/* Role */}
                        <Box>
                            <FieldLabel label="Role *" tip="The role determines the user's access level" />
                            <Autocomplete<OrgOption>
                                options={roles}
                                value={form.role}
                                open={roleOpen}
                                onOpen={() => setRoleOpen(true)}
                                onClose={() => setRoleOpen(false)}
                                loading={rolesLoading}
                                getOptionLabel={(o) => o.description ?? ''}
                                isOptionEqualToValue={(o, v) => o.code === v.code}
                                onChange={(_, val) => set('role', val)}
                                onBlur={() => touch('role')}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        size="small"
                                        placeholder="Search roles…"
                                        error={touched.role && !!errors.role}
                                        helperText={touched.role ? errors.role : ''}
                                        InputProps={{
                                            ...params.InputProps,
                                            endAdornment: (
                                                <>
                                                    {rolesLoading && <CircularProgress size={14} />}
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
                    </Stack>
                </Section>

                {/* ── Section 2: Credentials ────────────────────────────────── */}
                <Section title="Credentials">
                    <Stack spacing={2.5}>

                        {/* Username */}
                        <Box>
                            <FieldLabel label="Username *" />
                            <TextField
                                size="small"
                                fullWidth
                                placeholder="e.g. john.doe"
                                value={form.username}
                                onChange={(e) => set('username', e.target.value)}
                                onBlur={() => touch('username')}
                                error={touched.username && !!errors.username}
                                helperText={touched.username ? errors.username : ''}
                                inputProps={{ style: { fontFamily: 'monospace' } }}
                            />
                        </Box>

                        {/* Password */}
                        <Box>
                            <FieldLabel label="Password *" tip="Minimum 6 characters" />
                            <TextField
                                size="small"
                                fullWidth
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Enter password"
                                value={form.password}
                                onChange={(e) => set('password', e.target.value)}
                                onBlur={() => touch('password')}
                                error={touched.password && !!errors.password}
                                helperText={touched.password ? errors.password : ''}
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                size="small"
                                                onClick={() => setShowPassword((v) => !v)}
                                                edge="end"
                                                tabIndex={-1}
                                            >
                                                {showPassword
                                                    ? <VisibilityOff sx={{ fontSize: 18 }} />
                                                    : <Visibility sx={{ fontSize: 18 }} />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Box>

                        {/* Confirm Password */}
                        <Box>
                            <FieldLabel label="Confirm Password *" />
                            <TextField
                                size="small"
                                fullWidth
                                type={showConfirm ? 'text' : 'password'}
                                placeholder="Re-enter password"
                                value={form.confirmPassword}
                                onChange={(e) => set('confirmPassword', e.target.value)}
                                onBlur={() => touch('confirmPassword')}
                                error={touched.confirmPassword && !!errors.confirmPassword}
                                helperText={touched.confirmPassword ? errors.confirmPassword : ''}
                                InputProps={{
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <IconButton
                                                size="small"
                                                onClick={() => setShowConfirm((v) => !v)}
                                                edge="end"
                                                tabIndex={-1}
                                            >
                                                {showConfirm
                                                    ? <VisibilityOff sx={{ fontSize: 18 }} />
                                                    : <Visibility sx={{ fontSize: 18 }} />}
                                            </IconButton>
                                        </InputAdornment>
                                    ),
                                }}
                            />
                        </Box>
                    </Stack>
                </Section>
            </Box>

            {/* ── Fixed footer ──────────────────────────────────────────────── */}
            <Box
                sx={{
                    px: 2.5,
                    py: 2,
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 1.5,
                    bgcolor: 'background.paper',
                    flexShrink: 0,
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
                            : <PersonAddAltOutlinedIcon />
                    }
                    sx={{ minWidth: 150 }}
                >
                    {mutation.isPending ? 'Creating…' : 'Create User'}
                </Button>
            </Box>
        </Box>
    );
}
