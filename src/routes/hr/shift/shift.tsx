
import { Autocomplete, Box, Button, Grid, Paper, TextField, Stack, CircularProgress, Card, CardContent, Typography, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from "@mui/material";
import { DatePicker, DesktopDatePicker } from "@mui/x-date-pickers";
import { useQuery, useMutation } from "@tanstack/react-query";
import dayjs, { Dayjs } from "dayjs";
import { useContext, useEffect, useState, useRef } from "react";
import getOrganizationDef from "../../../api/User/getOrganizationDef";
import getUsersForDb from "../../../api/User/getUsersForDB";
import { BranchContext } from "../../../components/context/branchContext";
import { ScheduleXCalendar, useCalendarApp } from "@schedule-x/react";
import {
    createCalendar,
    viewDay,
    viewMonthAgenda,
    viewMonthGrid,
    viewWeek,
} from "@schedule-x/calendar";
import "@schedule-x/theme-default/dist/index.css";
import { createEventsServicePlugin } from '@schedule-x/events-service'
import '@schedule-x/theme-default/dist/index.css'
import { Tune, Delete } from "@mui/icons-material";
import getShifts from "../../../api/hr/shift/getShifts";
import { FadingBalls } from "react-cssfx-loading";
import { useVirtualizer } from '@tanstack/react-virtual';
import deleteShift from "../../../api/hr/shift/deleteShift";
import toast from "react-hot-toast";
export default function Shift() {
    const { activeBranch } = useContext(BranchContext);
    const [from, setFrom] = useState<Dayjs | null>(null);
    const [to, setTo] = useState<Dayjs | null>(null);
    const [employee, setEmployee] = useState<any>(null);
    const [department, setDepartment] = useState<any>(null);
    const [shiftToDelete, setShiftToDelete] = useState<any>(null);

    const eventsService = useState(() => createEventsServicePlugin())[0]
    const { data: employees, isFetching: employeesLoading } = useQuery({
        queryFn: () => getUsersForDb(activeBranch),
        queryKey: ['userForDb', activeBranch]
    });

    // const { data: departments, isLoading: departmentsLoading } = useQuery({
    //     queryKey: ['get_departemens'],
    //     queryFn: () => getOrganizationDef('LKUP000000492'),
    // });
    const { data: shifts, isFetching: shiftsLoading, refetch } = useQuery({
        queryKey: ['get_shifts'],
        queryFn: () => getShifts({
            reference: employee?.personcode,
            startDate: from ? from.format('YYYY-MM-DD') : undefined,
            endDate: to ? to.format('YYYY-MM-DD') : undefined
        }),
        enabled: false
    });

    const deleteMutation = useMutation({
        mutationFn: deleteShift,
        onSuccess: () => {
            toast.success("Shift deleted successfully");
            refetch();
            setShiftToDelete(null);
        },
        onError: (error: any) => {
            toast.error(error.message || "Failed to delete shift");
            setShiftToDelete(null);
        }
    });

    const handleDeleteClick = (shift: any) => {
        setShiftToDelete(shift);
    };

    const confirmDelete = () => {
        if (shiftToDelete) {
            deleteMutation.mutate(shiftToDelete.code);
        }
    };

    const calendarApp = useCalendarApp({
        views: [viewDay, viewWeek, viewMonthGrid, viewMonthAgenda],
        defaultView: viewWeek.name,
        events: [
            // Add shift events here
        ],
        plugins: [eventsService]
    })
    const parentRef = useRef<HTMLDivElement>(null);
    const shiftsData = shifts || [];
    const columns = 3;
    const rowCount = Math.ceil(shiftsData.length / columns);

    const rowVirtualizer = useVirtualizer({
        count: rowCount,
        getScrollElement: () => parentRef.current,
        estimateSize: () => 180, // estimated card height + gap
        overscan: 5,
    });

    useEffect(() => {
        // get all events
        eventsService.getAll()
    }, [])
    return (
        <Stack
            spacing={1}
        >
            <Paper sx={{ p: 1 }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={3}>
                        <DesktopDatePicker
                            label="From"
                            sx={{ width: '100%' }}
                            value={from}
                            onChange={(newDate) => setFrom(newDate)}
                            slotProps={{
                                field: { clearable: true },
                            }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={3}>
                        <DesktopDatePicker
                            label="To"
                            sx={{ width: '100%' }}
                            value={to}
                            onChange={(newDate) => setTo(newDate)}
                            slotProps={{ field: { clearable: true } as any }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={3}>
                        <Autocomplete
                            options={employees || []}
                            getOptionLabel={(option) => `${option.firstName || ''} ${option.lastName || ''} (${option.personcode})`}
                            isOptionEqualToValue={(option, value) => option.personcode === value.personcode}
                            value={employee}
                            onChange={(e, newValue) => setEmployee(newValue)}
                            loading={employeesLoading}
                            renderInput={(params) => <TextField {...params} label="Employee" />}
                        />
                    </Grid>
                    {/* <Grid item xs={12} sm={3}>
                        <Autocomplete
                            options={departments || []}
                            getOptionLabel={(option) => option.description}
                            value={department}
                            onChange={(e, newValue) => setDepartment(newValue)}
                            loading={departmentsLoading}
                            renderInput={(params) => <TextField {...params} label="Department" />}
                        />
                    </Grid> */}
                    <Grid item xs={12} sm={3}>
                        <Button
                            size="small"
                            disabled={!employee}
                            variant="contained"
                            endIcon={<Tune />}
                            onClick={() => refetch()}
                        >
                            Fetch Shifts
                            {shiftsLoading && <CircularProgress size={20} />}
                        </Button>
                    </Grid>
                </Grid>
            </Paper>
            <Paper sx={{ p: 1, height: 'calc(100vh - 184px)', display: 'flex', flexDirection: 'column' }}>
                {/* <div className="sx-react-calendar-wrapper" style={{ height: '100%', width: '100%' }}>
    <         ScheduleXCalendar calendarApp={calendarApp} />
            </div> */}
                {
                    shiftsLoading ? (
                        <Box sx={{ alignSelf: 'center' }}>
                            <FadingBalls color="black" />
                        </Box>
                    ) :
                        (
                            <div ref={parentRef} style={{ height: '100%', width: '100%', overflowY: 'auto', overflowX: 'hidden' }}>
                                {shiftsData.length === 0 ? (
                                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                                        <Typography variant="h6" color="text.secondary">No shifts found</Typography>
                                    </Box>
                                ) : (
                                    <div
                                        style={{
                                            height: `${rowVirtualizer.getTotalSize()}px`,
                                            width: '100%',
                                            position: 'relative',
                                        }}
                                    >
                                        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                                            const startIndex = virtualRow.index * columns;
                                            const rowItems = shiftsData.slice(startIndex, startIndex + columns);

                                            return (
                                                <div
                                                    key={virtualRow.index}
                                                    style={{
                                                        position: 'absolute',
                                                        top: 0,
                                                        left: 0,
                                                        width: '100%',
                                                        height: `${virtualRow.size}px`,
                                                        transform: `translateY(${virtualRow.start}px)`,
                                                        display: 'flex',
                                                        gap: '16px',
                                                        padding: '8px',
                                                        boxSizing: 'border-box'
                                                    }}
                                                >
                                                    {rowItems.map((shift: any) => (
                                                        <Card key={shift.id} sx={{
                                                            flex: 1,
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            boxShadow: 3,
                                                            borderRadius: 2,
                                                            bgcolor: 'background.paper',
                                                            transition: 'transform 0.2s, box-shadow 0.2s',
                                                            '&:hover': {
                                                                transform: 'translateY(-2px)',
                                                                boxShadow: 6,
                                                            }
                                                        }}>
                                                            <CardContent>
                                                                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                                                                    <Typography variant="subtitle1" fontWeight="bold" color="primary">
                                                                        {
                                                                            `${shift?.reference?.firstName} ${shift?.reference?.middleName || ''} ${shift?.reference?.lastName || ''}`
                                                                        }
                                                                    </Typography>
                                                                    <Stack direction="row" spacing={1} alignItems="center">
                                                                        <Chip
                                                                            label={dayjs(shift.date).format('dddd')}
                                                                            color={
                                                                                ['Saturday', 'Sunday'].includes(dayjs(shift.date).format('dddd'))
                                                                                    ? 'warning'
                                                                                    : 'info'
                                                                            }
                                                                            size="small"
                                                                            sx={{ fontWeight: 'bold' }}
                                                                        />
                                                                        <IconButton size="small" color="error" onClick={() => handleDeleteClick(shift)}>
                                                                            <Delete fontSize="small" />
                                                                        </IconButton>
                                                                    </Stack>
                                                                </Stack>

                                                                <Typography variant="body2" color="text.secondary" mb={0.5}>
                                                                    <strong>Date:</strong> {dayjs(shift.date).format('MMM DD, YYYY')}
                                                                </Typography>

                                                                <Stack direction="row" justifyContent="space-between" mt={2}>
                                                                    <Box>
                                                                        <Typography variant="caption" color="text.secondary" display="block">
                                                                            Session
                                                                        </Typography>
                                                                        <Chip size="small" label={shift?.session?.description} variant="outlined" />
                                                                    </Box>
                                                                    <Box>
                                                                        <Typography variant="caption" color="text.secondary" display="block" align="right">
                                                                            State
                                                                        </Typography>
                                                                        <Chip size="small" label={shift.state} variant="outlined" color="success" />
                                                                    </Box>
                                                                </Stack>
                                                            </CardContent>
                                                        </Card>
                                                    ))}
                                                    {Array.from({ length: columns - rowItems.length }).map((_, i) => (
                                                        <Box key={`empty-${i}`} sx={{ flex: 1 }} />
                                                    ))}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )
                }
            </Paper>

            <Dialog open={Boolean(shiftToDelete)} onClose={() => setShiftToDelete(null)}>
                <DialogTitle>Confirm Delete</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete this shift? This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShiftToDelete(null)}>Cancel</Button>
                    <Button onClick={confirmDelete} color="error" variant="contained" disabled={deleteMutation.isPending}>
                        {deleteMutation.isPending ? <CircularProgress size={24} /> : "Delete"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Stack>
    );
}
