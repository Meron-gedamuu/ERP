import * as React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
// import data from '../../../../Utils/data.json'
import Box from '@mui/material/Box';
import formatToBirr from '../../../../Utils/formatInBirr';
import { Typography } from '@mui/material'
import ReportTitle from '../reportTitle';
import { StyledTableCell,NotBoldRow} from '../../../../components/common/tableRowAndCell';
import styled from '@emotion/styled';
import NoDataFound from '../noReportData';
const TotalWrapper = styled.div`
@media print {
  page-break-before: 'always',
}
`
export default function SummerizedByItem({data}:{data:any}){
    return (
    <>
      <ReportTitle title='Summerized By Item'/>
      <Box sx={{display:'flex',flexDirection:'column',gap:.5,mt:1}}>
      {
        Array.isArray(data)&&(data?.length>0)?
        (
          <>
           <TableContainer  sx={{mt:1}}>
     <Table>
       <TableHead>
         <TableRow>
           <StyledTableCell >Item Code</StyledTableCell>
           <StyledTableCell>Item Name</StyledTableCell>
           <StyledTableCell>Quantity</StyledTableCell>
           <StyledTableCell>Average Amount</StyledTableCell>
           <StyledTableCell>Total Amount</StyledTableCell>
         </TableRow>
       </TableHead>
       <TableBody>
         {
           data?.map((data:any)=>(
             <NotBoldRow>
             <StyledTableCell >{data?.articleCode}</StyledTableCell>
             <StyledTableCell >{data?.articleName?.toUpperCase()}</StyledTableCell>
             <StyledTableCell >{data?.quantity}</StyledTableCell>
             <StyledTableCell >{data?.avgAmount.toFixed(2)}</StyledTableCell>
             <StyledTableCell >{(data?.quantity*data?.avgAmount).toFixed(2)}</StyledTableCell>
         </NotBoldRow>
           ))
         }
       </TableBody>
     </Table>
   </TableContainer>
   <Box sx={{display:'flex'}}>
     <Box sx={{flexGrow:1}}>
         <Typography>
         Count:  <span style={{fontWeight:'bolder'}}>{data?.length}</span>
         </Typography>
     </Box>
     <Box>
    <TotalWrapper>
    <TableContainer sx={{mt:1}}>
        <Table size='small' sx={{border:'1px solid black'}}>
          <TableHead>
  
          </TableHead>
          <TableBody>
           <TableRow>
           <TableCell sx={{border:'1px solid black'}}>Subtotal</TableCell>
           <TableCell sx={{border:'1px solid black'}}>
              {
                formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv?.totalAmount,0))
              }
            </TableCell>
           </TableRow>
            <TableRow>
            <TableCell sx={{border:'1px solid black'}}>Additional Charge</TableCell>
            <TableCell sx={{border:'1px solid black'}}>
              {
                formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv.totalServCharge,0))
              }
              </TableCell>
            </TableRow>
           <TableRow>
           <TableCell sx={{border:'1px solid black'}}>Discount</TableCell>
           <TableCell sx={{border:'1px solid black'}}>
              {
                formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv?.totalDiscount,0))
              }
            </TableCell>
           </TableRow>
            <TableRow>
            <TableCell sx={{border:'1px solid black'}}>TotalTax</TableCell>
            <TableCell sx={{border:'1px solid black'}}>
              {
                formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv.taxAmount,0))
              }
            </TableCell>
            </TableRow>
           <TableRow>
           <TableCell sx={{border:'1px solid black'}}>Grand Total</TableCell>
           <TableCell sx={{border:'1px solid black'}}>
              {
                formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv?.totalAmount,0) + data?.reduce((acc:number,cv:any)=>acc+cv?.taxAmount,0))
              }
            </TableCell>
           </TableRow>
          </TableBody>
        </Table>
    </TableContainer>
    </TotalWrapper>
     </Box>
   </Box>
          </>
        )
        :
        (
          <NoDataFound/>
        )
      }
    </Box>
    </>
  
    )
   }