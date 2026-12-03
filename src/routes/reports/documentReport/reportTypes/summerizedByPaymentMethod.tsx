import { Fragment, useEffect, useState } from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Box from '@mui/material/Box';
import { IconButton, Typography } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowRightIcon from '@mui/icons-material/KeyboardArrowRight';
import ReportTitle from '../reportTitle';
import { StyledTableCell, NotBoldRow } from '../../../../components/common/tableRowAndCell';

interface PaidDocumentItem {
  code?: string;
  amount?: number;
}

interface ReceiptInfoItem {
  receipt?: string;
  depositRef?: string;
  totalAmount?: number;
  paidDocument?: PaidDocumentItem[];
}

interface PaymentMethodSummaryItem {
  amount?: number;
  type?: string | number;
  description?: string;
  receiptInfo?: ReceiptInfoItem[];
}

function formatAmount(value?: number | null) {
  const num = Number(value);
  return Number.isFinite(num) ? num.toFixed(2) : '0.00';
}

export default function SummerizedByPaymentMethod({ data, tableId }: { data: PaymentMethodSummaryItem[] | any; tableId: string }) {
  const rows: PaymentMethodSummaryItem[] = Array.isArray(data) ? data : [];
  const totalAmount = rows.reduce((acc, cv) => acc + Number(cv?.amount ?? 0), 0);
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setExpandedRows({});
  }, [data]);

  const toggleRow = (rowKey: string) => {
    setExpandedRows((prev) => ({
      ...prev,
      [rowKey]: !prev[rowKey],
    }));
  };

  return (
    <>
      <ReportTitle title='Summerized By Payment Method' />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: .5, mt: 1 }}>
        <TableContainer sx={{ mt: 1 }}>
          <Table size='small' id={tableId}>
            <TableHead>
              <TableRow>
                <StyledTableCell>Payment Method</StyledTableCell>
                <StyledTableCell align='right'>Total Amount</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row, rowIndex) => {
                const receiptInfos = Array.isArray(row?.receiptInfo) ? row.receiptInfo : [];
                const rowKey = `${row?.type ?? ''}-${row?.description ?? ''}-${rowIndex}`;
                const isExpanded = Boolean(expandedRows[rowKey]);

                return (
                  <Fragment key={rowKey}>
                    <NotBoldRow>
                      <StyledTableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          {receiptInfos.length > 0 && (
                            <IconButton
                              size='small'
                              aria-label={isExpanded ? 'Collapse receipt details' : 'Expand receipt details'}
                              onClick={() => toggleRow(rowKey)}
                              sx={{ p: 0.25 }}
                            >
                              {isExpanded ? (
                                <KeyboardArrowDownIcon fontSize='small' />
                              ) : (
                                <KeyboardArrowRightIcon fontSize='small' />
                              )}
                            </IconButton>
                          )}
                          <span>{row?.description ?? '-'}</span>
                        </Box>
                      </StyledTableCell>
                      <StyledTableCell align='right'>{formatAmount(row?.amount)}</StyledTableCell>
                    </NotBoldRow>
                    {receiptInfos.length > 0 && isExpanded && (
                      <TableRow>
                        <TableCell colSpan={2} sx={{ py: 1, pl: 4, backgroundColor: '#fafafa' }}>
                          <Typography variant='caption' sx={{ fontWeight: 'bold', display: 'block', mb: 0.5 }}>
                            Receipt Details
                          </Typography>
                          <Table size='small' sx={{ border: '1px solid #e0e0e0', backgroundColor: 'white' }}>
                            <TableHead>
                              <TableRow>
                                <StyledTableCell>Paid Documents</StyledTableCell>
                                <StyledTableCell align='center'>Total Amount</StyledTableCell>
                                <StyledTableCell align='right'>Deposit Ref</StyledTableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {receiptInfos.map((info, infoIndex) => {
                                const paidDocs = Array.isArray(info?.paidDocument) ? info.paidDocument : [];
                                return (
                                  <NotBoldRow key={`${info?.receipt ?? 'receipt'}-${infoIndex}`}>
                                    <StyledTableCell>
                                      {paidDocs.length > 0 ? (
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
                                          {paidDocs.map((doc, docIndex) => (
                                            <Typography
                                              key={`${doc?.code ?? 'doc'}-${docIndex}`}
                                              variant='caption'
                                              sx={{ display: 'block' }}
                                            >
                                              {doc?.code || '-'}: {formatAmount(doc?.amount)}
                                            </Typography>
                                          ))}
                                        </Box>
                                      ) : (
                                        '-'
                                      )}
                                    </StyledTableCell>
                                    <StyledTableCell align='center'>{formatAmount(info?.totalAmount)}</StyledTableCell>
                                    <StyledTableCell align='right'>{info?.depositRef || '-'}</StyledTableCell>
                                  </NotBoldRow>
                                );
                              })}
                            </TableBody>
                          </Table>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })}
              <TableRow>
                <TableCell colSpan={2} style={{ border: 'none' }}>
                  <Typography>
                    Total: <span style={{ fontWeight: 'bolder' }}>{totalAmount.toFixed(2)}</span>
                  </Typography>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </>
  );
}
