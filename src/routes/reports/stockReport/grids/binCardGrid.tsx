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
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)
function Row(props: any) {
  const { row, documentData, store, expanded, totalInfo } = props;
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
        <TableCell>{row.uom}</TableCell>
        <TableCell>{totalInfo?.debit_quantity}</TableCell>
        <TableCell>{totalInfo?.credit_quantity}</TableCell>
        <TableCell>{totalInfo?.balance}</TableCell>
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
                      {documentData?.previous_balacne?.quantity ? documentData?.previous_balacne?.quantity : '-'}
                    </StyledTableCell>
                    <StyledTableCell>-</StyledTableCell>
                    <StyledTableCell>
                      {documentData?.previous_balacne?.quantity ? documentData?.previous_balacne?.quantity : 0}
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
                              modifiedData['destination'] === store ? modifiedData?.quantity : '-'
                            }
                          </StyledTableCell>
                          <StyledTableCell>
                            {
                              modifiedData['source'] === store ? modifiedData?.quantity : '-'
                            }
                          </StyledTableCell>
                          <StyledTableCell>
                            {
                              modifiedData?.balance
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
                      {debitedAmnts?.reduce((acc: number, cv: any) => acc + cv, 0) + documentData?.previous_balacne?.quantity}
                    </StyledTableCell>
                    <StyledTableCell style={{ fontWeight: 'bolder' }}>
                      {creditedAmnts?.reduce((acc: number, cv: any) => acc + cv, 0)}
                    </StyledTableCell>
                    <StyledTableCell style={{ fontWeight: 'bolder' }}>
                      {
                        balance
                      }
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
                    <TableCell >UOM</TableCell>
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
                          // open={open}
                          // handleOpen={handleOpen}
                          store={selectedStore}
                          documentData={reportData}
                          row={reportData?.article}
                          expanded={defaultExpanded}
                          totalInfo={reportData?.total_quantity}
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