import * as React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import PrintIcon from '@mui/icons-material/Print';
import CloseIcon from '@mui/icons-material/Close';
import Slide from '@mui/material/Slide';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { TransitionProps } from '@mui/material/transitions';
import reportData from '../../../../Utils/reportData.json'
import Box from '@mui/material/Box';
import RemoveIcon from '@mui/icons-material/Remove'
import formatToBirr from '../../../../Utils/formatInBirr';
import { Typography } from '@mui/material'
export default function SummerizedByItem(){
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
           reportData.slice(0,10).map(data=>(
             <TableRow>
             <TableCell >{data.articleCode}</TableCell>
             <TableCell >{data?.articleName?.toUpperCase()}</TableCell>
             <TableCell >{data.quantity}</TableCell>
             <TableCell >{data.avgAmount}</TableCell>
             <TableCell >{data.quantity*data.avgAmount}</TableCell>
         </TableRow>
           ))
         }
       </TableBody>
     </Table>
   </TableContainer>
   <Box sx={{display:'flex'}}>
     <Box sx={{flexGrow:1}}>
         <Typography>
         Count:  <span style={{fontWeight:'bolder'}}>{reportData.length}</span>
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
                formatToBirr(reportData?.reduce((acc,cv)=>acc+cv?.totalAmount,0))
              }
            </TableCell>
           </TableRow>
            <TableRow>
            <TableCell sx={{border:'1px solid black'}}>Additional Charge</TableCell>
            <TableCell sx={{border:'1px solid black'}}>
              {
                formatToBirr(reportData?.reduce((acc,cv)=>acc+cv.totalServCharge,0))
              }
              </TableCell>
            </TableRow>
           <TableRow>
           <TableCell sx={{border:'1px solid black'}}>Discount</TableCell>
           <TableCell sx={{border:'1px solid black'}}>
              {
                formatToBirr(reportData?.reduce((acc,cv)=>acc+cv?.totalDiscount,0))
              }
            </TableCell>
           </TableRow>
            <TableRow>
            <TableCell sx={{border:'1px solid black'}}>TotalTax</TableCell>
            <TableCell sx={{border:'1px solid black'}}>
              {
                formatToBirr(reportData.reduce((acc,cv)=>acc+cv.taxAmount,0))
              }
            </TableCell>
            </TableRow>
           <TableRow>
           <TableCell sx={{border:'1px solid black'}}>Grand Total</TableCell>
           <TableCell sx={{border:'1px solid black'}}>
              {
                formatToBirr(reportData?.reduce((acc,cv)=>acc+cv?.totalAmount,0) + reportData?.reduce((acc,cv)=>acc+cv?.taxAmount,0))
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