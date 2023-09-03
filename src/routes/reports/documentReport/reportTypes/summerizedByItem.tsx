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
export default function SummerizedByItem({data}:{data:any}){
    return (
    <>
      <Box sx={{display:'flex',justifyContent:'center'}}>
        <Typography>
            Summerized By Article
        </Typography>
      </Box>
      <Box sx={{display:'flex',flexDirection:'column',gap:.5,mt:1}}>
    <TableContainer  component={Paper} sx={{border:'1px solid black'}}>
     <Table style={{border:'none'}}  size='small' aria-label="simple table">
       <TableHead>
         <TableRow>
           <TableCell >Item Code</TableCell>
           <TableCell>Item Name</TableCell>
           <TableCell>Quantity</TableCell>
           <TableCell>Average Amount</TableCell>
           <TableCell>Total Amount</TableCell>
         </TableRow>
       </TableHead>
       <TableBody>
         {
           data?.slice(0,10).map((data:any)=>(
             <TableRow>
             <TableCell >{data?.articleCode}</TableCell>
             <TableCell >{data?.articleName?.toUpperCase()}</TableCell>
             <TableCell >{data?.quantity}</TableCell>
             <TableCell >{data?.avgAmount}</TableCell>
             <TableCell >{data?.quantity*data?.avgAmount}</TableCell>
         </TableRow>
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
   </Box>
    </Box>
    </>
  
    )
   }