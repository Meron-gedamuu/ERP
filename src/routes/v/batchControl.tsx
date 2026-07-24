import { Button, Stack, IconButton, Typography, Box, Divider, TableRow, Checkbox, TextField, InputAdornment } from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import DoDisturbOnOutlinedIcon from '@mui/icons-material/DoDisturbOnOutlined';
import AddIcon from '@mui/icons-material/Add';
import { BatchRow, StyledTableCell, StyledTableRow, TableTextField } from './documentPrepareForm';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import { DatePicker } from '@mui/x-date-pickers';
import { serialDefValues } from '../../Utils/itemConstants';
import dayjs from 'dayjs';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { useEffect, useState } from 'react';
import getBalanceBySerialSum from '../../api/report/stock report/getBalanceBySerialSum';
import { useQuery } from '@tanstack/react-query';
import { randomId } from '@mui/x-data-grid-generator';
import { ROW } from './documentPrepareForm';
import toast from 'react-hot-toast';
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}
interface BatchControlProps {
  handleClose: () => void;
  lineItemRowId: string;
  itemCode: string;
  itemName: string;
  lifeSpanData: any;
  handleAddSerialInfo: (item: any) => void;
  batchRows: {
    lineItemRowId: string;
    serialDefData: BatchRow[];
  }[];
  handleBatchRowChange: (lineitemRowId: string, batchRowId: string, name: string, value: string) => void;
  handleAddBatchRow?: (lineitemRowId: string) => void;
  handleRemoveBatchRow?: (lineitemRowId: string, batchRowId: string) => void;
  serialInputMode: string;
  store: string | undefined;
  lineItems: ROW[];
  allowMultipleSelection?: boolean;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`batch-tabpanel-${index}`}
      aria-labelledby={`batch-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 2 }}>
          {children}
        </Box>
      )}
    </div>
  );
}
function a11yProps(index: number) {
  return {
    id: `batch-tab-${index}`,
    'aria-controls': `batch-tabpanel-${index}`,
  };
}

export default function BatchControl(props: BatchControlProps) {
  const {
    handleClose,
    lineItemRowId,
    itemCode,
    itemName,
    handleAddSerialInfo,
    batchRows,
    handleBatchRowChange,
    handleAddBatchRow,
    handleRemoveBatchRow,
    serialInputMode,
    store,
    lineItems,
    lifeSpanData,
    allowMultipleSelection
  } = props;
  const rowsCopy = [...batchRows]
  const rows = rowsCopy?.find((copy) => copy.lineItemRowId === lineItemRowId)
  const [activeTab, setActiveTab] = useState(serialInputMode === 'NewInsert' ? 0 : 1)
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  }
  const [selectedSerial, setSelectedSerial] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const { data: serialList } = useQuery({
    queryKey: ['get_serial_list', store],
    queryFn: () => getBalanceBySerialSum(store as string, itemCode),
    enabled: serialInputMode === 'Selection'
  })
  const filteredSerialList = serialList?.filter((data: any) =>
    data?.serialNumber?.toString().toLowerCase().includes(searchQuery.toLowerCase())
  )
  const handleSerialSelection = (item: any) => {
    const existingLineitemSerialDetails = lineItems.flatMap((lineitem) => lineitem?.serialData)
    const existingLineitemSerialNumbers = existingLineitemSerialDetails.map((serialData) => serialData?.serialNumber)
    if (allowMultipleSelection) {
      const lineitemQty = lineItems?.find((lineitem) => lineitem.id === lineItemRowId)?.Qty
      if ((selectedSerial?.length + 1) > Number(lineitemQty)) {
        toast.error('Serial quantity exceeds line item quantity')
        return
      }
      if (existingLineitemSerialNumbers?.includes(item?.serialNumber)) {
        toast.error('Serial number already exists in another line item')
        return
      }

      setSelectedSerial((prev) => [...prev, item])
    }
    else {
      setSelectedSerial([item])
    }
  }
  const removeFromSelected = (serialNumber: string) => {
    const itemIndex = selectedSerial.findIndex((selected: any) => selected?.serialNumber === serialNumber)
    let currentStateCopy = [...selectedSerial]
    currentStateCopy.splice(itemIndex, 1)
    setSelectedSerial(currentStateCopy)
  }
  const checkIfSerialIsSelected = (serialNumber: string) => {
    const isSelected = selectedSerial?.findIndex((item: any) => item?.serialNumber === serialNumber)
    return isSelected !== -1
  }
  const rowSerialData = lineItems?.find((lineitem) => lineitem.id === lineItemRowId)?.serialData
  useEffect(() => {
    if (Array.isArray(rowSerialData) && rowSerialData?.length > 0) {
      const selectedSerialNumbers = rowSerialData?.map((serialData: any) => serialData?.serialNumber)
      const selectedSerials = serialList?.filter((serialList: any) => selectedSerialNumbers?.includes(serialList?.serialNumber))
      if (Array.isArray(selectedSerials) && selectedSerials?.length > 0) {
        setSelectedSerial(selectedSerials)
      }
    }
  }, [lineItems, serialList])
  return (
    <Box sx={{ overflowY: 'auto', height: '100%' }}>
      <Stack spacing={1} sx={{ p: 1, }}>
        <Box
          sx={
            {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }
          }
        >
          <Typography>
            Batch Control - {`${itemName} [${itemCode}]`}
          </Typography>
          <IconButton onClick={handleClose}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider />
        {/* tabs */}
        <Box sx={{}}>
          <Tabs value={activeTab} onChange={handleChange} aria-label="basic tabs example">
            <Tab disabled={serialInputMode === 'Selection'} label="Insertion" {...a11yProps(0)} />
            <Tab disabled={serialInputMode === 'NewInsert'} label="Selection" {...a11yProps(1)} />

          </Tabs>
        </Box>
        <CustomTabPanel value={activeTab} index={0}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography variant="body2" color="text.secondary">
              Enter serial number details below.
            </Typography>
            <Button
              size="small"
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleAddBatchRow?.(lineItemRowId)}
              sx={{ borderRadius: 1.5, textTransform: 'none' }}
            >
              Add Row
            </Button>
          </Box>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <StyledTableRow>
                  <StyledTableCell
                  // sx={{width:'40%'}}
                  >
                    Serial Definition
                  </StyledTableCell>
                  <StyledTableCell
                  // sx={{width:'20%'}}
                  >
                    Serial Number
                  </StyledTableCell>
                  <StyledTableCell
                  // sx={{width:'15%'}}
                  >
                    Remark
                  </StyledTableCell>
                  <StyledTableCell
                  >
                    Production Date
                  </StyledTableCell>
                  <StyledTableCell>
                    Expiration Date
                  </StyledTableCell>
                  <StyledTableCell />
                </StyledTableRow>
              </TableHead>
              <TableBody>
                {
                  rows?.serialDefData?.map((row) => (
                    <StyledTableRow key={row?.id}>
                      <StyledTableCell>
                        <TableTextField
                          InputProps={{ readOnly: true }}
                          defaultValue={serialDefValues?.find((serialDef) => serialDef.value === row?.description)?.label}
                        />
                      </StyledTableCell>
                      <StyledTableCell >
                        <TableTextField
                          name={`serialNumber`}
                          onChange={(e) => {
                            handleBatchRowChange(lineItemRowId, row.id, 'serialNumber', e.target.value)
                          }}
                          value={row?.serialNumber}

                        />
                      </StyledTableCell>
                      <StyledTableCell >

                        <TableTextField
                          name={`remark`}
                          onChange={(e) => {
                            handleBatchRowChange(lineItemRowId, row.id, 'remark', e.target.value)
                          }}
                          value={row?.remark}

                        />

                      </StyledTableCell>
                      <StyledTableCell>
                        {
                          row?.description === 'LKUP000000718' && (
                            <DatePicker
                              value={row?.productionDate ? dayjs(row?.productionDate) : row?.productionDate}
                              onChange={(newValue) => handleBatchRowChange(lineItemRowId, row?.id, 'productionDate', dayjs(newValue)?.format('YYYY-MM-DD'))}
                              slots={{
                                textField: TableTextField,
                              }}
                              slotProps={{
                                openPickerIcon: { fontSize: 'small' },
                                openPickerButton: { size: 'small' },
                                textField: { name: 'productionDate' }
                              }}
                            />
                          )
                        }
                      </StyledTableCell>
                      <StyledTableCell >
                        {
                          row?.description === 'LKUP000000718' && (
                            <DatePicker
                              value={row?.expairyDate ? dayjs(row?.expairyDate) : row?.expairyDate}
                              onChange={(newValue) => handleBatchRowChange(lineItemRowId, row?.id, 'expairyDate', dayjs(newValue)?.format('YYYY-MM-DD'))}
                              slots={{
                                textField: TableTextField,
                              }}
                              slotProps={{
                                openPickerIcon: { fontSize: 'small' },
                                openPickerButton: { size: 'small' },
                                textField: { name: 'expairyDate' }
                              }}
                            />
                          )
                        }
                      </StyledTableCell>
                      <TableCell>

                        <IconButton
                          onClick={() => handleRemoveBatchRow?.(lineItemRowId, row.id)}
                        >
                          <DoDisturbOnOutlinedIcon sx={{ fontSize: '1rem' }} color="error" fontSize="small" />
                        </IconButton>
                        {/* </Tooltip> */}
                      </TableCell>
                    </StyledTableRow>
                  ))
                }
              </TableBody>
            </Table>
          </TableContainer>
        </CustomTabPanel>
        <CustomTabPanel value={activeTab} index={1}>
          <TextField
            size="small"
            placeholder="Search serial number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" sx={{ color: 'action.active' }} />
                </InputAdornment>
              ),
              endAdornment: searchQuery ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => setSearchQuery('')}
                    edge="end"
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null
            }}
          />
          <TableContainer sx={{ height: 240 }}>
            <Table size='small'>
              <TableHead>
                <TableCell>
                  Serial Number
                </TableCell>
                <TableCell>
                  Balance
                </TableCell>
                <TableCell>
                  Serial Description
                </TableCell>
                <TableCell>
                  Production Date
                </TableCell>
                <TableCell>
                  Expiration Date
                </TableCell>
                <TableCell />
              </TableHead>
              <TableBody>
                {
                  filteredSerialList?.map((data: any) => (
                    <TableRow
                      key={data?.serialNumber}
                      hover
                      sx={{ cursor: data?.quantity > 0 ? 'pointer' : 'default' }}
                      onClick={() => {
                        if (data?.quantity <= 0) return;
                        if (checkIfSerialIsSelected(data?.serialNumber)) {
                          removeFromSelected(data?.serialNumber)
                          return;
                        }
                        handleSerialSelection(data)
                      }}
                    >
                      <TableCell>
                        {data?.serialNumber}
                      </TableCell>
                      <TableCell>
                        {data?.quantity}
                      </TableCell>
                      <TableCell>
                        {serialDefValues.find((value) => value?.value === data?.serialDefDes)?.label || data?.serialDefDes}
                      </TableCell>
                      <TableCell>
                        {
                          dayjs(data?.prodDate).isValid() ? dayjs(data?.prodDate).format('DD-MM-YYYY') : '-'
                        }
                      </TableCell>
                      <TableCell>
                        {
                          dayjs(data?.expiryDate).isValid() ? dayjs(data?.expiryDate).format('DD-MM-YYYY') : '-'
                        }
                      </TableCell>
                      <TableCell>
                        <Checkbox
                          disabled={data?.quantity <= 0}
                          checked={checkIfSerialIsSelected(data?.serialNumber)}
                          size='small'
                        />
                      </TableCell>
                    </TableRow>
                  ))
                }
              </TableBody>
            </Table>
          </TableContainer>
        </CustomTabPanel>
      </Stack>
      <Stack direction={'row'} alignItems={'center'} spacing={1} sx={{ position: 'absolute', bottom: 16, right: 16 }}>
        <Button
          size='small'
          onClick={() => {
            const finalData = serialInputMode === 'NewInsert' ?
              [...batchRows]?.find((batchRow) => batchRow.lineItemRowId === lineItemRowId) :
              {
                lineItemRowId,
                serialDefData: selectedSerial?.map((selected: any) => ({
                  id: randomId(),
                  serialDefCode: selected?.serialDefinition,
                  serialNumber: selected?.serialNumber,
                  remark: '',
                  selectedBatchBalance: selected?.quantity
                }))
              }
            handleAddSerialInfo(finalData)
            handleClose();
          }}
        >
          Add
        </Button>
        <Button
          color='inherit'
          size='small'
          onClick={handleClose}
        >
          Cancel
        </Button>
      </Stack>
    </Box>
  )
}