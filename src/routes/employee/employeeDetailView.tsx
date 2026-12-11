import * as React from 'react';
import {
    Box,
    Typography,
    Stack,
    Avatar,
    Chip,
    Divider,
    Grid,
    IconButton,
    Paper,
    Button,
    Modal,
    Fade,
    Backdrop,
    Tooltip
} from '@mui/material';
import {
    Business,
    Badge,
    AccountBalance,
    Groups,
    Person,
    Check,
    Close as XIcon,
    Print as PrintIcon,
    Wc,
    CameraAlt,
    DeleteOutline,
    History as HistoryIcon
} from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';
import { useReactToPrint } from 'react-to-print';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { EmployeeIDCard } from './employeeIDCard';
import uploadAttachment from '../../api/common/uploadAttachment';
import deleteAttachment from '../../api/common/deleteAttachment';
import ChangeHistoryDrawer from '../../components/common/changeHistory/ChangeHistoryDrawer';

interface EmployeeDetailViewProps {
    employee: any;
    onClose: () => void;
}

const DetailItem = ({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color?: string }) => {
    const theme = useTheme();
    return (
        <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 36,
                    height: 36,
                    borderRadius: 2,
                    bgcolor: color ? `${color}11` : theme.palette.primary.main + '11',
                    color: color || theme.palette.primary.main
                }}
            >
                {icon}
            </Box>
            <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontWeight: 600 }}>
                    {label}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {value || '-'}
                </Typography>
            </Box>
        </Stack>
    );
};

export default function EmployeeDetailView({ employee, onClose }: EmployeeDetailViewProps) {
    const theme = useTheme();
    const [openIDPreview, setOpenIDPreview] = React.useState(false);
    const [openHistory, setOpenHistory] = React.useState(false);
    const [profileImage, setProfileImage] = React.useState<File | null>(null);
    const [profileImageFromDb, setProfileImageFromDb] = React.useState<{ url: string, key: string } | null>(null);
    const idCardRef = React.useRef<HTMLDivElement>(null);
    const detailContentRef = React.useRef<HTMLDivElement>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const imageUploadMutation = useMutation({
        mutationFn: uploadAttachment,
        mutationKey: ['employee_profile_pic'],
        onSuccess: () => {
            toast.success('Imgage uploaded successfully')
        },
        onError: (error) => {
            toast.error(`Profile picture upload failed : ${error.message}`)
        },
    })

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setProfileImage(file);
            saveProfileImage(file);
        }
    };
    const deleteAttachmentMutation = useMutation({
        mutationFn: deleteAttachment,
        mutationKey: ['delete_employee_profile_pic'],
        onSuccess: () => {
            toast.success('Image Deleted Successfully')
            if (profileImage) {
                setProfileImage(null)
            }
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        },
        onError: (e) => {
            toast.error(e.message);
        },

    })
    const handleRemoveImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (profileImageFromDb && profileImageFromDb.key) {
            deleteAttachmentMutation.mutate({
                code: employee?.personcode,
                key: profileImageFromDb.key
            })
            return;
        }
        setProfileImage(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const saveProfileImage = (image: File) => {
        const formData = new FormData();
        formData.append('image', image);
        formData.append('code', employee?.personcode);
        imageUploadMutation.mutate(formData)
    };

    React.useEffect(() => {
        const attachment = employee?.attachment
        if (Array.isArray(attachment) && attachment.length > 0) {
            const firstAttachment = attachment[0];
            setProfileImageFromDb({
                url: firstAttachment?.url,
                key: firstAttachment?.key
            })
        }
    }, [employee]);

    const handlePrint = useReactToPrint({
        content: () => idCardRef.current,
        documentTitle: `ID_Card_${employee?.personcode || 'Employee'}`,
    });

    const handleDetailPrint = useReactToPrint({
        content: () => detailContentRef.current,
        documentTitle: `Detail_${employee?.personcode || 'Employee'}`,
    });

    if (!employee) return null;

    return (
        <Box sx={{ width: { xs: '100vw', sm: 500 }, height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper', position: 'relative' }}>
            {/* Action Buttons (Floating) - Not Included in Print */}
            <Stack direction="row" spacing={1} sx={{ position: 'absolute', top: 16, right: 16, zIndex: 10 }}>
                <Tooltip title="History">
                    <IconButton
                        onClick={() => setOpenHistory(true)}
                        sx={{ bgcolor: theme.palette.info.light + '11', '&:hover': { bgcolor: theme.palette.info.light + '22' } }}
                    >
                        <HistoryIcon color="info" fontSize="small" />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Employee ID Card">
                    <IconButton
                        onClick={() => setOpenIDPreview(true)}
                        sx={{ bgcolor: theme.palette.primary.light + '11', '&:hover': { bgcolor: theme.palette.primary.light + '22' } }}
                    >
                        <Badge color="primary" fontSize="small" />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Print Profile">
                    <IconButton
                        onClick={handleDetailPrint}
                        sx={{ bgcolor: theme.palette.success.light + '11', '&:hover': { bgcolor: theme.palette.success.light + '22' } }}
                    >
                        <PrintIcon color="success" fontSize="small" />
                    </IconButton>
                </Tooltip>
                <IconButton
                    onClick={onClose}
                    sx={{ bgcolor: theme.palette.error.light + '11', '&:hover': { bgcolor: theme.palette.error.light + '22' } }}
                >
                    <XIcon color="error" fontSize="small" />
                </IconButton>
            </Stack>

            {/* Printable Content Container */}
            <Box ref={detailContentRef} sx={{ flex: 1, overflowY: 'auto' }}>
                {/* Header Section */}
                <Box
                    sx={{
                        p: 3,
                        background: `linear-gradient(135deg, ${theme.palette.primary.main}11 0%, ${theme.palette.background.paper} 100%)`,
                        borderBottom: `1px solid ${theme.palette.divider}`
                    }}
                >
                    <Stack direction="row" spacing={3} alignItems="center" sx={{ mt: 1 }}>
                        <Box sx={{ position: 'relative' }}>
                            <Avatar
                                src={profileImageFromDb?.url ? profileImageFromDb?.url : profileImage ? URL.createObjectURL(profileImage) : ''}
                                sx={{
                                    width: 80,
                                    height: 80,
                                    fontSize: '2rem',
                                    fontWeight: 700,
                                    bgcolor: theme.palette.primary.main,
                                    boxShadow: theme.shadows[4],
                                    cursor: 'pointer',
                                    border: `2px solid ${theme.palette.background.paper}`
                                }}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                {employee.firstName ? employee.firstName[0].toUpperCase() : 'E'}
                            </Avatar>
                            <input
                                type="file"
                                hidden
                                ref={fileInputRef}
                                accept="image/*"
                                onChange={handleImageChange}
                            />
                            <IconButton
                                size="small"
                                onClick={() => fileInputRef.current?.click()}
                                sx={{
                                    position: 'absolute',
                                    bottom: -4,
                                    right: -4,
                                    bgcolor: theme.palette.primary.main,
                                    color: 'white',
                                    '&:hover': { bgcolor: theme.palette.primary.dark },
                                    boxShadow: theme.shadows[2],
                                    width: 28,
                                    height: 28
                                }}
                            >
                                <CameraAlt sx={{ fontSize: '0.9rem' }} />
                            </IconButton>
                            {profileImage && (
                                <IconButton
                                    size="small"
                                    onClick={handleRemoveImage}
                                    disabled={deleteAttachmentMutation.isPending}
                                    sx={{
                                        position: 'absolute',
                                        top: -4,
                                        right: -4,
                                        bgcolor: theme.palette.error.main,
                                        color: 'white',
                                        '&:hover': { bgcolor: theme.palette.error.dark },
                                        boxShadow: theme.shadows[2],
                                        width: 24,
                                        height: 24
                                    }}
                                >
                                    <DeleteOutline sx={{ fontSize: '0.8rem' }} />
                                </IconButton>
                            )}
                        </Box>
                        <Box>
                            <Typography sx={{ fontWeight: 800 }}>
                                {employee.firstName} {employee.middleName} {employee.lastName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                                {employee.roleDescription || employee.titleDescription || 'Employee'}
                            </Typography>
                            <Chip
                                icon={employee.isActive ? <Check fontSize="small" /> : <XIcon fontSize="small" />}
                                label={employee.isActive ? 'Active' : 'Inactive'}
                                color={employee.isActive ? 'success' : 'default'}
                                size="small"
                                sx={{ mt: 1, fontWeight: 700, borderRadius: 1 }}
                            />
                        </Box>
                    </Stack>
                </Box>

                {/* Body Content */}
                <Box sx={{ p: 3 }}>
                    <Stack spacing={4}>
                        {/* General Information */}
                        <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Person fontSize="small" color="primary" /> General Information
                            </Typography>
                            <Grid container>
                                <Grid item xs={6}>
                                    <DetailItem icon={<Badge fontSize="small" />} label="Employee Code" value={employee.personcode} />
                                </Grid>
                                <Grid item xs={6}>
                                    <DetailItem icon={<Wc fontSize="small" />} label="Gender" value={employee.genderdesc} />
                                </Grid>
                            </Grid>
                        </Box>

                        <Divider />

                        {/* Organizational */}
                        <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Business fontSize="small" color="primary" /> Organizational Details
                            </Typography>
                            <Grid container>
                                <Grid item xs={12}>
                                    <DetailItem icon={<Business fontSize="small" />} label="Branch" value={employee?.organizationunitdefinition?.map((b: any) => b.branchdesc).join(", ")} />
                                </Grid>
                                <Grid item xs={12}>
                                    <DetailItem icon={<Groups fontSize="small" />} label="Department" value={employee.department?.description} />
                                </Grid>
                            </Grid>
                        </Box>

                        <Divider />

                        {/* Identification */}
                        <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Badge fontSize="small" color="primary" /> Identification Documents
                            </Typography>
                            {employee.identification && employee.identification.length > 0 ? (
                                <Stack spacing={1}>
                                    {employee.identification.map((id: any, index: number) => (
                                        <Paper key={index} elevation={0} sx={{ p: 1.5, border: `1px solid ${theme.palette.divider}`, borderRadius: 2 }}>
                                            <Typography variant="caption" color="text.secondary" display="block">
                                                {id.typeDescription}
                                            </Typography>
                                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                {id.idNumber}
                                            </Typography>
                                        </Paper>
                                    ))}
                                </Stack>
                            ) : (
                                <Typography variant="body2" color="text.secondary">No identification documents found.</Typography>
                            )}
                        </Box>

                        <Divider />

                        {/* Bank Accounts */}
                        <Box>
                            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <AccountBalance fontSize="small" color="primary" /> Bank Details
                            </Typography>
                            {employee.bankAccountDetails && employee.bankAccountDetails.length > 0 ? (
                                <Stack spacing={2}>
                                    {employee.bankAccountDetails.map((bank: any, index: number) => (
                                        <Paper key={index} elevation={0} sx={{ p: 2, border: `1px solid ${theme.palette.divider}`, borderRadius: 2, position: 'relative', overflow: 'hidden' }}>
                                            <Box sx={{ position: 'absolute', top: 0, right: 0, width: 4, height: '100%', bgcolor: theme.palette.primary.main }} />
                                            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{bank.bankDescription || bank.bank?.name}</Typography>
                                            <Typography variant="body2" color="text.secondary">{bank.accountTypeDescription || bank.accountType?.name}</Typography>
                                            <Typography variant="body1" sx={{ mt: 1, fontWeight: 700, letterSpacing: 1 }}>{bank.accountNo}</Typography>
                                        </Paper>
                                    ))}
                                </Stack>
                            ) : (
                                <Typography variant="body2" color="text.secondary">No bank account details found.</Typography>
                            )}
                        </Box>
                    </Stack>
                </Box>

            </Box>

            {/* Footer Actions - Not Included in Print */}
            <Box sx={{ p: 3, borderTop: `1px solid ${theme.palette.divider}`, bgcolor: theme.palette.grey[50] }}>
                <Button
                    fullWidth
                    variant="contained"
                    onClick={onClose}
                    sx={{ borderRadius: 2, py: 1, fontWeight: 700 }}
                >
                    Close Detail View
                </Button>
            </Box>

            {/* ID Card Preview Modal */}
            <Modal
                open={openIDPreview}
                onClose={() => setOpenIDPreview(false)}
                closeAfterTransition
                slots={{ backdrop: Backdrop }}
                slotProps={{
                    backdrop: {
                        timeout: 500,
                    },
                }}
            >
                <Fade in={openIDPreview}>
                    <Box sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: 'auto',
                        bgcolor: 'background.paper',
                        borderRadius: 4,
                        boxShadow: 24,
                        p: 4,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center'
                    }}>
                        <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>ID Card Preview</Typography>

                        <EmployeeIDCard ref={idCardRef} employee={{ ...employee, profileImage: profileImageFromDb?.url ? profileImageFromDb?.url : profileImage ? URL.createObjectURL(profileImage) : '' }} />

                        <Stack direction="row" spacing={2} sx={{ mt: 4, width: '100%' }}>
                            <Button
                                fullWidth
                                variant="outlined"
                                onClick={() => setOpenIDPreview(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                fullWidth
                                variant="contained"
                                startIcon={<PrintIcon />}
                                onClick={handlePrint}
                            >
                                Print ID
                            </Button>
                        </Stack>
                    </Box>
                </Fade>
            </Modal>

            <ChangeHistoryDrawer
                open={openHistory}
                onClose={() => setOpenHistory(false)}
                title="Employee History"
                scope="user"
                code={employee?.personcode}
                showTabs
                emptyMessage="No change details found for this employee."
            />
        </Box>
    );
}
