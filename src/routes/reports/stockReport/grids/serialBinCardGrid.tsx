import * as React from 'react'
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Collapse from '@mui/material/Collapse';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import { Box, Drawer, IconButton, TextField, InputAdornment } from '@mui/material'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import { DrawerHeader } from '../../../root';
import { useSearchParams } from 'react-router-dom';
import { FadingBalls } from 'react-cssfx-loading';
import DocumentPreview3 from '../../../../components/V/preview/documentPreview3';
import { StyledTableCell, StyledTableRow } from '../../../v/documentPrepareForm';
function Row(props: any) {
  const [previewOpen, setPreviewOpen] = React.useState(false)
  const handlePreviewClose = () => {
    setPreviewOpen(false);
  };
  const [selectedRow, setSelectedRow] = React.useState<{
    documentName: string,
    documentCode: string,
    documentDef: string | number
  }>()
  const handleRowClick = (e: React.MouseEvent<HTMLTableRowElement>, documentInfo: typeof selectedRow) => {
    if (e.detail === 1) {
      return
    }
    setSelectedRow(documentInfo)
    setPreviewOpen(true)
    addSearchParam('detailOpen', `${true}`)
    addSearchParam('selectedDocument', `${documentInfo?.documentCode}`)
  }

  const { row, documentData, store, serialNumber, serialBalance } = props;
  const [open, setOpen] = React.useState('')
  const handleOpen = (item: string) => {
    setOpen(item)
  }

  // let previousBalance = documentData?.previous_balacne?.quantity?documentData?.previous_balacne?.quantity:0
  let previousBalance = 0
  let creditedAmnts: any = []
  let debitedAmnts: any = []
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
  return (
    <React.Fragment>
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
        <TableCell>{serialNumber || '-'}</TableCell>
        <TableCell>{serialBalance || '-'}</TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
          <Collapse in={open === row?.code} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 1 }}>
              <Table size="small" aria-label="purchases">
                <TableHead>
                  <TableRow>
                    <TableCell>Document Code</TableCell>
                    <TableCell>Document Ext</TableCell>
                    <TableCell >Consignee</TableCell>
                    <TableCell >Document Name</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Serial Number</TableCell>
                    <TableCell>Unit Amount</TableCell>
                    <TableCell >Debit Quantity</TableCell>
                    <TableCell >Credit Quantity</TableCell>
                    <TableCell >Balance</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <StyledTableRow sx={{ background: '#EAECEE' }}>
                    <StyledTableCell>-</StyledTableCell>
                    <StyledTableCell>-</StyledTableCell>
                    <StyledTableCell>-</StyledTableCell>
                    <StyledTableCell>Beginning</StyledTableCell>
                    <StyledTableCell>{
                      documentData?.previous_balacne?.PeriodEnd ? new Date(documentData?.previous_balacne?.PeriodEnd).toLocaleDateString() : '-'
                    }</StyledTableCell>
                    <StyledTableCell>{
                      documentData?.previous_balacne?.serialNumber ?? '-'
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
                    documentData?.serialData?.map((data: any) => {
                      let modifiedData: any = {}
                      if (Boolean(data?.destination) && (data?.destination === store)) {
                        modifiedData = { ...data, balance: data?.quantity + previousBalance }
                        debitedAmnts.push(modifiedData?.quantity)
                      }
                      if (Boolean(data?.source) && (data.source === store)) {
                        modifiedData = { ...data, balance: previousBalance - data?.quantity }
                        creditedAmnts.push(modifiedData?.quantity)
                      }

                      previousBalance = modifiedData.balance
                      balance = modifiedData?.balance
                      return (
                        <TableRow
                          key={modifiedData.code}
                          onClick={(e) => handleRowClick(e, { documentName: modifiedData?.VoucherDefName as string, documentCode: modifiedData?.code as string, documentDef: modifiedData?.voucherDefinition as string | number })}
                        >
                          <TableCell>
                            {modifiedData?.code}
                          </TableCell>
                          <TableCell>
                            {modifiedData?.number}
                          </TableCell>
                          <TableCell>
                            {
                              (modifiedData?.consigneeName && modifiedData?.consigneeName?.toUpperCase() !== 'NULL') ? modifiedData.consigneeName : "-"
                            }
                          </TableCell>
                          <TableCell>
                            {modifiedData?.VoucherDefName}
                          </TableCell>
                          <TableCell>
                            {new Date(modifiedData?.IssuedDate).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            {modifiedData?.serialNumber}
                          </TableCell>
                          <TableCell>
                            {modifiedData?.unitAmt}
                          </TableCell>

                          <TableCell>
                            {
                              modifiedData['destination'] === store ? modifiedData?.quantity : '-'
                            }
                          </TableCell>
                          <TableCell>
                            {
                              modifiedData['source'] === store ? modifiedData?.quantity : '-'
                            }
                          </TableCell>
                          <TableCell>
                            {
                              modifiedData?.balance
                            }
                          </TableCell>
                        </TableRow>
                      )
                    })
                  }
                  <TableRow>
                    <TableCell />
                    <TableCell />
                    <TableCell />
                    <TableCell />
                    <TableCell />
                    <TableCell />
                    <TableCell>
                      {
                        documentData?.serialData?.reduce((acc: number, cv: any) => acc + cv?.unitAmt, 0)
                      }
                    </TableCell>
                    <TableCell style={{ fontWeight: 'bolder' }}>
                      {debitedAmnts?.reduce((acc: number, cv: any) => acc + cv, 0) + documentData?.previous_balacne?.quantity || 0}
                    </TableCell>
                    <TableCell style={{ fontWeight: 'bolder' }}>
                      {creditedAmnts?.reduce((acc: number, cv: any) => acc + cv, 0)}
                    </TableCell>
                    <TableCell style={{ fontWeight: 'bolder' }}>
                      {
                        balance
                      }
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </React.Fragment>
  );
}
export default function SerialBinCardGrid({ data, loading, selectedStore }: { data: any, loading: boolean, selectedStore: string }) {
  const [searchQuery, setSearchQuery] = React.useState('')

  const filteredData = React.useMemo(() => {
    if (!data) return [];
    const query = searchQuery.trim().toLowerCase();
    if (!query) return data;

    return data.filter((reportData: any) => {
      // 1. Check main serial number
      const mainSerial = reportData?.serialNumber;
      if (mainSerial != null && String(mainSerial).toLowerCase().includes(query)) {
        return true;
      }

      // 2. Check previous balance serial number
      const prevSerial = reportData?.previous_balacne?.serialNumber;
      if (prevSerial != null && String(prevSerial).toLowerCase().includes(query)) {
        return true;
      }

      // 3. Check serial numbers in movements / serialData
      const serialData = reportData?.serialData;
      if (Array.isArray(serialData)) {
        for (let i = 0; i < serialData.length; i++) {
          const itemSerial = serialData[i]?.serialNumber;
          if (itemSerial != null && String(itemSerial).toLowerCase().includes(query)) {
            return true;
          }
        }
      }

      return false;
    });
  }, [data, searchQuery]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, height: '100%' }}>
      {!loading && (
        <TextField
          size="small"
          variant="outlined"
          placeholder="Search by serial number..."
          label="Search Serial Number"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ maxWidth: 350, alignSelf: 'flex-end', background: 'white' }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: searchQuery ? (
              <InputAdornment position="end">
                <IconButton
                  aria-label="clear search"
                  onClick={() => setSearchQuery('')}
                  edge="end"
                  size="small"
                >
                  <ClearIcon />
                </IconButton>
              </InputAdornment>
            ) : null
          }}
        />
      )}

      {
        loading ?
          (
            < Box sx={{ alignSelf: 'center', mt: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <FadingBalls color='black' />
            </Box>
          ) :
          (
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell />
                    <TableCell>Code</TableCell>
                    <TableCell>Name</TableCell>
                    <TableCell >UOM</TableCell>
                    <TableCell >Serial Number</TableCell>
                    <TableCell >Balance</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {
                    filteredData?.map((reportData: any, index: number) => (
                      <Row
                        key={reportData?.article?.code ? `${reportData.article.code}-${index}` : index}
                        documentData={reportData}
                        row={reportData?.article}
                        store={selectedStore}
                        serialNumber={reportData?.serialNumber}
                        serialBalance={reportData?.balance}
                      />
                    ))
                  }
                </TableBody>
              </Table>
            </TableContainer>
          )
      }
    </Box>
  )
}