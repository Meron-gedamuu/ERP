import { Box, Divider, Skeleton, Stack, Typography } from "@mui/material";
import KpiCardContainer from "../common/dashboard/kpiCardContainer";
interface AmountsProps {
    loading: boolean,
    data: any
}
export default function AmountsInformation(props: AmountsProps) {
    const { loading, data } = props
    const access = JSON.parse(localStorage.getItem('access') as string)
    const advancePaymentAcess = access?.find((acc: any) => acc.description === 'Advance Payment')
    const setttledPaymentAccess = access?.find((acc: any) => acc.description === 'Settled Payment')
    const stockSalesAccess = access?.find((acc: any) => acc.description === 'Stock Sales Payment')
    const dailyRevenueAccess = access?.find((acc: any) => acc.description === 'Daily revenue Total')
    const dailyReceiptsAccess = access?.find((acc: any) => acc.description === 'Daily Receipts Total')

    return (
        <KpiCardContainer
            title="Payment Summary"
        >
            <Box sx={{ p: 1, display: 'flex', flexDirection: 'column', gap: 1.2, height: 315, }}>
                {
                    advancePaymentAcess && (
                        <>
                            <Stack
                                spacing={.5}
                            >
                                <Stack
                                    direction={'row'}
                                    alignItems={'center'}
                                    justifyContent={'space-between'}
                                >
                                    <Typography fontWeight={'bold'} color={'#0DEA89'}>
                                        Advance
                                    </Typography>
                                    <Typography>
                                        {
                                            loading ? <Skeleton /> :
                                                new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(data?.advance_info?.reduce((acc: any, cv: any) => acc + cv?.amount, 0))
                                        }
                                    </Typography>
                                </Stack>
                                <Box sx={{ ml: 2, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                    {
                                        loading ? <Skeleton /> :
                                            data?.advance_info?.map((advance: any, index: number) => (
                                                <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {advance?.description}
                                                    </Typography>
                                                    <Typography variant="caption" fontWeight="medium">
                                                        {new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(advance?.amount)}
                                                    </Typography>
                                                </Box>
                                            ))
                                    }
                                </Box>
                            </Stack>
                            <Divider />
                        </>
                    )
                }
                {
                    setttledPaymentAccess && (
                        <>
                            <Stack
                                spacing={0}
                            >
                                <Stack
                                    direction={'row'}
                                    alignItems={'center'}
                                    justifyContent={'space-between'}
                                >
                                    <Typography fontWeight={'bold'} color={'#0DB8EA'}>
                                        Settled
                                    </Typography>
                                    <Typography>
                                        {
                                            loading ? <Skeleton /> :
                                                new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(data?.settled_info?.reduce((acc: any, cv: any) => acc + cv?.amount, 0))
                                        }
                                    </Typography>
                                </Stack>
                                <Box sx={{ ml: 2, display: 'flex', flexDirection: 'column', gap: 0.5, mt: 1 }}>
                                    {
                                        loading ? <Skeleton /> :
                                            data?.settled_info?.map((settled: any, index: number) => (
                                                <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {settled?.description}
                                                    </Typography>
                                                    <Typography variant="caption" fontWeight="medium">
                                                        {new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(settled?.amount)}
                                                    </Typography>
                                                </Box>
                                            ))
                                    }
                                </Box>
                            </Stack>
                            <Divider />
                        </>
                    )
                }
                {
                    stockSalesAccess && (
                        <>
                            <Stack
                                spacing={0}
                            >
                                <Stack
                                    direction={'row'}
                                    alignItems={'center'}
                                    justifyContent={'space-between'}
                                >
                                    <Typography fontWeight={'bold'} color={'#DA8BE3'}>
                                        Sales
                                    </Typography>
                                    <Typography>
                                        {
                                            loading ? <Skeleton /> :
                                                new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(data?.sales_at_date_total || 0)
                                        }
                                    </Typography>
                                </Stack>
                                <Box sx={{ ml: 2, display: 'flex', flexDirection: 'column', gap: 0.5, mt: 1, overflowY: 'auto', height: 90 }}>
                                    {
                                        loading ? <Skeleton /> :
                                            data?.sales_at_date?.map((stockSales: any, index: number) => (
                                                <Box key={index} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {stockSales?.description}
                                                    </Typography>
                                                    <Typography variant="caption" fontWeight="medium">
                                                        {new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(stockSales?.amount)}
                                                    </Typography>
                                                </Box>
                                            ))
                                    }
                                </Box>
                            </Stack>
                            <Divider />
                        </>
                    )
                }
                {
                    dailyRevenueAccess && (
                        <>
                            <Stack
                                direction={'row'}
                                alignItems={'center'}
                                justifyContent={'space-between'}
                            >
                                <Typography fontWeight={'bold'}>
                                    Daily Revenue Total
                                </Typography>
                                <Typography>
                                    {
                                        loading ? <Skeleton /> :
                                            new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(
                                                data?.sales_at_date_total + (data?.settled_info?.reduce((acc: any, cv: any) => acc + cv?.amount, 0)) + data?.advance_info?.reduce((acc: any, cv: any) => acc + cv?.amount, 0)
                                            )
                                    }
                                </Typography>
                            </Stack>
                            <Divider />
                        </>
                    )
                }
                {
                    dailyReceiptsAccess && (
                        <>
                            <Stack
                                direction={'row'}
                                alignItems={'center'}
                                justifyContent={'space-between'}
                            >
                                <Typography fontWeight={'bold'}>
                                    Daily Receipts Total
                                </Typography>
                                <Typography>
                                    {
                                        loading ? <Skeleton /> :
                                            new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(((data?.sales_at_date_total) || 0) + (data?.deliverd_at_date_grand_total || 0))
                                    }
                                </Typography>
                            </Stack>
                        </>
                    )
                }
            </Box>

        </KpiCardContainer>
    )
}