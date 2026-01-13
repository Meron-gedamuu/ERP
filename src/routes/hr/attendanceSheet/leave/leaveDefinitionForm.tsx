import React, { useState, useContext, useMemo } from 'react'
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
    Paper,
    useTheme,
    Chip,
    InputAdornment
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
    EventAvailable as EventAvailableIcon,
    AccessTime as AccessTimeIcon
} from '@mui/icons-material'
import { DatePicker } from '@mui/x-date-pickers'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import dayjs, { Dayjs } from 'dayjs'
import getUsersForDb from '../../../../api/User/getUsersForDB'
import { BranchContext } from '../../../../components/context/branchContext'
import { DrawerHeader } from '../../../root'

interface DetailItemProps {
    icon: React.ReactNode;
    label: string;
    value: string;
}

const DetailItem = ({ icon, label, value }: DetailItemProps) => (
    <Stack direction="row" spacing={2} alignItems="center">
        <Box sx={{
            p: 1,
            borderRadius: 2,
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
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                {label}
            </Typography>
            <Typography variant="body2" fontWeight={600}>
                {value}
            </Typography>
        </Box>
    </Stack>
)

export default function LeaveDefinitionForm() {
    const theme = useTheme()
    const navigate = useNavigate()
    const { activeBranch } = useContext(BranchContext)

    // State
    const [selectedEmployee, setSelectedEmployee] = useState<any>(null)
    const [startDate, setStartDate] = useState<Dayjs | null>(null)
    const [endDate, setEndDate] = useState<Dayjs | null>(null)
    const [noOfDays, setNoOfDays] = useState<string>('')
    const [remarks, setRemarks] = useState('')

    // Fetch Employees
    const { data: employees, isLoading: employeesLoading } = useQuery({
        queryKey: ['get_users', activeBranch],
        queryFn: () => getUsersForDb(activeBranch),
        enabled: !!activeBranch
    })

    const handleSave = () => {
        console.log({
            employee: selectedEmployee,
            startDate: startDate?.toISOString(),
            endDate: endDate?.toISOString(),
            duration: noOfDays,
            remarks
        })
    }

    return (
        <Box sx={{ p: 1, maxWidth: 1200, mx: 'auto' }}>
            <DrawerHeader />

            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
                <Box>
                    <Typography variant="h4" fontWeight={700} color="primary.main">
                        Leave Allocation
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Assign and manage annual leave quotas for employees
                    </Typography>
                </Box>
                <IconButton onClick={() => navigate(-1)} sx={{ bgcolor: 'action.hover' }}>
                    <CloseIcon />
                </IconButton>
            </Stack>

            <Grid container spacing={4}>
                <Grid item xs={12} md={7}>
                    <Stack spacing={3}>
                        <Card elevation={0} sx={{ borderRadius: 4, border: `1px solid ${theme.palette.divider}` }}>
                            <CardContent sx={{ p: 4 }}>
                                <Stack spacing={3}>
                                    <Stack direction="row" spacing={1.5} alignItems="center">
                                        <PersonSearchIcon color="primary" />
                                        <Typography variant="h6" fontWeight={600}>Select Employee</Typography>
                                    </Stack>
                                    <Autocomplete
                                        options={employees || []}
                                        getOptionLabel={(option: any) => `${option.firstName} ${option.lastName} (${option.username})`}
                                        loading={employeesLoading}
                                        value={selectedEmployee}
                                        onChange={(_, newValue) => setSelectedEmployee(newValue)}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                label="Search by name or username"
                                                variant="outlined"
                                                fullWidth
                                            />
                                        )}
                                        renderOption={(props, option: any) => (
                                            <li {...props} key={option.code || option.username}>
                                                <Stack direction="row" spacing={2} alignItems="center">
                                                    <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem' }}>
                                                        {option.firstName ? option.firstName[0] : 'U'}
                                                    </Avatar>
                                                    <Box>
                                                        <Typography variant="body2" fontWeight={600}>
                                                            {option.firstName} {option.lastName}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary">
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

                        <Card elevation={0} sx={{ borderRadius: 4, border: `1px solid ${theme.palette.divider}` }}>
                            <CardContent sx={{ p: 4 }}>
                                <Stack spacing={4}>
                                    <Stack direction="row" spacing={1.5} alignItems="center">
                                        <CalendarIcon color="primary" />
                                        <Typography variant="h6" fontWeight={600}>Leave Duration</Typography>
                                    </Stack>

                                    <Grid container spacing={3}>
                                        <Grid item xs={12} sm={4}>
                                            <DatePicker
                                                label="Start Date"
                                                value={startDate}
                                                onChange={(newValue) => setStartDate(newValue)}
                                                sx={{ width: '100%' }}
                                                slotProps={{ textField: { fullWidth: true } }}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={4}>
                                            <DatePicker
                                                label="End Date"
                                                value={endDate}
                                                onChange={(newValue) => setEndDate(newValue)}
                                                sx={{ width: '100%' }}
                                                slotProps={{ textField: { fullWidth: true } }}
                                                minDate={startDate || undefined}
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={4}>
                                            <TextField
                                                label="No of Days"
                                                type="number"
                                                required
                                                fullWidth
                                                value={noOfDays}
                                                onChange={(e) => setNoOfDays(e.target.value)}
                                                InputProps={{
                                                    endAdornment: (
                                                        <InputAdornment position="end">
                                                            <Typography variant="caption" fontWeight={600} color="text.secondary">Days</Typography>
                                                        </InputAdornment>
                                                    ),
                                                }}
                                            />
                                        </Grid>
                                    </Grid>

                                    <Stack spacing={1.5}>
                                        <Stack direction="row" spacing={1.5} alignItems="center">
                                            <NotesIcon color="primary" fontSize="small" />
                                            <Typography variant="subtitle2" fontWeight={600}>Remarks (Optional)</Typography>
                                        </Stack>
                                        <TextField
                                            multiline
                                            rows={4}
                                            placeholder="Add any additional notes here..."
                                            fullWidth
                                            value={remarks}
                                            onChange={(e) => setRemarks(e.target.value)}
                                        />
                                    </Stack>
                                </Stack>
                            </CardContent>
                        </Card>

                        <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 2 }}>
                            <Button
                                variant="outlined"
                                color="inherit"
                                onClick={() => navigate(-1)}
                                sx={{ borderRadius: 2, px: 4 }}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="contained"
                                startIcon={<SaveIcon />}
                                disabled={!selectedEmployee || !startDate || !endDate || !noOfDays}
                                onClick={handleSave}
                                sx={{ borderRadius: 2, px: 6 }}
                            >
                                Save Allocation
                            </Button>
                        </Stack>
                    </Stack>
                </Grid>

                <Grid item xs={12} md={5}>
                    <Card
                        elevation={0}
                        sx={{
                            borderRadius: 4,
                            border: `1px solid ${theme.palette.divider}`,
                            bgcolor: 'grey.50',
                            position: 'sticky',
                            top: 24
                        }}
                    >
                        <CardContent sx={{ p: 4 }}>
                            {selectedEmployee ? (
                                <Stack spacing={3}>
                                    <Box sx={{ textAlign: 'center', mb: 2 }}>
                                        <Avatar
                                            sx={{
                                                width: 100,
                                                height: 100,
                                                mx: 'auto',
                                                mb: 2,
                                                bgcolor: 'primary.main',
                                                fontSize: '2.5rem',
                                                boxShadow: theme.shadows[4]
                                            }}
                                        >
                                            {selectedEmployee.firstName ? selectedEmployee.firstName[0] : 'U'}
                                        </Avatar>
                                        <Typography variant="h5" fontWeight={700}>
                                            {selectedEmployee.firstName} {selectedEmployee.lastName}
                                        </Typography>
                                        <Chip
                                            label={selectedEmployee.username}
                                            size="small"
                                            sx={{ mt: 1, fontWeight: 600 }}
                                        />
                                    </Box>

                                    <Divider />

                                    <Stack spacing={2.5}>
                                        <DetailItem
                                            icon={<DomainIcon color="action" />}
                                            label="Department"
                                            value={selectedEmployee.departmentDescription || 'Not Assigned'}
                                        />
                                        <DetailItem
                                            icon={<WorkIcon color="action" />}
                                            label="Position"
                                            value={selectedEmployee.titleDescription || 'Not Assigned'}
                                        />
                                        <DetailItem
                                            icon={<BadgeIcon color="action" />}
                                            label="Employee ID"
                                            value={selectedEmployee.OrganizationCode || 'N/A'}
                                        />
                                        <DetailItem
                                            icon={<EventAvailableIcon color="action" />}
                                            label="Hired Date"
                                            value={selectedEmployee.registrationDate ? dayjs(selectedEmployee.registrationDate).format('MMM DD, YYYY') : 'N/A'}
                                        />
                                    </Stack>

                                    {startDate && endDate && (
                                        <Box sx={{ mt: 3, pt: 3, borderTop: `1px dashed ${theme.palette.divider}` }}>
                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>
                                                Allocation Details
                                            </Typography>
                                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                <Typography variant="body2" fontWeight={600}>
                                                    {startDate.format('MMM DD')} — {endDate.format('MMM DD, YYYY')}
                                                </Typography>
                                                <Chip
                                                    label={`${noOfDays || 0} Days`}
                                                    color="primary"
                                                    size="small"
                                                    variant="outlined"
                                                    sx={{ fontWeight: 700 }}
                                                />
                                            </Stack>
                                        </Box>
                                    )}
                                </Stack>
                            ) : (
                                <Box sx={{ textAlign: 'center', py: 8, opacity: 0.5 }}>
                                    <PersonSearchIcon sx={{ fontSize: 64, mb: 2, color: 'text.disabled' }} />
                                    <Typography variant="h6" color="text.secondary">
                                        No Employee Selected
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Search and select an employee to view their profile details here
                                    </Typography>
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    )
}
