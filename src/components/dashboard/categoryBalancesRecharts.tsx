import { Box, CircularProgress, Typography, useTheme } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import { useMemo } from 'react';

interface CategoryBalancesRechartsProps {
    loading?: boolean;
}

// Mock data for category balances
const mockCategoryBalances = [
    { category: 'Electronics', balance: 1250 },
    { category: 'Clothing', balance: 890 },
    { category: 'Food & Beverages', balance: 2100 },
    { category: 'Home & Garden', balance: 650 },
    { category: 'Sports', balance: 420 },
    { category: 'Books', balance: 780 },
    { category: 'Toys', balance: 340 },
    { category: 'Automotive', balance: 560 },
];

// Custom tooltip component
const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        return (
            <Box
                sx={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #ccc',
                    borderRadius: 1,
                    p: 1.5,
                    boxShadow: 2,
                }}
            >
                <Typography variant="body2" fontWeight="bold">
                    {payload[0].payload.category}
                </Typography>
                <Typography variant="body2" color="primary">
                    Balance: {payload[0].value.toLocaleString()} units
                </Typography>
            </Box>
        );
    }
    return null;
};

export default function CategoryBalancesRecharts(props: CategoryBalancesRechartsProps) {
    const { loading = false } = props;
    const theme = useTheme();

    // Memoize chart data
    const chartData = useMemo(() => mockCategoryBalances, []);

    // Color palette matching MUI theme
    const colors = useMemo(() => [
        theme.palette.primary.main,
        '#2e96ff',
        '#b800d8',
        '#60009b',
        '#2731c8',
        '#03008d',
        '#02b2af',
        '#00897b',
    ], [theme]);

    return (
        <KpiCardContainer title='Category Balances (Recharts)'>
            <Box
                sx={{
                    p: 2,
                    height: 400,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}
            >
                {loading ? (
                    <CircularProgress />
                ) : (
                    <>
                        {chartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={chartData}
                                    margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                                    <XAxis
                                        dataKey="category"
                                        angle={-45}
                                        textAnchor="end"
                                        height={100}
                                        tick={{ fontSize: 11, fill: theme.palette.text.primary }}
                                    />
                                    <YAxis
                                        tick={{ fontSize: 12, fill: theme.palette.text.primary }}
                                        label={{
                                            value: 'Stock Balance',
                                            angle: -90,
                                            position: 'insideLeft',
                                            style: { fill: theme.palette.text.secondary }
                                        }}
                                    />
                                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }} />
                                    <Legend
                                        wrapperStyle={{ paddingTop: '10px' }}
                                        iconType="circle"
                                    />
                                    <Bar
                                        dataKey="balance"
                                        name="Stock Balance"
                                        radius={[8, 8, 0, 0]}
                                        animationDuration={800}
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <Typography variant='caption' color='text.secondary'>
                                No data available
                            </Typography>
                        )}
                    </>
                )}
            </Box>
        </KpiCardContainer>
    );
}
