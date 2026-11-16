import { Autocomplete, Divider, FormControl, Button, Grid, IconButton, InputLabel, MenuItem, Paper, Stack, TextField, Typography, useTheme, Chip } from "@mui/material";
import Box from "@mui/material/Box";
import CloseIcon from '@mui/icons-material/Close'
import Select, { SelectChangeEvent } from '@mui/material/Select'
import dayjs from "dayjs";
import { useQuery } from "@tanstack/react-query";
import { FadingBalls } from 'react-cssfx-loading';
import { useContext, useEffect, useState } from "react";
import useDate from "../../Utils/hooks/useDate";
import dateCriteria from "../../Utils/dateCriteria";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import getUsers from "../../api/User/getUsersForLogin";
import TuneIcon from '@mui/icons-material/Tune';
import { BranchContext } from "../../components/context/branchContext";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import DocumentsForSchedule from "./documentsForSchedule";
import LinteitemToSchedule from "./lineitemsToSchedule";
import getLineitemsToSchedule from "../../api/schedule/getLineitemsToSchedule";
import getDocumentsForSchedule from "../../api/schedule/getDocumentsForSchedule";
import getDocumentReference from "../../api/document/getDocumentReference";
import { machine } from "os";
interface ItemsFromReferencedProps {
  handleClose: () => void,
}
export interface IScheduleItem {
  itemCode: string,
  lineitemCode: string,
  itemName: string,
  totalQty: number,
  qtyToSchedule: number, // remaining quantity to be scheduled
  formulations: any[],
}
export default function ScheduleForm(props: ItemsFromReferencedProps) {
  const { handleClose } = props
  const { data: references } = useQuery({
    queryKey: ['document_references'],
    queryFn: () => getDocumentReference('341'),
  })
  // const references =  [
  //     {
  //         "code": "Rel000000023",
  //         "referenceObject": "106",
  //         "referringObject": "118",
  //         "criteria": "Until End",
  //         "name": "Sales",
  //         "states": [
  //             {
  //                 "state": "OSD000000043",
  //                 "stateDescription": "PREPARED"
  //             },
  //              {
  //                 "state": "OSD000000051",
  //                 "stateDescription": "EDITED"
  //             },
  //         ]
  //     },
  //     {
  //       "code": "Rel000000024",
  //       "referenceObject": "108",
  //       "referringObject": "118",
  //       "criteria": "Until End",
  //       "name": "Credit Sales ",
  //       "states": [
  //           {
  //               "state": "OSD000000045",
  //               "stateDescription": "APPROVED"
  //           },
  //       ] 
  //   }
  // ]
  const [selectedDocument, setSelectedDocument] = useState<string>('')
  const handleDocumentSelect = (documentCode: string) => {
    setSelectedDocument(documentCode)
  }
  const theme = useTheme()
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
  const [code, setCode] = useState('')
  const [user, setUser] = useState<any>(null)
  const [userInputValue, setUserInputValue] = useState('')
  const [consignee, setConsignee] = useState<any>(null)
  const [consigneeInputValue, setConsigneeInputValue] = useState('')
  const { activeBranch, userDetail } = useContext(BranchContext)
  const [branch, setBranch] = useState<any>([])
  const [branchInputValue, setBranchInputValue] = useState('')
  const [branchSelectionOff, setBranchSelectionOff] = useState(true)
  const [referenceDocument, setReferenceDocument] = useState<any>(null)
  const [documentStates, setDocumentStates] = useState<any[]>([])
  const handleDocumentStatesRemove = (stateCode: string) => {
    if (documentStates.length === 1) {
      return;
    }
    setDocumentStates(documentStates?.filter((s: any) => s?.state !== stateCode))
  }
  const [referenceDocumentInputValue, setRefereneDocumentInputValue] = useState('')
  const { data: documentsForSchedule, refetch, isFetching } = useQuery({
    queryKey: ['schedule_document_list', branch, documentStates],
    queryFn: () => getDocumentsForSchedule({
      voucherDefinition: referenceDocument?.referenceObject,
      relationalStates: documentStates?.map((s: any) => s?.state)?.join(','),
      startDate: dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date' ? dayjs(fromDate)?.format('YYYY-MM-DD') : undefined,
      endDate: dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date' ? dayjs(toDate)?.format('YYYY-MM-DD') : undefined,
      user: user?.usercode,
      consignee: consignee?.code,
      code: [code].join(','),
      branch: branch?.map((b: any) => b?.code)?.join(','),

    }),
    enabled: Boolean(branch) && Boolean(referenceDocument),
    refetchOnWindowFocus: false,
  })

  const { data: forLoopUsers } = useQuery({
    queryKey: ['4loop_users'],
    queryFn: getUsers,
  })
  const { data, isFetching: lineitemsLoading } = useQuery({
    queryKey: ['lineitems_to_schedule', selectedDocument],
    queryFn: () => getLineitemsToSchedule({ selectedDocument }),
    enabled: Boolean(selectedDocument),
    refetchOnWindowFocus: false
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
  useEffect(() => {
    if (Array.isArray(references) && references.length > 0) {
      setReferenceDocument(references?.at(0))
    }
  }, [references])
  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column'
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
              Create Schedule
            </Typography>
            <IconButton
              onClick={() => {
                handleClose();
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
                    sx={{ width: '100%' }}
                    value={referenceDocument}
                    onChange={(e: any, newValue: any) => {
                      setReferenceDocument(newValue)
                    }}
                    inputValue={referenceDocumentInputValue}
                    onInputChange={(e: any, newValue: any) => {
                      setRefereneDocumentInputValue(newValue)
                    }}
                    options={references}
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
                  disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'anually' || dateCriterion === 'showAll'}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <DatePicker
                  sx={{ display: dateCriterion === 'atdo' ? 'none' : '' }}
                  slotProps={{ textField: { size: 'small', fullWidth: true } }}
                  label="To"
                  value={toDate}
                  onChange={newValue => handleToDate(newValue)}
                  disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'anually' || dateCriterion === 'showAll'}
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
                  // options={documentsForSchedule?.consignees?.consignee ? documentsForSchedule?.consignees?.consignee :[]}
                  options={[]}
                  getOptionLabel={(option: any) => option?.name}
                  // renderInput={(params) => <TextField {...params} label={documentsForSchedule?.consignees?.gslName}/>}
                  renderInput={(params) => <TextField {...params} label={'Consignee'} />}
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
            sm={6}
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
                        Array.isArray(documentsForSchedule) && documentsForSchedule?.length > 0 ? (
                          <DocumentsForSchedule
                            documentList={documentsForSchedule}
                            // gslName={documentsForSchedule?.consignees?.gslName}
                            gslName="Consignee"
                            handleDocumentSelect={handleDocumentSelect}
                            selectedDocument={selectedDocument}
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
            sm={6}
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
              {
                lineitemsLoading ? (
                  <Box sx={{ alignSelf: 'center' }}>
                    <FadingBalls color="black" />
                  </Box>
                ) :
                  (
                    <>
                      {
                        Array.isArray(data) && data?.length > 0 ? (
                          <LinteitemToSchedule
                            lineItemList={
                              data?.map((item: any) => ({
                                itemCode: item?.article,
                                lineitemCode: item?.code,
                                itemName: item?.name,
                                totalQty: item?.quantity,
                                qtyToSchedule: item?.remainingQuantity,
                                formulations: item?.formulation?.map((fDef: any) => (
                                  {
                                    name: fDef?.description,
                                    id: fDef?.code,
                                    plant: fDef?.plant,

                                  }
                                ))
                              }))
                            }
                          />
                        )
                          :
                          (
                            <Typography variant="body2" sx={{ alignSelf: 'center', marginTop: '30%' }}>
                              click on any of the documents to see the line items
                            </Typography>
                          )
                      }
                    </>
                  )
              }
            </Paper>
          </Grid>
        </Grid>
      </Box>
      {/* <Drawer
        open={openDrawer}
        onClose={handleCloseDrawer}
        anchor="right"
      >
        <DrawerHeader/>
        <Stack
    spacing={1}
    sx={{
        p:1,
        width:600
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
            <CloseIcon/>
        </IconButton>
    </Stack>
    <Divider/>
    {
          selectedDocumentsDetailLoading ? (
            <Box
            sx={{
              alignSelf:'center'
            }}
            >
              <FadingBalls color="black"/>
            </Box>
          )
          :
          (
            <ReferencedDocumentList
            documentList = {selectedDocumentsDetail?.reference_data}
            checkIfItemIsSelected = {checkIfItemIsSelected}
            removeFromSelected = {removeFromSelected}
            handleLineitemSelection = {handleLineitemSelection}
            referingDocumentCode = {referingDocumentCode}
            onAllSelection={onAllSelection}
            selectedItems={selectedItems}
            onAllRemove={onAllRemove}
            resetLineItems={resetLineItems}
            isEdit={isEdit}
            getReferedLineitemDetail={isEdit ? getReferedLineitemDetail : undefined}
            enableAttachment = {false}
            gslName={referedDocuments?.consignees?.gslName}
            />
          )
        }
    </Stack>
      </Drawer> */}
      {/* <Drawer
          anchor="right"
          open={previewOpen}
          onClose={handlePreviewClose}
          >
            <DrawerHeader/>
            <DocumentPreview2
               handlePreviewClose={handlePreviewClose}   
            
            providedDocumentCode={selectedDocumentDetail?.documentDef as string}
            origin='reference'
            />
          </Drawer> */}

    </>
  )
}