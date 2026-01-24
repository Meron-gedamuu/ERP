import React, { useState, useContext, useEffect } from 'react'
import {
    Box,
    Card,
    CardContent,
    Grid,
    Typography,
    Autocomplete,
    TextField,
    Stack,
    Avatar,
    Divider,
    Button,
    IconButton,
    Chip,
    InputAdornment,
    useTheme,
    Alert,
    Paper,
    duration
} from '@mui/material'
import {
    PersonSearch as PersonSearchIcon,
    CalendarMonth as CalendarIcon,
    Notes as NotesIcon,
    Close as CloseIcon,
    Save as SaveIcon,
    Badge as BadgeIcon,
    Domain as DomainIcon,
    Work as WorkIcon,
    EventAvailable as EventAvailableIcon
} from '@mui/icons-material'
import { DatePicker } from '@mui/x-date-pickers'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import dayjs, { Dayjs } from 'dayjs'
import getUsersForDb from '../../../../api/User/getUsersForDB'
import { BranchContext } from '../../../../components/context/branchContext'
import InitializeDocument from '../../../../api/document/initializeDocument'
import { FadingBalls } from 'react-cssfx-loading'
import { drawerStateContext, drawerWidth } from '../../../root'
import saveDocument from '../../../../api/document/saveDocument'
import toast from 'react-hot-toast'
interface LeaveDefinitionFormProps {
    mode: 'CREATE' | 'EDIT';
}
interface DetailItemProps {
    icon: React.ReactNode;
    label: string;
    value: string;
}

const DetailItem = ({ icon, label, value }: DetailItemProps) => (
    <Stack direction="row" spacing={1.5} alignItems="center">
        <Box sx={{
            p: 0.75,
            borderRadius: 1.5,
            bgcolor: 'background.paper',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid',
            borderColor: 'divider'
        }}>
            {icon}
        </Box>
        <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.2 }}>
                {label}
            </Typography>
            <Typography variant="caption" fontWeight={700}>
                {value}
            </Typography>
        </Box>
    </Stack>
)

export default function LeaveDefinitionForm({ mode }: LeaveDefinitionFormProps) {
    const theme = useTheme()
    const navigate = useNavigate()
    const { activeBranch } = useContext(BranchContext)
    const loggedinUserCode = localStorage.getItem('code')
    const { open: navDrawerOpened } = React.useContext(drawerStateContext)
    // State
    const [issueDate, setIssueDate] = React.useState<Dayjs | null>(dayjs())
    const [selectedEmployee, setSelectedEmployee] = useState<any>(null)
    const [selectedEmployeeInputValue, setSelectedEmployeeInputValue] = useState<string>('')
    const [startDate, setStartDate] = useState<Dayjs | null>(null)
    const [endDate, setEndDate] = useState<Dayjs | null>(null)
    const [noOfDays, setNoOfDays] = useState<string>('')
    const [remarks, setRemarks] = useState('')
    const [leaveItem, setLeaveItem] = useState<any>(null)
    const [leaveItemNotFound, setLeaveItemNotFound] = useState(false)
    // Fetch Employees
    const { data: employees, isLoading: employeesLoading } = useQuery({
        queryKey: ['get_users', activeBranch],
        queryFn: () => getUsersForDb(activeBranch),
        enabled: !!activeBranch
    })
    const { data: documentSettings, error, isFetching: documentSettingFetching, isSuccess: documentSettingSuccess } = useQuery({
        queryKey: ['document_settings_for_initialization', activeBranch],
        queryFn: () => InitializeDocument({ voucherDef: '188', loggedInUserCode: loggedinUserCode as string, branch: activeBranch }),
        enabled: Boolean(activeBranch)
    })
    const leaveDocumentMutation = useMutation({
        //networkMode:'always',
        mutationFn: saveDocument,
        mutationKey: ['save_leave_document'],
        onSuccess: (data) => {
            const documentCode = data?.data?.data?.voucher_data?.code
            clearFields()
            toast.success('Leave Allocation Saved successfully')
            localStorage.removeItem('referedItems')
        },
        onError: (error) => {
            toast.error(error?.message)
        },

    })
    const handleSave = async () => {
        if (leaveDocumentMutation.isPending) {
            return
        }

        const vData: any = {
            branch: activeBranch,
            voucher_data: {
                code: documentSettings?.voucher_code,
                referredVoucherDefn: null,
                referencedDocumentCode: null,
                voucherDefinition: 188,
                consignee: selectedEmployee?.personcode,
                IssuedDate: dayjs(issueDate).format('YYYY-MM-DD HH:mm:ss.SSS'),
                dueDate: null,
                year: dayjs(issueDate).get('year'),
                month: dayjs(issueDate).get('month') + 1,
                date: dayjs(issueDate).get('date'),
                IsIssued: documentSettings?.role_activity_privillage?.find((activity: any) => activity?.objectstate === 'PREPARED')?.hasIssuingEffect ? 'True' : "False",
                IsVoid: 'False',
                grandTotal: 0,
                period: null,
                remark: '',
                type: 'LKUP000000853',
                latestObj: "OSD000000043",
            },
            dateExtension: null,
            line_item_data: [{
                article: leaveItem?.ArticleCode,
                code: null,
                unitAmt: 0,
                quantity: Number(noOfDays),
                UOM: leaveItem?.uom,
                totalAmount: 0,
                taxableAmount: 0,
                taxAmount: 0,
                calculatedCost: 0,
                tax: 5,
                referringLineitemCode: null,
                serial_data: null,
                referencedLineitemCode: null,
                referencedDocumentCode: null,
                life_span: null,
                shipping_info: null,
                package_detail: null,
                remark: '',
            }],
            activity_data: {
                orgUnitDef: activeBranch,
                device: null,
                user: localStorage.getItem('code'),
                activitiyDefinition: mode === 'EDIT' ?
                    documentSettings?.role_activity_privillage?.find((activity: any) => activity?.objectstate === 'EDITED')?.activityDefinition :
                    documentSettings?.role_activity_privillage?.find((activity: any) => activity?.objectstate === 'PREPARED')?.activityDefinition
            },
            voucher_value_data: {
                discount: 0,
                subTotal: 0,
                additionalCharge: 0,
                remark: null,
            },
            tax_transaction_data: [{
                taxType: 5,
                taxableAmount: 0,
                taxAmount: 0,
            }],
            store_taransaction_data: null,
            life_span_data: {
                component: 'CoMP000000188',
                prodDate: dayjs(startDate).format('YYYY-MM-DD HH:mm:ss.SSS'),
                expiryDate: dayjs(endDate).format('YYYY-MM-DD HH:mm:ss.SSS'),
            },

        }
        if (remarks) (
            vData.voucher_note_data = { note: remarks }
        )
        if (mode === 'CREATE') {
            vData.iscinema = 'False'
            vData.objectType = "CoMP000000129"
        }

        leaveDocumentMutation.mutate(vData)
    }
    const clearFields = () => {
        setSelectedEmployee(null)
        setSelectedEmployeeInputValue('')
        setStartDate(null)
        setEndDate(null)
        setNoOfDays('')
        setRemarks('')
        setLeaveItem(null)
        setLeaveItemNotFound(false)
    }
    const EmployeeDetailsCard = () => (
        <Card
            elevation={0}
            sx={{
                borderRadius: 3,
                border: `1px solid ${theme.palette.divider}`,
                bgcolor: 'grey.50',
                position: { md: 'sticky' },
                top: { md: 12 }
            }}
        >
            <CardContent sx={{ p: 2 }}>
                {selectedEmployee ? (
                    <Stack spacing={2}>
                        <Box sx={{ textAlign: 'center', mb: 1 }}>
                            <Avatar
                                sx={{
                                    width: 56,
                                    height: 56,
                                    mx: 'auto',
                                    mb: 1,
                                    bgcolor: 'primary.main',
                                    fontSize: '1.25rem',
                                    boxShadow: theme.shadows[1]
                                }}
                            >
                                {selectedEmployee.firstName ? selectedEmployee.firstName[0] : 'U'}
                            </Avatar>
                            <Typography variant="subtitle2" fontWeight={800}>
                                {selectedEmployee.firstName} {selectedEmployee.lastName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: -0.5 }}>
                                @{selectedEmployee.username}
                            </Typography>
                        </Box>

                        <Divider />

                        <Stack spacing={1.5}>
                            <DetailItem
                                icon={<DomainIcon fontSize="small" color="action" />}
                                label="Department"
                                value={selectedEmployee.departmentDescription || 'Not Assigned'}
                            />
                            <DetailItem
                                icon={<WorkIcon fontSize="small" color="action" />}
                                label="Position"
                                value={selectedEmployee.titleDescription || 'Not Assigned'}
                            />
                            <DetailItem
                                icon={<BadgeIcon fontSize="small" color="action" />}
                                label="Employee ID"
                                value={selectedEmployee?.personcode || 'N/A'}
                            />
                            <DetailItem
                                icon={<EventAvailableIcon fontSize="small" color="action" />}
                                label="Hired Date"
                                value={selectedEmployee.registrationDate ? dayjs(selectedEmployee.registrationDate).format('MMM DD, YYYY') : 'N/A'}
                            />
                        </Stack>

                        {startDate && endDate && (
                            <Box sx={{ mt: 1.5, pt: 1.5, borderTop: `1px dashed ${theme.palette.divider}` }}>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: 700, fontSize: '0.65rem' }}>
                                    Allocation Details
                                </Typography>
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Typography variant="caption" fontWeight={700}>
                                        {startDate.format('MMM DD')} — {endDate.format('MMM DD, YYYY')}
                                    </Typography>
                                    <Chip
                                        label={`${noOfDays || 0} Days`}
                                        color="primary"
                                        size="small"
                                        sx={{ fontWeight: 800, height: 20, fontSize: '0.65rem' }}
                                    />
                                </Stack>
                            </Box>
                        )}
                    </Stack>
                ) : (
                    <Box sx={{ textAlign: 'center', py: 4, opacity: 0.5 }}>
                        <PersonSearchIcon sx={{ fontSize: 48, mb: 1, color: 'text.disabled' }} />
                        <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ display: 'block' }}>
                            No Employee Selected
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                            Details will appear here after selection
                        </Typography>
                    </Box>
                )}
            </CardContent>
        </Card>
    )

    useEffect(() => {
        if (documentSettings && documentSettingSuccess) {
            const article = documentSettings?.article
            if (Array.isArray(article) && article.length > 0) {
                const annualLeaveItem = article.find((item: any) => item.ArticleCode === 'HRMS-001')
                if (annualLeaveItem) {
                    setLeaveItem(annualLeaveItem)
                }
                else {
                    setLeaveItemNotFound(true)
                }
                return;
            }
            setLeaveItemNotFound(true);
        }
    }, [documentSettings, documentSettingSuccess])

    return (
        <Stack sx={{ p: 1, m: 1, pb: 10 }} spacing={1}>
            <>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                    <Box>
                        <Typography variant="h5" fontWeight={800} color="primary.main">
                            Leave Allocation
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            Assign and manage annual leave quotas for employees
                        </Typography>
                    </Box>
                    <IconButton size="small" onClick={() => navigate(-1)} sx={{ bgcolor: 'action.hover' }}>
                        <CloseIcon fontSize="small" color='error' />
                    </IconButton>
                </Stack>
                <Divider />
                <>
                    {
                        documentSettingFetching ? (
                            <Box sx={{ alignSelf: 'center' }}>
                                <FadingBalls color='black' />
                            </Box>
                        ) : (
                            <>
                                {leaveItemNotFound && (
                                    <Alert severity="warning" sx={{ mb: 2, borderRadius: 3 }}>
                                        Annual Leave item is not defined in the system
                                    </Alert>
                                )}
                                {
                                    error ? (
                                        <>
                                            <Box
                                                sx={{ alignSelf: 'center', mt: 1 }}
                                            >
                                                <Alert severity="error">
                                                    {error?.toString()}
                                                </Alert>
                                            </Box>
                                        </>
                                    ) : (
                                        <>
                                            <Grid container spacing={2}>
                                                <Grid item xs={12} md={8}>
                                                    <Stack spacing={2}>
                                                        <Card elevation={0} sx={{ borderRadius: 3, border: `1px solid ${theme.palette.divider}` }}>
                                                            <CardContent sx={{ p: 2 }}>
                                                                <Grid container spacing={2}>
                                                                    <Grid item xs={12} sm={6}>
                                                                        <DatePicker
                                                                            label="Date"
                                                                            value={issueDate}
                                                                            sx={{ width: '100%' }}
                                                                            readOnly
                                                                        />
                                                                    </Grid>
                                                                    <Grid item xs={12} sm={6}>
                                                                        <TextField
                                                                            label="Document#"
                                                                            value={documentSettings?.voucher_code || ''}
                                                                            fullWidth
                                                                            size="small"
                                                                            InputProps={{ readOnly: true }}
                                                                        />
                                                                    </Grid>
                                                                </Grid>
                                                            </CardContent>
                                                        </Card>

                                                        <Card elevation={0} sx={{ borderRadius: 3, border: `1px solid ${theme.palette.divider}` }}>
                                                            <CardContent sx={{ p: 2 }}>
                                                                <Stack spacing={2}>
                                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                                        <PersonSearchIcon color="primary" fontSize="small" />
                                                                        <Typography variant="subtitle2" fontWeight={800}>Select Employee</Typography>
                                                                    </Stack>
                                                                    <Autocomplete
                                                                        options={employees || []}
                                                                        getOptionLabel={(option: any) => `${option.firstName || ''} ${option.lastName || ''}`}
                                                                        loading={employeesLoading}
                                                                        value={selectedEmployee}
                                                                        onChange={(_, newValue) => setSelectedEmployee(newValue)}
                                                                        inputValue={selectedEmployeeInputValue}
                                                                        onInputChange={(_, newValue) => setSelectedEmployeeInputValue(newValue)}
                                                                        renderInput={(params) => (
                                                                            <TextField
                                                                                {...params}
                                                                                label="Search by name or username"
                                                                                variant="outlined"
                                                                                size="small"
                                                                                fullWidth
                                                                            />
                                                                        )}
                                                                        renderOption={(props, option: any) => (
                                                                            <li {...props} key={option.code || option.username}>
                                                                                <Stack direction="row" spacing={1.5} alignItems="center">
                                                                                    <Avatar sx={{ width: 28, height: 28, fontSize: '0.7rem' }}>
                                                                                        {option.firstName ? option.firstName[0] : 'U'}
                                                                                    </Avatar>
                                                                                    <Box>
                                                                                        <Typography variant="caption" fontWeight={700}>
                                                                                            {option.firstName} {option.lastName}
                                                                                        </Typography>
                                                                                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: -0.5 }}>
                                                                                            {option.departmentDescription || 'N/A'} • {option.titleDescription || 'N/A'}
                                                                                        </Typography>
                                                                                    </Box>
                                                                                </Stack>
                                                                            </li>
                                                                        )}
                                                                    />
                                                                </Stack>
                                                            </CardContent>
                                                        </Card>

                                                        <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                                                            <EmployeeDetailsCard />
                                                        </Box>

                                                        <Card elevation={0} sx={{ borderRadius: 3, border: `1px solid ${theme.palette.divider}` }}>
                                                            <CardContent sx={{ p: 2 }}>
                                                                <Stack spacing={2}>
                                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                                        <CalendarIcon color="primary" fontSize="small" />
                                                                        <Typography variant="subtitle2" fontWeight={800}>Leave Duration</Typography>
                                                                    </Stack>

                                                                    <Grid container spacing={1.5}>
                                                                        <Grid item xs={12} sm={4}>
                                                                            <DatePicker
                                                                                label="Start Date"
                                                                                value={startDate}
                                                                                onChange={(newValue) => setStartDate(newValue)}
                                                                                sx={{ width: '100%' }}
                                                                                slotProps={{ textField: { fullWidth: true, size: 'small' } }}
                                                                            />
                                                                        </Grid>
                                                                        <Grid item xs={12} sm={4}>
                                                                            <DatePicker
                                                                                label="End Date"
                                                                                value={endDate}
                                                                                onChange={(newValue) => setEndDate(newValue)}
                                                                                sx={{ width: '100%' }}
                                                                                slotProps={{ textField: { fullWidth: true, size: 'small' } }}
                                                                                minDate={startDate || undefined}
                                                                            />
                                                                        </Grid>
                                                                        <Grid item xs={12} sm={4}>
                                                                            <TextField
                                                                                label="No of Days"
                                                                                type="number"
                                                                                required
                                                                                fullWidth
                                                                                size="small"
                                                                                value={noOfDays}
                                                                                onChange={(e) => setNoOfDays(e.target.value)}
                                                                                InputProps={{
                                                                                    endAdornment: (
                                                                                        <InputAdornment position="end">
                                                                                            <Typography variant="caption" fontWeight={700} color="text.secondary">Days</Typography>
                                                                                        </InputAdornment>
                                                                                    ),
                                                                                }}
                                                                            />
                                                                        </Grid>
                                                                    </Grid>

                                                                    <Stack spacing={1}>
                                                                        <Stack direction="row" spacing={1} alignItems="center">
                                                                            <NotesIcon color="primary" fontSize="small" />
                                                                            <Typography variant="subtitle2" fontWeight={700}>Remarks (Optional)</Typography>
                                                                        </Stack>
                                                                        <TextField
                                                                            multiline
                                                                            rows={2}
                                                                            placeholder="Add any additional notes here..."
                                                                            fullWidth
                                                                            size="small"
                                                                            value={remarks}
                                                                            onChange={(e) => setRemarks(e.target.value)}
                                                                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                                                                        />
                                                                    </Stack>
                                                                </Stack>
                                                            </CardContent>
                                                        </Card>
                                                    </Stack>
                                                </Grid>

                                                <Grid item xs={12} md={4} sx={{ display: { xs: 'none', md: 'block' } }}>
                                                    <EmployeeDetailsCard />
                                                </Grid>
                                            </Grid>

                                            <Box sx={{
                                                position: 'fixed',
                                                bottom: 0,
                                                left: { xs: 0, lg: navDrawerOpened ? drawerWidth : `calc(${theme.spacing(7)} + 1px)` },
                                                right: 0,
                                                bgcolor: 'background.paper',
                                                borderTop: `1px solid ${theme.palette.divider}`,
                                                p: 2,
                                                display: 'flex',
                                                justifyContent: 'flex-end',
                                                gap: 2,
                                                zIndex: 1100,
                                                boxShadow: '0 -4px 20px rgba(0,0,0,0.05)'
                                            }}>
                                                <Button
                                                    variant="text"
                                                    color="inherit"
                                                    onClick={() => navigate(-1)}
                                                    sx={{ borderRadius: 1.5, fontWeight: 700, px: 2, fontSize: '0.8rem' }}
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    variant="contained"
                                                    size="small"
                                                    startIcon={<SaveIcon sx={{ fontSize: '1rem !important' }} />}
                                                    disabled={!selectedEmployee || !startDate || !endDate || !noOfDays || leaveItemNotFound || leaveDocumentMutation.isPending}
                                                    onClick={handleSave}
                                                    sx={{
                                                        borderRadius: 1.5,
                                                        px: 3,
                                                        fontWeight: 700,
                                                        boxShadow: 'none',
                                                        '&:hover': { boxShadow: theme.shadows[2] }
                                                    }}
                                                >
                                                    {leaveDocumentMutation.isPending ? 'Saving...' : 'Save Allocation'}
                                                </Button>
                                            </Box>
                                        </>
                                    )
                                }
                            </>
                        )
                    }
                </>
            </>
        </Stack>
    )
}
