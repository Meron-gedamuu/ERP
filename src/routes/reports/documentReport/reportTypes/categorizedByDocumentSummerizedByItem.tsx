import { Fragment } from 'react'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Box from '@mui/material/Box'
import dayjs from 'dayjs'
import ReportTitle from '../reportTitle'
import { StyledTableCell } from '../../../../components/common/tableRowAndCell'

function formatDate(value?: string | null) {
  if (!value) return '-'
  const parsed = dayjs(value)
  return parsed.isValid() ? parsed.format('YYYY-MM-DD') : '-'
}

function toNumber(value?: number | null) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function formatAmount(value?: number | null) {
  if (value == null) return '-'
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return '-'
  return parsed.toFixed(2)
}

function getDateExtensionColumns(data: any[]) {
  const names: string[] = []
  const seen = new Set<string>()
  data.forEach((group) => {
    (group?.voucherData || []).forEach((voucher: any) => {
      (voucher?.dateExtension || []).forEach((ext: any) => {
        if (ext?.name && !seen.has(ext.name)) {
          seen.add(ext.name)
          names.push(ext.name)
        }
      })
    })
  })
  return names
}

function getExtensionDate(voucher: any, name: string) {
  const match = (voucher?.dateExtension || []).find((ext: any) => ext?.name === name)
  return formatDate(match?.date)
}

function sumArticles(articles: any[] = [], field: string) {
  return articles.reduce((acc: number, article: any) => acc + toNumber(article?.[field]), 0)
}

const headerCellSx = {
  fontWeight: 700,
  whiteSpace: 'nowrap',
  fontSize: 12,
  border: '1px solid #9e9e9e',
  backgroundColor: '#eceff1',
}

const cellSx = {
  fontSize: 12,
  border: '1px solid #bdbdbd',
  py: 0.5,
  px: 0.75,
}

const amountSx = {
  ...cellSx,
  textAlign: 'right' as const,
  whiteSpace: 'nowrap',
  fontVariantNumeric: 'tabular-nums',
}

export default function CategorizedByDocumentSummerizedByItem({
  data,
  tableId,
  showDefinitionName = false,
}: {
  data: any
  tableId: string
  showDefinitionName?: boolean
}) {
  const groups = Array.isArray(data) ? data : []
  const dateExtnColumns = getDateExtensionColumns(groups)
  const columnCount = 13 + dateExtnColumns.length

  const allVouchers = groups.flatMap((group: any) => group?.voucherData || [])
  const allArticles = allVouchers.flatMap((voucher: any) => voucher?.articles || [])

  return (
    <div className="document-item-report">
      <style>
        {`
          @media print {
            .document-item-report {
              width: 100% !important;
              overflow: visible !important;
            }
            .document-item-report .MuiTableContainer-root {
              overflow: visible !important;
              width: 100% !important;
              max-width: 100% !important;
            }
            .document-item-report table {
              width: 100% !important;
              min-width: 0 !important;
              table-layout: fixed !important;
              border-collapse: collapse !important;
            }
            .document-item-report thead {
              display: table-header-group;
            }
            .document-item-report tr {
              break-inside: avoid;
              page-break-inside: avoid;
            }
            .document-item-report th,
            .document-item-report td {
              border: 1px solid #222 !important;
              padding: 3px 4px !important;
              font-size: 8px !important;
              line-height: 1.25 !important;
              word-wrap: break-word !important;
              overflow-wrap: anywhere !important;
              white-space: normal !important;
            }
            .document-item-report .amount-cell {
              white-space: nowrap !important;
              text-align: right !important;
            }
          }
        `}
      </style>
      <ReportTitle title="Categorized by Document Summarized by Item" />
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 1 }}>
        <TableContainer
          sx={{
            mt: 1,
            overflowX: 'auto',
            '@media print': {
              overflow: 'visible !important',
              width: '100%',
            },
          }}
        >
          <Table
            size="small"
            id={tableId}
            sx={{
              minWidth: 960,
              width: '100%',
              borderCollapse: 'collapse',
              '& .MuiTableCell-root': {
                printColorAdjust: 'exact',
                WebkitPrintColorAdjust: 'exact',
              },
              '@media print': {
                minWidth: 0,
                width: '100%',
                tableLayout: 'fixed',
              },
            }}
          >
            <TableHead>
              <TableRow>
                <StyledTableCell sx={headerCellSx}>Document Code</StyledTableCell>
                <StyledTableCell sx={headerCellSx}>Issued Date</StyledTableCell>
                <StyledTableCell sx={headerCellSx}>Consignee Code</StyledTableCell>
                <StyledTableCell sx={headerCellSx}>Consignee</StyledTableCell>
                {dateExtnColumns.map((name) => (
                  <StyledTableCell key={name} sx={headerCellSx}>{name}</StyledTableCell>
                ))}
                <StyledTableCell sx={headerCellSx}>Item Code</StyledTableCell>
                <StyledTableCell sx={headerCellSx}>Item Name</StyledTableCell>
                <StyledTableCell sx={{ ...headerCellSx, textAlign: 'right' }}>Qty</StyledTableCell>
                <StyledTableCell sx={{ ...headerCellSx, textAlign: 'right' }}>Unit Amount</StyledTableCell>
                <StyledTableCell sx={{ ...headerCellSx, textAlign: 'right' }}>Total Amount</StyledTableCell>
                <StyledTableCell sx={{ ...headerCellSx, textAlign: 'right' }}>Service Charge</StyledTableCell>
                <StyledTableCell sx={{ ...headerCellSx, textAlign: 'right' }}>Discount</StyledTableCell>
                <StyledTableCell sx={{ ...headerCellSx, textAlign: 'right' }}>Tax</StyledTableCell>
                <StyledTableCell sx={{ ...headerCellSx, textAlign: 'right' }}>Grand Total</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {groups.map((group: any, groupIndex: number) => {
                const vouchers = group?.voucherData || []
                const typeArticles = vouchers.flatMap((voucher: any) => voucher?.articles || [])
                return (
                  <Fragment key={group?.voucherDefinition ?? groupIndex}>
                    {showDefinitionName && (
                      <TableRow>
                        <TableCell
                          colSpan={columnCount}
                          sx={{
                            ...cellSx,
                            backgroundColor: '#263238',
                            color: '#fff',
                            fontWeight: 700,
                            letterSpacing: 0.3,
                            textTransform: 'uppercase',
                          }}
                        >
                          {String(group?.definitionName || 'Document').trim()}
                        </TableCell>
                      </TableRow>
                    )}
                    {vouchers.map((voucher: any, voucherIndex: number) => {
                      const articles = Array.isArray(voucher?.articles) ? voucher.articles : []
                      const headerCell = {
                        ...cellSx,
                        backgroundColor: '#A3E4D7',
                        fontWeight: 700,
                      }
                      return (
                        <Fragment key={voucher?.code ?? `${groupIndex}-${voucherIndex}`}>
                          <TableRow>
                            <TableCell sx={{ ...headerCell, whiteSpace: 'nowrap' }}>
                              {voucher?.code || '-'}
                            </TableCell>
                            <TableCell sx={{ ...headerCell, whiteSpace: 'nowrap' }}>
                              {formatDate(voucher?.issuedDate)}
                            </TableCell>
                            <TableCell sx={{ ...headerCell, whiteSpace: 'nowrap' }}>
                              {voucher?.consigneeCode || '-'}
                            </TableCell>
                            <TableCell sx={headerCell}>
                              {voucher?.consigneeName || '-'}
                            </TableCell>
                            {dateExtnColumns.map((name) => (
                              <TableCell key={name} sx={{ ...headerCell, whiteSpace: 'nowrap' }}>
                                {getExtensionDate(voucher, name)}
                              </TableCell>
                            ))}
                            <TableCell sx={headerCell} />
                            <TableCell sx={headerCell} />
                            <TableCell sx={headerCell} />
                            <TableCell sx={headerCell} />
                            <TableCell sx={headerCell} />
                            <TableCell sx={headerCell} />
                            <TableCell sx={headerCell} />
                            <TableCell sx={headerCell} />
                          </TableRow>
                          {articles.map((article: any, articleIndex: number) => (
                            <TableRow
                              key={`${voucher?.code}-${article?.articleCode}-${articleIndex}`}
                            >
                              <TableCell sx={cellSx} />
                              <TableCell sx={cellSx} />
                              <TableCell sx={cellSx} />
                              <TableCell sx={cellSx} />
                              {dateExtnColumns.map((name) => (
                                <TableCell key={name} sx={cellSx} />
                              ))}
                              <TableCell sx={{ ...cellSx, whiteSpace: 'nowrap', pl: 2 }}>
                                {article?.articleCode || '-'}
                              </TableCell>
                              <TableCell sx={{ ...cellSx, minWidth: 180 }}>
                                {article?.articleName || '-'}
                              </TableCell>
                              <TableCell sx={amountSx}>{article?.quantity ?? '-'}</TableCell>
                              <TableCell sx={amountSx}>{formatAmount(article?.unitAmt)}</TableCell>
                              <TableCell sx={amountSx}>{formatAmount(article?.totalAmount)}</TableCell>
                              <TableCell sx={amountSx}>{formatAmount(article?.lineItemServChargeAmt)}</TableCell>
                              <TableCell sx={amountSx}>{formatAmount(article?.lineItemDiscountAmt)}</TableCell>
                              <TableCell sx={amountSx}>{formatAmount(article?.taxAmount)}</TableCell>
                              <TableCell sx={amountSx} />
                            </TableRow>
                          ))}
                          <TableRow>
                            <TableCell
                              colSpan={6 + dateExtnColumns.length}
                              sx={{ ...cellSx, backgroundColor: '#fff8e1', fontWeight: 700, textAlign: 'right' }}
                            >
                              {voucher?.code} Total
                            </TableCell>
                            <TableCell sx={{ ...amountSx, backgroundColor: '#fff8e1', fontWeight: 700 }}>
                              {sumArticles(articles, 'quantity')}
                            </TableCell>
                            <TableCell sx={{ ...amountSx, backgroundColor: '#fff8e1' }} />
                            <TableCell sx={{ ...amountSx, backgroundColor: '#fff8e1', fontWeight: 700 }}>
                              {formatAmount(sumArticles(articles, 'totalAmount'))}
                            </TableCell>
                            <TableCell sx={{ ...amountSx, backgroundColor: '#fff8e1', fontWeight: 700 }}>
                              {formatAmount(sumArticles(articles, 'lineItemServChargeAmt'))}
                            </TableCell>
                            <TableCell sx={{ ...amountSx, backgroundColor: '#fff8e1', fontWeight: 700 }}>
                              {formatAmount(sumArticles(articles, 'lineItemDiscountAmt'))}
                            </TableCell>
                            <TableCell sx={{ ...amountSx, backgroundColor: '#fff8e1', fontWeight: 700 }}>
                              {formatAmount(sumArticles(articles, 'taxAmount'))}
                            </TableCell>
                            <TableCell sx={{ ...amountSx, backgroundColor: '#fff8e1', fontWeight: 700 }}>
                              {formatAmount(voucher?.grandTotal)}
                            </TableCell>
                          </TableRow>
                        </Fragment>
                      )
                    })}
                    <TableRow>
                      <TableCell
                        colSpan={6 + dateExtnColumns.length}
                        sx={{ ...cellSx, backgroundColor: '#1b5e20', color: '#fff', fontWeight: 700, textAlign: 'right' }}
                      >
                        {String(group?.definitionName || 'Document').trim()} Total
                      </TableCell>
                      <TableCell sx={{ ...amountSx, backgroundColor: '#1b5e20', color: '#fff', fontWeight: 700 }}>
                        {sumArticles(typeArticles, 'quantity')}
                      </TableCell>
                      <TableCell sx={{ ...amountSx, backgroundColor: '#1b5e20' }} />
                      <TableCell sx={{ ...amountSx, backgroundColor: '#1b5e20', color: '#fff', fontWeight: 700 }}>
                        {formatAmount(sumArticles(typeArticles, 'totalAmount'))}
                      </TableCell>
                      <TableCell sx={{ ...amountSx, backgroundColor: '#1b5e20', color: '#fff', fontWeight: 700 }}>
                        {formatAmount(sumArticles(typeArticles, 'lineItemServChargeAmt'))}
                      </TableCell>
                      <TableCell sx={{ ...amountSx, backgroundColor: '#1b5e20', color: '#fff', fontWeight: 700 }}>
                        {formatAmount(sumArticles(typeArticles, 'lineItemDiscountAmt'))}
                      </TableCell>
                      <TableCell sx={{ ...amountSx, backgroundColor: '#1b5e20', color: '#fff', fontWeight: 700 }}>
                        {formatAmount(sumArticles(typeArticles, 'taxAmount'))}
                      </TableCell>
                      <TableCell sx={{ ...amountSx, backgroundColor: '#1b5e20', color: '#fff', fontWeight: 700 }}>
                        {formatAmount(vouchers.reduce((acc: number, voucher: any) => acc + toNumber(voucher?.grandTotal), 0))}
                      </TableCell>
                    </TableRow>
                  </Fragment>
                )
              })}
              <TableRow>
                <TableCell colSpan={columnCount} sx={{ border: 'none', height: 12 }} />
              </TableRow>
              <TableRow>
                <TableCell
                  colSpan={6 + dateExtnColumns.length}
                  sx={{ ...cellSx, backgroundColor: '#eceff1', fontWeight: 700, textAlign: 'right' }}
                >
                  Report Total ({allVouchers.length} documents, {allArticles.length} line items)
                </TableCell>
                <TableCell sx={{ ...amountSx, backgroundColor: '#eceff1', fontWeight: 700 }}>
                  {sumArticles(allArticles, 'quantity')}
                </TableCell>
                <TableCell sx={{ ...amountSx, backgroundColor: '#eceff1' }} />
                <TableCell sx={{ ...amountSx, backgroundColor: '#eceff1', fontWeight: 700 }}>
                  {formatAmount(sumArticles(allArticles, 'totalAmount'))}
                </TableCell>
                <TableCell sx={{ ...amountSx, backgroundColor: '#eceff1', fontWeight: 700 }}>
                  {formatAmount(sumArticles(allArticles, 'lineItemServChargeAmt'))}
                </TableCell>
                <TableCell sx={{ ...amountSx, backgroundColor: '#eceff1', fontWeight: 700 }}>
                  {formatAmount(sumArticles(allArticles, 'lineItemDiscountAmt'))}
                </TableCell>
                <TableCell sx={{ ...amountSx, backgroundColor: '#eceff1', fontWeight: 700 }}>
                  {formatAmount(sumArticles(allArticles, 'taxAmount'))}
                </TableCell>
                <TableCell sx={{ ...amountSx, backgroundColor: '#eceff1', fontWeight: 700 }}>
                  {formatAmount(allVouchers.reduce((acc: number, voucher: any) => acc + toNumber(voucher?.grandTotal), 0))}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </div>
  )
}
