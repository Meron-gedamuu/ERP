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
export default function SummerizedByConsignee({data}:{data:any}){
    return (
    <>
      <Box sx={{display:'flex',justifyContent:'center'}}>
        <Typography>
            Summerized By Consignee
        </Typography>
      </Box>
      <Box sx={{display:'flex',flexDirection:'column',gap:.5,mt:1}}>
    <TableContainer  component={Paper} sx={{border:'1px solid black'}}>
     <Table style={{border:'none'}}  size='small' aria-label="simple table">
       <TableHead>
         <TableRow>
           <TableCell >Consignee Code</TableCell>
           <TableCell>Consignee Name</TableCell>
           <TableCell>Consignee Tin</TableCell>
           <TableCell>SubTotal</TableCell>
           <TableCell>Additional charge</TableCell>
           <TableCell>Discount</TableCell>
           <TableCell>Tax</TableCell>
           <TableCell>Grand Total</TableCell>
         </TableRow>
       </TableHead>
       <TableBody>
         {
           data?.map((reportData:any)=>(
          
             <TableRow>
             <TableCell >{reportData?.consigneeCode}</TableCell>
             <TableCell >{reportData?.consigneeName?.toUpperCase()}</TableCell>
             <TableCell >{reportData?.TIN}</TableCell>
             <TableCell >{reportData?.subTotal}</TableCell>
             <TableCell >{reportData?.additionalCharge}</TableCell>
             <TableCell >{reportData?.discount}</TableCell>
             <TableCell >{reportData?.totalTaxAmt}</TableCell>
             <TableCell >{reportData?.grandTotal}</TableCell>
         </TableRow>
          
          
           ))
         }
          <TableRow>
           <TableCell>
           Count:  <span style={{fontWeight:'bolder'}}>{data?.length}</span>
           </TableCell>
             <TableCell ></TableCell>
             <TableCell ></TableCell>
             <TableCell style={{border:'1px solid black',backgroundColor:'#F7DC6F'}}>
                {
                 formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv?.subTotal,0))
                }
                </TableCell>
                <TableCell style={{border:'1px solid black',backgroundColor:'#F7DC6F'}}>
                {
            formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv?.additionalCharge,0))
             
             }</TableCell>
             <TableCell style={{border:'1px solid black',backgroundColor:'#F7DC6F'}}>
                {
           formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv?.discount,0))
             }</TableCell>
             <TableCell style={{border:'1px solid black',backgroundColor:'#F7DC6F'}}>
                {
             
             formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv?.totalTaxAmt,0))
             }</TableCell>
             <TableCell style={{border:'1px solid black',backgroundColor:'#F7DC6F'}}>
                {
             
             formatToBirr(data?.reduce((acc:number,cv:any)=>acc+cv?.grandTotal,0))
             }</TableCell>
           </TableRow>
       </TableBody>
     </Table>
   </TableContainer>
   {/* <Box sx={{display:'flex'}}>
     <Box sx={{flexGrow:1}}>
         <Typography>
         Count:  <span style={{fontWeight:'bolder'}}>{data?.length}</span>
         </Typography>
     </Box>
     <Box>
     <TableContainer sx={{}}>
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
     </Box>
   </Box> */}
    </Box>
    </>
  
    )
   }