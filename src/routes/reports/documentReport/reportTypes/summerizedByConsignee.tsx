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
import { StyledTableCell,NotBoldRow,StyledTableRow } from '../../../../components/common/tableRowAndCell';
import ReportTitle from '../reportTitle';
import NoDataFound from '../noReportData';
export default function SummerizedByConsignee({data}:{data:any}){
    return (
    <>
      <ReportTitle title='Summerized By Consignee'/>
      <Box sx={{display:'flex',flexDirection:'column',gap:.5,mt:1}}>
       {
        Array.isArray(data)&&(data?.length>0) ?
        (
          <TableContainer >
     <Table >
       <TableHead>
         <TableRow>
           <StyledTableCell >Consignee Code</StyledTableCell>
           <StyledTableCell>Consignee Name</StyledTableCell>
           <StyledTableCell>Consignee Tin</StyledTableCell>
           <StyledTableCell>SubTotal</StyledTableCell>
           <StyledTableCell>Additional charge</StyledTableCell>
           <StyledTableCell>Discount</StyledTableCell>
           <StyledTableCell>Tax</StyledTableCell>
           <StyledTableCell>Grand Total</StyledTableCell>
         </TableRow>
       </TableHead>
       <TableBody>
         {
           data?.map((reportData:any)=>(
          
             <NotBoldRow>
             <StyledTableCell >{reportData?.consigneeCode}</StyledTableCell>
             <StyledTableCell >{reportData?.consigneeName?.toUpperCase()}</StyledTableCell>
             <StyledTableCell >{reportData?.TIN}</StyledTableCell>
             <StyledTableCell >{reportData?.subTotal}</StyledTableCell>
             <StyledTableCell >{reportData?.additionalCharge}</StyledTableCell>
             <StyledTableCell >{reportData?.discount}</StyledTableCell>
             <StyledTableCell >{reportData?.totalTaxAmt}</StyledTableCell>
             <StyledTableCell >{reportData?.grandTotal}</StyledTableCell>
         </NotBoldRow>
          
          
           ))
         }
          <StyledTableRow>
           <StyledTableCell>
           Count:  <span style={{fontWeight:'bolder'}}>{data?.length}</span>
           </StyledTableCell>
             <StyledTableCell ></StyledTableCell>
             <StyledTableCell ></StyledTableCell>
             <StyledTableCell style={{backgroundColor:'#F7DC6F'}}>
                {
                 formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv?.subTotal,0))
                }
                </StyledTableCell>
                <StyledTableCell style={{backgroundColor:'#F7DC6F'}}>
                {
            formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv?.additionalCharge,0))
             
             }</StyledTableCell>
             <StyledTableCell style={{backgroundColor:'#F7DC6F'}}>
                {
           formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv?.discount,0))
             }</StyledTableCell>
             <StyledTableCell style={{backgroundColor:'#F7DC6F'}}>
                {
             
             formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv?.totalTaxAmt,0))
             }</StyledTableCell>
             <StyledTableCell style={{backgroundColor:'#F7DC6F'}}>
                {
             
             formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv?.grandTotal,0))
             }</StyledTableCell>
           </StyledTableRow>
       </TableBody>
     </Table>
   </TableContainer>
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