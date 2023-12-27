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
import ProcessData from '../../../../Utils/processReportData';
import { StyledTableCell,NotBoldRow } from '../../../../components/common/tableRowAndCell';
import ReportTitle from '../reportTitle';
import NoDataFound from '../noReportData';
export default function CategorizedAndSummrizedByItem({data}:{data:any}) {
    return (
     <>
      <ReportTitle title='Categorized And Summerized By Item'/>
     <Box sx={{display:'flex',flexDirection:'column',gap:.5,mt:1}}>
       {
        Array.isArray(data)&&(data?.length>0)?
        (
          <>
            <TableContainer>
        <Table size='small'>
          <TableHead>
            <TableRow>
              <StyledTableCell>Category</StyledTableCell>
              <StyledTableCell>Sub Category</StyledTableCell>
              <StyledTableCell >Code</StyledTableCell>
              <StyledTableCell>Name</StyledTableCell>
              <StyledTableCell>Qty</StyledTableCell>
              <StyledTableCell>Average Amount</StyledTableCell>
              <StyledTableCell>Total Amount</StyledTableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {
              ProcessData(data)?.map((row:any)=>(
                <>
                  <NotBoldRow sx={{backgroundColor:'#A3E4D7'}}>
                  <StyledTableCell sx={{textTransform:'capitalize',}}>{row?.parentCategory}</StyledTableCell>
                  <TableCell></TableCell>
                  <TableCell></TableCell>
                  <TableCell></TableCell>
                  <TableCell></TableCell>
                  <TableCell></TableCell>
                  <TableCell></TableCell>
              </NotBoldRow>
              {
                row.items.map((item:any)=>(
                  <>
                  <NotBoldRow>
                  <TableCell sx={{border:'none'}}></TableCell>
                  <StyledTableCell sx={{textTransform:'capitalize',fontWeight:'bold',backgroundColor:'#E5E7E9'}}>{item?.childCategory?item?.childCategory:'-'}</StyledTableCell>
                  <StyledTableCell sx={{backgroundColor:'#E5E7E9'}}></StyledTableCell>
                  <StyledTableCell sx={{backgroundColor:'#E5E7E9'}}></StyledTableCell>
                  <StyledTableCell sx={{backgroundColor:'#E5E7E9'}}></StyledTableCell>
                  <StyledTableCell sx={{backgroundColor:'#E5E7E9'}}></StyledTableCell>
                  <StyledTableCell sx={{backgroundColor:'#E5E7E9'}}></StyledTableCell>
                 </NotBoldRow>
                 {
                  item.articles.map((article:any)=>(
                    <TableRow>
                    <TableCell sx={{border:'none'}}></TableCell>
                    <TableCell sx={{border:'none'}}></TableCell>
                    <TableCell sx={{border:'none',}}>{article.articleCode?article?.articleCode:"-"}</TableCell>
                    <TableCell sx={{border:'none',}}>{article?.articleName?article?.articleName.toUpperCase():"-"}</TableCell>
                    <TableCell sx={{border:'none',}}>{article.quantity?article?.quantity:"-"}</TableCell>
                    <TableCell sx={{border:'none',}}>{article.avgAmount?article?.avgAmount:"-"}</TableCell>
                    <TableCell sx={{border:'none',}}>{article.totalAmount?article?.totalAmount:"-"}</TableCell>
                </TableRow>
                  ))
                 }
                  <NotBoldRow>
              <StyledTableCell colSpan={3}></StyledTableCell>
              <StyledTableCell style={{backgroundColor:'#F7DC6F',}}>
                {item.childCategory} Total
              </StyledTableCell>
              
              <StyledTableCell style={{backgroundColor:'#F7DC6F'}}>
                  {item?.articles?.reduce((acc:any,cv:any)=>acc+cv?.quantity,0)}
              </StyledTableCell>
              <StyledTableCell style={{backgroundColor:'#F7DC6F'}}></StyledTableCell>
              <StyledTableCell style={{backgroundColor:'#F7DC6F'}}>
              {
                formatToBirr(item?.articles?.reduce((acc:any,cv:any)=>acc+cv?.totalAmount,0))
              
              }
              </StyledTableCell>
            </NotBoldRow>
                  </>
                ))
              }
               <NotBoldRow >
              <StyledTableCell colSpan={3}>
                
              </StyledTableCell>
              <StyledTableCell style={{backgroundColor:'#1D8348',color:"white"}}>
                {row.parentCategory} Total
              </StyledTableCell>
              
              <StyledTableCell style={{backgroundColor:'#1D8348',color:'white'}}>
                  {
                  
                    data?.filter((catSum:any)=>catSum?.articleParentDesc === row.parentCategory).
                    reduce((acc:any,cv:any)=>acc+cv?.quantity,0)
                  
                  }
              </StyledTableCell>
              <StyledTableCell style={{backgroundColor:'#1D8348',color:'white'}}></StyledTableCell>
              <StyledTableCell style={{backgroundColor:'#1D8348',color:'white'}}>
              {
                 formatToBirr( data?.filter((catSum:any)=>catSum?.articleParentDesc === row.parentCategory).
                 reduce((acc:any,cv:any)=>acc+cv?.totalAmount,0))
                  }
              </StyledTableCell>
            </NotBoldRow>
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
          </>
        )
        :
        (
          <NoDataFound/>
        )
       }
     </Box>
     </>
    );
  }