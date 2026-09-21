import * as React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Box from '@mui/material/Box';
import formatToBirr from '../../../../Utils/formatInBirr';
import { styled } from '@mui/material/styles';
import { Typography } from '@mui/material'
import { constructData } from '../../../../Utils/groupData';
const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: theme.palette.common.black,
    color: theme.palette.common.white,
  },
  [`&.${tableCellClasses.body}`]: {
    backgroundColor: '#A3E4D7',

  },
}));

export default function CategorizedByItemAndSummerizedByConsignee({ data, tableId, additionalInfo }: { data: any, tableId: string, additionalInfo: any }) {
  const modifiedData = constructData(data || [], 'articleCode')
  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
        <Typography>
          Categorized By Item And Summerized By Consignee
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: .5, mt: 1 }}>
        <TableContainer sx={{ p: 1 }}>
          <Table
            style={{ border: 'none' }} size='small' aria-label="simple table"
            id={tableId}
          >
            <TableHead>
              <TableRow>
                <TableCell>Item Name</TableCell>
                <TableCell>Consignee Code</TableCell>
                <TableCell >Consignee Name</TableCell>
                <TableCell>TIN</TableCell>
                <TableCell>Qty</TableCell>
                <TableCell>Average Amount</TableCell>
                <TableCell>Total Amount</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {
                Object.keys(modifiedData)?.map((key: string) => (
                  <>
                    <TableRow>
                      <StyledTableCell>
                        {modifiedData[key]?.at(0)?.articleName}
                      </StyledTableCell>
                      <StyledTableCell />
                      <StyledTableCell />
                      <StyledTableCell />
                      <StyledTableCell />
                      <StyledTableCell />
                      <StyledTableCell />
                    </TableRow>
                    {
                      modifiedData[key]?.map((data: any) => (
                        <TableRow>

                          <TableCell />
                          <TableCell>
                            {data?.consigneeCode}
                          </TableCell>
                          <TableCell>
                            {data?.consigneeName}
                          </TableCell>
                          <TableCell>
                            {data?.consigneeTin ? data?.consigneeTin : '-'}
                          </TableCell>
                          <TableCell>
                            {/* {data?.quantity} */}
                            {
                              Array.isArray(data?.uomQuantity) && data?.uomQuantity?.length > 0 ? data?.uomQuantity?.filter((uomQ: any) => uomQ?.quantity && Number(uomQ?.quantity) > 0)?.map((uomQ: any) => `${uomQ?.quantity} ${uomQ?.uomDescription?.toLowerCase()}`).join(' , ') : `${data?.quantity} ${data?.defaultUomDescription || ''}`
                            }
                          </TableCell>
                          <TableCell>
                            {data?.avgAmount}
                          </TableCell>
                          <TableCell>
                            {data?.totalAmount}
                          </TableCell>


                        </TableRow>
                      ))
                    }
                    <TableRow>
                      <TableCell colSpan={3}></TableCell>
                      <TableCell style={{ border: '1px solid black', backgroundColor: '#F7DC6F' }}>
                        {modifiedData[key]?.at(0)?.articleName} Total
                      </TableCell>
                      <TableCell style={{ border: '1px solid black', backgroundColor: '#F7DC6F' }}>
                        {modifiedData[key]?.reduce((acc: any, cv: any) => acc + cv?.quantity, 0)}
                      </TableCell>

                      <TableCell style={{ border: '1px solid black', backgroundColor: '#F7DC6F' }}>
                        {
                          formatToBirr(modifiedData[key]?.reduce((acc: any, cv: any) => acc + cv?.avgAmount, 0))

                        }
                      </TableCell>
                      <TableCell style={{ border: '1px solid black', backgroundColor: '#F7DC6F' }}>
                        {
                          formatToBirr(modifiedData[key]?.reduce((acc: any, cv: any) => acc + cv?.totalAmount, 0))

                        }
                      </TableCell>
                    </TableRow>
                  </>
                ))
              }
            </TableBody>
          </Table>
        </TableContainer>
        <Box sx={{ alignSelf: 'flex-end' }}>
          <TableContainer sx={{}}>
            <Table size='small' sx={{ border: '1px solid black' }}>
              <TableHead>

              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }}>Subtotal</TableCell>
                  <TableCell sx={{ border: '1px solid black' }}>
                    {
                      formatToBirr(data?.reduce((acc: number, cv: any) => acc + cv?.totalAmount, 0))
                    }
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }}>Additional Charge</TableCell>
                  <TableCell sx={{ border: '1px solid black' }}>
                    {
                      formatToBirr(data?.reduce((acc: number, cv: any) => acc + cv.totalServCharge, 0))
                    }
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }}>TotalTax</TableCell>
                  <TableCell sx={{ border: '1px solid black' }}>
                    {
                      formatToBirr(data?.reduce((acc: number, cv: any) => acc + cv.taxAmount, 0))
                    }
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }}>Grand Total</TableCell>
                  <TableCell sx={{ border: '1px solid black' }}>
                    {
                      formatToBirr(data?.reduce((acc: number, cv: any) => acc + cv?.totalAmount, 0) + data?.reduce((acc: number, cv: any) => acc + cv?.taxAmount, 0))
                    }
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }}>Total Discount</TableCell>
                  <TableCell sx={{ border: '1px solid black' }}>
                    {
                      formatToBirr(additionalInfo?.totalDiscount || 0)
                    }
                  </TableCell>
                </TableRow>
                {
                  additionalInfo?.totalWitholding > 0 && (
                    <TableRow>
                      <TableCell sx={{ border: '1px solid black' }}>Total Witholding</TableCell>
                      <TableCell sx={{ border: '1px solid black' }}>
                        {
                          formatToBirr(additionalInfo?.totalWitholding || 0)
                        }
                      </TableCell>
                    </TableRow>
                  )
                }
                <TableRow>
                  <TableCell sx={{ border: '1px solid black' }}>Net Total</TableCell>
                  <TableCell sx={{ border: '1px solid black' }}>
                    {
                      formatToBirr((data?.reduce((acc: number, cv: any) => acc + cv?.totalAmount, 0) + data?.reduce((acc: number, cv: any) => acc + cv?.taxAmount, 0)) - (additionalInfo?.totalDiscount || 0) - (additionalInfo?.totalWitholding || 0))
                    }
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      </Box>
    </>
  )
}