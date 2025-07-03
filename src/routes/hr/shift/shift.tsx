
import { Autocomplete, Box, Button, Grid, Paper, TextField, Stack } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { useQuery } from "@tanstack/react-query";
import  { Dayjs } from "dayjs";
import { useContext, useEffect, useState } from "react";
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
import { Tune } from "@mui/icons-material";
export default function Shift() {
    const { activeBranch } = useContext(BranchContext);
    const [from, setFrom] = useState<Dayjs | null>(null);
    const [to, setTo] = useState<Dayjs | null>(null);
    const [employee, setEmployee] = useState<any>(null);
    const [department, setDepartment] = useState<any>(null);
    const eventsService = useState(() => createEventsServicePlugin())[0]
    const { data: employees, isFetching: employeesLoading } = useQuery({
        queryFn: () => getUsersForDb(activeBranch),
        queryKey: ['userForDb', activeBranch]
    });

    const { data: departments, isLoading: departmentsLoading } = useQuery({
        queryKey: ['get_departemens'],
        queryFn: () => getOrganizationDef('LKUP000000492'),
    });

    const calendarApp = useCalendarApp({
      views: [viewDay, viewWeek, viewMonthGrid, viewMonthAgenda],
      defaultView: viewWeek.name,
      events: [
          // Add shift events here
      ],
    plugins: [eventsService]
    })
     useEffect(() => {
    // get all events
    eventsService.getAll()
  }, [])
    return (
        <Stack
         spacing={1}
        >
        <Paper sx={{ p: 1}}>
            <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={3}>
                    <DatePicker
                        label="From"
                        sx={{ width: '100%' }}
                        value={from}
                        onChange={(newDate) => setFrom(newDate)}
                    />
                </Grid>
                <Grid item xs={12} sm={3}>
                    <DatePicker
                        label="To"
                        sx={{ width: '100%' }}
                        value={to}
                        onChange={(newDate) => setTo(newDate)}
                    />
                </Grid>
                <Grid item xs={12} sm={3}>
                    <Autocomplete
                        options={employees || []}
                        getOptionLabel={(option) => `${option.firstName} ${option.lastName}`}
                        value={employee}
                        onChange={(e, newValue) => setEmployee(newValue)}
                        loading={employeesLoading}
                        renderInput={(params) => <TextField {...params} label="Employee" />}
                    />
                </Grid>
                <Grid item xs={12} sm={3}>
                    <Autocomplete
                        options={departments || []}
                        getOptionLabel={(option) => option.description}
                        value={department}
                        onChange={(e, newValue) => setDepartment(newValue)}
                        loading={departmentsLoading}
                        renderInput={(params) => <TextField {...params} label="Department" />}
                    />
                </Grid>
                <Grid item xs={12} sm={12}>
                <Button size="small" variant="contained" endIcon={<Tune/>}>Filter</Button>
                </Grid>
            </Grid>
        </Paper>
        <Paper sx={{ p: 1, height: 'calc(100vh - 250px)' }}>
            <div className="sx-react-calendar-wrapper" style={{ height: '100%', width: '100%' }}>
    <         ScheduleXCalendar calendarApp={calendarApp} />
            </div>
        </Paper>
        </Stack>
    );
}
