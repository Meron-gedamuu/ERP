import { Autocomplete, Divider, FormControl, Button, Grid, IconButton, InputLabel, MenuItem, Paper, Stack, TextField, Typography, useTheme, InputBase, Chip } from "@mui/material";
import Box from "@mui/material/Box";
import CloseIcon from '@mui/icons-material/Close'
import RemoveCircleOutlineOutlinedIcon from '@mui/icons-material/RemoveCircleOutlineOutlined';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import Select, { SelectChangeEvent } from '@mui/material/Select'
import dayjs from "dayjs";
import { useQuery } from "@tanstack/react-query";
import { FadingBalls } from 'react-cssfx-loading';
import { useContext, useEffect, useState } from "react";
import useDate from "../../../Utils/hooks/useDate";
import dateCriteria from "../../../Utils/dateCriteria";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import getUsers from "../../../api/User/getUsersForLogin";
import TuneIcon from '@mui/icons-material/Tune';
import getReferencedDocumentList from "../../../api/document/getReferencedDocumentList";
import { ROW } from "../documentPrepareForm";
import { randomId } from "@mui/x-data-grid-generator";
import { BranchContext } from "../../../components/context/branchContext";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useSearchParams } from "react-router-dom";
import Drawer from '@mui/material/Drawer';
import { DrawerHeader } from "../../root";
import ReferencedDocumentList from "./referencedDocumentList";
import ReadMoreIcon from '@mui/icons-material/ReadMore';
import LaunchIcon from '@mui/icons-material/Launch';
import DocumentPreview2 from "../../../components/V/preview/documentPreview2";
import TaxEnums from "../../../Utils/taxEnums";
interface ItemsFromReferencedProps {
  handleClose: () => void,
  references: any,
  referingDocumentCode: number,
  handleAddItems: (referedDocumentDef: string, data: any[]) => void,
  lineitems?: ROW[],
  qtyRule: string;
  isEdit: boolean,
  documentInEdit?: string,
  dId: string
  valueIsTaxInclusive?: boolean
}
export default function ItemsFromReferenced(props: ItemsFromReferencedProps) {
  const { handleClose, references, referingDocumentCode, handleAddItems, qtyRule, isEdit, lineitems, documentInEdit, dId, valueIsTaxInclusive } = props
  const [selectedItems, setSelectedItems] = useState<any[]>(() => {
    const stored = localStorage?.getItem('referedItems');
    return stored ? JSON.parse(stored) : [];
  });
  const [selectedDocumentCodes, setSelectedDocumentCodes] = useState<string[]>([])
  const [openDrawer, setOpenDrawer] = useState(false)
  const handleOpenDrawer = () => setOpenDrawer(true);
  const handleCloseDrawer = () => setOpenDrawer(false);
  // const getReferedQty = (code:string)=>{
  //   return lineitems?.find((item)=>item.referencedLineitem === code)?.Qty
  //  }
  const getReferedLineitemDetail = (code: string) => {
    const lineitem = lineitems?.find((item) => item.referencedLineitem === code)
    return lineitem
    // lineItemRows?.find((item)=>item.referencedLineitem === code)?.Qty
  }
  const theme = useTheme()
  const checkIfItemIsSelected = (lineiItemCode: string) => {
    const isSelected = selectedItems?.findIndex((item: any) => item?.code === lineiItemCode)
    return isSelected !== -1
  }
  const handleLineitemSelection = (item: any) => {
    setSelectedItems([...selectedItems, item])
  }
  const onAllSelection = (lineitems: any) => {
    setSelectedItems(selectedItems?.concat(lineitems))
  }
  const onAllRemove = (lineitems: any[]) => {
    setSelectedItems(lineitems)
  }
  const decrement = (lineItemCode: string) => {
    const index = selectedItems.findIndex((item: any) => item?.code === lineItemCode)
    const selectedItem = selectedItems.find((item: any) => item?.code === lineItemCode)
    const updatedItem = { ...selectedItem, Qty: (Number(selectedItem?.Qty) - 1) }
    const selectedItemsCopy = [...selectedItems]
    selectedItemsCopy.splice(index, 1, updatedItem)
    setSelectedItems(selectedItemsCopy)
  }
  const increment = (lineItemCode: string) => {
    const index = selectedItems.findIndex((item: any) => item?.code === lineItemCode)
    const selectedItem = selectedItems.find((item: any) => item?.code === lineItemCode)
    const updatedItem = { ...selectedItem, Qty: (Number(selectedItem?.Qty) + 1) }
    const selectedItemsCopy = [...selectedItems]
    selectedItemsCopy.splice(index, 1, updatedItem)
    setSelectedItems(selectedItemsCopy)
  }
  const handleQtyChange = (lineItemCode: string, value: string) => {
    const index = selectedItems.findIndex((item: any) => item?.code === lineItemCode)
    const selectedItem = selectedItems.find((item: any) => item?.code === lineItemCode)
    const updatedItem = {
      ...selectedItem,
      Qty: qtyRule !== 'Fixed' ? Math.abs(Number(value)) : (Number(value) > selectedItem?.qtyDue || Number(value) <= 0) ? selectedItem?.Qty : Math.abs(Number(value))
    }
    const selectedItemsCopy = [...selectedItems]
    selectedItemsCopy.splice(index, 1, updatedItem)
    setSelectedItems(selectedItemsCopy)
  }
  const [dateCriterion, setDateCriterion] = useState<string>('daily')
  const {
    fromDate,
    toDate,
    handleFromDate,
    handleToDate
  } = useDate(dateCriterion)
  const handleDateCriterialChange = (e: SelectChangeEvent) => {
    setDateCriterion(e.target.value)
  }
  const [previewOpen, setPreviewOpen] = useState(false)

  const [searchParams, setSearchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const [selectedDocumentDetail, setSelectedDocumentDetail] = useState<{
    documentCode: string,
    documentDef: string
  }>({
    documentCode: '',
    documentDef: '',
  })
  const addSearchParam = (name: string, value: string) => {
    params.set(name, value);
    setSearchParams(params);
  };
  const removePrams = (name: string,) => {
    params.delete(name);
    setSearchParams(params);
  };
  const clearParams = () => {
    params.delete('detailOpen');
    params.delete('selectedDocument');
    setSearchParams(params);
  };
  const handleAttachmentOpen = (documentCode: string, documentDef: string) => {
    setSelectedDocumentDetail({
      documentCode,
      documentDef,
    })
    setPreviewOpen(true)
    addSearchParam('detailOpen', `${true}`)
    addSearchParam('selectedDocument', `${documentCode}`)
  }
  const handlePreviewClose = () => {
    setPreviewOpen(false);
    removePrams('detailOpen')
    removePrams('selectedDocument')
    setSelectedDocumentDetail({
      documentCode: '',
      documentDef: '',
    })
  };
  const [code, setCode] = useState('')
  const [user, setUser] = useState<any>(null)
  const [userInputValue, setUserInputValue] = useState('')
  const [consignee, setConsignee] = useState<any>(null)
  const [consigneeInputValue, setConsigneeInputValue] = useState('')
  const { activeBranch, userDetail } = useContext(BranchContext)
  const [branch, setBranch] = useState<any>([])
  const [branchInputValue, setBranchInputValue] = useState('')
  const [branchSelectionOff, setBranchSelectionOff] = useState(true)
  const [referenceDocument, setReferenceDocument] = useState<any>(references?.at(0))
  const [documentStates, setDocumentStates] = useState<any[]>([])
  const handleDocumentStatesRemove = (stateCode: string) => {
    if (documentStates.length === 1) {
      return;
    }
    setDocumentStates(documentStates?.filter((s: any) => s?.state !== stateCode))
  }
  const [referenceDocumentInputValue, setRefereneDocumentInputValue] = useState('')
  const [resetLineItems, setResetLineItems] = useState(false); // to reset lineitems to empty array when add items is clicked 
  const { data: referedDocuments, refetch, isFetching } = useQuery({
    queryKey: ['document_list', branch, documentStates],
    queryFn: () => getReferencedDocumentList({
      voucherDefinition: referenceDocument?.referenceObject,
      relationalStates: documentStates?.map((s: any) => s?.state)?.join(','),
      startDate: dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date' ? dayjs(fromDate)?.format('YYYY-MM-DD') : undefined,
      endDate: dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date' ? dayjs(toDate)?.format('YYYY-MM-DD') : undefined,
      user: user?.usercode,
      consignee: consignee?.code,
      code: [code].join(','),
      branch: branch?.map((b: any) => b?.code)?.join(','),
      referringVoucherDefn: Number(dId),
      edit: isEdit,
      voucherCode: documentInEdit
    }),
    enabled: Boolean(branch),
    refetchOnWindowFocus: false,
  })
  const { data: selectedDocumentsDetail, isFetching: selectedDocumentsDetailLoading } = useQuery({
    queryKey: ['selected_document_list', selectedDocumentCodes],
    queryFn: () => getReferencedDocumentList({
      voucherDefinition: referenceDocument?.referenceObject,
      code: selectedDocumentCodes.join(','),
      referringVoucherDefn: Number(dId),
      relationalStates: referenceDocument?.states?.map((s: any) => s?.state),
      edit: isEdit,
      voucherCode: documentInEdit
    }),
    refetchOnWindowFocus: false,
    enabled: openDrawer,
  })
  const removeFromSelected = (code: string) => {
    const itemIndex = selectedItems.findIndex((selected: any) => selected.code === code)
    const currentStateCopy = [...selectedItems]
    currentStateCopy.splice(itemIndex, 1)
    setSelectedItems(currentStateCopy)
  }
  const { data: forLoopUsers } = useQuery({
    queryKey: ['4loop_users'],
    queryFn: getUsers,
  })
  useEffect(() => {
    if (Array.isArray(userDetail?.organizationunitdefinition) && userDetail?.organizationunitdefinition?.length > 0) {
      setBranch(userDetail?.organizationunitdefinition?.filter((b: any) => b?.code === activeBranch))
      if (userDetail?.organizationunitdefinition?.length > 1) {
        setBranchSelectionOff(false)
      }
    }
  }, [userDetail, activeBranch])
  useEffect(() => {
    setDocumentStates(referenceDocument?.states)
  }, [referenceDocument])
  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          p: 1,
          border: '1px solid #ccc'
        }}
      >
        <Box
          sx={{
            // position: 'fixed',
            // top: 55,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: '#f9f9fb',
              p: .5,
            }}
          >
            <Typography>
              Add items from reference documents
            </Typography>
            <IconButton
              onClick={() => {
                setSelectedItems([]);
                handleClose();
                // clearParams();
                setSelectedDocumentDetail({
                  documentCode: '',
                  documentDef: '',
                })
              }}
            >
              <CloseIcon color="error" />
            </IconButton>

          </Box>
          <Divider />
          {/* document selection and filtering panel */}
          <Box
            sx={{
              p: 1,
              backgroundColor: '#EBEDEF',
            }}
          >
            <Grid container columnSpacing={2} rowSpacing={1} alignItems={'center'}>
              <Grid item xs={12} sm={3}>
                <Stack spacing={2} direction={'row'}>
                  <Autocomplete
                    disabled={selectedItems?.length > 0}
                    sx={{ width: '100%' }}
                    value={referenceDocument}
                    onChange={(e: any, newValue: any) => {
                      setReferenceDocument(newValue)
                    }}
                    inputValue={referenceDocumentInputValue}
                    onInputChange={(e: any, newValue: any) => {
                      setRefereneDocumentInputValue(newValue)
                    }}
                    options={references ? references : []}
                    getOptionLabel={(option: any) => option?.name}
                    renderInput={(params) => <TextField {...params} label="Select Document Type" />}
                  />
                </Stack>
              </Grid>
              <Grid item xs={12} sm={3}>
                <FormControl fullWidth>
                  <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
                  <Select
                    labelId="demo-simple-select-label"
                    id="demo-simple-select"
                    value={dateCriterion}
                    label="Date criteria"
                    onChange={handleDateCriterialChange}
                    sx={{
                      background: 'white'
                    }}
                  >
                    {
                      dateCriteria.map((Dc, index) => {
                        const modifiedDc = { ...Dc, dummy: `dummy ${index}` }
                        return (
                          <MenuItem key={modifiedDc.id} value={modifiedDc.id}>{modifiedDc.label}</MenuItem>
                        )

                      })
                    }

                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={3}>
                <DatePicker
                  slotProps={{ textField: { size: 'small', fullWidth: true } }}
                  label={dateCriterion === 'atdo' ? 'Date' : "From"}
                  value={fromDate}
                  onChange={newValue => handleFromDate(newValue)}
                  disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <DatePicker
                  sx={{ display: dateCriterion === 'atdo' ? 'none' : '' }}
                  slotProps={{ textField: { size: 'small', fullWidth: true } }}
                  label="To"
                  value={toDate}
                  onChange={newValue => handleToDate(newValue)}
                  disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  label='Code'
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <Autocomplete
                  sx={{ width: '100%' }}
                  value={user}
                  onChange={(e: any, newValue: any) => {
                    setUser(newValue)
                  }}
                  inputValue={userInputValue}
                  onInputChange={(e: any, newValue: any) => {
                    setUserInputValue(newValue)
                  }}

                  options={forLoopUsers ? forLoopUsers : []}
                  getOptionLabel={(option: any) => option?.userName}
                  renderInput={(params) => <TextField {...params} label="Users" />}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <Autocomplete
                  value={consignee}
                  onChange={(e: any, newValue: any) => {
                    setConsignee(newValue)
                  }}
                  inputValue={consigneeInputValue}
                  onInputChange={(e: any, newValue: any) => {
                    setConsigneeInputValue(newValue)
                  }}
                  options={referedDocuments?.consignees?.consignee ? referedDocuments?.consignees?.consignee : []}
                  getOptionLabel={(option: any) => option?.name}
                  renderInput={(params) => <TextField {...params} label={referedDocuments?.consignees?.gslName} />}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <Stack
                  spacing={1}
                  direction={'row'}
                  alignItems={'center'}
                >
                  <Autocomplete
                    multiple
                    disabled={branchSelectionOff}
                    value={branch}
                    onChange={(event: any, newValue: any) => {
                      setBranch(newValue);
                    }}
                    inputValue={branchInputValue}
                    onInputChange={(event, newInputValue) => {
                      setBranchInputValue(newInputValue);
                    }}
                    options={userDetail?.organizationunitdefinition ? userDetail?.organizationunitdefinition : []}
                    getOptionLabel={(option: any) => option?.branchdesc}
                    renderInput={(params) => <TextField {...params} label="Branch" size='small' />}
                    renderOption={(props, option, { inputValue }) => {
                      const descriptionMatches = match(option.branchdesc, inputValue, { insideWords: true });
                      const descriptionParts = parse(option.branchdesc, descriptionMatches);
                      return (

                        <Box component='li' sx={{ display: "flex" }} {...props} >
                          <li style={{ flexGrow: 1 }}>
                            <div>
                              {descriptionParts?.map((part: any, index: number) => (
                                <span
                                  key={index}
                                  style={{
                                    fontWeight: part.highlight ? 700 : 400,
                                    color: part.highlight ? theme.palette.primary.main : 'inherit',
                                  }}
                                >
                                  {part.text.toLowerCase()}
                                </span>
                              ))}
                            </div>
                          </li>
                        </Box>

                      );
                    }}
                  />
                  <Button
                    onClick={() => refetch()}
                    size="small"
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: .5,
                    }}
                  >
                    <TuneIcon fontSize="small" />
                    <Typography variant="caption">
                      Search
                    </Typography>
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </Box>
          <Box
            sx={{
              p: 1,
              background: '#ebedef',
              my: 1,
              display: 'flex',
              gap: 1,
              alignItems: 'center'
            }}
          >
            <Typography
              variant="body2"
            >
              Filtered States :
            </Typography>
            {
              documentStates?.map((state: any) => (
                <Chip
                  label={state?.stateDescription?.toLowerCase()}
                  sx={{
                    background: 'white',
                    textTransform: 'capitalize'
                  }}
                  onDelete={() => handleDocumentStatesRemove(state?.state)}
                  key={state?.state}
                />
              ))
            }
          </Box>
        </Box>
        <Grid
          container
          sx={{
            height: 'calc(100vh - 285px)'
          }}
        >
          <Grid
            item
            xs={12}
            sm={7}
            sx={{
              backgroundColor: '#f9f9fb',
              height: '100%',
              overflowY: 'auto',
            }}
          >
            <Box
              sx={{
                p: 1,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {
                (isFetching) ?
                  (
                    <Box sx={{ alignSelf: 'center' }}>
                      <FadingBalls color="black" />
                    </Box>
                  )
                  :
                  (
                    <>
                      {
                        Array.isArray(referedDocuments?.reference_data) && referedDocuments?.reference_data?.length > 0 ? (
                          <ReferencedDocumentList
                            documentList={referedDocuments?.reference_data}
                            checkIfItemIsSelected={checkIfItemIsSelected}
                            removeFromSelected={removeFromSelected}
                            handleLineitemSelection={handleLineitemSelection}
                            referingDocumentCode={referingDocumentCode}
                            onAllSelection={onAllSelection}
                            selectedItems={selectedItems}
                            onAllRemove={onAllRemove}
                            resetLineItems={resetLineItems}
                            isEdit={isEdit}
                            getReferedLineitemDetail={isEdit ? getReferedLineitemDetail : undefined}
                            enableAttachment
                            handleAttachmentOpen={handleAttachmentOpen}
                            gslName={referedDocuments?.consignees?.gslName}
                          />
                        ) :
                          (
                            <Typography
                              textAlign={'center'}
                              sx={{
                                mt: '28%'
                              }}
                              variant="body2"
                            >
                              No documents are available for the selected criteria
                            </Typography>
                          )
                      }
                    </>
                  )
              }
            </Box>
          </Grid>
          {/* selected items grid */}
          <Grid
            item
            xs={12}
            sm={5}
            sx={{
              height: '100%',
              overflow: 'auto'
            }}
          >
            <Paper
              sx={{
                p: 1,
                borderRadius: 0,
                boxShadow: 'none',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  p: 1,
                }}
              >
                <Typography variant="h6" fontWeight={"light"}>
                  Selected Items : {selectedItems.length}
                </Typography>
                <Typography>
                  Total Quantity : {selectedItems?.reduce((acc: any, cv: any) => acc + Number(cv?.Qty), 0)}
                </Typography>
                <Stack
                  spacing={1}
                  direction={'row'}
                  alignItems={'center'}
                >
                  <Button
                    // disabled = {selectedItems.length === 0}
                    size="small"
                    onClick={() => {
                      handleAddItems(
                        referenceDocument?.referenceObject,
                        selectedItems?.map((selected: any) => {
                          const taxValue = TaxEnums[selected?.tax as 1 || 2 || 3 | 4]
                          return {
                            id: selected?.id,
                            Qty: selected?.Qty,
                            description: selected?.name,
                            // unitAmnt: selected?.unitAmt,
                            unitAmnt: valueIsTaxInclusive ? Number(((selected?.unitAmt) * (1 + taxValue / 100))) : selected?.unitAmt,
                            unitPrice: selected?.unitAmt,
                            itemCategory: selected?.category,
                            itemCode: selected?.article,
                            uomCode: selected?.uomCode,
                            uomDesc: selected?.uom,
                            referencedLineitem: selected?.code,
                            referringLineitemCode: selected?.referringLineitemCode,
                            referencedDocumentCode: selected?.voucher,
                            taxId: `${selected?.tax}`,
                            consignee: selected?.consignee,
                            imageUrl: (Array.isArray(selected?.images) && selected?.images?.length > 0) ? selected?.images?.at(0) : '',
                            maxQty: selected?.qtyDue,
                            serialDefs: selected?.serial_definition || [],
                            serialData: (Array.isArray(selected?.serials) && selected?.serials?.length > 0) ?
                              selected?.serials?.map((s: any) => (
                                {
                                  id: randomId(),
                                  serialDefCode: s?.lookupCode,
                                  isMandatory: s?.isMandantory,
                                  description: s?.lookupDescription,
                                  serialNumber: s?.number,
                                  remark: s?.serialRemark || ''
                                }
                              ))
                              :
                              null,
                          }
                        }
                        )
                      )
                      localStorage.setItem('referedItems', JSON.stringify(selectedItems))
                      handleClose();
                      setResetLineItems(true)
                      removePrams('detailOpen')
                      removePrams('selectedDocument')
                    }}
                  >
                    Add Items
                  </Button>
                  <IconButton
                    disabled={selectedItems.length === 0}
                    onClick={() => {
                      const uniqueDocuments = Array.from(new Set(selectedItems?.map((selectedItem: any) => selectedItem?.voucher)))
                      setSelectedDocumentCodes(uniqueDocuments)
                      handleOpenDrawer();
                    }}
                  >
                    <ReadMoreIcon color="success" />
                  </IconButton>
                </Stack>
              </Box>
              <Divider />
              {
                selectedItems.length > 0 ?
                  (
                    <>
                      {
                        selectedItems?.map((selectedItem: any) => (
                          <Box
                            key={selectedItem?.code}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              p: 1,
                              mt: .5,
                            }}
                          >
                            <Stack spacing={.5}>
                              <Typography variant="body2">
                                {
                                  `[${selectedItem?.article}] ${selectedItem?.name}`
                                }
                              </Typography>
                              <Stack
                                direction={'row'}
                                alignItems={'center'}
                                spacing={2}
                              >
                                <Typography
                                  variant="caption"
                                  sx={{
                                    cursor: 'pointer',
                                    color: theme.palette.primary.main
                                  }}
                                  onClick={() => {
                                    setSelectedDocumentCodes([selectedItem?.voucher])
                                    handleOpenDrawer();
                                    // handleAddSelectedItemDocuments(selectedItem?.voucher)
                                  }}
                                >
                                  {
                                    selectedItem?.voucher
                                  }
                                </Typography>
                                <IconButton
                                  size="small"
                                  onClick={() => handleAttachmentOpen(selectedItem?.voucher, selectedItem?.documentDef)}
                                >
                                  <LaunchIcon fontSize="small" color="primary" />
                                </IconButton>
                              </Stack>
                            </Stack>
                            <Box
                              sx={{ display: 'flex', alignItems: 'center', gap: 2 }}
                            >
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  borderRadius: '4px',
                                  border: '1px solid black',
                                  width: 130,
                                  overflowX: 'hidden',
                                }}
                              >
                                <IconButton
                                  disabled={selectedItem?.Qty <= 1 || qtyRule === 'Fixed'}
                                  size="small"
                                  onClick={() => decrement(selectedItem?.code)}
                                >
                                  <RemoveCircleOutlineOutlinedIcon fontSize="small" />
                                </IconButton>
                                <Box sx={{ ml: 2 }}>
                                  <InputBase
                                    type="number"
                                    inputProps={{
                                      min: 1,
                                      max: qtyRule === 'Fixed' ? selectedItem?.qtyDue : Number.MAX_SAFE_INTEGER
                                    }}
                                    value={selectedItem?.Qty}
                                    onChange={(e) => handleQtyChange(selectedItem?.code, e.target.value)}
                                    readOnly={qtyRule === 'Fixed'}
                                  />
                                </Box>
                                <IconButton
                                  disabled={qtyRule !== 'Fixed' ? false : Number(selectedItem?.Qty) === Number(selectedItem?.qtyDue)}
                                  size="small"
                                  onClick={() => increment(selectedItem?.code)}
                                >
                                  <AddCircleOutlineOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Box>
                              <IconButton
                                onClick={() => removeFromSelected(selectedItem?.code)}
                                size="small">
                                <CloseIcon
                                  sx={{ fontSize: '1rem' }} color="error" fontSize="small" />
                              </IconButton>
                            </Box>

                          </Box>
                        ))
                      }
                    </>
                  )
                  :
                  (
                    <Typography variant="body2" sx={{ alignSelf: 'center', marginTop: '30%' }}>
                      click on the check box from the left pane to select items
                    </Typography>
                  )
              }
            </Paper>
          </Grid>
        </Grid>
      </Box>
      <Drawer
        open={openDrawer}
        onClose={handleCloseDrawer}
        anchor="right"
      >
        <DrawerHeader />
        <Stack
          spacing={1}
          sx={{
            p: 1,
            width: 600
          }}
        >
          <Stack
            direction={'row'}
            alignItems={'center'}
            justifyContent={'space-between'}
          >
            <Typography>
              Selected Documents
            </Typography>
            <IconButton
              onClick={handleCloseDrawer}
            >
              <CloseIcon />
            </IconButton>
          </Stack>
          <Divider />
          {
            selectedDocumentsDetailLoading ? (
              <Box
                sx={{
                  alignSelf: 'center'
                }}
              >
                <FadingBalls color="black" />
              </Box>
            )
              :
              (
                <ReferencedDocumentList
                  documentList={selectedDocumentsDetail?.reference_data}
                  checkIfItemIsSelected={checkIfItemIsSelected}
                  removeFromSelected={removeFromSelected}
                  handleLineitemSelection={handleLineitemSelection}
                  referingDocumentCode={referingDocumentCode}
                  onAllSelection={onAllSelection}
                  selectedItems={selectedItems}
                  onAllRemove={onAllRemove}
                  resetLineItems={resetLineItems}
                  isEdit={isEdit}
                  getReferedLineitemDetail={isEdit ? getReferedLineitemDetail : undefined}
                  enableAttachment={false}
                  gslName={referedDocuments?.consignees?.gslName}
                />
              )
          }
        </Stack>
      </Drawer>
      <Drawer
        anchor="right"
        open={previewOpen}
        onClose={handlePreviewClose}
      >
        <DrawerHeader />
        <DocumentPreview2
          handlePreviewClose={handlePreviewClose}

          providedDocumentCode={selectedDocumentDetail?.documentDef as string}
          origin='reference'
        />
      </Drawer>

    </>
  )
}