import {
  Typography, IconButton,
  useTheme, TextField, Autocomplete, createFilterOptions,
  Button, Table, TableHead, TableRow, TableCell,
  TableBody, Grid, Chip, Collapse, Box,
  Stack, Card, CardContent,
  Drawer,
  Tabs,
  Tab,
  Tooltip,
} from "@mui/material";
import { useContext, useEffect, useRef, useState } from "react";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useQuery } from "@tanstack/react-query";
import { BranchContext } from "../../../components/context/branchContext";
import getReferenceReport from "../../../api/report/general report/getreferenceReport";
import { FadingBalls } from "react-cssfx-loading";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs, { Dayjs } from "dayjs";
import getConsigneeOfDocumentDef from "../../../api/document/getConsigneeOfADocumentDef";
import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Refresh as RefreshIcon,
  FilterAlt,
  FilterAltOff,
} from '@mui/icons-material';
import { useSearchParams } from "react-router-dom";
import { DrawerHeader } from "../../root";
import DocumentPreview3 from "../../../components/V/preview/documentPreview3";
import { AnimatePresence, motion } from "motion/react";
import getDocumentsReferenceRelations from "../../../api/document/getDocumentsReferenceRelations";
import useReactRouterQuery from "../../../Utils/hooks/useQuery";
import constructConsignees from "../../../Utils/constructConsignees";
export default function ReferenceReport() {
  const theme = useTheme()
  const query = useReactRouterQuery();
  const d1 = query.get('d1')
  const d2 = query.get('d2')
  const providedBranch = query.get('branch')
  const providedStartDate = query.get('startDate')
  const providedEndDate = query.get('endDate')
  const componentRef = useRef(null)
  const [openConsignee, setOpenConsignee] = useState(false)
  const [startDate, setStartDate] = useState(providedStartDate ? dayjs(providedStartDate) : dayjs())
  const [endDate, setEndDate] = useState(providedEndDate ? dayjs(providedEndDate) : dayjs())
  const [hideFilter, setHideFilter] = useState(false)
  const [openPreview, setOpenPreview] = useState(false)
  const handlePreviewClose = () => {
    setOpenPreview(false);
  };
  const [selectedDocumentDef, setSelectedDocumentDef] = useState('')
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
  const [consignee, setConsignee] = useState<any>(null)
  const [consigneeInputValue, setConsigneeInputValue] = useState('')
  const handleConsigneeChange = (e: any, newValue: any) => {
    setConsignee(newValue)
  }
  const handleConsigneeInputChange = (e: any, newValue: any) => {
    setConsigneeInputValue(newValue)
  }

  const [branchSelectionOff, setBranchSelectionOff] = useState(true)
  const { activeBranch, userDetail } = useContext(BranchContext)
  const [branch, setBranch] = useState<any>([])
  const [branchInputValue, setBranchInputValue] = useState('')
  const [openDocumentReferenceRelations, setOpenDocumentReferenceRelations] = useState(false)
  const { data: documentsReferenceRelations, isFetching: documentsReferenceRelationsFetching } = useQuery({
    queryKey: ['get_documents_reference_relations'],
    queryFn: () => getDocumentsReferenceRelations(),
    enabled: openDocumentReferenceRelations
  })
  const [selectedRelationDocuments, setSelectedRelationDocuments] = useState<any>(null)
  console.log(selectedRelationDocuments)
  const [selectedRelationDocumentsInputValue, setSelectedRelationDocumentsInputValue] = useState('')
  const consigneeFilterOptions = createFilterOptions({
    stringify: (option: any) => option.name + option.code
  });
  const { data: remainingReferenceData, isFetching: remainingFetching, refetch } = useQuery({
    queryKey: ['get_remaining_reference', d1, d2,],
    queryFn: () => getReferenceReport({
      // relationalStates:'OSD000000043',
      branch: branch?.length > 0 ? branch.map((b: any) => b?.code).join(',') : undefined,
      voucherDefinition: d1 ? d1 : selectedRelationDocuments?.referenceObject,
      referingDocumentDefs: d2 ? d2 : selectedRelationDocuments?.referringObject,
      startDate: startDate.format('YYYY-MM-DD'),
      endDate: endDate.format('YYYY-MM-DD'),
      consignee: consignee?.code,
    }),
    enabled: false
  }
  )
  const { data: consignees, isLoading: consigneesLoading } = useQuery({
    queryKey: ['get_consignees', selectedRelationDocuments],
    queryFn: () => getConsigneeOfDocumentDef(Number(selectedRelationDocuments?.referenceObject)),
    enabled: Boolean(selectedRelationDocuments) && openConsignee
  })
  useEffect(() => {
    if (Array.isArray(userDetail?.organizationunitdefinition) && userDetail?.organizationunitdefinition?.length > 0) {
      setBranch(userDetail?.organizationunitdefinition?.filter((b: any) => b?.code === activeBranch))
      if (userDetail?.organizationunitdefinition?.length > 1) {
        setBranchSelectionOff(false)
      }
    }
  }, [userDetail, activeBranch])
  const [expandedConsignees, setExpandedConsignees] = useState<Record<string, boolean>>({});
  const [expandedDocuments, setExpandedDocuments] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState(0);

  const toggleConsignee = (consigneeId: string) => {
    setExpandedConsignees(prev => ({
      ...prev,
      [consigneeId]: !prev[consigneeId]
    }));
  };

  const toggleDocument = (docId: string) => {
    setExpandedDocuments(prev => ({
      ...prev,
      [docId]: !prev[docId]
    }));
  };
  const StatusChip = ({ isReferenced }: { isReferenced: boolean }) => (
    <Chip
      label={isReferenced ? 'Referenced' : 'Unreferenced'}
      color={isReferenced ? 'success' : 'default'}
      size="small"
      variant="outlined"
    />
  );

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 2
    }).format(value);
  };

  const getTotalAmount = (items: any[]) => {
    return items.reduce((sum, item) => sum + (item.totalAmount || 0), 0);
  };

  const getTotalQty = (items: any[]) => {
    return items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  };
  const isDocumentReferenced = (document: any) => {
    return document.refering && document.refering.length > 0;
  };
  useEffect(() => {
    if (userDetail?.organizationunitdefinition?.length > 0) {
      if (providedBranch) {
        setBranch(userDetail?.organizationunitdefinition?.filter((b: any) => b?.code === providedBranch))
      }
      else {
        setBranch(userDetail?.organizationunitdefinition?.filter((b: any) => b?.code === activeBranch))
      }
    }
  }, [userDetail, providedBranch])
  useEffect(() => {
    if (documentsReferenceRelations?.length > 0 && d1 && d2) {
      const selectedRelationDocument = documentsReferenceRelations?.find((dr: any) => dr?.referenceObject === d1 && dr?.referringObject === d2)
      setSelectedRelationDocuments(selectedRelationDocument)
    }
  }, [documentsReferenceRelations, d1, d2])
  return (
    <>
      <Stack
        spacing={1}
        sx={{
          height: '100%',
        }}
        ref={componentRef}
      >
        <Card variant="outlined">
          <CardContent
            sx={{
              position: 'relative',
            }}
          >
            <IconButton
              onClick={() => setHideFilter(!hideFilter)}
              size="small"
              sx={{
                position: 'absolute',
                right: 5,
                bottom: hideFilter ? '' : 0.5,
                top: !hideFilter ? '' : 0.5,
              }}
            >
              {
                !hideFilter ? <Tooltip title="Hide Filter"><FilterAltOff fontSize="small" /></Tooltip> : <Tooltip title="Show Filter"><FilterAlt fontSize="small" /></Tooltip>
              }
            </IconButton>
            <AnimatePresence>
              {
                !hideFilter && (
                  <motion.div
                    key="box"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -30 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                  >
                    <Grid container spacing={2} alignItems="center">
                      <Grid
                        item
                        xs={12}
                        sm={3}
                      >
                        <Autocomplete
                          id="ref-documents-filter"
                          options={documentsReferenceRelations || []}
                          getOptionLabel={(option) => `${option?.referenceObjectName} => ${option?.referringObjectName}`}
                          value={selectedRelationDocuments}
                          onChange={(event, newValue) => {
                            setSelectedRelationDocuments(newValue);
                          }}
                          inputValue={selectedRelationDocumentsInputValue}
                          onInputChange={(event, newInputValue) => {
                            setSelectedRelationDocumentsInputValue(newInputValue);
                          }}
                          loading={documentsReferenceRelationsFetching}
                          onOpen={() => setOpenDocumentReferenceRelations(true)}
                          onClose={() => setOpenDocumentReferenceRelations(false)}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              label="Documents"
                              variant="outlined"
                              size="small"
                              InputProps={{
                                ...params.InputProps,
                                sx: {
                                  fontFamily: 'Montserrat, sans-serif',
                                  fontSize: '0.9rem',
                                  fontWeight: 500,
                                  borderRadius: 1,
                                  // Decrease padding and set minHeight to reduce overall height
                                  '& .MuiInputBase-root': {
                                    padding: '4px 8px',
                                    minHeight: 'unset',
                                  },
                                  '& .MuiInputBase-input': {
                                    padding: 0, // Remove internal padding if any
                                    height: 'auto', // Allow height to adjust based on content and outer padding
                                  },
                                },
                              }}
                              InputLabelProps={{
                                sx: {
                                  fontFamily: 'Roboto, sans-serif',
                                  fontSize: '0.9rem',
                                  color: 'text.secondary'
                                }
                              }}
                            />
                          )}
                        />
                      </Grid>
                      <Grid
                        item
                        xs={12}
                        sm={3}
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
                      </Grid>
                      <Grid
                        item
                        xs={12}
                        sm={3}
                      >
                        <Autocomplete
                          options={constructConsignees(consignees || [])?.consignee || []}
                          renderInput={(params) => <TextField {...params} label={constructConsignees(consignees || [])?.gslName ? constructConsignees(consignees || [])?.gslName : 'Consignee'} />}
                          value={consignee}
                          inputValue={consigneeInputValue}
                          onInputChange={handleConsigneeInputChange}
                          filterOptions={consigneeFilterOptions}
                          onChange={handleConsigneeChange}
                          getOptionLabel={(option: any) => `${option?.name}`}
                          open={openConsignee}
                          onOpen={() => setOpenConsignee(true)}
                          onClose={() => setOpenConsignee(false)}
                          renderOption={(props, option, { inputValue }) => {
                            const nameMatches = match(option?.name, inputValue, { insideWords: true });
                            const nameParts = parse(option?.name, nameMatches);
                            const codeMatches = match(option?.code, inputValue, { insideWords: true });
                            const codeParts = parse(option?.code, codeMatches);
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
                        sm={3}
                      >
                        <DatePicker
                          slotProps={{ textField: { size: 'small', fullWidth: true } }}
                          label={"Start Date"}
                          value={startDate}
                          onChange={newValue => setStartDate(newValue as Dayjs)}
                        />
                      </Grid>
                      <Grid
                        item
                        xs={12}
                        sm={3}
                      >
                        <DatePicker
                          slotProps={{ textField: { size: 'small', fullWidth: true } }}
                          label={"End Date"}
                          value={endDate}
                          onChange={newValue => setEndDate(newValue as Dayjs)}
                        />
                      </Grid>
                      <Grid
                        item
                        xs={12}
                        sm={3}
                      >
                        <Button
                          onClick={() => refetch()}
                        >
                          <Typography
                            variant="body2"
                          >
                            Run Report
                          </Typography>
                        </Button>
                      </Grid>
                    </Grid>
                  </motion.div>
                )
              }
            </AnimatePresence>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Box sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            p: 2,
            borderBottom: 1,
            borderColor: 'divider',
            flexWrap: 'wrap',
            gap: 2
          }}>
            <Tabs
              value={activeTab}
              onChange={(e, newValue) => setActiveTab(newValue)}
              textColor="primary"
              indicatorColor="primary"
              variant="scrollable"
              scrollButtons="auto"
            >
              <Tab label="All" />
              <Tab label="Referenced" />
              <Tab label="Unreferenced" />
            </Tabs>
            {/* <Box sx={{ display: 'flex', gap: 1 }}>
          <Button 
            variant="outlined" 
            startIcon={<RefreshIcon />}
            onClick={() => refetch()}
            size={isSmallScreen ? 'small' : 'medium'}
          >
            Refresh
          </Button>
          <Button 
            variant="contained" 
            startIcon={<ExportIcon />}
            size={isSmallScreen ? 'small' : 'medium'}
          >
            Export
          </Button>
        </Box> */}
          </Box>

          {
            remainingFetching ? (
              <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                flex: 1,
                minHeight: 300
              }}>
                <FadingBalls color={theme.palette.primary.main} />
              </Box>
            ) : (
              <Box sx={{ overflow: 'auto', flex: 1 }}>
                {remainingReferenceData?.map((consigneeData: any) => {
                  const documents = consigneeData?.douments || [];
                  const filteredDocuments = documents.filter((document: any) => {
                    const referenced = isDocumentReferenced(document);
                    if (activeTab === 1) return referenced; // Referenced tab
                    if (activeTab === 2) return !referenced; // Unreferenced tab
                    return true; // All tab
                  });
                  if (!filteredDocuments || filteredDocuments.length === 0) {
                    return null;
                  }
                  const isConsigneeExpanded = expandedConsignees[consigneeData.consignee] !== false;
                  return (
                    <Box key={consigneeData.consignee} sx={{ mb: 2 }}>
                      <Box
                        sx={{
                          p: 2,
                          backgroundColor: 'action.hover',
                          display: 'flex',
                          alignItems: 'center',
                          cursor: 'pointer',
                          '&:hover': { backgroundColor: 'action.selected' }
                        }}
                        onClick={() => toggleConsignee(consigneeData.consignee)}
                      >
                        <IconButton size="small" sx={{ mr: 1 }}>
                          {isConsigneeExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="subtitle1" fontWeight="bold">
                            {consigneeData.consigneeName}
                            <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                              {consigneeData.consignee}
                            </Typography>
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {filteredDocuments.length} documents •
                            {getTotalQty(filteredDocuments.flatMap((d: any) => d.items) || [])} total items •

                          </Typography>
                        </Box>
                      </Box>
                      <Collapse in={isConsigneeExpanded} timeout="auto" unmountOnExit>
                        <Box sx={{ pl: 4, pr: 2, py: 1 }}>
                          {filteredDocuments?.map((document: any) => {
                            const isDocumentExpanded = expandedDocuments[document.voucher] !== false;
                            const isReferenced = isDocumentReferenced(document);
                            const totalQty = getTotalQty(document.items || []);
                            const totalAmount = getTotalAmount(document.items || []);

                            return (
                              <Box key={document.voucher} sx={{ mb: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                                <Box
                                  sx={{
                                    p: 1.5,
                                    backgroundColor: 'background.paper',
                                    display: 'flex',
                                    alignItems: 'center',
                                    cursor: 'pointer',
                                    '&:hover': { backgroundColor: 'action.hover' }
                                  }}
                                  onClick={() => toggleDocument(document.voucher)}
                                >
                                  <IconButton size="small" sx={{ mr: 1 }}>
                                    {isDocumentExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                  </IconButton>
                                  <Box sx={{ flex: 1 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                      <Typography
                                        variant="subtitle2"
                                        fontWeight="bold"
                                        color="primary"
                                        sx={{
                                          cursor: 'pointer',
                                          '&:hover': { textDecoration: 'underline' },
                                        }}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          addSearchParam('detailOpen', `${true}`);
                                          addSearchParam('type', 'L');
                                          addSearchParam('selectedDocument', `${document?.voucher}`);
                                          setSelectedDocumentDef(document?.voucherDefinition);
                                          setOpenPreview(true);
                                        }}
                                      >
                                        {document.voucher}
                                      </Typography>
                                      {document?.issueDate && (
                                        <Typography variant="caption" color="text.secondary">
                                          {dayjs(document.issueDate).isValid()
                                            ? dayjs(document.issueDate).format('YYYY-MM-DD')
                                            : document.issueDate}
                                        </Typography>
                                      )}
                                      <StatusChip isReferenced={isReferenced} />
                                      {isReferenced && (
                                        <Chip
                                          label={`${document.refering.length} reference${document.refering.length !== 1 ? 's' : ''}`}
                                          size="small"
                                          color="primary"
                                          variant="outlined"
                                        />
                                      )}
                                    </Box>
                                    <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                                      <Typography variant="caption" color="text.secondary">
                                        {document.items?.length || 0} items • {totalQty} total qty
                                      </Typography>
                                      <Typography variant="caption" color="text.secondary" fontWeight="medium">
                                        {formatCurrency(totalAmount)}
                                      </Typography>
                                    </Box>
                                  </Box>
                                </Box>

                                <Collapse in={isDocumentExpanded} timeout="auto" unmountOnExit>
                                  <Box sx={{ p: 1, backgroundColor: 'background.default' }}>
                                    {/* Document Items */}
                                    <Table size="small">
                                      <TableHead>
                                        <TableRow>
                                          <TableCell>Item</TableCell>
                                          <TableCell align="right">Qty</TableCell>
                                          <TableCell align="right">Unit Amnt</TableCell>
                                          <TableCell align="right">Total Amnt</TableCell>
                                          <TableCell align="right">Consumed</TableCell>
                                          <TableCell align="right">Remaining</TableCell>
                                        </TableRow>
                                      </TableHead>
                                      <TableBody>
                                        {document.items?.map((item: any, idx: number) => (
                                          <TableRow key={`${document.voucher}-item-${idx}`}>
                                            <TableCell>
                                              <Box>
                                                <Typography variant="body2">{item.name}</Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                  {item.article} • {item.category}
                                                </Typography>
                                              </Box>
                                            </TableCell>
                                            <TableCell align="right">{item.quantity} {item.uom}</TableCell>
                                            <TableCell align="right">{formatCurrency(item.unitAmt)}</TableCell>
                                            <TableCell align="right">{formatCurrency(item.totalAmount)}</TableCell>
                                            <TableCell align="right">
                                              <Typography
                                                color={item.qtyConsumed > 0 ? 'success.main' : 'text.secondary'}
                                                fontWeight={item.qtyConsumed > 0 ? 'bold' : 'normal'}
                                              >
                                                {item.qtyConsumed}
                                              </Typography>
                                            </TableCell>
                                            <TableCell align="right">
                                              <Typography
                                                color={item.qtyDue > 0 ? 'warning.main' : 'text.secondary'}
                                                fontWeight={item.qtyDue > 0 ? 'bold' : 'normal'}
                                              >
                                                {item.qtyDue}
                                              </Typography>
                                            </TableCell>
                                          </TableRow>
                                        ))}
                                      </TableBody>
                                    </Table>

                                    {/* References */}
                                    {isReferenced && (
                                      <Box mt={2}>
                                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                          Referenced By:
                                        </Typography>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                          {document.refering.map((ref: any, idx: number) => (
                                            <Chip
                                              key={idx}
                                              label={`${ref.referening}`}
                                              size="small"
                                              variant="outlined"
                                              color="primary"
                                              onClick={() => {
                                                // Handle reference click
                                                // console.log('Reference clicked:', ref);
                                                addSearchParam('detailOpen', `${true}`)
                                                addSearchParam('type', 'L')
                                                addSearchParam('selectedDocument', `${ref?.code}`)
                                                setSelectedDocumentDef(ref?.voucherDefinition)
                                                setOpenPreview(true)
                                              }}
                                            />
                                          ))}
                                        </Box>
                                      </Box>
                                    )}
                                  </Box>
                                </Collapse>
                              </Box>
                            );
                          })}

                        </Box>
                      </Collapse>
                    </Box>
                  );
                })}

                {!remainingFetching && (!remainingReferenceData || remainingReferenceData.length === 0) && (
                  <Box sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
                    <Typography variant="body1" gutterBottom>
                      No data available
                    </Typography>
                    <Button
                      variant="outlined"
                      startIcon={<RefreshIcon />}
                      onClick={() => refetch()}
                      sx={{ mt: 1 }}
                    >
                      Refresh Data
                    </Button>
                  </Box>
                )}
              </Box>
            )}
        </Card>
      </Stack>
      <Drawer
        anchor="right"
        open={openPreview}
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
          providedDocumentDef={selectedDocumentDef}
          origin='reference'
          type="L"
        />
      </Drawer>
    </>
  );
}

