import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
// import data from '../../../../Utils/data.json'
import Box from '@mui/material/Box';
import ReportTitle from '../reportTitle';
import { StyledTableCell,NotBoldRow} from '../../../../components/common/tableRowAndCell';
import dayjs from 'dayjs';
export default function RemovedItemsReport({data,tableId}:{data:any,tableId:string}){
    return (
    <>
      <ReportTitle title='Removed Item Report'/>
      <Box sx={{display:'flex',flexDirection:'column',gap:.5,mt:1}}>
     
    <TableContainer  sx={{mt:1}}>
     <Table
     size='small'
     id={tableId}
     >
       <TableHead>
         <TableRow>
           <StyledTableCell >Document Code</StyledTableCell>
           <StyledTableCell>Issued Date</StyledTableCell>
           <StyledTableCell>Consignee Name</StyledTableCell>
           <StyledTableCell>Item Code</StyledTableCell>
           <StyledTableCell>Item Name</StyledTableCell>           
           <StyledTableCell>Qty</StyledTableCell>
           <StyledTableCell>Unit Price</StyledTableCell>
           <StyledTableCell>Total Amnt</StyledTableCell>
           <StyledTableCell>User</StyledTableCell>
           <StyledTableCell>Device</StyledTableCell>
           <StyledTableCell>Removed Date</StyledTableCell>
         </TableRow>
       </TableHead>
       <TableBody>
         {
           data?.map((data:any)=>(
             <NotBoldRow>
             <StyledTableCell >{data?.voucherCode}</StyledTableCell>
             <StyledTableCell >{dayjs(data?.IssuedDate).format('YYYY-MM-DD')}</StyledTableCell>
             <StyledTableCell >{data?.consigneeName}</StyledTableCell>
             <StyledTableCell >{data?.articleCode}</StyledTableCell>
             <StyledTableCell >{data?.articleName}</StyledTableCell>
             <StyledTableCell >{data?.quantity}</StyledTableCell>
             <StyledTableCell >{data?.unitAmt}</StyledTableCell>
             <StyledTableCell >{data?.totalAmount}</StyledTableCell>
             <StyledTableCell >{data?.userName}</StyledTableCell>
             <StyledTableCell >{data?.deviceName}</StyledTableCell>
             <StyledTableCell >{dayjs(data?.activityDateTime).format('YYYY-MM-DD HH:mm:ss')}</StyledTableCell>
         </NotBoldRow>
           ))
         }
       </TableBody>
     </Table>
   </TableContainer>
   
    </Box>
    </>
  
    )
   }