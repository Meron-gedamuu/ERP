import * as React from 'react'
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Collapse from '@mui/material/Collapse';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import { Box, Drawer, IconButton, TableCell } from '@mui/material'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { DrawerHeader } from '../../../root';
import { useSearchParams } from 'react-router-dom';
import { FadingBalls } from 'react-cssfx-loading';
import Fab from '@mui/material/Fab';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import useScrollEnd from '../../../../Utils/hooks/useScrollEnd';
import { StyledTableRow, StyledTableCell } from '../../../v/documentPrepareForm';
import DocumentPreview3 from '../../../../components/V/preview/documentPreview3';
import { formatNumber } from '../../../../Utils/formatNumber';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)
interface IRowProps {
  documentData: any;
  store: string;
  expanded: string;
}
function formatUomQuantity(
  uomQuantity: any[] | undefined,
  fallbackQuantity: any,
  defaultUomDescription?: string,
  field: 'quantity' | 'debit_quantity' | 'credit_quantity' | 'balance' = 'quantity',
  emptyFallback: string | number = 0
) {
  if (Array.isArray(uomQuantity) && uomQuantity.length > 0) {
    const filtered = uomQuantity.filter(
      (uomQ: any) => uomQ?.[field] !== undefined && uomQ?.[field] !== null && Number(uomQ?.[field]) !== 0
    );
    if (filtered.length > 0) {
      return filtered
        .map((uomQ: any) => `${formatNumber(Number(uomQ?.[field]))} ${uomQ?.uomDescription?.toLowerCase() || ''}`.trim())
        .join(' , ');
    }
  }
  if (fallbackQuantity !== undefined && fallbackQuantity !== null && Number(fallbackQuantity) !== 0) {
    return `${formatNumber(Number(fallbackQuantity))} ${defaultUomDescription?.toLowerCase() || ''}`.trim();
  }
  return emptyFallback;
}

function formatBalanceWithConversions(
  balanceValue: any,
  conversionDefinition: any[] | undefined,
  defaultUomDescription?: string,
  emptyFallback: string | number = 0
) {
  const numBalance = Number(balanceValue);
  if (balanceValue === undefined || balanceValue === null || Number.isNaN(numBalance) || numBalance === 0) {
    return emptyFallback;
  }

  const baseDesc = (
    conversionDefinition?.[0]?.defaultUomDescription ||
    defaultUomDescription ||
    ''
  ).toLowerCase();

  if (Array.isArray(conversionDefinition) && conversionDefinition.length > 0) {
    const rules = conversionDefinition
      .map((c: any) => ({
        fromUOM: c?.fromUOM || c?.fromUom,
        toUOM: c?.toUOM || c?.toUom,
        factor: Number(c?.toQty || 0) / Number(c?.fromQty || 1),
        description: c?.description || '',
      }))
      .filter((r) => Boolean(r.fromUOM) && Boolean(r.toUOM) && !Number.isNaN(r.factor) && r.factor > 0);

    if (rules.length > 0) {
      const resolveFactor = (uomCode: string, visited = new Set<string>()): number => {
        if (!uomCode || visited.has(uomCode)) return 1;
        visited.add(uomCode);
        const rule = rules.find((r) => r.fromUOM === uomCode);
        if (!rule) return 1;
        return rule.factor * resolveFactor(rule.toUOM, visited);
      };

      const uomMap = new Map<string, { description: string; factor: number }>();
      for (const rule of rules) {
        const totalFactor = resolveFactor(rule.fromUOM);
        if (totalFactor > 1 && !uomMap.has(rule.fromUOM)) {
          uomMap.set(rule.fromUOM, {
            description: rule.description,
            factor: totalFactor,
          });
        }
      }

      const sortedUoms = Array.from(uomMap.values()).sort((a, b) => b.factor - a.factor);

      if (sortedUoms.length > 0) {
        let remaining = numBalance;
        const parts: string[] = [];

        for (const uom of sortedUoms) {
          const countInUom = Math.trunc(remaining / uom.factor);
          remaining = remaining % uom.factor;
          if (countInUom !== 0) {
            parts.push(`${formatNumber(countInUom)} ${uom.description.toLowerCase()}`.trim());
          }
        }

        const finalRem = Number(remaining.toFixed(4));
        if (finalRem !== 0) {
          parts.push(`${formatNumber(finalRem)} ${baseDesc}`.trim());
        }

        if (parts.length > 0) {
          return parts.join(' , ');
        }
      }
    }
  }

  return `${formatNumber(numBalance)} ${baseDesc}`.trim();
}
function Row({ documentData, store, expanded }: IRowProps) {
  const row = documentData?.article;
  const totalInfo = documentData?.total_quantity;
  const [previewOpen, setPreviewOpen] = React.useState(false)
  const hasReachedBottom = useScrollEnd(100)
  const handlePreviewClose = () => {
    setPreviewOpen(false);
  };
  const [selectedRow, setSelectedRow] = React.useState<{
    documentName: string,
    documentCode: string,
    documentDef: string | number,
    binCardItem?: string
  }>()
  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement>, documentInfo: typeof selectedRow) => {
    console.log("what's goning on here", documentInfo)
    if (e.detail === 1) {
      // setSelectedRow(rowId)
      return
    }
    setSelectedRow(documentInfo)
    setPreviewOpen(true)
    addSearchParam('detailOpen', `${true}`)
    addSearchParam('type', 'L')
    addSearchParam('selectedDocument', `${documentInfo?.documentCode}`)
    if (documentInfo?.binCardItem) {
      addSearchParam('binCardItem', documentInfo?.binCardItem)
    }
  }
  const [open, setOpen] = React.useState(expanded)
  const handleOpen = (item: string) => {
    setOpen(item)
  }
  let previousBalance = documentData?.previous_balacne?.quantity ? documentData?.previous_balacne?.quantity : 0
  const creditedAmnts: any = []
  const debitedAmnts: any = []
  let balance = previousBalance || 0
  const [searchParams, setSearchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const addSearchParam = (name: string, value: string) => {
    params.set(name, value);
    setSearchParams(params);
  };
  const removePrams = (name: string,) => {
    params.delete(name);
    setSearchParams(params);
  };
  const handleArrowUpClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  return (
    <React.Fragment>
      {

        <Drawer
          anchor="right"
          open={previewOpen}
          onClose={handlePreviewClose}
        >
          <DrawerHeader />
          <DocumentPreview3
            handlePreviewClose={() => {
              handlePreviewClose();
              removePrams('detailOpen')
              removePrams('selectedDocument')
              removePrams('binCardItem')
            }}
            providedDocumentDef={selectedRow?.documentDef as string}
            origin='binCard'
            type='L'
          />
        </Drawer>
      }
      <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
        <TableCell>
          <IconButton
            aria-label="expand row"
            size="small"
            onClick={() => handleOpen(open === '' ? row?.code : '')}
          >
            {open === row?.code ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell component="th" scope="row">
          {row.code}
        </TableCell>
        <TableCell>{row.name}</TableCell>
        {/* <TableCell>{row.uom}</TableCell> */}
        <TableCell>{formatUomQuantity(totalInfo?.uomQuantity, totalInfo?.debit_quantity, totalInfo?.defaultUomDescription, 'debit_quantity', 0)}</TableCell>
        <TableCell>{formatUomQuantity(totalInfo?.uomQuantity, totalInfo?.credit_quantity, totalInfo?.defaultUomDescription, 'credit_quantity', 0)}</TableCell>
        <TableCell>{formatUomQuantity(totalInfo?.uomQuantity, totalInfo?.balance, totalInfo?.defaultUomDescription, 'balance', 0)}</TableCell>
      </TableRow>
      <StyledTableRow>
        <StyledTableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={7}>
          <Collapse in={open === row?.code} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 1, display: 'flex', flexDirection: 'column' }}>
              <Table size="small" aria-label="transaction-table">
                <TableHead>
                  <StyledTableRow>
                    <StyledTableCell>Document Code</StyledTableCell>
                    <StyledTableCell>Document Ext</StyledTableCell>
                    <StyledTableCell >Consignee</StyledTableCell>
                    <StyledTableCell >Document Name</StyledTableCell>
                    <StyledTableCell>Date</StyledTableCell>
                    <StyledTableCell>Unit Amount</StyledTableCell>
                    <StyledTableCell >Qty In</StyledTableCell>
                    <StyledTableCell >Qty Out</StyledTableCell>
                    <StyledTableCell >Balance</StyledTableCell>
                  </StyledTableRow>
                </TableHead>
                <TableBody>
                  <StyledTableRow sx={{ background: '#EAECEE' }}>
                    <StyledTableCell>-</StyledTableCell>
                    <StyledTableCell>-</StyledTableCell>
                    <StyledTableCell>-</StyledTableCell>
                    <StyledTableCell>
                      {
                        documentData?.previous_balacne?.typeDescription
                      }
                    </StyledTableCell>
                    <StyledTableCell>{
                      documentData?.previous_balacne?.PeriodEnd ? new Date(documentData?.previous_balacne?.PeriodEnd).toLocaleDateString() : '-'
                    }</StyledTableCell>
                    <StyledTableCell>-</StyledTableCell>
                    <StyledTableCell>
                      {formatUomQuantity(
                        documentData?.previous_balacne?.uomQuantity,
                        documentData?.previous_balacne?.quantity,
                        documentData?.previous_balacne?.defaultUomDescription,
                        'quantity',
                        '-'
                      )}
                    </StyledTableCell>
                    <StyledTableCell>-</StyledTableCell>
                    <StyledTableCell>
                      {formatBalanceWithConversions(
                        documentData?.previous_balacne?.quantity,
                        row?.conversionDefinition,
                        documentData?.previous_balacne?.defaultUomDescription || row?.defaultUomDescription || row?.uom,
                        0
                      )}
                    </StyledTableCell>
                  </StyledTableRow>
                  {
                    documentData?.transaction?.map((data: any) => {
                      let modifiedData: any = {}
                      if (data?.destination && data?.destination === store) {
                        modifiedData = { ...data, balance: data?.quantity + previousBalance }
                        debitedAmnts.push(modifiedData?.quantity)
                      }
                      if (data?.source && data.source === store) {
                        modifiedData = { ...data, balance: previousBalance - data?.quantity }
                        creditedAmnts.push(modifiedData?.quantity)
                      }
                      previousBalance = modifiedData.balance
                      balance = modifiedData?.balance
                      return (
                        <StyledTableRow
                          key={modifiedData.code}
                          onClick={
                            (e) => handleRowClick(
                              e,
                              {
                                documentName: modifiedData?.VoucherDefName as string,
                                documentCode: modifiedData?.code as string,
                                documentDef: modifiedData?.VoucherDefCode as string | number,
                                binCardItem: modifiedData?.article
                              }
                            )
                          }
                        >
                          <StyledTableCell>
                            {modifiedData?.code}
                          </StyledTableCell>
                          <StyledTableCell>
                            {modifiedData?.number}
                          </StyledTableCell>
                          <StyledTableCell>
                            {
                              (modifiedData?.consigneeName && modifiedData?.consigneeName?.toUpperCase() !== 'NULL') ? modifiedData.consigneeName : "-"
                            }
                          </StyledTableCell>
                          <StyledTableCell>
                            {modifiedData?.VoucherDefName}
                          </StyledTableCell>
                          <StyledTableCell>
                            {dayjs(modifiedData?.IssuedDate).utc().format('DD/MM/YYYY HH:mm')}
                          </StyledTableCell>
                          <StyledTableCell>
                            {modifiedData?.unitAmt}
                          </StyledTableCell>
                          <StyledTableCell>
                            {
                              modifiedData['destination'] === store
                                ? formatUomQuantity(
                                  modifiedData?.uomQuantity,
                                  modifiedData?.quantity,
                                  modifiedData?.defaultUomDescription,
                                  'quantity',
                                  '-'
                                )
                                : '-'
                            }
                          </StyledTableCell>
                          <StyledTableCell>
                            {
                              modifiedData['source'] === store
                                ? formatUomQuantity(
                                  modifiedData?.uomQuantity,
                                  modifiedData?.quantity,
                                  modifiedData?.defaultUomDescription,
                                  'quantity',
                                  '-'
                                )
                                : '-'
                            }
                          </StyledTableCell>
                          <StyledTableCell>
                            {
                              formatBalanceWithConversions(
                                modifiedData?.balance,
                                row?.conversionDefinition,
                                modifiedData?.defaultUomDescription || row?.defaultUomDescription || row?.uom,
                                0
                              )
                            }
                          </StyledTableCell>
                        </StyledTableRow>
                      )
                    })
                  }
                  <StyledTableRow>
                    <StyledTableCell />
                    <StyledTableCell />
                    <StyledTableCell />
                    <StyledTableCell />
                    <StyledTableCell />
                    <StyledTableCell />
                    <StyledTableCell style={{ fontWeight: 'bolder' }}>
                      {formatUomQuantity(totalInfo?.uomQuantity, totalInfo?.debit_quantity, totalInfo?.defaultUomDescription, 'debit_quantity', 0)}
                    </StyledTableCell>
                    <StyledTableCell style={{ fontWeight: 'bolder' }}>
                      {formatUomQuantity(totalInfo?.uomQuantity, totalInfo?.credit_quantity, totalInfo?.defaultUomDescription, 'credit_quantity', 0)}
                    </StyledTableCell>
                    <StyledTableCell style={{ fontWeight: 'bolder' }}>
                      {formatUomQuantity(totalInfo?.uomQuantity, totalInfo?.balance, totalInfo?.defaultUomDescription, 'balance', 0)}
                    </StyledTableCell>
                  </StyledTableRow>
                </TableBody>
              </Table>
              {
                hasReachedBottom && (
                  <Box
                    sx={{
                      alignSelf: 'flex-end'
                    }}
                  >
                    <Fab
                      color="primary"
                      aria-label="add"
                      size="small"
                      onClick={handleArrowUpClick}
                    >
                      <ArrowUpwardIcon />
                    </Fab>
                  </Box>
                )
              }
            </Box>
          </Collapse>
        </StyledTableCell>
      </StyledTableRow>
    </React.Fragment>
  );
}
export default function BCGrid({ data, loading, selectedStore, defaultExpanded }: { data: any, loading: boolean, selectedStore: string, defaultExpanded: string }) {
  return (
    <>
      {
        loading ?
          (
            < Box sx={{ alignSelf: 'center', mt: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {/* <CircularProgress/>
              <span style={{marginTop:'4px'}}>Loading Report...</span> */}
              <FadingBalls color='black' />
            </Box>
          ) :
          (
            <TableContainer
              component={Paper}
              sx={{
                height: '100%'
              }}
            >
              <Table size='small'>
                <TableHead>
                  <TableRow>
                    <TableCell />
                    <TableCell>Code</TableCell>
                    <TableCell>Name</TableCell>
                    {/* <TableCell >UOM</TableCell> */}
                    <TableCell >Qty In</TableCell>
                    <TableCell >Qty Out</TableCell>
                    <TableCell >Balance</TableCell>
                  </TableRow>

                </TableHead>
                <TableBody>
                  {
                    data?.map((reportData: any) => (
                      <>

                        <Row
                          store={selectedStore}
                          documentData={reportData}
                          expanded={defaultExpanded}
                        />
                      </>
                    ))
                  }
                </TableBody>
              </Table>
            </TableContainer>
          )
      }
    </>
  )
}