import { Box,Divider,Skeleton,Stack,Typography} from "@mui/material";
import KpiCardContainer from "../common/dashboard/kpiCardContainer";
interface AmountsProps {
    loading:boolean,
    data:any
}
export default function AmountsInformation (props:AmountsProps){
    const {loading,data} = props
    const access = JSON.parse(localStorage.getItem('access') as string)
    const advancePaymentAcess = access?.find((acc:any)=>acc.description === 'Advance Payment')
    const setttledPaymentAccess = access?.find((acc:any)=>acc.description === 'Settled Payment')
    const stockSalesAccess = access?.find((acc:any)=>acc.description === 'Stock Sales Payment')
    const dailyRevenueAccess = access?.find((acc:any)=>acc.description === 'Daily revenue Total')
    const dailyReceiptsAccess = access?.find((acc:any)=>acc.description === 'Daily Receipts Total')
    
    return (
    <KpiCardContainer
      title="Payment Summary"
    >
    <Box sx={{p:1,display:'flex',flexDirection:'column',gap:1.2}}>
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
                loading?<Skeleton/>:
                new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(data?.advance_info?.reduce((acc:any,cv:any)=>acc+cv?.amount,0))
             }
            </Typography> 
        </Stack>
        <Typography sx={{ml:2,display:'flex',alignItems:'center',gap:.5}} variant="body2">
            {
                loading?<Skeleton/>:
                data?.advance_info?.map((advance:any)=>(
                    <span>
                    {
                    `${advance?.description} : ${advance?.amount} ,`
                    }
                    </span>
                ))
            }
        </Typography>
        </Stack>
        <Divider/>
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
                loading?<Skeleton/>:
                new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(data?.settled_info?.reduce((acc:any,cv:any)=>acc+cv?.amount,0))
             }
            </Typography> 
        </Stack>
        <Typography sx={{ml:2}} variant="body2">
        {
                loading?<Skeleton/>:
                data?.settled_info?.map((settled:any)=>(
                    <span>
                    {
                    `${settled?.description} : ${settled?.amount} ,`
                    }
                    </span>
                ))
            }
        </Typography>
        </Stack>
        <Divider/>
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
            Stock Sales
            </Typography> 
            <Typography>
             {
                loading?<Skeleton/>:
                new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(data?.sales_at_date_total||0)
             }
            </Typography> 
        </Stack>
        <Typography sx={{ml:2}} variant="body2">
        {
                loading?<Skeleton/>:
                data?.sales_at_date?.map((stockSales:any)=>(
                    <span>
                    {
                    `${stockSales?.description} : ${stockSales?.amount} ,`
                    }
                    </span>
                ))
            }
        </Typography>
        </Stack>
        <Divider/>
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
            loading?<Skeleton/>:
              new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(
                data?.sales_at_date_total + (data?.settled_info?.reduce((acc:any,cv:any)=>acc+cv?.amount,0)) + data?.advance_info?.reduce((acc:any,cv:any)=>acc+cv?.amount,0)
              )
            }
        </Typography>
        </Stack>
        <Divider/>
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
            loading?<Skeleton/>:
            new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(((data?.sales_at_date_total) || 0) + (data?.deliverd_at_date_grand_total || 0))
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