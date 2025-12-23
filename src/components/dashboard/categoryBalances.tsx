import { Autocomplete, Box, CircularProgress, IconButton, Stack, TextField, Typography } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import { useContext, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import getCategoryBalances from '../../api/dashBoard/getCategoryBalances';
import BarChartIcon from '@mui/icons-material/BarChart';
import { Close, TableView } from '@mui/icons-material';
import { useState } from 'react';
import { StyledDataGrid } from '../common/styledDataGrid';
import { GridColDef } from '@mui/x-data-grid';
import { AnimatePresence, motion } from 'framer-motion';
import { BranchContext } from '../context/branchContext';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
interface CategoryBalancesProps {
    date: string,
}
const columns: GridColDef[] = [
    { field: 'preferenceName', headerName: 'Category Name', flex: 1, },
    { field: 'totalBalance', headerName: 'Total Balance', flex: 1, type: 'number' },
]
export default function CategoryBalances(props: CategoryBalancesProps) {
    const { date } = props;
    const navigate = useNavigate();
    const [branch, setBranch] = useState<any>(null);
    const [branchInputValue, setBranchInputValue] = useState<string>('');
    const { userDetail } = useContext(BranchContext)
    const [view, setView] = useState<'chart' | 'table'>('chart');
    const { data: categoryBalances, isLoading } = useQuery({
        queryKey: ['categoryBalances', date, branch],
        queryFn: () => getCategoryBalances({ date, branch: branch?.code })
    })
    const handleViewChange = (view: 'chart' | 'table') => {
        setView(view);
    };
    // Memoize chart data to avoid recalculation on every render
    const chartData = useMemo(() =>
        Array.isArray(categoryBalances) ? categoryBalances?.map((item) => item.totalBalance) : [],
        [categoryBalances]
    );

    const categories = useMemo(() =>
        Array.isArray(categoryBalances) ? categoryBalances?.map(item => item.preferenceName) : [],
        [categoryBalances]
    );

    return (
        <KpiCardContainer
            title={`Category Balances (@ ${date})`}
            considerSmallScreen
            cardActionButton={
                <Stack
                    direction={'row'}
                    alignItems={'center'}
                    spacing={1}
                >
                    <Stack
                        direction={'row'}
                        alignItems={'center'}
                        spacing={.2}
                    >
                        <Autocomplete
                            sx={{ width: 220 }} // Adjusted width for better appearance
                            id="custom-input-demo"
                            options={userDetail?.organizationunitdefinition || []}
                            getOptionLabel={(option) => option?.branchdesc}
                            value={branch}
                            onChange={(event, newValue) => {
                                setBranch(newValue);
                            }}
                            inputValue={branchInputValue}
                            onInputChange={(event, newInputValue) => {
                                setBranchInputValue(newInputValue);
                            }}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    variant="outlined"
                                    size="small"
                                    label="Branch"
                                    InputProps={{
                                        ...params.InputProps,
                                        sx: {
                                            fontFamily: 'Montserrat, sans-serif',
                                            fontSize: '0.9rem',
                                            fontWeight: 500,
                                            borderRadius: 1,
                                            // Decrease padding and set minHeight to reduce overall height
                                            '& .MuiInputBase-root': {
                                                padding: '4px 8px',
                                                minHeight: 'unset',
                                            },
                                            '& .MuiInputBase-input': {
                                                padding: 0, // Remove internal padding if any
                                                height: 'auto', // Allow height to adjust based on content and outer padding
                                            },
                                        },
                                    }}
                                    InputLabelProps={{
                                        sx: {
                                            fontFamily: 'Roboto, sans-serif',
                                            fontSize: '0.9rem',
                                            color: 'text.secondary'
                                        }
                                    }}
                                />
                            )}
                        />
                    </Stack>
                    <IconButton onClick={() => handleViewChange('chart')} size='small' color={view === 'chart' ? 'primary' : 'inherit'}>
                        <BarChartIcon fontSize='small' />
                    </IconButton>
                    <IconButton onClick={() => handleViewChange('table')} size='small' color={view === 'table' ? 'primary' : 'inherit'}>
                        <TableView fontSize='small' />
                    </IconButton>
                </Stack>
            }
        >
            <Box
                sx={{
                    p: 2,
                    height: 400,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}
            >
                {isLoading ? (
                    <CircularProgress />
                ) : (
                    <>
                        {Array.isArray(categoryBalances) && categoryBalances.length > 0 ? (
                            <>
                                {
                                    view === 'chart' ? (
                                        <BarChart
                                            xAxis={[{
                                                scaleType: 'band',
                                                categoryGapRatio: 0.2,
                                                data: categories,
                                            }]}
                                            series={[{
                                                data: chartData,
                                                label: 'Stock Balance',
                                                color: '#02b2af',
                                                minBarSize: 25,
                                            }]}
                                            height={350}
                                            grid={{ horizontal: true }}
                                            onAxisClick={(event, d) => {
                                                const categoryDesc = d?.axisValue
                                                const categoryCode = categoryBalances?.find((catB: any) => catB?.preferenceName === categoryDesc)?.preferenceCode
                                                navigate(`/reports/stockBalance?date=${dayjs().format('YYYY-MM-DD')}&category=${categoryCode}`)
                                            }}
                                        />
                                    ) : (
                                        <AnimatePresence>
                                            <motion.div
                                                key="category-balances-table"
                                                initial={{ y: 30, opacity: 0, scale: 0.98 }}
                                                animate={{ y: 0, opacity: 1, scale: 1 }}
                                                exit={{ y: -10, opacity: 0 }}
                                                transition={{
                                                    type: "spring",
                                                    stiffness: 260,
                                                    damping: 25,
                                                    duration: 0.4
                                                }}
                                                style={{ width: '100%', height: '100%' }}
                                            >
                                                <StyledDataGrid
                                                    rows={categoryBalances}
                                                    columns={columns}
                                                    getRowId={(row) => row.preferenceCode}
                                                    density='compact'
                                                    hideFooter
                                                />
                                            </motion.div>
                                        </AnimatePresence>
                                    )}
                            </>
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
