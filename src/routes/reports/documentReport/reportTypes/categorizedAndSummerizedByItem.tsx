import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Box from '@mui/material/Box';
import formatToBirr from '../../../../Utils/formatInBirr';
import ProcessData from '../../../../Utils/processReportData';
import { StyledTableCell, NotBoldRow } from '../../../../components/common/tableRowAndCell';
import ReportTitle from '../reportTitle';
import { formatNumber } from '../../../../Utils/formatNumber';
export default function CategorizedAndSummrizedByItem({ data, tableId, additionalInfo }: { data: any, tableId: string, additionalInfo: any }) {
  return (
    <>
      <ReportTitle title='Categorized And Summerized By Item' />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: .5, mt: 1 }}>
        <TableContainer>
          <Table
            size='small'
            id={tableId}
          >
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
                ProcessData(data)?.map((row: any) => (
                  <>
                    <NotBoldRow sx={{ backgroundColor: '#A3E4D7' }}>
                      <StyledTableCell>{row?.parentCategory}</StyledTableCell>
                      <TableCell></TableCell>
                      <TableCell></TableCell>
                      <TableCell></TableCell>
                      <TableCell></TableCell>
                      <TableCell></TableCell>
                      <TableCell></TableCell>
                    </NotBoldRow>
                    {
                      row.items.map((item: any) => (
                        <>
                          <NotBoldRow>
                            <TableCell sx={{ border: 'none' }}></TableCell>
                            <StyledTableCell sx={{ backgroundColor: '#E5E7E9' }}>{item?.childCategory ? item?.childCategory : '-'}</StyledTableCell>
                            <StyledTableCell sx={{ backgroundColor: '#E5E7E9' }}></StyledTableCell>
                            <StyledTableCell sx={{ backgroundColor: '#E5E7E9' }}></StyledTableCell>
                            <StyledTableCell sx={{ backgroundColor: '#E5E7E9' }}></StyledTableCell>
                            <StyledTableCell sx={{ backgroundColor: '#E5E7E9' }}></StyledTableCell>
                            <StyledTableCell sx={{ backgroundColor: '#E5E7E9' }}></StyledTableCell>
                          </NotBoldRow>
                          {
                            item.articles.map((article: any) => (
                              <TableRow>
                                <TableCell sx={{ border: 'none' }}></TableCell>
                                <TableCell sx={{ border: 'none' }}></TableCell>
                                <TableCell sx={{ border: 'none', }}>{article.articleCode ? article?.articleCode : "-"}</TableCell>
                                <TableCell sx={{ border: 'none', }}>{article?.articleName ? article?.articleName : "-"}</TableCell>
                                <TableCell sx={{ border: 'none', }}>
                                  {/* {article.quantity ? article?.quantity : "-"} */}
                                  {
                                    Array.isArray(article?.uomQuantity) && article?.uomQuantity?.length > 0 ? article?.uomQuantity?.filter((uomQ: any) => uomQ?.quantity && Number(uomQ?.quantity) > 0)?.map((uomQ: any) => `${uomQ?.quantity} ${uomQ?.uomDescription?.toLowerCase()}`).join(' , ') : `${article?.quantity} ${article?.defaultUomDescription || ''}`
                                  }
                                </TableCell>
                                <TableCell sx={{ border: 'none', }}>{article.avgAmount ? formatNumber(article?.avgAmount) : "-"}</TableCell>
                                <TableCell sx={{ border: 'none', }}>{article.totalAmount ? formatNumber(article?.totalAmount) : "-"}</TableCell>
                              </TableRow>
                            ))
                          }
                          <NotBoldRow>
                            <StyledTableCell colSpan={3}></StyledTableCell>
                            <StyledTableCell style={{ backgroundColor: '#F7DC6F', }}>
                              {item.childCategory} Total
                            </StyledTableCell>

                            <StyledTableCell style={{ backgroundColor: '#F7DC6F' }}>
                              {item?.articles?.reduce((acc: any, cv: any) => acc + cv?.quantity, 0)}
                            </StyledTableCell>
                            <StyledTableCell style={{ backgroundColor: '#F7DC6F' }}></StyledTableCell>
                            <StyledTableCell style={{ backgroundColor: '#F7DC6F' }}>
                              {
                                formatToBirr(item?.articles?.reduce((acc: any, cv: any) => acc + cv?.totalAmount, 0))

                              }
                            </StyledTableCell>
                          </NotBoldRow>
                        </>
                      ))
                    }
                    <NotBoldRow >
                      <StyledTableCell colSpan={3}>

                      </StyledTableCell>
                      <StyledTableCell style={{ backgroundColor: '#1D8348', color: "white" }}>
                        {row.parentCategory} Total
                      </StyledTableCell>

                      <StyledTableCell style={{ backgroundColor: '#1D8348', color: 'white' }}>
                        {

                          data?.filter((catSum: any) => catSum?.articleParentDesc === row.parentCategory).
                            reduce((acc: any, cv: any) => acc + cv?.quantity, 0)

                        }
                      </StyledTableCell>
                      <StyledTableCell style={{ backgroundColor: '#1D8348', color: 'white' }}></StyledTableCell>
                      <StyledTableCell style={{ backgroundColor: '#1D8348', color: 'white' }}>
                        {
                          formatToBirr(data?.filter((catSum: any) => catSum?.articleParentDesc === row.parentCategory).
                            reduce((acc: any, cv: any) => acc + cv?.totalAmount, 0))
                        }
                      </StyledTableCell>
                    </NotBoldRow>
                  </>

                ))
              }

              {/* Summary Section - Merged into main table */}
              <TableRow>
                <TableCell colSpan={7} sx={{ border: 'none', height: 20 }}></TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={5} sx={{ border: 'none' }}></TableCell>
                <StyledTableCell sx={{ border: '1px solid black', fontWeight: 'bold' }}>Subtotal</StyledTableCell>
                <StyledTableCell sx={{ border: '1px solid black' }}>
                  {
                    formatToBirr(data?.reduce((acc: number, cv: any) => acc + cv?.totalAmount, 0))
                  }
                </StyledTableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={5} sx={{ border: 'none' }}></TableCell>
                <StyledTableCell sx={{ border: '1px solid black', fontWeight: 'bold' }}>Additional Charge</StyledTableCell>
                <StyledTableCell sx={{ border: '1px solid black' }}>
                  {
                    formatToBirr(data?.reduce((acc: number, cv: any) => acc + cv.totalServCharge, 0))
                  }
                </StyledTableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={5} sx={{ border: 'none' }}></TableCell>
                <StyledTableCell sx={{ border: '1px solid black', fontWeight: 'bold' }}>Total Tax</StyledTableCell>
                <StyledTableCell sx={{ border: '1px solid black' }}>
                  {
                    formatToBirr(data.reduce((acc: number, cv: any) => acc + cv.taxAmount, 0))
                  }
                </StyledTableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={5} sx={{ border: 'none' }}></TableCell>
                <StyledTableCell sx={{ border: '1px solid black', fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>Grand Total</StyledTableCell>
                <StyledTableCell sx={{ border: '1px solid black', fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>
                  {
                    formatToBirr(data?.reduce((acc: number, cv: any) => acc + cv?.totalAmount, 0) + data?.reduce((acc: number, cv: any) => acc + cv?.taxAmount, 0))
                  }
                </StyledTableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={5} sx={{ border: 'none' }}></TableCell>
                <StyledTableCell sx={{ border: '1px solid black', fontWeight: 'bold' }}>Total Discount</StyledTableCell>
                <StyledTableCell sx={{ border: '1px solid black' }}>
                  {
                    formatToBirr(additionalInfo?.totalDiscount || 0)
                  }
                </StyledTableCell>
              </TableRow>
              {
                additionalInfo?.totalWitholding > 0 && (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ border: 'none' }}></TableCell>
                    <StyledTableCell sx={{ border: '1px solid black', fontWeight: 'bold' }}>Total Witholding</StyledTableCell>
                    <StyledTableCell sx={{ border: '1px solid black' }}>
                      {
                        formatToBirr(additionalInfo?.totalWitholding || 0)
                      }
                    </StyledTableCell>
                  </TableRow>
                )
              }
              <TableRow>
                <TableCell colSpan={5} sx={{ border: 'none' }}></TableCell>
                <StyledTableCell sx={{ border: '1px solid black', fontWeight: 'bold' }}>Net Total</StyledTableCell>
                <StyledTableCell sx={{ border: '1px solid black' }}>
                  {
                    formatToBirr((data?.reduce((acc: number, cv: any) => acc + cv?.totalAmount, 0) + data?.reduce((acc: number, cv: any) => acc + cv?.taxAmount, 0)) - (additionalInfo?.totalDiscount || 0) - (additionalInfo?.totalWitholding || 0))
                  }
                </StyledTableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </>
  );
}