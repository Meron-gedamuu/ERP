import { Autocomplete, Box, Button, Checkbox, Chip, createFilterOptions, Divider, FormControl, FormControlLabel, Grid, IconButton, InputLabel, ListItemText, MenuItem, Modal, Select, Stack, Switch, TextField, Typography, useTheme } from "@mui/material";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { userDocuments } from "../../../Utils/sampleDocuments";
import { useContext, useEffect, useMemo, useState } from "react";
import { BranchContext } from "../../../components/context/branchContext";
import dateCriteria from "../../../Utils/dateCriteria";
import { DatePicker } from "@mui/x-date-pickers";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import dayjs from "dayjs";
import AddIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import { useQuery } from "@tanstack/react-query";
import getItems from "../../../api/Warehouse/item/getItems";
import getArticleInfo from "../../../api/Warehouse/item/getItemInfo";
import getCategories from "../../../api/Warehouse/category/getCategories";
import getUsers from "../../../api/User/getUsersForLogin";
import getStores from "../../../api/Warehouse/store/getStores";
import CloseIcon from '@mui/icons-material/Close'
import getLookups from "../../../api/common/getLookups";
import getDocumentStates from "../../../api/document/getDocumentStateList";
import { MenuProps } from "../../item/itemForm";
import getConsigneeOfDocumentDef from "../../../api/document/getConsigneeOfADocumentDef";
import GslTypeSelect from "../../../components/report/gslTypeSelect";
import FsFilterSelect from "../../../components/report/fsFilterSelect";
import VoidStateSelect from "../../../components/report/voidStateSelect";
import getParentPreferences from "../../../Utils/getParentCategories";
import getChildPreferences from "../../../Utils/getChildCategories";
import getConfiguration from "../../../api/common/getConfigurationSetting";
export default function DocumentReportFilter(props: any) {
  const {
    dateCriterion,
    fromDate,
    handleFromDate,
    toDate,
    handleToDate,
    handleDateCriterialChange,
    item,
    handleItemChange,
    itemInputValue,
    handleItemInputValueChange,
    state,
    handleStateChange,
    category,
    categoryInputValue,
    handleCategoryChange,
    handleCategoryInputValueChange,
    consignee,
    handleConsigneeChange,
    handleConsigneeInputChange,
    consigneeInputValue,
    otherConsignees,
    handleOtherConsigneeChange,
    user,
    handleUserChange,
    userInputValue,
    handleUserInputChange,
    sourceStore,
    destinationStore,
    sourceStoreInputValue,
    destinationStoreInputValue,
    handleSourceStoreChange,
    handleDestinationStoreChange,
    handleSourceStoreInputChange,
    handleDestinationStoreInputChange,
    lastObjectState,
    handleLastObjecStateChange,
    branch,
    branchInputValue,
    setBranch,
    handleBranchChange,
    handleBranchInputChange,
    documentDef,
    documentDefInputValue,
    handleDocumentDefChange,
    handleDocumentDefInputChange,
    fetch,
    priceType,
    handlePriceTypeChange,
    handlePriceTypeInputValueChange,
    priceTypeInputValue,
    paymentMethod,
    paymentMethodInputValue,
    handlePaymentMethodChange,
    handlePaymentMethodInputValueChange,
    parentCategory,
    parentCategoryInputValue,
    handleParentCategoryChange,
    handleParentCategoryInputValueChange,
    useTime,
    setUseTime,
    fsFilter,
    handleFsFilterChange,
    voidState,
    handleVoidStateChange,
    showIncludeReceiptInfo = false,
    includeReceiptInfo = false,
    handleIncludeReceiptInfoChange,
    errors = {},
    setErrors,
    clearError,
  } = props
  const [branchSelectionOff, setBranchSelectionOff] = useState(true)
  const { activeBranch, userDetail } = useContext(BranchContext)
  const theme = useTheme();
  const [openMoreFilters, setOpenMoreFilters] = useState(false)
  const [openItem, setOpenItem] = useState(false)
  const [type, setType] = useState<1 | 2>(1)
  const itemFilterOptions = createFilterOptions({
    stringify: (option: any) => option.ArticleName + option.ArticleCode
  });
  const consigneeFilterOptions = createFilterOptions({
    stringify: (option: any) => option.name + option.code
  });
  const handleDataFetch = () => {
    fetch();
  }
  const { data: items, isFetching: ItemsFetching } = useQuery({
    queryKey: ['allItems', activeBranch, type],
    queryFn: () => getItems({ branch: activeBranch, type }),
    enabled: openItem && Boolean(type)
  })
  const { data: itemInfo, isFetching: itemInfoLoading } = useQuery({
    queryKey: ['item', activeBranch, type],
    queryFn: () => getArticleInfo(activeBranch, type),
    enabled: Boolean(type)
  })
  const queryData = { component: 'CoMP000000060', reference: `${type}` }
  const { data: categories } = useQuery({
    queryKey: ['category', queryData],
    queryFn: () => getCategories(queryData),
  })
  const { data: documetnSates } = useQuery({
    queryKey: ['document_states', documentDef],
    queryFn: () => getDocumentStates(String(documentDef?.at(0)?.voucherDefinition)),
    enabled: Boolean(documentDef?.length > 0)
  })
  const { data: stores } = useQuery({
    queryKey: ['store', activeBranch],
    queryFn: () => getStores(activeBranch),
  })
  const { data: forLoopUsers } = useQuery({
    queryKey: ['4loop_users'],
    queryFn: getUsers,
  })
  const { data: priceTypes } = useQuery({
    queryKey: ['price_types'],
    queryFn: () => getLookups('Price Description', 'CoMP000000003'),
  })
  const { data: paymentMethods } = useQuery({
    queryKey: ['payment_methods'],
    queryFn: () => getLookups('Payment Methods', 'CoMP000000188'),
  })
  const { data: consignees, isLoading: consigneesLoading } = useQuery({
    queryKey: ['get_consignees', documentDef],
    queryFn: () => getConsigneeOfDocumentDef(Number(documentDef?.at(0)?.voucherDefinition)),
    enabled: Boolean(documentDef?.at(0))
  })
  const { data: reportSetting, isFetching: reportSettingFetching, } = useQuery({
    queryKey: ['Report_Setting'],
    queryFn: () => getConfiguration({ reference: 'Report Setting', attribute: 'Enable Time Filter By Default' }),
    enabled: Boolean(activeBranch)
  })
  const consigneeList: any[] = useMemo(() => {
    if (!consignees) return [];
    const list = Array.isArray(consignees) ? consignees : [consignees];
    return [...list].sort((a: any, b: any) => (a?.index ?? 0) - (b?.index ?? 0));
  }, [consignees]);
  const firstConsignee = consigneeList[0];
  const otherConsigneeGroups = consigneeList.slice(1);
  useEffect(() => {
    if (Array.isArray(userDetail?.organizationunitdefinition) && userDetail?.organizationunitdefinition?.length > 0) {
      setBranch(userDetail?.organizationunitdefinition?.filter((b: any) => b?.code === activeBranch))
      if (userDetail?.organizationunitdefinition?.length > 1) {
        setBranchSelectionOff(false)
      }
    }
  }, [userDetail, activeBranch])
  useEffect(() => {
    if (Array.isArray(reportSetting) && reportSetting.length > 0) {
      const conf = reportSetting[0]
      if (conf?.currentValue === 'True') {
        setUseTime(true)
      }
      else {
        setUseTime(false)
      }
    }
  }, [reportSetting])
  const fieldHelperTextSx = {
    position: 'absolute' as const,
    top: '100%',
    left: 0,
    m: 0,
    mt: '3px',
    fontSize: '0.75rem',
    lineHeight: 1.2,
    zIndex: 2,
    pointerEvents: 'none' as const,
    whiteSpace: 'normal' as const,
  };

  return (
    <Stack
      spacing={1}
      sx={{
        background: 'white',
        p: 1,
        pb: errors && Object.keys(errors).length > 0 ? 3 : 1,
      }}
    >
      <Grid
        container
        spacing={1}
        alignItems={'center'}
      >
        <Grid
          item
          xs={12}
          sm={3}
        >
          <Autocomplete
            options={userDocuments ? userDocuments.sort((a: any, b: any) => -b.moduleDescription.localeCompare(a.moduleDescription)) : []}
            groupBy={(option) => option?.moduleDescription}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Document"
                required
                error={Boolean(errors?.document)}
                helperText={errors?.document}
                FormHelperTextProps={{
                  sx: fieldHelperTextSx,
                }}
              />
            )}
            multiple
            value={documentDef}
            inputValue={documentDefInputValue}
            onInputChange={handleDocumentDefInputChange}
            onChange={(e: any, newval: any) => {
              handleDocumentDefChange(e, newval);
              if (newval && newval.length > 0) {
                if (clearError) clearError('document');
              } else {
                if (setErrors) {
                  setErrors((prev: any) => ({
                    ...prev,
                    document: 'Document is required. Please select at least one document.',
                  }));
                }
              }
            }}
            getOptionLabel={(option: any) => `${option.name}`}
            renderGroup={(params) => (
              <div key={params.key} style={{ marginLeft: '8px' }}>
                <div style={{ fontWeight: 'bold', padding: '5px' }}>{params.group}</div>
                <ul style={{ paddingLeft: '20px', margin: 0 }}>{params.children}</ul>
              </div>
            )}

          />
        </Grid>

        <Grid
          item
          xs={12}
          sm={3}
        >
          <FormControl fullWidth>
            <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
            <Select
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              value={dateCriterion}
              label="Date criteria"
              onChange={handleDateCriterialChange}
            // defaultValue={'showall'}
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
        <Grid
          item
          xs={12}
          sm={1.5}
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <FormControlLabel
            control={
              <Switch
                checked={useTime}
                onChange={(e) => setUseTime(e.target.checked)}
                size="small"
              />
            }
            label={<Typography variant="body2">Time</Typography>}
          />
        </Grid>
        <Grid
          item
          xs={12}
          sm={dateCriterion === 'atdo' ? (useTime ? 12 : 4.5) : 4.5}
        >
          {dateCriterion === 'atdo' ? (
            <Stack direction={'row'} spacing={1} flexWrap='wrap'>
              <DatePicker
                disableFuture
                slotProps={{
                  textField: {
                    size: 'small',
                    sx: { minWidth: 150 },
                    required: true,
                    error: Boolean(errors?.fromDate),
                    helperText: errors?.fromDate,
                    FormHelperTextProps: { sx: fieldHelperTextSx },
                  }
                }}
                label="Date"
                value={fromDate}
                onChange={(newValue) => {
                  const base = dayjs(newValue)
                  const newFrom = base.hour(6).minute(0).second(0)
                  const newTo = useTime ? base.add(1, 'day').hour(5).minute(59).second(59) : base.hour(6).minute(0).second(0)
                  handleFromDate(newFrom)
                  handleToDate(newTo)
                  if (clearError && newValue && dayjs(newValue).isValid()) {
                    clearError('fromDate')
                  }
                }}
              />
              {useTime && (
                <>
                  <TimePicker
                    ampm={false}
                    slotProps={{
                      textField: {
                        size: 'small',
                        sx: { minWidth: 130 },
                        error: Boolean(errors?.fromTime),
                        helperText: errors?.fromTime,
                        FormHelperTextProps: { sx: fieldHelperTextSx },
                      }
                    }}
                    label="From Time"
                    value={fromDate}
                    onChange={(newValue) => {
                      const updated = dayjs(fromDate).hour(dayjs(newValue).hour()).minute(dayjs(newValue).minute()).second(0)
                      handleFromDate(updated)
                      if (clearError && newValue && dayjs(newValue).isValid()) {
                        clearError('fromTime')
                      }
                    }}
                    disabled={!fromDate}
                  />
                  <TimePicker
                    ampm={false}
                    slotProps={{
                      textField: {
                        size: 'small',
                        sx: { minWidth: 130 },
                        error: Boolean(errors?.toTime),
                        helperText: errors?.toTime,
                        FormHelperTextProps: { sx: fieldHelperTextSx },
                      }
                    }}
                    label="To Time"
                    value={toDate}
                    onChange={(newValue) => {
                      const base = fromDate ?? dayjs()
                      const updated = dayjs(base).hour(dayjs(newValue).hour()).minute(dayjs(newValue).minute()).second(0)
                      handleToDate(updated)
                      if (clearError && newValue && dayjs(newValue).isValid()) {
                        clearError('toTime')
                      }
                    }}
                    disabled={!fromDate}
                  />
                </>
              )}
            </Stack>
          ) : (
            <Stack direction={'row'} spacing={1}>
              {useTime ? (
                <>
                  <DateTimePicker
                    ampm={false}
                    disableFuture
                    slotProps={{
                      textField: {
                        size: 'small',
                        fullWidth: true,
                        required: dateCriterion === 'cr',
                        error: Boolean(errors?.fromDate),
                        helperText: errors?.fromDate,
                        FormHelperTextProps: { sx: fieldHelperTextSx },
                      }
                    }}
                    label="From"
                    value={fromDate}
                    onChange={newValue => {
                      handleFromDate(newValue)
                      if (clearError && newValue && dayjs(newValue).isValid()) {
                        clearError('fromDate')
                      }
                    }}
                    disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                  />
                  <DateTimePicker
                    ampm={false}
                    disableFuture
                    slotProps={{
                      textField: {
                        size: 'small',
                        fullWidth: true,
                        required: dateCriterion === 'cr',
                        error: Boolean(errors?.toDate),
                        helperText: errors?.toDate,
                        FormHelperTextProps: { sx: fieldHelperTextSx },
                      }
                    }}
                    label="To"
                    value={toDate}
                    onChange={newValue => {
                      handleToDate(newValue)
                      if (clearError && newValue && dayjs(newValue).isValid()) {
                        clearError('toDate')
                      }
                    }}
                    disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                  />
                </>
              ) : (
                <>
                  <DatePicker
                    disableFuture
                    slotProps={{
                      textField: {
                        size: 'small',
                        fullWidth: true,
                        required: dateCriterion === 'cr',
                        error: Boolean(errors?.fromDate),
                        helperText: errors?.fromDate,
                        FormHelperTextProps: { sx: fieldHelperTextSx },
                      }
                    }}
                    label="From"
                    value={fromDate}
                    onChange={newValue => {
                      handleFromDate(newValue)
                      if (clearError && newValue && dayjs(newValue).isValid()) {
                        clearError('fromDate')
                      }
                    }}
                    disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                  />
                  <DatePicker
                    disableFuture
                    slotProps={{
                      textField: {
                        size: 'small',
                        fullWidth: true,
                        required: dateCriterion === 'cr',
                        error: Boolean(errors?.toDate),
                        helperText: errors?.toDate,
                        FormHelperTextProps: { sx: fieldHelperTextSx },
                      }
                    }}
                    label="To"
                    value={toDate}
                    onChange={newValue => {
                      handleToDate(newValue)
                      if (clearError && newValue && dayjs(newValue).isValid()) {
                        clearError('toDate')
                      }
                    }}
                    disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                  />
                </>
              )}
            </Stack>
          )}
        </Grid>
        {showIncludeReceiptInfo && (
          <Grid
            item
            xs={12}
            sm="auto"
            sx={{
              display: 'flex',
              alignItems: 'center',
              mt: errors && Object.keys(errors).length > 0 ? 2 : 0.5,
              mr: 2,
            }}
          >
            <FormControlLabel
              sx={{ ml: 0.5, mr: 0 }}
              control={
                <Switch
                  checked={Boolean(includeReceiptInfo)}
                  onChange={handleIncludeReceiptInfoChange}
                  size="small"
                  color="primary"
                />
              }
              label={<Typography variant="body2" noWrap>Include Receipt Info</Typography>}
            />
          </Grid>
        )}
        <Grid
          item
          xs={12}
          sm={3}
          sx={{
            display: 'flex',
            alignItems: 'center',
            mt: errors && Object.keys(errors).length > 0 ? 2 : 0.5,
            transition: 'margin-top 0.15s ease',
          }}
        >
          <Stack
            spacing={1}
            direction={'row'}
            alignItems={'center'}
          >
            {
              !openMoreFilters && (
                <Button
                  onClick={handleDataFetch}
                >
                  <Typography
                    variant="body2"
                  >
                    Run Report
                  </Typography>
                </Button>
              )
            }
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => setOpenMoreFilters(!openMoreFilters)}
            >
              More Filters
            </Button>
          </Stack>
        </Grid>
      </Grid>
      <Modal
        open={openMoreFilters}
      >
        <Box
          sx={{
            position: 'absolute',
            left: 100,
            top: 60,
            width: '85%',
            bgcolor: 'background.paper',
            p: 2,
            pl: 3,
            pr: 8,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <Typography variant='h6' fontWeight={'lighter'}>
              {
                `Filter Report`
              }
            </Typography>

            <IconButton
              aria-label="close"
              onClick={() => setOpenMoreFilters(false)}
              sx={{

                color: (theme) => theme.palette.grey[500],
              }}
            >
              <CloseIcon fontSize='small' />
            </IconButton>
          </Box>
          <Divider />
          <Grid container spacing={2} columnSpacing={5} >
            <Grid
              item
              xs={12}
              sm={4}
            >
              <Autocomplete
                multiple
                disabled={branchSelectionOff}
                value={branch}
                onChange={handleBranchChange}
                inputValue={branchInputValue}
                onInputChange={handleBranchInputChange}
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
            </Grid>
            <Grid
              item
              xs={12}
              sm={4}
            >
              <GslTypeSelect type={type} onChange={(e) => setType(e.target.value as 1 | 2)} />
            </Grid>
            <Grid
              item
              xs={12}
              sm={4}
            >
              <Autocomplete
                multiple
                options={
                  items ? items?.filter((obj: any, index: any, self: any) =>
                    index === self.findIndex((t: any) => t.ArticleName === obj.ArticleName)) : []
                }
                open={openItem}
                onOpen={() => setOpenItem(true)}
                onClose={() => setOpenItem(false)}
                loading={ItemsFetching}
                renderInput={(params) => <TextField {...params}
                  label={`Item`}
                />
                }
                value={item}
                inputValue={itemInputValue}
                onInputChange={handleItemInputValueChange}
                filterOptions={itemFilterOptions}
                onChange={handleItemChange}
                getOptionLabel={(option: any) => `${option.ArticleName}`}
                renderOption={(props, option, { inputValue }) => {
                  const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
                  const nameParts = parse(option.ArticleName, nameMatches);
                  const codeMatches = match(option.ArticleCode, inputValue, { insideWords: true });
                  const codeParts = parse(option.ArticleCode, codeMatches);
                  return (

                    <Box component='li' sx={{ display: "flex" }} {...props} >
                      <li style={{ flexGrow: 1 }}>
                        <div>
                          {nameParts.map((part: any, index: number) => (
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

                      <li>
                        <div>
                          {codeParts.map((part: any, index: number) => (
                            <span
                              key={index}
                              style={{
                                fontWeight: part.highlight ? 700 : 400,
                                color: part.highlight ? theme.palette.primary.main : 'inherit',
                              }}
                            >
                              {part.text}
                            </span>
                          ))}
                        </div>
                      </li>

                    </Box>

                  );
                }}
              />
            </Grid>
            <Grid
              item
              xs={12}
              sm={4}
            >
              <FormControl fullWidth>
                <InputLabel id="item-state">Item State</InputLabel>
                <Select
                  labelId="item-state"
                  id="item_state_select"
                  value={state}
                  label="State"
                  onChange={handleStateChange}
                  multiple
                  renderValue={(selected) => {

                    return (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value: any) => {
                          const selectedOne = itemInfo?.object_state_dfn_by_type?.find((os: any) => os.code === value)
                          return (
                            <Chip key={selectedOne?.id} label={selectedOne?.description} />
                          )
                        }

                        )}
                      </Box>
                    )
                  }
                  }
                >
                  <MenuItem value="">none</MenuItem>
                  {
                    itemInfo?.object_state_dfn_by_type?.map((state: any) => (
                      <MenuItem key={state?.code} value={state?.code}>
                        {state?.description}
                      </MenuItem>
                    ))
                  }

                </Select>
              </FormControl>

            </Grid>
            <Grid
              item
              xs={12}
              sm={4}
            >
              <Autocomplete
                options={categories ? getChildPreferences(categories) : []}
                value={category}
                multiple
                onChange={handleCategoryChange}
                inputValue={categoryInputValue}
                onInputChange={handleCategoryInputValueChange}
                renderInput={(params) => <TextField {...params} label="Child Category" />}
                getOptionLabel={(option: any) => option?.description}
                renderOption={(props, option, { inputValue }) => {
                  const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                  const descriptionParts = parse(option.description, descriptionMatches);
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
                              {part.text.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      </li>
                    </Box>

                  );
                }}

              />
            </Grid>
            <Grid
              item
              xs={12}
              sm={4}
            >
              <Autocomplete
                options={categories ? getParentPreferences(categories) : []}
                value={parentCategory}
                // multiple
                onChange={handleParentCategoryChange}
                inputValue={parentCategoryInputValue}
                onInputChange={handleParentCategoryInputValueChange}
                renderInput={(params) => <TextField {...params} label="Parent Category" />}
                getOptionLabel={(option: any) => option?.description}
                renderOption={(props, option, { inputValue }) => {
                  const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                  const descriptionParts = parse(option.description, descriptionMatches);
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
                              {part.text.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      </li>
                    </Box>

                  );
                }}
              />
            </Grid>
            <Grid
              item
              xs={12}
              sm={4}
            >
              <Autocomplete
                loading={consigneesLoading}
                options={firstConsignee?.consignee ? firstConsignee?.consignee : []}
                renderInput={(params) => <TextField {...params} label={firstConsignee?.gslName ? firstConsignee?.gslName : 'Consignee'} />}
                // multiple
                value={consignee}
                inputValue={consigneeInputValue}
                onInputChange={handleConsigneeInputChange}
                filterOptions={consigneeFilterOptions}
                onChange={handleConsigneeChange}
                getOptionLabel={(option: any) => `${option?.name}`}
                renderOption={(props, option, { inputValue }) => {
                  const nameMatches = match(option?.name, inputValue, { insideWords: true });
                  const nameParts = parse(option?.name, nameMatches);
                  const codeMatches = match(option?.code, inputValue, { insideWords: true });
                  const codeParts = parse(option?.code, codeMatches);
                  return (
                    <Box component='li' sx={{ display: "flex" }} {...props} key={option?.code}>
                      <li style={{ flexGrow: 1 }}>
                        <div>
                          {nameParts.map((part: any, index: number) => (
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
                      <li>
                        <div>
                          {codeParts.map((part: any, index: number) => (
                            <span
                              key={index}
                              style={{
                                fontWeight: part.highlight ? 700 : 400,
                                color: part.highlight ? theme.palette.primary.main : 'inherit',
                              }}
                            >
                              {part.text}
                            </span>
                          ))}
                        </div>
                      </li>

                    </Box>

                  );
                }}
              />

            </Grid>
            {otherConsigneeGroups.map((group: any, idx: number) => {
              const gslKey = group?.requiredGslCode || String(idx + 1);
              return (
                <Grid
                  item
                  xs={12}
                  sm={4}
                  key={gslKey}
                >
                  <Autocomplete
                    loading={consigneesLoading}
                    options={group?.consignee ? group?.consignee : []}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label={group?.gslName ? group?.gslName : 'Consignee'}
                      />
                    )}
                    value={otherConsignees?.[gslKey] || null}
                    filterOptions={consigneeFilterOptions}
                    onChange={(e: any, newValue: any) => {
                      if (handleOtherConsigneeChange) {
                        handleOtherConsigneeChange(gslKey, newValue);
                      }
                    }}
                    getOptionLabel={(option: any) => `${option?.name}`}
                    renderOption={(props, option, { inputValue }) => {
                      const nameMatches = match(option?.name, inputValue, { insideWords: true });
                      const nameParts = parse(option?.name, nameMatches);
                      const codeMatches = match(option?.code, inputValue, { insideWords: true });
                      const codeParts = parse(option?.code, codeMatches);
                      return (
                        <Box component='li' sx={{ display: "flex" }} {...props} key={option?.code}>
                          <li style={{ flexGrow: 1 }}>
                            <div>
                              {nameParts.map((part: any, index: number) => (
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
                          <li>
                            <div>
                              {codeParts.map((part: any, index: number) => (
                                <span
                                  key={index}
                                  style={{
                                    fontWeight: part.highlight ? 700 : 400,
                                    color: part.highlight ? theme.palette.primary.main : 'inherit',
                                  }}
                                >
                                  {part.text}
                                </span>
                              ))}
                            </div>
                          </li>
                        </Box>
                      );
                    }}
                  />
                </Grid>
              );
            })}
            <Grid
              item
              xs={12}
              sm={4}
            >
              <Autocomplete
                value={user}
                multiple
                onChange={handleUserChange}
                inputValue={userInputValue}
                onInputChange={handleUserInputChange}
                options={forLoopUsers ? forLoopUsers : []}
                getOptionLabel={(option: any) => option?.userName}
                renderInput={(params) => <TextField {...params} label="Users" />}
              />
            </Grid>
            <Grid
              item
              xs={12}
              sm={4}
            >
              <Autocomplete
                options={stores ? stores : []}
                value={sourceStore}
                multiple
                onChange={handleSourceStoreChange}
                inputValue={sourceStoreInputValue}
                onInputChange={handleSourceStoreInputChange}
                renderInput={(params) => <TextField {...params} label="Source Store" />}
                getOptionLabel={(option: any) => option?.description}
                renderOption={(props, option, { inputValue }) => {
                  const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                  const descriptionParts = parse(option.description, descriptionMatches);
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
                              {part.text.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      </li>
                    </Box>

                  );
                }}
              />
            </Grid>
            <Grid
              item
              xs={12}
              sm={4}
            >
              <Autocomplete
                options={stores ? stores : []}
                multiple
                value={destinationStore}
                onChange={handleDestinationStoreChange}
                inputValue={destinationStoreInputValue}
                onInputChange={handleDestinationStoreInputChange}
                renderInput={(params) => <TextField {...params} label="Destination Store" />}
                getOptionLabel={(option: any) => option?.description}
                renderOption={(props, option, { inputValue }) => {
                  const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                  const descriptionParts = parse(option.description, descriptionMatches);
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
                              {part.text.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      </li>
                    </Box>

                  );
                }}
              />
            </Grid>
            <Grid
              item
              xs={12}
              sm={4}
            >
              <FormControl fullWidth>
                <InputLabel id="last-state">Last State</InputLabel>
                <Select
                  labelId="last-state"
                  id="last_state_select"
                  value={lastObjectState}
                  label="State"
                  onChange={handleLastObjecStateChange}
                  multiple
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value: any) => {
                        const selectedOne = documetnSates?.find((state: any) => state.objectstateDefCode === value)
                        return (
                          <Chip key={selectedOne?.objectstateDefCode} label={selectedOne?.description} />
                        )
                      }

                      )}
                    </Box>
                  )}
                  MenuProps={MenuProps}
                >
                  {
                    documetnSates?.map((state: any) => (
                      // <MenuItem key = {state?.objectstateDefCode} value={state.objectstateDefCode}>

                      //     <Checkbox checked={lastObjectState.includes(state?.description)} />
                      //     <ListItemText primary={state?.description} />
                      // </MenuItem>
                      <MenuItem key={state?.objectstateDefCode} value={state.objectstateDefCode}>
                        <Checkbox checked={lastObjectState.indexOf(state.objectstateDefCode) > -1} />
                        <ListItemText primary={state?.description} />
                      </MenuItem>
                    ))
                  }

                </Select>
              </FormControl>
            </Grid>
            <Grid
              item
              xs={12}
              sm={4}
            >
              <Autocomplete
                options={priceTypes ? priceTypes : []}
                value={priceType}
                onChange={handlePriceTypeChange}
                inputValue={priceTypeInputValue}
                onInputChange={handlePriceTypeInputValueChange}
                renderInput={(params) => <TextField {...params} label="Price Type" />}
                getOptionLabel={(option: any) => option?.description}
                renderOption={(props, option, { inputValue }) => {
                  const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                  const descriptionParts = parse(option.description, descriptionMatches);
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
                              {part.text.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      </li>
                    </Box>

                  );
                }}
              />
            </Grid>
            <Grid
              item
              xs={12}
              sm={4}
            >
              <Autocomplete
                options={paymentMethods ? paymentMethods : []}
                value={paymentMethod}
                onChange={handlePaymentMethodChange}
                inputValue={paymentMethodInputValue}
                onInputChange={handlePaymentMethodInputValueChange}
                renderInput={(params) => <TextField {...params} label="Payment Method" />}
                getOptionLabel={(option: any) => option?.description}
                renderOption={(props, option, { inputValue }) => {
                  const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                  const descriptionParts = parse(option.description, descriptionMatches);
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
                              {part.text.toUpperCase()}
                            </span>
                          ))}
                        </div>
                      </li>
                    </Box>

                  );
                }}
              />
            </Grid>
            <Grid
              item
              xs={12}
              sm={4}
            >
              <FsFilterSelect
                value={fsFilter}
                onChange={handleFsFilterChange}
              />
            </Grid>
            <Grid
              item
              xs={12}
              sm={4}
            >
              <VoidStateSelect
                value={voidState}
                onChange={handleVoidStateChange}
              />
            </Grid>
          </Grid>
          <Divider />
          <Stack
            alignItems={'center'}
            direction={'row'}
            spacing={1}
          >
            <Button
              onClick={() => {
                setOpenMoreFilters(false)
                handleDataFetch();
              }}
            >
              <Typography
                variant="body2"
              >
                Run Report
              </Typography>
            </Button>
            <Button
              variant="outlined"
              color='inherit'
              onClick={() => setOpenMoreFilters(false)}
            >
              <Typography
                variant="body2"
              >
                Cancel
              </Typography>
            </Button>
          </Stack>
        </Box>
      </Modal>
    </Stack>
  )
}