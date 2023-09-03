import * as React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import formatToBirr from '../../../../Utils/formatInBirr';
import { Typography } from '@mui/material'
import data from '../../../../Utils/catandSum.json'
import ProcessData from '../../../../Utils/processReportData';
import { IsAny } from 'react-hook-form';
export default function CategorizedAndSummrizedByItem({data}:{data:any}) {
    return (
     <>
      <Box sx={{display:'flex',justifyContent:'center'}}>
        <Typography>
            Categorized And Summerized By Article
        </Typography>
      </Box>
     <Box sx={{display:'flex',flexDirection:'column',gap:.5,mt:1}}>
         <TableContainer sx={{border:'1px solid black',p:1}} component={Paper}>
        <Table style={{border:'none'}}  size='small' aria-label="simple table">
          <TableHead>
            <TableRow>
              <TableCell>Category</TableCell>
              <TableCell>Sub Category</TableCell>
              <TableCell >Code</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Qty</TableCell>
              <TableCell>Average Amount</TableCell>
              <TableCell>Total Amount</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {
              ProcessData(data)?.map((row:any)=>(
                <>
                  <TableRow sx={{backgroundColor:'#A3E4D7'}}>
                  <TableCell sx={{textTransform:'capitalize',fontWeight:'bolder',border:'none'}}>{row?.parentCategory}</TableCell>
                  <TableCell></TableCell>
                  <TableCell></TableCell>
                  <TableCell></TableCell>
                  <TableCell></TableCell>
                  <TableCell></TableCell>
                  <TableCell></TableCell>
              </TableRow>
              {
                row.items.map((item:any)=>(
                  <>
                  <TableRow>
                  <TableCell sx={{border:'none'}}></TableCell>
                  <TableCell sx={{textTransform:'capitalize',fontWeight:'bold',backgroundColor:'#E5E7E9'}}>{item?.childCategory?item?.childCategory:'-'}</TableCell>
                  <TableCell sx={{backgroundColor:'#E5E7E9'}}></TableCell>
                  <TableCell sx={{backgroundColor:'#E5E7E9'}}></TableCell>
                  <TableCell sx={{backgroundColor:'#E5E7E9'}}></TableCell>
                  <TableCell sx={{backgroundColor:'#E5E7E9'}}></TableCell>
                  <TableCell sx={{backgroundColor:'#E5E7E9'}}></TableCell>
                 </TableRow>
                 {
                  item.articles.map((article:any)=>(
                    <TableRow>
                    <TableCell sx={{border:'none'}}></TableCell>
                    <TableCell sx={{border:'none'}}></TableCell>
                    <TableCell sx={{border:'none',fontWeight:'bold'}}>{article.articleCode?article?.articleCode:"-"}</TableCell>
                    <TableCell sx={{border:'none',fontWeight:'bold'}}>{article?.articleName?article?.articleName.toUpperCase():"-"}</TableCell>
                    <TableCell sx={{border:'none',fontWeight:'bold'}}>{article.quantity?article?.quantity:"-"}</TableCell>
                    <TableCell sx={{border:'none',fontWeight:'bold'}}>{article.avgAmount?article?.avgAmount:"-"}</TableCell>
                    <TableCell sx={{border:'none',fontWeight:'bold'}}>{article.totalAmount?article?.totalAmount:"-"}</TableCell>
                </TableRow>
                  ))
                 }
                  <TableRow>
              <TableCell colSpan={3}></TableCell>
              <TableCell style={{border:'1px solid black',backgroundColor:'#F7DC6F'}}>
                {item.childCategory} Total
              </TableCell>
              
              <TableCell style={{border:'1px solid black',backgroundColor:'#F7DC6F'}}>
                  {item?.articles?.reduce((acc:any,cv:any)=>acc+cv?.quantity,0)}
              </TableCell>
              <TableCell style={{border:'1px solid black',backgroundColor:'#F7DC6F'}}></TableCell>
              <TableCell style={{border:'1px solid black',backgroundColor:'#F7DC6F'}}>
              {
                formatToBirr(item?.articles?.reduce((acc:any,cv:any)=>acc+cv?.totalAmount,0))
              
              }
              </TableCell>
            </TableRow>
                  </>
                ))
              }
               <TableRow >
              <TableCell colSpan={3}>
                
              </TableCell>
              <TableCell style={{border:'1px solid black',backgroundColor:'#1D8348'}}>
                {row.parentCategory} Total
              </TableCell>
              
              <TableCell style={{border:'1px solid black',backgroundColor:'#1D8348'}}>
                  {
                  
                    data?.filter((catSum:any)=>catSum?.articleParentDesc === row.parentCategory).
                    reduce((acc:any,cv:any)=>acc+cv?.quantity,0)
                  
                  }
              </TableCell>
              <TableCell style={{border:'1px solid black',backgroundColor:'#1D8348'}}></TableCell>
              <TableCell style={{border:'1px solid black',backgroundColor:'#1D8348'}}>
              {
                 formatToBirr( data?.filter((catSum:any)=>catSum?.articleParentDesc === row.parentCategory).
                 reduce((acc:any,cv:any)=>acc+cv?.totalAmount,0))
                  }
              </TableCell>
            </TableRow>
                </>
                
              ))
            }
           
          </TableBody>
        </Table>
      </TableContainer>
      <Box sx={{alignSelf:'flex-end'}}>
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
                formatToBirr(data.reduce((acc:number,cv:any)=>acc+cv.taxAmount,0))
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
     </>
    );
  }