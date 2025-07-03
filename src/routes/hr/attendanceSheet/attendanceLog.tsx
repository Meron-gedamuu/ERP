
import { Box, Paper, Stack, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { GridColDef, GridToolbar } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../../components/common/styledDataGrid";
import axios from "../../../api/axios";
import getAttendace from "../../../api/hr/attendance/getAttendaceLog";

const columns: GridColDef[] = [
    { field: 'employeeName', headerName: 'Employee', flex: 1 },
    { field: 'timestamp', headerName: 'Date', flex: 1,
        valueGetter:(value)=>{
            return new Date(value)},
        valueFormatter:(value)=>{
            return new Date(value).toLocaleString();}
     },
    { field: 'identification', headerName: 'Bio id', flex: 1 },
    { field: 'deviceName', headerName: 'Device', flex: 1 },
];

export default function AttendanceLog() {
    const { data: attendance, isLoading } = useQuery({
        queryKey: ['get_attendance'],
        queryFn:()=>getAttendace(),
    });

    return (
        <Stack sx={{ p: 1 }} spacing={1}>
            <Paper sx={{ p: 1 }}>
                <Typography>Attendance Log</Typography>
            </Paper>
            <Box sx={{ width: '100%', background: 'white', height: 'calc(100vh - 133px)' }}>
                <StyledDataGrid
                    columns={columns}
                    rows={attendance || []}
                    loading={isLoading}
                    disableRowSelectionOnClick
                    density="compact"
                    disableColumnFilter
                    disableColumnSelector
                    disableDensitySelector
                    slots={{ toolbar: GridToolbar }}
                    slotProps={{
                        toolbar:{
                        showQuickFilter:true,
                        printOptions:{
                            disableToolbarButton:true
                        },
                        csvOptions:{
                            utf8WithBom:true,
                            fileName:`attendance log`
                        }
                    
                    }
                }}
                />
            </Box>
        </Stack>
    );
}
