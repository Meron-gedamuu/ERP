import Box from '@mui/material/Box'
import { Typography, CircularProgress, Grid, TableContainer, Table, TableHead, TableBody, IconButton, Dialog, Slide, } from '@mui/material';
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import { DefaultizedPieValueType } from '@mui/x-charts/models';
import { PieChart, pieArcLabelClasses } from '@mui/x-charts/PieChart';
import formatToBirr from '../../Utils/formatInBirr';
import { StyledTableCell, StyledTableRow } from '../../routes/v/documentPrepareForm';
import { Launch } from '@mui/icons-material';
import React from 'react';
import { TransitionProps } from '@mui/material/transitions';
import UserSalesDetailReport from './userSalesDetailReport';
interface IUserSaleProps {
    isLoading: boolean,
    userSalesData: any,
}
export const Transition = React.forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<unknown>;
    },
    ref: React.Ref<unknown>,
) {
    return <Slide direction="up" ref={ref} {...props} />;
});
export default function UserSalesSummary(props: IUserSaleProps) {
    const { isLoading, userSalesData } = props
    const [open, setOpen] = React.useState(false)
    const [selectedUser, setSelectedUser] = React.useState('');
    const [selectedUserName, setSelectedUserName] = React.useState('');
    const pieChartData = userSalesData?.result ?
        userSalesData?.result?.map((data: any) => (
            {
                label: data?.personName,
                value: data?.amount
            }
        )) : []
    const sizing = {
        margin: { right: 5 },
        width: 250,
        height: 250,
        legend: { hidden: true },
    };
    const TOTAL = pieChartData.map((item: any) => item.value).reduce((a: number, b: number) => a + b, 0);
    const getArcLabel = (params: DefaultizedPieValueType) => {
        const percent = params.value / TOTAL;
        return `${(percent * 100).toFixed(2)}%`;
    };
    return (
        <>
            <KpiCardContainer
                title={"User Sales"}
            >
                <Box sx={{ p: 1, display: 'flex', flexDirection: 'column', height: 'fit-content' }}>
                    {
                        isLoading ?
                            (
                                <Box sx={{ alignSelf: 'center', }}>
                                    <CircularProgress color='primary' />

                                </Box>
                            ) :
                            (
                                <>
                                    {
                                        (Array.isArray(userSalesData?.result) && userSalesData?.result?.length > 0)
                                            ? (
                                                <Grid
                                                    container
                                                    spacing={2}
                                                    alignItems={'center'}
                                                >
                                                    <Grid
                                                        item
                                                        xs={12}
                                                        md={8}
                                                    >
                                                        <TableContainer>
                                                            <Table
                                                                size='small'
                                                            >
                                                                <TableHead>
                                                                    <StyledTableRow>
                                                                        <StyledTableCell
                                                                            sx={{
                                                                                fontWeight: 'bold'
                                                                            }}
                                                                        >
                                                                            User
                                                                        </StyledTableCell>
                                                                        <StyledTableCell
                                                                            sx={{
                                                                                fontWeight: 'bold'
                                                                            }}
                                                                        >
                                                                            # Of Sales Documents
                                                                        </StyledTableCell>
                                                                        <StyledTableCell
                                                                            sx={{
                                                                                fontWeight: 'bold'
                                                                            }}
                                                                        >
                                                                            Total Amount
                                                                        </StyledTableCell>
                                                                        <StyledTableCell
                                                                            sx={{
                                                                                fontWeight: 'bold'
                                                                            }}
                                                                        >
                                                                            Percentage
                                                                        </StyledTableCell>
                                                                        <StyledTableCell />
                                                                    </StyledTableRow>
                                                                </TableHead>
                                                                <TableBody>
                                                                    {
                                                                        userSalesData?.result?.map((data: any) => (
                                                                            <StyledTableRow>
                                                                                <StyledTableCell>
                                                                                    {
                                                                                        data?.personName
                                                                                    }
                                                                                </StyledTableCell>
                                                                                <StyledTableCell>
                                                                                    {
                                                                                        data?.salesCount
                                                                                    }
                                                                                </StyledTableCell>
                                                                                <StyledTableCell>
                                                                                    {
                                                                                        new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(data?.amount)
                                                                                    }
                                                                                </StyledTableCell>
                                                                                <StyledTableCell>
                                                                                    {
                                                                                        `${((data?.amount / TOTAL) * 100).toFixed(2)}%`
                                                                                    }
                                                                                </StyledTableCell>
                                                                                <StyledTableCell>
                                                                                    <IconButton size='small' onClick={() => {
                                                                                        setSelectedUser(data?.userCode);
                                                                                        setSelectedUserName(data?.personName);
                                                                                        setOpen(true)
                                                                                    }}>
                                                                                        <Launch fontSize='small' />
                                                                                    </IconButton>
                                                                                </StyledTableCell>
                                                                            </StyledTableRow>
                                                                        ))
                                                                    }
                                                                    <StyledTableRow>
                                                                        <StyledTableCell />
                                                                        <StyledTableCell />
                                                                        <StyledTableCell>
                                                                            <Typography
                                                                                fontWeight={'bold'}
                                                                            >
                                                                                {
                                                                                    formatToBirr(TOTAL)
                                                                                }
                                                                            </Typography>
                                                                        </StyledTableCell>
                                                                        <StyledTableCell />
                                                                        <StyledTableCell>
                                                                            <IconButton size='small' onClick={() => {
                                                                                setSelectedUser('');
                                                                                setSelectedUserName(
                                                                                    userSalesData?.result?.map((data: any) => data?.personName).join(', ')
                                                                                );
                                                                                setOpen(true)
                                                                            }}>
                                                                                <Launch fontSize='small' />
                                                                            </IconButton>
                                                                        </StyledTableCell>

                                                                    </StyledTableRow>
                                                                </TableBody>
                                                            </Table>
                                                        </TableContainer>
                                                    </Grid>
                                                    <Grid
                                                        item
                                                        xs={12}
                                                        md={4}
                                                    >
                                                        <PieChart
                                                            series={[
                                                                {
                                                                    outerRadius: 100,
                                                                    data: pieChartData,
                                                                    arcLabel: getArcLabel,
                                                                    arcLabelMinAngle: 25,
                                                                    arcLabelRadius: '60%',
                                                                },
                                                            ]}
                                                            sx={{
                                                                [`& .${pieArcLabelClasses.root}`]: {
                                                                    fill: 'white',
                                                                    fontSize: 10,
                                                                },
                                                            }}
                                                            {...sizing}
                                                        />
                                                        {/* <ReactApexChart options={state.options} series={state.series} type="pie" width={380} /> */}
                                                    </Grid>
                                                </Grid>
                                            ) :
                                            (
                                                <Box sx={{ alignSelf: 'center', }}>
                                                    <Typography variant='caption'>
                                                        {
                                                            `No sales were made in this time frame`
                                                        }
                                                    </Typography>
                                                </Box>
                                            )
                                    }
                                </>
                            )
                    }

                </Box>
            </KpiCardContainer>
            <Dialog
                fullScreen
                open={open}
                onClose={() => setOpen(false)}
                TransitionComponent={Transition}
            >
                <UserSalesDetailReport
                    onClose={() => setOpen(false)}
                    user={selectedUser}
                    startDate={userSalesData?.filter?.startDate}
                    endDate={userSalesData?.filter?.endDate}
                    userName={selectedUserName}
                />
            </Dialog>
        </>
    )
}