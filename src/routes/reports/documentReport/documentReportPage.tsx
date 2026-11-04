import * as React from 'react'
import Box from '@mui/material/Box'
import { Alert, Button, SelectChangeEvent, Stack, Typography } from '@mui/material'
import documentReportTypes from '../../../Utils/documentReportTypes';
import getDocumentReports from '../../../api/report/document report/getDocumentReports';
import { useQuery } from '@tanstack/react-query';
import useDate from '../../../Utils/hooks/useDate';
import dayjs from 'dayjs';
import DocumentReportFilter from './reportFilter';
import { useParams } from 'react-router-dom';
import { FadingBalls } from 'react-cssfx-loading';
import NoReportDataFound from './noReportData';
import { useReactToPrint } from 'react-to-print';
import { BranchContext } from '../../../components/context/branchContext';
import * as XLSX from 'xlsx'
import { userDocuments } from '../../../Utils/sampleDocuments';
export default function NewDocumentReport() {
  const { reportType } = useParams()
  const { companyDetail, userDetail } = React.useContext(BranchContext)
  const selectedReportType = documentReportTypes?.find((report) => report.key === reportType)
  // report criteria props
  const [dateCriterion, setDateCriterion] = React.useState<string>('daily')
  const [useTime, setUseTime] = React.useState(false)
  const handleUseTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUseTime(e.target.checked)
  }
  const {
    fromDate,
    toDate,
    handleFromDate,
    handleToDate
  } = useDate(dateCriterion, useTime)
  const handleDateCriterialChange = (e: SelectChangeEvent) => {
    setDateCriterion(e.target.value)
    setFilterErrors((prev) => {
      const { fromDate, toDate, fromTime, toTime, ...rest } = prev
      return rest
    })
  }
  const [item, setItem] = React.useState<any>([])
  const [itemInputValue, setItemInputValue] = React.useState('')
  const handleItemChange = (e: any, newValue: any) => {
    setItem(newValue)
  }
  const handleItemInputValueChange = (e: any, newValue: any) => {
    setItemInputValue(newValue)
  }
  const [itemState, setItemState] = React.useState<string[]>([]);
  const handleStateChange = (event: SelectChangeEvent) => {
    const {
      target: { value },
    } = event;
    setItemState(
      // On autofill we get a stringified value.
      typeof value === 'string' ? value.split(',') : value,
    );
  };
  const [category, setCategory] = React.useState<any>([])

  const [categoryInputValue, setCategoryInputValue] = React.useState('')
  const handleCategoryChange = (e: any, newValue: any) => {
    setCategory(newValue)
  }
  const handleCategoryInputValueChange = (e: any, newValue: any) => {
    setCategoryInputValue(newValue)
  }
  const [parentCategory, setParentCategory] = React.useState<any>(null)
  // console.log(parentCategory)
  const [parentCategoryInputValue, setParentCategoryInputValue] = React.useState('')
  const handleParentCategoryChange = (e: any, newValue: any) => {
    setParentCategory(newValue)
  }
  const handleParentCategoryInputValueChange = (e: any, newValue: any) => {
    setParentCategoryInputValue(newValue)
  }
  const [consignee, setConsignee] = React.useState<any>(null)
  const [consigneeInputValue, setConsigneeInputValue] = React.useState('')
  const [branch, setBranch] = React.useState<any[]>([])
  const [branchInputValue, setBranchInputValue] = React.useState('')
  const [documentDef, setDocumentDef] = React.useState<any>([])
  const [documentDefInputValue, setDocumentDefInputValue] = React.useState('')
  const handleDocumentDefChange = (e: any, newvalue: any) => {
    setDocumentDef(newvalue)
    if (newvalue && newvalue.length > 0) {
      clearError('document')
    }
  }
  const handleDocumentDefInputChange = (e: any, newvalue: any) => {
    setDocumentDefInputValue(newvalue)
  }
  const handleBranchChange = (e: any, newvalue: any) => {
    setBranch(newvalue)
  }
  const handleBranchInputChange = (e: any, newvalue: any) => {
    setBranchInputValue(newvalue)
  }
  const [otherConsignees, setOtherConsignees] = React.useState<{ [key: string]: any }>({})
  const handleOtherConsigneeChange = (requiredGslCode: string, newValue: any) => {
    setOtherConsignees((prev) => ({
      ...prev,
      [requiredGslCode]: newValue
    }))
  }
  const handleConsigneeChange = (e: any, newValue: any) => {
    setConsignee(newValue)
  }
  const handleConsigneeInputChange = (e: any, newValue: any) => {
    setConsigneeInputValue(newValue)
  }
  const componentRef = React.useRef(null)
  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    copyStyles: true,
    documentTitle: selectedReportType?.name,
    removeAfterPrint: true,
    pageStyle: `
      @page {
        margin: 10mm;
      }
      @media print {
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          overflow: visible !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        body {
          width: 100% !important;
        }
      }
    `,
  })
  const [user, setUser] = React.useState<any>([])
  const [userInputValue, setUserInputValue] = React.useState('')
  const handleUserChange = (e: any, newValue: any) => {
    setUser(newValue)
  }
  const handleUserInputChange = (e: any, newValue: any) => {
    setUserInputValue(newValue)
  }
  const [sourceStore, setSourceStore] = React.useState<any>([])
  const [sourceStoreInputValue, setStoreInputValue] = React.useState('')
  const handleSourceStoreChange = (event: any, newValue: any) => {
    setSourceStore(newValue)
  }
  const handleSourceStoreInputChange = (event: any, newValue: any) => {
    setStoreInputValue(newValue)
  }
  const [destinationStore, setDestinationStore] = React.useState<any>([])
  const [destinationStoreInputValue, setDestinatinStoreInputValue] = React.useState('')
  const handleDestinationStoreChange = (event: any, newValue: any) => {
    setDestinationStore(newValue)
  }
  const handleDestinationStoreInputChange = (event: any, newValue: any) => {
    setDestinatinStoreInputValue(newValue)
  }
  const [lastObjectState, setLastObjectState] = React.useState<string[]>([]);
  const handleLastObjectState = (event: SelectChangeEvent) => {
    const {
      target: { value },
    } = event;
    setLastObjectState(
      // On autofill we get a stringified value.
      typeof value === 'string' ? value.split(',') : value,
    );
  };
  const [priceType, setPriceType] = React.useState<any>(null)
  const [priceTypeInputValue, setPriceTypeInputValue] = React.useState('')
  const handlePriceTypeChange = (event: any, newValue: any) => {
    setPriceType(newValue);
  };
  const handlePriceTypeInputValueChange = (event: any, newValue: any) => {
    setPriceTypeInputValue(newValue);
  };
  const [paymentMethod, setPaymentMethod] = React.useState<any>(null)
  const [paymentMethodInputValue, setPaymentMethodInputValue] = React.useState('')
  const handlePaymentMethodChange = (e: any, newValue: any) => {
    setPaymentMethod(newValue)
  }
  const handlePaymentMethodInputValueChange = (e: any, newValue: string) => {
    setPaymentMethodInputValue(newValue)
  }
  const [fsFilter, setFsFilter] = React.useState<'nonreciept' | 'reciept' | 'all'>('all')
  const handleFsFilterChange = (e: SelectChangeEvent<any>) => {
    setFsFilter(e.target.value as 'nonreciept' | 'reciept' | 'all')
  }
  const exportTableToExcel = (tableId: string, fileName = 'table.xlsx') => {
    const table = document.getElementById(tableId);
    const workbook = XLSX.utils.table_to_book(table);
    XLSX.writeFile(workbook, fileName);
  };
  const [dataFilters, setDataFilters] = React.useState<{
    filterName: string,
    filterValue: string
  }[]>([])
  const { data: reportData, isFetching, refetch, isError, error } = useQuery({
    queryKey: ['documentReport', selectedReportType, useTime],
    queryFn: () => {
      const otherConsigneeTypes: string[] = [];
      const otherConsigneeCodes: string[] = [];
      Object.entries(otherConsignees).forEach(([key, val]: [string, any]) => {
        if (val) {
          const code = Array.isArray(val)
            ? val.map((c: any) => c?.code).filter(Boolean).join(',')
            : val?.code;
          if (code) {
            otherConsigneeTypes.push(key);
            otherConsigneeCodes.push(code);
          }
        }
      });

      const isDailySales = selectedReportType?.key === 'dailySalesReport';

      const effectiveVoucherDef = (documentDef && documentDef.length > 0)
        ? documentDef?.map((def: any) => def?.voucherDefinition)?.join(',')
        : (selectedReportType?.key === 'parentAndSubcategorySummary' || isDailySales ? '106' : undefined);

      const effectiveBranch = branch?.length > 0
        ? branch?.map((b: any) => b?.code)?.join(',')
        : (isDailySales ? 'OUD100007979' : userDetail?.organizationunitdefinition?.map((b: any) => b?.code)?.join(','));

      const effectiveStore = sourceStore?.length > 0
        ? sourceStore?.map((s: any) => `${s?.code}`)?.join(',')
        : (isDailySales ? 'OUD100007844' : undefined);

      const hasCustomDate = dateCriterion !== 'daily' && fromDate && toDate;
      const effectiveStartDate = hasCustomDate && dayjs(fromDate)?.isValid()
        ? dayjs(fromDate)?.format(useTime ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD')
        : (isDailySales ? '2025-11-01' : (dayjs(fromDate)?.isValid() ? dayjs(fromDate)?.format(useTime ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD') : undefined));

      const effectiveEndDate = hasCustomDate && dayjs(toDate)?.isValid()
        ? dayjs(toDate)?.format(useTime ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD')
        : (isDailySales ? '2026-11-03' : (dayjs(toDate)?.isValid() ? dayjs(toDate)?.format(useTime ? 'YYYY-MM-DD HH:mm' : 'YYYY-MM-DD') : undefined));

      return getDocumentReports({
        voucherDefinition: effectiveVoucherDef || '',
        path: selectedReportType?.apiPath as string,
        user: user?.map((user: any) => `${user?.usercode}`)?.join(','),
        item: item?.map((item: any) => `${item?.ArticleCode}`)?.join(','),
        consignee: Array.isArray(consignee) ? consignee.map((c: any) => c?.code).join(',') : consignee?.code,
        otherConsignee: otherConsigneeCodes.length > 0 ? otherConsigneeCodes.join(',') : undefined,
        otherConsigneeType: otherConsigneeTypes.length > 0 ? otherConsigneeTypes.join(',') : undefined,
        voidState: selectedReportType?.key === 'removedItem' ? undefined : 'False',
        startDateTime: effectiveStartDate,
        endDateTime: effectiveEndDate,
        category: category?.map((cat: any) => cat?.code)?.join(','),
        itemState: itemState.length > 0 ? `${itemState?.join(',')}` : '',
        sourceStore: sourceStore?.map((source: any) => `${source?.code}`)?.join(','),
        destinationStore: destinationStore?.map((destination: any) => `${destination?.code}`)?.join(','),
        priceType: priceType?.code,
        branch: effectiveBranch,
        lastState: lastObjectState.length > 0 ? `${lastObjectState?.join(',')}` : '',
        paymentMethod: paymentMethod?.code,
        parentCategory: parentCategory?.code,
        fsFilter: fsFilter,
        gslType: isDailySales ? 1 : undefined,
        store: effectiveStore,
      });
    },
    enabled: false,
  })
  const [filterErrors, setFilterErrors] = React.useState<{ [key: string]: string }>({});

  const clearError = (key: string) => {
    setFilterErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const validateFilters = () => {
    const newErrors: { [key: string]: string } = {};

    // 1. Document validation: Document is required for all document reports (except dailySalesReport & parentAndSubcategorySummary which fallback to 106)
    if ((!documentDef || !Array.isArray(documentDef) || documentDef.length === 0) && selectedReportType?.key !== 'dailySalesReport' && selectedReportType?.key !== 'parentAndSubcategorySummary') {
      newErrors.document = 'Document is required. Please select at least one document.';
    }

    // 2. Date criteria validation
    if (dateCriterion === 'atdo') {
      if (!fromDate || !dayjs(fromDate).isValid()) {
        newErrors.fromDate = 'Date is required. Please select a date.';
      }
      if (useTime) {
        if (!fromDate || !dayjs(fromDate).isValid()) {
          newErrors.fromTime = 'From time is required.';
        }
        if (!toDate || !dayjs(toDate).isValid()) {
          newErrors.toTime = 'To time is required.';
        } else if (fromDate && dayjs(fromDate).isValid() && dayjs(fromDate).isAfter(dayjs(toDate))) {
          newErrors.toTime = 'To time must be after From time.';
        }
      }
    } else if (dateCriterion === 'cr') {
      if (!fromDate || !dayjs(fromDate).isValid()) {
        newErrors.fromDate = 'From date is required. Please select a start date.';
      }
      if (!toDate || !dayjs(toDate).isValid()) {
        newErrors.toDate = 'To date is required. Please select an end date.';
      } else if (fromDate && dayjs(fromDate).isValid() && dayjs(fromDate).isAfter(dayjs(toDate))) {
        newErrors.toDate = 'To date cannot be earlier than From date.';
      }
    } else if (dateCriterion !== 'showall') {
      if (!fromDate || !dayjs(fromDate).isValid()) {
        newErrors.fromDate = 'Valid start date is required.';
      }
      if (!toDate || !dayjs(toDate).isValid()) {
        newErrors.toDate = 'Valid end date is required.';
      } else if (fromDate && dayjs(fromDate).isValid() && dayjs(fromDate).isAfter(dayjs(toDate))) {
        newErrors.toDate = 'To date cannot be earlier than From date.';
      }
    }

    setFilterErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRefetch = () => {
    const isValid = validateFilters();
    if (!isValid) {
      return;
    }
    refetch();
  }
  // console.log(reportData,isError,error)
  React.useEffect(() => {
    setLastObjectState([])
    setConsignee(null)
    setOtherConsignees({})
  }, [documentDef])
  React.useEffect(() => {
    if (reportData?.filter) {
      const filters: typeof dataFilters = [];
      for (const key in reportData?.filter) {
        if (reportData?.filter[key]) {
          filters.push({
            filterName: key,
            filterValue: reportData?.filter[key]
          })
        }
      }
      setDataFilters(filters)
    }
  }, [reportData])
  React.useEffect(() => {
    setFilterErrors({})
  }, [reportType])
  React.useEffect(() => {
    if (selectedReportType?.key === 'dailySalesReport') {
      refetch();
    }
  }, [selectedReportType?.key, fromDate, toDate]);

  React.useEffect(() => {
    if (Array.isArray(userDocuments) && userDocuments.length > 0) {
      if (userDocuments.length === 1) {
        const firstDocument = userDocuments[0]
        setDocumentDef([firstDocument])
      } else if ((selectedReportType?.key === 'parentAndSubcategorySummary' || selectedReportType?.key === 'dailySalesReport') && (!documentDef || documentDef.length === 0)) {
        const defaultDoc = userDocuments.find((d: any) => String(d?.voucherDefinition) === '106') || userDocuments[0];
        if (defaultDoc) {
          setDocumentDef([defaultDoc]);
        }
      }
    }
  }, [userDocuments, selectedReportType])
  return (
    <Stack
      spacing={1}
    >
      <DocumentReportFilter
        dateCriterion={dateCriterion}
        fromDate={fromDate}
        handleFromDate={handleFromDate}
        toDate={toDate}
        handleToDate={handleToDate}
        handleDateCriterialChange={handleDateCriterialChange}
        item={item}
        handleItemChange={handleItemChange}
        itemInputValue={itemInputValue}
        handleItemInputValueChange={handleItemInputValueChange}
        state={itemState}
        handleStateChange={handleStateChange}
        category={category}
        categoryInputValue={categoryInputValue}
        handleCategoryChange={handleCategoryChange}
        handleCategoryInputValueChange={handleCategoryInputValueChange}
        consignee={consignee}
        handleConsigneeChange={handleConsigneeChange}
        handleConsigneeInputChange={handleConsigneeInputChange}
        consigneeInputValue={consigneeInputValue}
        otherConsignees={otherConsignees}
        handleOtherConsigneeChange={handleOtherConsigneeChange}
        user={user}
        handleUserChange={handleUserChange}
        userInputValue={userInputValue}
        handleUserInputChange={handleUserInputChange}
        sourceStore={sourceStore}
        destinationStore={destinationStore}
        sourceStoreInputValue={sourceStoreInputValue}
        destinationStoreInputValue={destinationStoreInputValue}
        handleSourceStoreChange={handleSourceStoreChange}
        handleDestinationStoreChange={handleDestinationStoreChange}
        handleSourceStoreInputChange={handleSourceStoreInputChange}
        handleDestinationStoreInputChange={handleDestinationStoreInputChange}
        lastObjectState={lastObjectState}
        handleLastObjecStateChange={handleLastObjectState}
        documentDef={documentDef}
        documentDefInputValue={documentDefInputValue}
        handleDocumentDefChange={handleDocumentDefChange}
        handleDocumentDefInputChange={handleDocumentDefInputChange}
        branch={branch}
        branchInputValue={branchInputValue}
        setBranch={setBranch}
        handleBranchChange={handleBranchChange}
        handleBranchInputChange={handleBranchInputChange}
        fetch={handleRefetch}
        priceType={priceType}
        handlePriceTypeChange={handlePriceTypeChange}
        priceTypeInputValue={priceTypeInputValue}
        handlePriceTypeInputValueChange={handlePriceTypeInputValueChange}
        paymentMethod={paymentMethod}
        paymentMethodInputValue={paymentMethodInputValue}
        handlePaymentMethodChange={handlePaymentMethodChange}
        handlePaymentMethodInputValueChange={handlePaymentMethodInputValueChange}
        parentCategory={parentCategory}
        parentCategoryInputValue={parentCategoryInputValue}
        handleParentCategoryChange={handleParentCategoryChange}
        handleParentCategoryInputValueChange={handleParentCategoryInputValueChange}
        useTime={useTime}
        setUseTime={setUseTime}
        fsFilter={fsFilter}
        handleFsFilterChange={handleFsFilterChange}
        errors={filterErrors}
        setErrors={setFilterErrors}
        clearError={clearError}
      />
      <Box
        sx={{
          background: 'white',
          p: 1,
          height: 'calc(100vh - 210px)'
        }}
      >
        {isError && (
          <Alert severity="error" sx={{ mb: 1 }}>
            {(error as any)?.message || 'Error fetching report data from backend'}
          </Alert>
        )}
        {
          isFetching ? (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'colum',
                justifyContent: 'center'
              }}
            >
              <FadingBalls color='black' />
            </Box>
          ) :
            (
              <>
                {
                  (
                    selectedReportType?.key === 'summerizedByPaymentMethod' || selectedReportType?.key === 'categorizedByDocumentSummerizedByItem' || selectedReportType?.key === 'parentAndSubcategorySummary' || selectedReportType?.key === 'categorizedAndSummerizedByItem' || selectedReportType?.key === 'dailySalesReport' ? 
                      Boolean(
                        selectedReportType?.key === 'dailySalesReport' ||
                        (Array.isArray(reportData) && reportData.length > 0) ||
                        reportData?.Categories?.length ||
                        reportData?.data?.Categories?.length ||
                        reportData?.result?.Categories?.length ||
                        (Array.isArray(reportData?.result) && reportData?.result?.length > 0) ||
                        (Array.isArray(reportData?.data) && reportData?.data?.length > 0) ||
                        (Array.isArray(reportData?.items) && reportData?.items?.length > 0) ||
                        (Array.isArray(reportData?.articles) && reportData?.articles?.length > 0)
                      ) :
                      Array.isArray(reportData?.result) && reportData?.result?.length > 0
                  ) ? (
                    // Array.isArray(reportData) && reportData?.length > 0  ? (
                    <Stack
                      sx={{
                        // p:1,
                        background: 'white'
                      }}
                    >
                      <Box
                        sx={{
                          alignSelf: 'flex-end',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1
                        }}
                      >
                        <Button
                          size='small'
                          onClick={handlePrint}
                        >
                          Print
                        </Button>
                        <Button
                          size='small'
                          onClick={() => {
                            exportTableToExcel(selectedReportType?.key as string, `${selectedReportType?.name} From ${reportData?.filter?.startDateTime || '-'} To ${reportData?.filter?.endDateTime || '-'}.xlsx`)
                          }}
                        >
                          Export
                        </Button>
                      </Box>
                      <Box
                        ref={componentRef}
                        sx={{
                          p: 1,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 1,
                          '@media print': {
                            p: 0,
                            overflow: 'visible',
                            width: '100%',
                          },
                        }}
                      >
                        <Stack
                          sx={{
                            alignSelf: 'center',
                            backgroundColor: '#f2f3f1',
                            width: '100%',
                            p: 1,
                          }}
                        >
                          <Typography
                            sx={{
                              alignSelf: 'center'
                            }}
                          >
                            {
                              companyDetail?.name
                            }
                          </Typography>
                          <Typography
                            sx={{
                              alignSelf: 'center'
                            }}
                          >
                            {
                              documentDef?.map((def: any) => def?.name).join(',')
                            }
                          </Typography>

                          {
                            reportData?.filter?.startDateTime && reportData?.filter?.endDateTime && (
                              <Typography
                                sx={{
                                  alignSelf: 'center'
                                }}
                                variant='body2'
                                fontWeight={'bold'}
                              >
                                {
                                  `From ${reportData?.filter?.startDateTime} To ${reportData?.filter?.endDateTime}`
                                }
                              </Typography>
                            )
                          }
                        </Stack>
                        {
                          selectedReportType?.reportComponent(
                            selectedReportType.key === "dailySalesReport"
                              ? reportData
                              : (selectedReportType.key === "summerizedByPaymentMethod" || selectedReportType.key === "categorizedByDocumentSummerizedByItem" || selectedReportType.key === "parentAndSubcategorySummary" || selectedReportType.key === "categorizedAndSummerizedByItem")
                                ? (reportData?.data || reportData?.result || reportData)
                                : reportData?.result,
                            selectedReportType?.key,
                            {
                              ...reportData?.additionalInfo,
                              selectedDate: selectedReportType?.key === 'dailySalesReport' ? (toDate || '2026-11-03') : fromDate,
                              filter: reportData?.filter || { startDateTime: fromDate, endDateTime: toDate },
                            }
                          )
                        }

                      </Box>
                    </Stack>
                  ) :
                    (
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          height: '100%'
                        }}
                      >
                        <NoReportDataFound />
                      </Box>
                    )
                }
              </>
            )
        }
      </Box>
    </Stack>
  )
}
