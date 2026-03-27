import { Close } from "@mui/icons-material";
import { Stack, IconButton, Box, Button, Typography, SelectChangeEvent } from "@mui/material";
import getDocumentReports from "../../api/report/document report/getDocumentReports";
import { useQuery } from "@tanstack/react-query";
import { FadingBalls } from "react-cssfx-loading";
import NoReportDataFound from "../../routes/reports/documentReport/noReportData";
import CategorizedAndSummrizedByItem from "../../routes/reports/documentReport/reportTypes/categorizedAndSummerizedByItem";
import { useReactToPrint } from "react-to-print";
import * as React from 'react'
import * as XLSX from 'xlsx'
import { BranchContext } from "../context/branchContext";
import DocumentReportFilter from "../../routes/reports/documentReport/reportFilter";
import useDate from "../../Utils/useDate";

interface IBranchSalesDetailReport {
    onClose: () => void,
    branch?: string,
    branchName?: string,
    startDate?: string,
    endDate?: string
}
export default function BranchSalesDetailReport(props: IBranchSalesDetailReport) {
    const { onClose, branch, branchName, startDate, endDate } = props
    const componentRef = React.useRef(null)
    const [openFilter, setOpenFilter] = React.useState(false)
    const [dateCriterion, setDateCriterion] = React.useState<string>('daily')
    const {
        fromDate,
        toDate,
        handleFromDate,
        handleToDate
    } = useDate(dateCriterion)
    const handleDateCriterialChange = (e: SelectChangeEvent) => {
        setDateCriterion(e.target.value)
    }
    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
        copyStyles: true,
        documentTitle: 'Categorized and summerized by item',
        removeAfterPrint: true,
    })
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
    const [branchForFilter, setBranchForFilter] = React.useState<any[]>([])
    const [branchInputValue, setBranchInputValue] = React.useState('')
    const [documentDef, setDocumentDef] = React.useState<any>([])
    const [documentDefInputValue, setDocumentDefInputValue] = React.useState('')
    const handleDocumentDefChange = (e: any, newvalue: any) => {
        setDocumentDef(newvalue)
    }
    const handleDocumentDefInputChange = (e: any, newvalue: any) => {
        setDocumentDefInputValue(newvalue)
    }
    const handleBranchChange = (e: any, newvalue: any) => {
        setBranchForFilter(newvalue)
    }
    const handleBranchInputChange = (e: any, newvalue: any) => {
        setBranchInputValue(newvalue)
    }
    const handleConsigneeChange = (e: any, newValue: any) => {
        setConsignee(newValue)
    }
    const handleConsigneeInputChange = (e: any, newValue: any) => {
        setConsigneeInputValue(newValue)
    }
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
    const { data: reportData, isFetching, refetch: handleRefetch } = useQuery({
        queryKey: ['documentReport'],
        queryFn: () => getDocumentReports({
            voucherDefinition: '106,108',
            path: 'categorizedAndSummarizedByArticle',
            voidState: 'False',
            startDateTime: startDate,
            endDateTime: endDate,
            branch: branch,
        }),
    })
    const exportTableToExcel = (tableId: string, fileName = 'table.xlsx') => {
        const table = document.getElementById(tableId);
        const workbook = XLSX.utils.table_to_book(table);
        XLSX.writeFile(workbook, fileName);
    };
    const { companyDetail } = React.useContext(BranchContext)
    return (
        <>
            <Stack
                spacing={1}
                sx={{
                    p: 1,
                }}
            >

                <Box
                    sx={{
                        // alignSelf: 'flex-end',
                        display: 'flex',
                        flexDirection: 'column',
                        position: 'sticky',
                        top: 0,
                        zIndex: 1000,
                        backgroundColor: 'white', // Ensure it has a background when sticky
                        p: 1, // Add padding to match the overall padding of the stack
                        width: '100%',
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
                                exportTableToExcel('tableId', `Categorized and summerized by item From ${reportData?.filter?.startDateTime || '-'} To ${reportData?.filter?.endDateTime || '-'} @ ${branchName || 'All Branches'}.xlsx`)
                            }}
                        >
                            Export
                        </Button>
                        <IconButton
                            onClick={onClose}
                            sx={{
                                alignSelf: 'flex-end',
                            }}
                        >
                            <Close color="error" />
                        </IconButton>
                    </Box>
                </Box>
                {isFetching ? (
                    <Box sx={{ alignSelf: 'center' }}>
                        <FadingBalls
                            color="#000"
                        />
                    </Box>
                ) : (
                    <>
                        {reportData?.result?.length > 0 ? (
                            <Stack spacing={1} ref={componentRef}>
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
                                            'Sales'
                                        }
                                    </Typography>
                                    <Typography
                                        sx={{
                                            alignSelf: 'center'
                                        }}
                                    >
                                        {
                                            `@ ${branchName || 'All Branches'}`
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
                                <CategorizedAndSummrizedByItem data={reportData?.result} tableId={'tableId'} additionalInfo={reportData?.additionalInfo} />
                            </Stack>
                        ) : (
                            <NoReportDataFound />
                        )}
                    </>
                )}
            </Stack>
        </>
    )
}