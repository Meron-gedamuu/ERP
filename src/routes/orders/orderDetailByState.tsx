import { Close } from "@mui/icons-material"
import { Box, Divider, IconButton, Stack, Typography } from "@mui/material"
import { useQuery } from "@tanstack/react-query"
import getOrderDetailByState from "../../api/document/orders/getOrdersDetailByState"
import { useContext } from "react"
import { BranchContext } from "../../components/context/branchContext"
import { GridColDef } from "@mui/x-data-grid"
import dayjs from "dayjs"
import { StyledDataGrid } from "../../components/common/styledDataGrid"
interface IOrderDetailByStateProps {
    apiPath:'createdAtDateInfo'|'advanceAtDate'|'willDeliverAtDate'|'deliveredAtDate'
    onClose:()=>void,
    startDate:string,
    title:string
}
const columns:GridColDef[] = [
    {
        field:'voucher',
        headerName:'Order Code',
        flex:.5,
    },
    {
        field:'totalOrderQty',
        headerName:'Total Qty',
        flex:.5,
    },
    {
        field:'unitAmt',
        headerName:'Unit Amt',
        flex:.5
    },
    
    {
        field:'grandTotal',
        headerName:'Total Amt',
        flex:.5
    },
    {
        field:'amountPaid',
        headerName:'Advance Paid',
        flex:.5
    },
    {
        field:'remainingAmt',
        headerName:'Remaining Amt',
        flex:.5,
        valueGetter:(_,row)=>{
            return row?.grandTotal - row?.amountPaid
        }
    },
    {
        field:'maturityDate',
        headerName:'Delivery Date',
        flex:.5,
        valueGetter:(_,row)=>{
            return dayjs(row?.maturityDate)
        },
        valueFormatter:(_,row)=>{
            return dayjs(row?.maturityDate).format('YYYY-MM-DD')
        }
    },
    
]
export default function OrderDetailByState(props:IOrderDetailByStateProps){
    const {apiPath,onClose,startDate,title} = props
    const {activeBranch} = useContext(BranchContext)
    const {data,isFetching} = useQuery({
        queryKey:['order_detail_by_state',apiPath],
        queryFn:()=>(
            getOrderDetailByState({
                  apiPath,
                startDate,
                branch:activeBranch
            })
        )
    })
    return (
      <Stack
       spacing={1}
       sx={{
        p:1,
       }}
      >
     <Stack
       direction={'row'}
       alignItems={'center'}
       justifyContent={'space-between'}
     >
    <Typography>
        {
            `${title} Orders Detail`
        }
    </Typography>
    <IconButton
     onClick={onClose}
    >
        <Close color="error"/>
    </IconButton>
     </Stack>
     <Divider/>
     <Box
      sx={{
        height:'calc(100vh - 80px)'
      }}
     >
        <StyledDataGrid
          columns={columns}
          rows={data ? data : []}
          loading = {isFetching}
          getRowId={(row)=>row?.voucher}
          density="compact"
        />
     </Box>
      </Stack>
    )
}