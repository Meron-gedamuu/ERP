import * as React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
// import data from '../../../../Utils/data.json'
import Box from '@mui/material/Box';
import formatToBirr from '../../../../Utils/formatInBirr';
import { Typography } from '@mui/material'
import ReportTitle from '../reportTitle';
import { StyledTableCell, NotBoldRow } from '../../../../components/common/tableRowAndCell';
export default function SummerizedByItem({ data, tableId, additionalInfo }: { data: any, tableId: string, additionalInfo: any }) {
  return (
    <>
      <ReportTitle title='Summerized By Item' />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: .5, mt: 1 }}>

        <TableContainer sx={{ mt: 1 }}>
          <Table
            size='small'
            id={tableId}
          >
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
                data?.map((data: any) => (
                  <NotBoldRow>
                    <StyledTableCell >{data?.articleCode}</StyledTableCell>
                    <StyledTableCell >{data?.articleName?.toUpperCase()}</StyledTableCell>
                    <StyledTableCell >
                      {
                        Array.isArray(data?.uomQuantity) && data?.uomQuantity?.length > 0 ? data?.uomQuantity?.filter((uomQ: any) => uomQ?.quantity && Number(uomQ?.quantity) > 0)?.map((uomQ: any) => `${uomQ?.quantity} ${uomQ?.uomDescription?.toLowerCase()}`).join(' , ') : `${data?.quantity} ${data?.uom || ''}`
                      }
                    </StyledTableCell>
                    <StyledTableCell >{data?.avgAmount.toFixed(2)}</StyledTableCell>
                    <StyledTableCell >{(data?.quantity * data?.avgAmount).toFixed(2)}</StyledTableCell>
                  </NotBoldRow>
                ))
              }
              <TableRow>
                <TableCell
                  style={{ border: 'none' }}
                >
                  <Typography>
                    Count:  <span style={{ fontWeight: 'bolder' }}>{data?.length}</span>
                  </Typography>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ border: 'none' }} colSpan={3} />
                <TableCell colSpan={1} sx={{ border: '1px solid black' }}>Subtotal</TableCell>
                <TableCell sx={{ border: '1px solid black' }}>
                  {
                    formatToBirr(data?.reduce((acc: number, cv: any) => acc + cv?.totalAmount, 0))
                  }
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ border: 'none' }} colSpan={3} />
                <TableCell colSpan={1} sx={{ border: '1px solid black' }}>TotalTax</TableCell>
                <TableCell sx={{ border: '1px solid black' }}>
                  {
                    formatToBirr(data?.reduce((acc: number, cv: any) => acc + cv.taxAmount, 0))
                  }
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ border: 'none' }} colSpan={3} />
                <TableCell colSpan={1} sx={{ border: '1px solid black' }}>Grand Total</TableCell>
                <TableCell sx={{ border: '1px solid black' }}>
                  {
                    formatToBirr(data?.reduce((acc: number, cv: any) => acc + cv?.totalAmount, 0) + data?.reduce((acc: number, cv: any) => acc + cv?.taxAmount, 0))
                  }
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell sx={{ border: 'none' }} colSpan={3} />
                <TableCell colSpan={1} sx={{ border: '1px solid black' }}>Total Discount</TableCell>
                <TableCell sx={{ border: '1px solid black' }}>
                  {
                    formatToBirr(additionalInfo?.totalDiscount || 0)
                  }
                </TableCell>
              </TableRow>
              {
                additionalInfo?.totalWitholding > 0 && (
                  <TableRow>
                    <TableCell sx={{ border: 'none' }} colSpan={3} />
                    <TableCell colSpan={1} sx={{ border: '1px solid black' }}>Total Witholding</TableCell>
                    <TableCell sx={{ border: '1px solid black' }}>
                      {
                        formatToBirr(additionalInfo?.totalWitholding || 0)
                      }
                    </TableCell>
                  </TableRow>
                )
              }
              <TableRow>
                <TableCell sx={{ border: 'none' }} colSpan={3} />
                <TableCell colSpan={1} sx={{ border: '1px solid black' }}>Net Total</TableCell>
                <TableCell sx={{ border: '1px solid black' }}>
                  {
                    formatToBirr((data?.reduce((acc: number, cv: any) => acc + cv?.totalAmount, 0) + data?.reduce((acc: number, cv: any) => acc + cv?.taxAmount, 0)) - (additionalInfo?.totalDiscount || 0) - (additionalInfo?.totalWitholding || 0))
                  }
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>

        {/* <Box>
    <TotalWrapper>
    <TableContainer sx={{mt:1}}>
        <Table
        size='small'
        >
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
     </Box> */}

      </Box>
    </>

  )
}