import { Box, Stack, Typography,Paper, Grid, Skeleton } from "@mui/material";
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { styled } from '@mui/material/styles';
import { useQuery } from "@tanstack/react-query";
import getOrderDetail from "../../api/document/getOrderDetail";
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
      backgroundColor: 'rgb(60 61 58)',
      color: theme.palette.common.white,
      padding:7,
      fontSize:'.8rem'
    },
    [`&.${tableCellClasses.body}`]: {
      fontSize: 13,
    },
  }));
  const StyledTableRow = styled(TableRow)(({ theme }) => ({
    
    '&:last-child td, &:last-child th': {
    },
  }));
export default function SingleOrderDetail(props:{data:any}){
const {data} = props
const {data:lineItemDetail,isLoading} = useQuery({
    queryKey:['lineitem_detail'],
    queryFn:()=>getOrderDetail({
        orderCode:data?.voucherCode
    })
})
const {data:companyInfo,isLoading:companyInfoLoading} = useQuery({
    queryKey:['companyInfo'],
    queryFn:()=>getConsigneesForDocumentBrowser({gslType:0}),
  })
return (
<Box
sx={{
    display:'flex',
    flexDirection:'column',
    p:2,
    gap:2,
    height:`calc(100vh -56)`
    
}}
>
<Box
sx={{
    display:'flex',
    justifyContent:'space-between'
}}
>
<Stack spacing={.2}>
<img
  height={80}
  width={80}
  src="/samiLogo.jpeg"
  style={{
    objectFit:'contain'
  }}
  />
 <Typography variant="body1" fontWeight={'bold'}>
 {
        companyInfoLoading ? <Skeleton/> :companyInfo?.at(0)?.brandName
    }
 </Typography>
 <Typography variant="body2">
    
    {
    companyInfo?.at(0)?.cityAddress || "Piassa In front of Enrico's pastry"
    }
  </Typography>
 <Typography variant="body2" >
 {
        companyInfo?.at(0)?.PhoneNumber || '0911238267'
    }
 </Typography>
 <Typography variant="body2" >
 Samiframe6@gmail.com
 </Typography>
 
</Stack>
<Stack spacing={.5}>
 <Typography variant="h4">
    ORDER
 </Typography>
 <Typography  fontWeight={'bold'}>
    {`# ${data?.voucherCode}`}
 </Typography>
 <Box sx={{pl:3}}>
 
 <Stack>
 <Typography sx={{ml:1}} variant="caption" fontWeight={'bold'}>
    Balance Due
 </Typography>
 <Typography fontWeight={'bold'}>
    {`ETB ${new Intl.NumberFormat('en-US',{maximumFractionDigits:3}).format(data?.orderInfo?.grandTotal-data?.orderInfo?.amountPaid)}`}
 </Typography>
 </Stack>
 <Stack>
 <Typography sx={{ml:0}} variant="caption" fontWeight={'bold'}>
     Payed Amount
 </Typography>
 <Typography fontWeight={'bold'}>
 {`ETB ${new Intl.NumberFormat('en-US',{maximumSignificantDigits:3}).format(data?.orderInfo?.amountPaid)}`}
 </Typography>
 </Stack>
 </Box>
</Stack>
</Box>
<Box
sx={{display:'flex',justifyContent:'space-between',width:'90%',mt:2}}
>
<Box>

</Box>
<Stack spacing={.5}>
<Typography variant="body2" sx={{alignSelf:'flex-start'}}>
    Order Date : {new Date(data?.IssuedDate).toUTCString().split(' ').slice(0, 4).join(' ')}
 </Typography>
 <Typography variant="body2" sx={{alignSelf:'flex-start'}}>
    Delivery Date : {new Date(data?.orderInfo?.deliverd_date ? data?.orderInfo?.deliverd_date : data?.orderInfo?.maturityDate).toUTCString().split(' ').slice(0, 4).join(' ')}
 </Typography>
</Stack>
</Box>
<Stack>
<Typography fontWeight={'bold'}>
Customer
</Typography>
<Typography>
 {`${data?.consigneeName}`} {data?.consigneeTelephone&&(<span>{`, ${data?.consigneeTelephone}`}</span>)}
</Typography>
</Stack>
<TableContainer >
    <Table >
     <TableHead >
        <TableRow>
            <StyledTableCell>
                #
            </StyledTableCell>
            <StyledTableCell >
                Item Description
            </StyledTableCell>
            <StyledTableCell align="right">
                Qty
            </StyledTableCell>
            <StyledTableCell align="right">
                Amount
            </StyledTableCell>
        </TableRow>
     </TableHead>
     <TableBody>
      {
        lineItemDetail?.at(0)?.items?.map((item:any,index:number)=>(
            <StyledTableRow key={index}>
                <StyledTableCell>
                    {
                        (index + 1)
                    }
                </StyledTableCell>
                <StyledTableCell>
                    {
                        isLoading?<Skeleton/>:item?.remark
                    }
                </StyledTableCell>
                <StyledTableCell align="right">
                    {
                        isLoading?<Skeleton/>:item?.orderQty
                    }
                </StyledTableCell>
                <StyledTableCell align="right">
                    {
                        isLoading?<Skeleton/>:item?.unitAmt
                    }
                </StyledTableCell>
            </StyledTableRow>
        ))
      }
     </TableBody>
    </Table>
</TableContainer>
<Box 
sx={{
    alignSelf:'flex-end'
}}
>
   <TableContainer>
    <Table size="small">
    <TableBody>
        <TableRow>
        <TableCell>
        <Typography variant="body2">
        SubTotal
        </Typography>
        </TableCell>
        <TableCell/>
        <TableCell>
        <Typography variant="body2">
        {data?.subTotal}
    </Typography>
        </TableCell>
        </TableRow>
      <TableRow>
        <TableCell>
        <Typography variant="body2">
        Tax
    </Typography>
        </TableCell>
        <TableCell/>
        <TableCell>
            {data?.VATtaxAmount}
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell>
        <Typography variant="body2" fontWeight={'bold'}>
        Total
    </Typography>
        </TableCell>
        <TableCell/>
        <TableCell>
        <Typography variant="body2" fontWeight={'bold'}>
        {data?.grandTotal}
        </Typography>
        </TableCell>
      </TableRow>
     </TableBody>
    </Table>
   </TableContainer>
</Box>
  <Stack sx={{mt:4,visibility:data?.voucherNote?'visible':'hidden'}}>
<Typography fontWeight={'bold'}>
  Note:
</Typography>
<Typography sx={{ml:2}}>
    {
        data?.voucherNote
    }
</Typography>

</Stack>
   
<Stack sx={{alignSelf:'flex-end'}}>
<Typography fontWeight={'bold'}>
    Payment methods:
</Typography>
<Stack sx={{ml:1}}>
  {
    lineItemDetail?.at(0)?.payment_info?.map((paymentInfo:any)=>(
        <Typography variant="body2">
            {
                `${paymentInfo?.description} : ${paymentInfo?.amount}`
            }
        </Typography>
    ))
  }
</Stack>
</Stack>
</Box>
)
}