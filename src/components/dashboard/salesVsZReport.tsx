import Box from '@mui/material/Box'
import { Typography, CircularProgress, Grid, Paper } from '@mui/material';
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import { BarChart } from '@mui/x-charts/BarChart';
import formatToBirr from '../../Utils/formatInBirr';
import useSmallScreen from '../../Utils/hooks/useSmallScreen';
import { useQuery } from '@tanstack/react-query';
import fetchSalesVsZReportData from '../../api/dashBoard/getEmbaskuSalesAndZ';

interface ISalesVsZReportProps {
    startDate: string,
    endDate: string,
    branch: string,
}
export default function SalesVsZReport(props: ISalesVsZReportProps) {
    const { startDate, endDate, branch } = props;
    const { smallScreen } = useSmallScreen();
    const { data, isFetching } = useQuery({
        queryKey: ['get_zVsales', branch, startDate, endDate],
        queryFn: () => fetchSalesVsZReportData({
            startDate,
            endDate,
            branch,
        }),
        enabled: !!startDate && !!endDate && !!branch,
    })

    return (
        <KpiCardContainer title="Sales vs Z-Report Comparison">
            <Box sx={{ p: 2, minHeight: 300, display: 'flex', flexDirection: 'column' }}>
                {isFetching ? (
                    <Box sx={{ alignSelf: 'center', mt: 5 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <Grid container alignItems="center" spacing={2}>
                        <Grid item xs={12} md={4}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                <Paper elevation={0} sx={{ p: 2, bgcolor: '#f5f5f5', borderRadius: 2 }}>
                                    <Typography variant="subtitle2" color="text.secondary">Total Sales</Typography>
                                    <Typography variant="h5" fontWeight="bold" color="success.main">
                                        {formatToBirr(data?.result?.at(0)?.totalSales || 0)}
                                    </Typography>
                                </Paper>
                                <Paper elevation={0} sx={{ p: 2, bgcolor: '#f5f5f5', borderRadius: 2 }}>
                                    <Typography variant="subtitle2" color="text.secondary">Z-Report Total</Typography>
                                    <Typography variant="h5" fontWeight="bold" color="primary.main">
                                        {formatToBirr(data?.result?.at(0)?.totalZ || 0)}
                                    </Typography>
                                </Paper>
                                <Paper elevation={0} sx={{ p: 2, bgcolor: '#fff3e0', borderRadius: 2 }}>
                                    <Typography variant="subtitle2" color="text.secondary">Difference</Typography>
                                    <Typography variant="h6" fontWeight="bold" color={(data?.result?.at(0)?.totalSales - data?.result?.at(0)?.totalZ) >= 0 ? "success.main" : "error.main"}>
                                        {formatToBirr(data?.result?.at(0)?.totalSales || 0 - data?.result?.at(0)?.totalZ || 0)}
                                    </Typography>
                                </Paper>
                            </Box>
                        </Grid>
                        <Grid item xs={12} md={8}>
                            <BarChart
                                xAxis={[{ scaleType: 'band', data: ['Amount'], categoryGapRatio: smallScreen ? 0.2 : 0.7 }]}
                                yAxis={[{
                                    valueFormatter: (value: number) => `${value / 1000}k`,
                                }]}
                                series={[
                                    { data: [data?.result?.at(0)?.totalSales], label: 'Sales', color: '#4caf50' },
                                    { data: [data?.result?.at(0)?.totalZ], label: 'Z-Report', color: '#2196f3' }
                                ]}
                                margin={{ left: 70 }}
                                height={320}
                            // borderRadius={10}
                            />
                        </Grid>
                    </Grid>
                )}
            </Box>
        </KpiCardContainer>
    );
}
