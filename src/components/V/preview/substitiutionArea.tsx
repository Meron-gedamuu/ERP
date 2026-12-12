import { Close, Code, KeyboardArrowDown, KeyboardArrowUp, } from "@mui/icons-material";
import { Button, Fade, Collapse, Divider, IconButton, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, Tooltip, Typography, Paper, CircularProgress, useTheme } from "@mui/material";
import Stack from "@mui/material/Stack";
import { groupByTaxId, PaymentRow, ROW, StyledTableCell, StyledTableRow, TableTextField, } from "../../../routes/v/documentPrepareForm";
import * as React from 'react'
import SubstitutingItemsTable from "./substitutingItemsTable";
import updateDocument from "../../../api/document/updateDocumentByCode";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import CustomAlert from "../../common/alert";
import { randomId } from "@mui/x-data-grid-generator";
import DoDisturbOnOutlined from "@mui/icons-material/DoDisturbOnOutlined";
import getLookups from "../../../api/common/getLookups";
import HighlightOffOutlined from "@mui/icons-material/HighlightOffOutlined";
import Add from "@mui/icons-material/Add";
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import useSmallScreen from "../../../Utils/hooks/useSmallScreen";
import { drawerWidth } from "../../../routes/root";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs, { Dayjs } from "dayjs";

// import {create} from 'zustand'
export interface SubsitutionRow extends ROW {
  code?: string,
  shippmentInfo?: {
    id: number,
    code: string,
    quantity: number,
    type: 'from' | 'to'
  }[]
}
export interface ComputedLineItem extends SubsitutionRow {
  replacement?: {
    replacedLineitem: string,
    quantity: string,
  },
  qtyToReplace?: string,
}
interface ISubstitutionArea {
  onClose: () => void,
  lineItems: ComputedLineItem[]
  valueType: string,
  valueIsTaxInclusive: boolean,
  enableUomConversion: boolean,
  enableFlexibleTax: boolean,
  enableLineitemExtenssion: boolean,
  valueRule: string,
  sourceStore: string,
  dId: string,
  stockBalanceViewOption: string,
  getDocumentDetails: () => any,
  documentCode: string,
  enablePaymentOption: boolean,
}
export default function SubstitutionArea(props: ISubstitutionArea) {
  const {
    onClose, lineItems: sourceLineItems, valueType, valueIsTaxInclusive, enableFlexibleTax,
    enableUomConversion, enableLineitemExtenssion, valueRule, dId,
    sourceStore, stockBalanceViewOption, getDocumentDetails, documentCode, enablePaymentOption
  }
    = props
  const theme = useTheme();
  const { mediumScreen } = useSmallScreen();
  const [computedLineItems, setComputedLineItems] = React.useState<ComputedLineItem[]>(sourceLineItems) // this holds lineitems after substitution
  console.log('computedLineItems', computedLineItems)
  const addToComputedLineitems = (lineitems: ComputedLineItem[]) => {
    // console.log('lineitems',lineitems)
    const lineitemIds = computedLineItems?.map((l) => l?.id)
    const filteredLineitems = lineitems.filter((lineitem) => !lineitemIds.includes(lineitem?.id))
    setComputedLineItems(computedLineItems.concat(filteredLineitems))
    // setComputedLineItems(computedLineItems.concat(lineitems))
  }
  const handleQtyChange = (lineitemCode: string, qtyToReplace: string) => {
    const lineitemDetail = computedLineItems?.find((cl) => cl?.code === lineitemCode)
    const lineitemIndex = computedLineItems?.findIndex((cl) => cl?.code === lineitemCode)
    if (lineitemDetail) {
      const copy = [...computedLineItems]
      copy.splice(lineitemIndex, 1, { ...lineitemDetail, qtyToReplace: qtyToReplace, Qty: String(Number(lineitemDetail.Qty) - Number(qtyToReplace)) })
      setComputedLineItems(copy)
    }
  }
  const [substitutionNotificationSnackBarOpen, setSubstitutionNotificationSnackbarOpen] = React.useState(false)
  const [substitutionNotificationSeverity, setSubstitutionNotficationSeverity] = React.useState<'error' | 'success' | undefined>()
  const handleSubstitutionNotificationSnackbarClose = () => {
    setSubstitutionNotificationSnackbarOpen(false)
  }
  const { data: paymentMethods, } = useQuery({
    queryKey: ['paymentMethods'],
    queryFn: () => getLookups('Payment Methods', 'CoMP000000188'),
    enabled: enablePaymentOption
  })
  const [paymentDate, setPaymentDate] = React.useState(dayjs())
  const [paymentRows, setPaymentRows] = React.useState<PaymentRow[]>([
    {
      id: randomId(),
      method: 'LKUP000000508',
      amount: '0',
      referenceNumber: '',
      remark: '',
      description: '',
    }
  ])
  const onlyOnePaymentRowLeft = paymentRows?.length === 1
  const handlePaymentRowRemove = (id: string) => {
    if (onlyOnePaymentRowLeft) {
      return;
    }
    setPaymentRows(paymentRows.filter((row: any) => row.id !== id))
  }
  const handlePaymentRowAdd = () => {
    setPaymentRows([...paymentRows, {
      id: randomId(),
      method: 'LKUP000000508',
      amount: '0',
      referenceNumber: '',
      remark: '',
      description: '',
    }])
    // setValue(null)
  }
  const handlePaymentRowChange = (rowId: string, name: string, value: string) => {
    const rowsCopy = [...paymentRows]
    const rowIndexToUpdate = paymentRows?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = paymentRows?.find((row) => row?.id === rowId)
    let updatedRow: any = {}
    if (rowIndexToUpdate !== -1 && rowToUpdate) {
      updatedRow = { ...rowToUpdate, [name]: value }
      rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
      setPaymentRows(rowsCopy)
    }
  }
  const resetPaymentRow = (rowId: string,) => {
    const rowsCopy = [...paymentRows]
    const rowIndexToUpdate = paymentRows?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = paymentRows?.find((row) => row?.id === rowId)
    let updatedRow: any = {}
    if (rowIndexToUpdate !== -1 && rowToUpdate) {
      updatedRow = { ...rowToUpdate, method: 'LKUP000000508', amount: '0', referenceNumber: '', remark: '' }
      rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
      setPaymentRows(rowsCopy)
    }
  }
  const { data: dateExtns, } = useQuery({
    queryKey: ['dateExtns'],
    queryFn: () => getLookups('Document Date Extension', 'CoMP000000188'),
    enabled: enablePaymentOption,
  })
  const [expandPaymentSection, setExpandPaymentSection] = React.useState(false)
  const queryClient = useQueryClient();
  const updateDocumentMutation = useMutation({
    mutationFn: updateDocument,
    mutationKey: ['item_subsitution'],
    onSuccess: () => {
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'document_info' && query.queryKey[1] === documentCode
      })
      setSubstitutionNotficationSeverity('success')
      onClose();
    },
    onError: () => {
      setSubstitutionNotficationSeverity('error')
    },
    onSettled: () => {
      setSubstitutionNotificationSnackbarOpen(true)
    }
  })

  const handleItemSubstitiution = (lineitems: ComputedLineItem[]) => {
    const subs = lineitems.map((litem) => {
      if (litem.replacement) {
        return litem.replacement
      }
    })
    const filteredSubs = subs.filter((sub) => Boolean(sub))
    const checkIfItemIsinSubs = (code: string) => {
      return filteredSubs.find((fSub) => fSub?.replacedLineitem === code)
    }

    const vData = getDocumentDetails()
    if (lineitems.length > 0 && Boolean(vData)) {
      const validItems = lineitems.filter((lItem) => lItem?.code ? (checkIfItemIsinSubs(lItem?.code) ? lItem.qtyToEdit! !== Number(lItem?.qtyToReplace) : true) : true)
      const validQtyItems = validItems?.filter((lineitem) => Number(lineitem.Qty) > 0) // filter items with qty 0
      const totalTaxAmount = validQtyItems?.reduce((acc: number, cv: any) => acc + cv?.taxAmount, 0)
      const subTotal = validQtyItems?.reduce((acc: number, cv: any) => acc + cv?.totalAmount, 0)
      vData.voucher_data.grandTotal = totalTaxAmount + subTotal
      vData.voucher_value_data.subTotal = subTotal
      const createLineitemSetDetail = (lineItemId: string) => {
        const lineItemQty = validQtyItems.find((row) => row.id === lineItemId)?.Qty
        const lineItemSetDetail = validQtyItems.find((row) => row.id === lineItemId)?.setInfo
        let baseItems: any[] = []
        let variantItems: any[] = []
        if (lineItemSetDetail?.baseItems) {
          baseItems = lineItemSetDetail?.baseItems.map((item) => {
            return {
              code: item?.code,
              is_base_item: true,
              quantity: item?.quantity * Number(lineItemQty),
              variation_description: '',
            }
          })
        }
        if (lineItemSetDetail?.variantItems && lineItemSetDetail?.variantItems?.length > 0) {
          variantItems = lineItemSetDetail?.variantItems.map((vItem) => {
            return vItem.items.map((vi) => {
              return {
                code: vi?.code,
                is_base_item: false,
                quantity: vi?.quantity * Number(lineItemQty),
                variation_description: vItem?.description,
              }
            })
          }).flat()
        }
        return [...baseItems, ...variantItems]
      }
      const dateExtension: {
        type: string,
        date: string,
      }[] = []
      if (enablePaymentOption && paymentDate) {
        dateExtension.push({
          type: dateExtns?.find((extn: any) => extn?.description === 'Payment Date')?.code,
          date: paymentDate.format('YYYY-MM-DD HH:mm:ss.SSS')
        })
      }
      vData.tax_transaction_data = groupByTaxId(
        validQtyItems?.map((lineitems: any) => (
          {
            taxId: lineitems?.taxId,
            taxAmount: lineitems?.taxAmount,
            totalAmount: lineitems?.totalAmount,
          }
        ))
      ),
        vData.line_item_data = validQtyItems.map(row => (
          {
            article: row.itemCode,
            code: row?.code || null,
            unitAmt: row?.unitPrice || 0,
            quantity: row?.code ? (checkIfItemIsinSubs(row?.code) ? `${row.qtyToEdit! - Number(row?.qtyToReplace)}` : row?.Qty) : row.Qty,
            UOM: row.uomCode,
            totalAmount: (row?.totalAmount) || 0,
            taxableAmount: row.totalAmount || 0,
            taxAmount: row?.taxAmount || 0,
            calculatedCost: 0,
            tax: row.taxId,
            referringLineitemCode: null,
            serial_data: row?.serialData ?
              row.serialData?.map((s: any) => (
                {
                  serialDefinition: s.serialDefCode,
                  number: s.serialNumber,
                  remark: s.remark
                }
              ))
              :
              null,
            referencedLineitemCode: null,
            referencedDocumentCode: null,
            life_span: row?.serialData?.find((sd: any) => sd?.description === 'LKUP000000718') ? {
              prodDate: row?.serialData?.find((sd: any) => sd?.description === 'LKUP000000718')?.productionDate,
              expiryDate: row?.serialData?.find((sd: any) => sd?.description === 'LKUP000000718')?.expairyDate,
            } : null,
            remark: enableLineitemExtenssion ? row?.description : '',
            package_detail: (row?.setInfo) && (row?.setInfo?.baseItems?.length > 0 || row?.setInfo?.variantItems?.length > 0) ? createLineitemSetDetail(row?.id) : null,
            replacement: row?.replacement ? [{ ...row?.replacement, quantity: lineitems.find((item) => item?.code === row?.replacement?.replacedLineitem)?.qtyToReplace || row?.replacement.quantity }] : null,
            shipping_info: (row?.shippmentInfo && row?.shippmentInfo?.length > 0) ? row?.shippmentInfo?.map((s: any) => ({
              id: s?.id,
              branch: s?.code,
              quantity: row?.code ? (checkIfItemIsinSubs(row?.code) ? `${row.qtyToEdit! - Number(row?.qtyToReplace)}` : s?.quantity) : s?.quantity,
              type: s?.type
            })) : null
          }
        ))
      if (enablePaymentOption && paymentRows.every((pr) => Number(pr?.amount) > 0)) {
        vData.advancePayment = vData.advancePayment?.concat(
          paymentRows.map((paymentRow) => (
            {
              paymentMethod: paymentRow.method,
              amount: Number(paymentRow.amount),
              depositRef: paymentRow.referenceNumber,
              remark: paymentRow.remark,
            }
          ))
        )
      }
      updateDocumentMutation.mutate(vData)
    }
  }
  return (
    <Stack
      spacing={1}
      sx={{
        overflowY: 'auto',
        height: 'calc(100vh - 100px)',
        position: 'relative',
      }}
    >
      <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'space-between'}
      >
        <Typography>
          Item Substitution
        </Typography>
        <IconButton onClick={onClose}>
          <Close color="error" />
        </IconButton>
      </Stack>
      <Divider />
      <Stack
        spacing={1}
      >
        <TableContainer>
          <Table size="small">
            <TableHead>
              <StyledTableRow>
                <StyledTableCell>
                  Source Item
                </StyledTableCell>
                <StyledTableCell>
                  Current Qty
                </StyledTableCell>
                <StyledTableCell align="center">
                  Qty to Replace
                </StyledTableCell>
                {
                  valueType !== 'NotApplicable' && (
                    <StyledTableCell align="center">
                      Price
                    </StyledTableCell>
                  )
                }
                <StyledTableCell />
              </StyledTableRow>
            </TableHead>
            <TableBody>
              {
                computedLineItems?.filter((computed) => computed.code)?.map((lineitem) => (
                  <React.Fragment
                    key={lineitem?.id}
                  >
                    <SubstitutingItemsTable
                      sourceLineItemDetail={lineitem}
                      dId={dId}
                      enableFlexibleTax={enableFlexibleTax}
                      enableLineitemExtenssion={enableLineitemExtenssion}
                      enableUomConversion={enableUomConversion}
                      sourceStore={sourceStore}
                      stockBalanceViewOption={stockBalanceViewOption}
                      valueIsTaxInclusive={valueIsTaxInclusive}
                      valueRule={valueRule}
                      valueType={valueType}
                      key={lineitem.code}
                      addToComputedLineitems={addToComputedLineitems}
                      handleQtyChange={handleQtyChange}
                    />
                  </React.Fragment>
                ))
              }
            </TableBody>
          </Table>
        </TableContainer>
        {
          enablePaymentOption && (
            <>
              <Stack
                direction={'row'}
                alignItems={'center'}
                justifyContent={'space-between'}
                sx={{
                  p: 1,
                  background: '#fbf9f9'
                }}
              >
                <Typography variant="body2">
                  Payment Methods
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => setExpandPaymentSection(!expandPaymentSection)}
                >
                  {
                    expandPaymentSection ? <KeyboardArrowUp /> : <KeyboardArrowDown />
                  }
                </IconButton>

              </Stack>
              <Collapse unmountOnExit in={expandPaymentSection}>
                <Stack
                  spacing={1}
                >
                  <DatePicker
                    label="Payment Date"
                    sx={{
                      width: 300,
                    }}
                    value={paymentDate}
                    onChange={(newValue) => setPaymentDate(newValue as Dayjs)}
                  />
                  <TableContainer
                    sx={{
                      background: 'white'
                    }}
                  >
                    <Table size="small">
                      <TableHead>
                        <StyledTableRow>
                          <StyledTableCell
                            sx={{ width: '35%' }}
                          >
                            Payment Method
                          </StyledTableCell>
                          <StyledTableCell
                            sx={{ width: '20%' }}
                          >
                            Amount
                          </StyledTableCell>
                          <StyledTableCell
                            sx={{ width: '30%' }}
                          >
                            Reference
                          </StyledTableCell>
                          <StyledTableCell
                            //  align="right"
                            sx={{ width: '15%' }}
                          >
                            Remark
                          </StyledTableCell>
                        </StyledTableRow>
                      </TableHead>
                      <TableBody>
                        {
                          paymentRows?.map((paymentRow) => (
                            <StyledTableRow key={paymentRow.id}>
                              <StyledTableCell>
                                <TableTextField
                                  name="method"
                                  fullWidth
                                  onChange={(e) => {
                                    handlePaymentRowChange(paymentRow.id, 'method', e.target.value)
                                    console.log(e.target.value)
                                  }}
                                  select
                                  value={paymentRow.method}
                                >
                                  {paymentMethods?.map((method: any) => (
                                    <MenuItem key={method.code} value={method.code}>
                                      {method.description}
                                    </MenuItem>
                                  ))}
                                </TableTextField>
                              </StyledTableCell>
                              <StyledTableCell>
                                <TableTextField
                                  fullWidth
                                  value={paymentRow.amount}
                                  onChange={(e) => {
                                    const value = e.target.value
                                    const sanitizedValue = value.replace(/[^0-9.]/g, '');
                                    handlePaymentRowChange(paymentRow.id, 'amount', sanitizedValue)
                                  }}
                                  name="amount"
                                  placeholder='Amount'
                                />
                              </StyledTableCell>
                              <StyledTableCell>
                                <TableTextField
                                  value={paymentRow.referenceNumber}
                                  onChange={(e) => handlePaymentRowChange(paymentRow.id, 'referenceNumber', e.target.value)}
                                  disabled={paymentRow.method === 'LKUP000000508'}
                                  fullWidth
                                  placeholder="Reference Number"
                                  name="referenceNumber"
                                />
                              </StyledTableCell>
                              <StyledTableCell>
                                <TableTextField
                                  value={paymentRow.remark}
                                  onChange={(e) => handlePaymentRowChange(paymentRow.id, 'remark', e.target.value)}
                                  placeholder="Remark"
                                  name="remark"
                                />
                              </StyledTableCell>
                              <TableCell>
                                <Stack spacing={.5} direction={'row'} alignItems={'center'}>
                                  <Tooltip
                                    title={onlyOnePaymentRowLeft ? "" : "Remove"}
                                    arrow={false}
                                    placement="right-end"
                                  >
                                    <IconButton
                                      onClick={() => {
                                        handlePaymentRowRemove(paymentRow?.id)
                                      }}
                                    >
                                      <DoDisturbOnOutlined sx={{ fontSize: '1rem' }} color="error" fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip
                                    title={"Clear"}
                                    arrow={false}
                                    placement="right-end"
                                  >
                                    <IconButton
                                      onClick={() => {
                                        resetPaymentRow(paymentRow?.id)
                                      }}
                                    >
                                      <HighlightOffOutlined sx={{ fontSize: '1rem' }} color="error" fontSize="small" />
                                    </IconButton>
                                  </Tooltip>
                                </Stack>
                              </TableCell>
                            </StyledTableRow>
                          ))
                        }
                      </TableBody>
                    </Table>
                  </TableContainer>
                  <Button
                    size="small"
                    disableRipple
                    onClick={handlePaymentRowAdd}
                    sx={{
                      backgroundColor: '#f9f9fb',
                      color: '#212529',
                      display: 'flex',
                      alignItems: 'center',
                      gap: .5,
                      alignSelf: 'flex-end',
                      '&:hover': {
                        backgroundColor: '#f9f9fb',
                        color: '#212529',
                      }
                    }}
                  >
                    <Add color="primary" fontSize="small" />
                    <Typography variant="body2">
                      Add
                    </Typography>
                  </Button>
                </Stack>
              </Collapse>
            </>
          )
        }
      </Stack>
      {/* <Stack
         sx={{
          background:'#f1efef',
          p:1,
          position:'absolute',
          bottom:0,
          width:'100%'
         }}
        >
        <Stack
          direction={'row'}
          alignItems={'center'}
          spacing={1}
          sx={{
            alignSelf:'flex-end'
          }}
        >
        <Button
         size="small"
         variant="text"
         onClick={onClose}
        >
            Cancel
         </Button>
        <Button
          size="small"
          onClick={()=>handleItemSubstitiution(computedLineItems)}
          disabled={updateDocumentMutation.isPending}
        >
            Save
          </Button>
        </Stack>
        </Stack> */}
      <TrapFocus open disableAutoFocus disableEnforceFocus>
        <Fade appear={false} in={true}>
          <Paper
            role="dialog"
            aria-modal="false"
            aria-label="Cookie banner"
            square
            variant="outlined"
            tabIndex={-1}
            sx={{
              position: 'fixed',
              bottom: 0,
              left: mediumScreen ? 2 : 150,
              right: 0,
              m: 0,
              p: 2,
              borderWidth: 0,
              borderTopWidth: 1,
              height: 80,
              width: mediumScreen ? '100%' : `calc(100vw - ${drawerWidth}px)`
            }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              gap={2}
            >
              <Stack
                gap={2}
                direction={{
                  xs: 'row-reverse',
                  sm: 'row',
                }}
                sx={{
                  flexShrink: 0,
                  alignSelf: { xs: 'flex-end', sm: 'center' },
                }}
              >
                <Button
                  size="small" variant="contained"
                  onClick={() => handleItemSubstitiution(computedLineItems)}
                  sx={{ display: 'flex', alignItems: 'center', gap: .5 }}
                  disabled={updateDocumentMutation.isPending || computedLineItems.every((cl) => cl.code)}
                >
                  <Typography variant='body2'>
                    {
                      updateDocumentMutation.isPending ? 'Saving' : 'Save'
                    }
                  </Typography>
                  {
                    updateDocumentMutation.isPending && (<CircularProgress size={'1rem'} color='inherit' />)
                  }
                </Button>
                <Button
                  sx={{
                    color: 'black'
                  }}
                  variant="text" size="small"
                  onClick={onClose}
                >
                  Cancel
                </Button>
              </Stack>

            </Stack>
          </Paper>
        </Fade>
      </TrapFocus>
      {
        substitutionNotificationSnackBarOpen && (
          <CustomAlert
            open={substitutionNotificationSnackBarOpen}
            handleSnackBarClose={handleSubstitutionNotificationSnackbarClose}
            severity={substitutionNotificationSeverity}
            errorMessage={updateDocumentMutation.error?.message as string}
            successMessage={`Items Substituted Successfully`}
            position={{
              veritcal: 'bottom',
              horizontal: 'right'
            }}
          />
        )
      }
    </Stack>
  )
}