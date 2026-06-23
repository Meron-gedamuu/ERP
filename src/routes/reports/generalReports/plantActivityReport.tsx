import { Box, Button, Card, CardContent, Grid, Stack } from "@mui/material";
import { GridColDef } from "@mui/x-data-grid";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs, { Dayjs } from "dayjs";
import { useState } from "react";
import { StyledDataGrid } from "../../../components/common/styledDataGrid";
import { useQuery } from "@tanstack/react-query";
import getPlantActivityReport from "../../../api/report/general report/getPlantActivityReport";
const columns: GridColDef[] = [
    {
        field: 'title',
        headerName: 'Description',
        flex: 1,
    },
    {
        field: 'oper',
        headerName: 'Operator Name',
        flex: 1,
    },
    {
        field: 'oper_date',
        headerName: 'Operation Date & Time',
        flex: 1,
    },
    {
        field: 'remark',
        headerName: 'Remark',
        flex: 1,
    }
]
export default function PlantActivityReport() {
    const [startDate, setStartDate] = useState<Dayjs | null>(dayjs())
    const [endDate, setEndDate] = useState<Dayjs | null>(dayjs())
    const { data: plantActivityReport, isFetching, refetch } = useQuery({
        queryKey: ['get_plant_activity_report'],
        queryFn: () => getPlantActivityReport({
            startDate: startDate?.format('YYYY-MM-DD'),
            endDate: endDate?.format('YYYY-MM-DD')
        })
    })
    return (
        <Stack spacing={1}>
            <Card variant="outlined">
                <CardContent>
                    <Grid container alignItems={'center'} spacing={1}>
                        <Grid item xs={12} sm={3}>
                            <DatePicker
                                label="Start Date"
                                value={startDate}
                                onChange={(newValue) => setStartDate(newValue)}
                                slotProps={{ textField: { size: 'small', fullWidth: true } }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={3}>
                            <DatePicker
                                label="End Date"
                                value={endDate}
                                onChange={(newValue) => setEndDate(newValue)}
                                slotProps={{ textField: { size: 'small', fullWidth: true } }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={3}>
                            <Button variant="contained" fullWidth size="small" sx={{ height: 40 }} onClick={() => refetch()}>
                                Run Report
                            </Button>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
            <Card variant="outlined">
                <CardContent>
                    <Box sx={{ p: 1, height: 'calc(100vh - 200px)' }}>
                        <StyledDataGrid
                            columns={columns}
                            rows={plantActivityReport || []}
                            getRowId={(row) => row?.pk}
                            loading={isFetching}
                            density="compact"
                        />
                    </Box>
                </CardContent>
            </Card>
        </Stack>
    )
}