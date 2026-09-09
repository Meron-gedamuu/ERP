import { Alert, Autocomplete, Box, Button, CircularProgress, Divider, Drawer, IconButton, MenuItem, Stack, TextField, Typography } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close'
import { Fragment, useContext, useEffect, useState } from "react";
import { BranchContext } from "../../components/context/branchContext";
import InitializeDocument from "../../api/document/initializeDocument";
import { FadingBalls } from "react-cssfx-loading";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs, { Dayjs } from "dayjs";
import DocumentPreview3 from "../../components/V/preview/documentPreview3";
import { DrawerHeader } from "../root";
import { sampleDocuments } from "../../Utils/sampleDocuments";
interface ExtProps {
  handleClose: () => void,
  priceTypes: any[],
  onSave: (priceType?: string, extenssion?: any[], withholdingAmount?: number) => void
  savePending: boolean,
  withholdingType: 'NotApplicable' | 'Payable' | 'Receivable',
  error?:string
}
export default function SalesExtenssion(props: ExtProps) {
  const { handleClose, priceTypes, onSave, savePending, withholdingType, error } = props
  let parsedError = null
  try {
    parsedError = error ? JSON.parse(error) : null
  } catch {
    parsedError = null
  }
  const errorType = parsedError ? parsedError.type : null
  const errorMessage = parsedError ? parsedError.unresolved : null
  const [errorDismissed, setErrorDismissed] = useState(false)
  const showUnresolvedError = !errorDismissed && errorType === 'unresolved' && errorMessage && Array.isArray(errorMessage)
  const previlagedDocumentCodes = sampleDocuments?.map((sample: any) => String(sample?.voucherDef))
  const [selectedPreview, setSelectedPreview] = useState<{
    code: string,
    definition: string,
    type: 'L' | 'NL'
  } | null>(null)
  const handleDocumentClick = (doc: { code: string, voucherDefinition: string | number }) => {
    if (!previlagedDocumentCodes?.includes(String(doc?.voucherDefinition))) {
      return
    }
    const sampleDoc = sampleDocuments?.find((d: any) => String(d?.voucherDef) === String(doc?.voucherDefinition))
    setSelectedPreview({
      code: doc.code,
      definition: String(doc.voucherDefinition),
      type: sampleDoc?.isLineitem ? 'L' : 'NL'
    })
  }
  const handlePreviewClose = () => {
    setSelectedPreview(null)
  }
  const [priceType, setPriceType] = useState<any>(null)
  const [priceTypeInputValue, setPriceTypeInputValue] = useState('')
  const { activeBranch } = useContext(BranchContext)
  const [wthholdingAmount, setWithholdingAmount] = useState('0')
  const loggedinUserCode = localStorage.getItem('code')
  const [remainingDepositDate, setRemainingDepositDate] = useState<Dayjs | null>(null)
  const { data: documentSettings, isLoading: documentSettingsLoading } = useQuery({
    queryKey: ['sales_settings', activeBranch],
    queryFn: () => InitializeDocument({ voucherDef: '106', loggedInUserCode: loggedinUserCode as string, branch: activeBranch }),
    enabled: Boolean(activeBranch)
  })
  const [salesExtenssions, setSalesExtenssions] = useState<{ [key: string]: any | null } | any>(null)
  const handleSalesExtenssionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const sanitizedValue = value.replace(/[^0-9.]/g, '');  // accept only numbers
    const name = e.target.name;
    setSalesExtenssions({
      ...salesExtenssions,
      [name]: sanitizedValue
    })
  }
  const createExtenssionObject = (extenssionDescriptonData: any) => {
    let extenssionValues = []
    for (let i = 0; i < extenssionDescriptonData?.length; i++) {
      let extD = extenssionDescriptonData[i]
      if (!salesExtenssions[extD]) {
        break;
      }
      extenssionValues.push({
        voucherExtension: extD,
        number: salesExtenssions[extD],
      })
    }
    return extenssionValues
  }
  const handleSubmit = () => {
    const extenssionDescription = salesExtenssions ? Object?.keys(salesExtenssions!) : null
    const type = priceType?.specialization as string
    const extenssion = extenssionDescription ? createExtenssionObject(extenssionDescription) : undefined
    const remainingExtCode = documentSettings?.vouher_extension_by_defn?.find((ext: any) => ext?.description === 'Remaining Deposit')?.code
    const extValuesWithDate = extenssion?.map((ext: any) => ({ ...ext, remark: ext?.voucherExtension === remainingExtCode ? dayjs(remainingDepositDate).format('YYYY-MM-DD') : null }))
    if (savePending && !type && !extValuesWithDate) {
      return;
    }
    onSave(type, extValuesWithDate, Number(wthholdingAmount))
  }
  useEffect(() => {
    if (Array.isArray(documentSettings?.vouher_extension_by_defn) && documentSettings?.length > 0) {
      setSalesExtenssions(
        documentSettings?.vouher_extension_by_defn?.reduce((acc: any, cv: any) => ({
          ...acc, [cv?.code]: ""
        }), {})
      )
    }
  }, [documentSettings])
  useEffect(() => {
    const defaultPriceType = priceTypes?.find((type: any) => type?.isDefault)
    if (defaultPriceType) {
      setPriceType(defaultPriceType)
    }
  }, [priceTypes])
  useEffect(() => {
    setErrorDismissed(false)
  }, [error])
  return (
    <>
    <Stack
      sx={{
        p: 1,
        height: '90vh',
        justifyContent: 'space-between'
      }}
      component={'form'}
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
    >
      {
        documentSettingsLoading ? (
          <Box
            sx={{
              alignSelf: 'center'
            }}
          >
            <FadingBalls color="black" />
          </Box>
        ) : showUnresolvedError ? (
            <Box
              sx={{
                position: 'relative',
                flex: 1,
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <IconButton
                onClick={() => setErrorDismissed(true)}
                sx={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                }}
              >
                <CloseIcon fontSize="small" color="error" />
              </IconButton>
              <Alert severity="error" sx={{ width: '100%', maxWidth: 480 }}>
                <Typography variant="body2">
                  The following documents need to be issued before creating a sales document
                </Typography>
                <Box
                  component="ul"
                  sx={{
                    m: 0,
                    mt: 0.5,
                    pl: 2,
                  }}
                >
                  {
                    errorMessage.map((doc: { code: string, voucherDefinition: string | number }, index: number) => {
                      const hasPrivilege = previlagedDocumentCodes?.includes(String(doc?.voucherDefinition))
                      return (
                        <li key={doc?.code ?? index}>
                          <Typography
                            component="span"
                            variant="body2"
                            // onClick={() => {
                            //   handleDocumentClick(doc);

                            // }}
                            sx={{
                              cursor: hasPrivilege ? 'pointer' : 'default',
                              color: hasPrivilege ? '#2E84CC' : 'inherit',
                              textDecoration: hasPrivilege ? 'underline' : 'none',
                            }}
                          >
                            {doc?.code}
                          </Typography>
                        </li>
                      )
                    })
                  }
                </Box>
              </Alert>
            </Box>
          ) : (
            <>
              <Stack
                spacing={1}
              >
                <Stack
                  direction={'row'}
                  alignItems={'center'}
                  justifyContent={'space-between'}
                >
                  <Typography fontWeight={'bold'}>
                    Sales Information
                  </Typography>
                  <IconButton
                    onClick={handleClose}
                  >
                    <CloseIcon fontSize="small" color="error" />
                  </IconButton>
                </Stack>
                <Divider />
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                  }}
                  component={'form'}
                  name="sales_ext"
                  id="sales_extenssion"
                >
                  {
                    documentSettings?.vouher_extension_by_defn?.map((ve: any) => {
                      return (
                        <Fragment
                          key={ve?.code}
                        >
                          {
                            ve?.description === 'Remaining Deposit' ? (
                              <Stack
                                direction={'row'}
                                alignItems={'center'}
                                spacing={1}
                              >
                                <Stack
                                  spacing={.5}
                                  sx={{
                                    width: '100%'
                                  }}
                                >
                                  <Typography
                                    variant="body2"
                                  >
                                    {
                                      ve?.description
                                    }
                                  </Typography>
                                  <TextField
                                    fullWidth
                                    id={ve.description}
                                    onChange={handleSalesExtenssionChange}
                                    value={salesExtenssions ? salesExtenssions[`${ve.code}`] : ''}
                                    key={ve.description}
                                    name={ve.code}
                                    required={ve?.IsMandatory}
                                  />
                                </Stack>
                                <Stack
                                  spacing={.5}
                                  sx={{
                                    width: '100%'
                                  }}
                                >
                                  <Typography variant="body2">
                                    Date
                                  </Typography>
                                  <DatePicker
                                    value={remainingDepositDate}
                                    onChange={(newValue) => setRemainingDepositDate(newValue)}
                                  />
                                </Stack>
                              </Stack>
                            ) :
                              (
                                <Stack spacing={.5}>
                                  <Stack
                                    direction={'row'}
                                    alignItems={'center'}
                                    spacing={1}
                                  >
                                    <Typography variant="body2">
                                      {ve.description}
                                    </Typography>

                                  </Stack>

                                  <Box>
                                    {
                                      ve.ExDataType === 'Date Time' && (
                                        <input
                                          required={ve?.IsMandatory}
                                          key={ve.description}
                                          id={ve.description}
                                          style={{
                                            borderRadius: 4,
                                            position: 'relative',
                                            backgroundColor: '#F3F6F9',
                                            border: '1px solid',
                                            borderColor: '#E0E3E7',
                                            fontSize: 16,
                                            //  width: 'auto',
                                            padding: '10px 12px',
                                            width: '100%'
                                          }}

                                          type='text'
                                          name={ve.code}
                                          onFocus={(e) => e.target.type = "date"}
                                          onBlur={(e) => e.target.type = "text"}
                                          onChange={handleSalesExtenssionChange}
                                          value={salesExtenssions ? salesExtenssions[`${ve.code}`] : null}
                                        />
                                      )
                                    }
                                    {
                                      ve.ExDataType === 'String' && (
                                        <TextField
                                          fullWidth
                                          id={ve.description}
                                          onChange={handleSalesExtenssionChange}
                                          value={salesExtenssions ? salesExtenssions[`${ve.code}`] : ''}
                                          key={ve.description}
                                          name={ve.code}
                                          required={ve?.IsMandatory}
                                        />
                                      )
                                    }
                                    {
                                      ve.ExDataType === 'Combo' && (
                                        <TextField
                                          name={ve?.code}
                                          fullWidth
                                          required={ve?.IsMandatory}
                                          select
                                          id={ve.description}
                                          onChange={handleSalesExtenssionChange}
                                          value={salesExtenssions ? salesExtenssions[`${ve.code}`] : ''}
                                        >
                                          {
                                            ve?.combo?.map((comboValues: any) => (
                                              <MenuItem
                                                value={comboValues?.description}
                                                key={comboValues?.code}
                                              >
                                                {
                                                  comboValues?.description
                                                }
                                              </MenuItem>
                                            ))
                                          }
                                        </TextField>
                                      )
                                    }

                                  </Box>
                                </Stack>
                              )
                          }
                        </Fragment>
                      )
                    }
                    )
                  }
                  <Stack
                    spacing={.5}
                  >
                    <Typography variant="body2">
                      Price Type
                    </Typography>
                    <Autocomplete
                      value={priceType}
                      onChange={(e, newValue: any) => setPriceType(newValue)}
                      inputValue={priceTypeInputValue}
                      onInputChange={(e, newValue: string) => setPriceTypeInputValue(newValue)}
                      options={priceTypes}
                      getOptionLabel={(option: any) => option?.specializationDescription}
                      renderInput={(params) => <TextField required {...params} />}
                      disabled={priceTypes?.length === 1}

                    />
                  </Stack>
                  {
                    withholdingType !== 'NotApplicable' && (
                      <Stack
                        spacing={.5}
                      >
                        <Typography variant="body2">
                          Withholding
                        </Typography>
                        <TextField
                          name="wthholdingAmount"
                          value={wthholdingAmount}
                          onChange={(e) => {
                            const value = e.target.value
                            const sanitizedValue = value.replace(/[^0-9.]/g, '');
                            setWithholdingAmount(sanitizedValue)
                          }}
                        />
                      </Stack>
                    )
                  }
                </Box>
              </Stack>
              <Button
                fullWidth
                sx={{
                  justifySelf: 'flex-end',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
                type="submit"
              >
                <Typography>
                  {
                    savePending ? 'Saving...' : 'Save'
                  }
                </Typography>
                {
                  savePending && (<CircularProgress size={'1rem'} color='inherit' />)
                }
              </Button>
            </>
          )
      }

    </Stack>
    <Drawer
      anchor="right"
      open={Boolean(selectedPreview)}
      onClose={handlePreviewClose}
    >
      <DrawerHeader />
        {selectedPreview && (
          <DocumentPreview3
            providedDocumentCode={selectedPreview.code}
            providedDocumentDef={selectedPreview.definition}
            handlePreviewClose={handlePreviewClose}
            type={'L'}
            origin="reference"
          />
        )}
    </Drawer>
    </>
  )
}