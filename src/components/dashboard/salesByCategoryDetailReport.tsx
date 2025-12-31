import { Close } from "@mui/icons-material";
import { Stack, IconButton, Box, Button, Typography } from "@mui/material";
import getDocumentReports from "../../api/report/document report/getDocumentReports";
import { useQuery } from "@tanstack/react-query";
import { FadingBalls } from "react-cssfx-loading";
import NoReportDataFound from "../../routes/reports/documentReport/noReportData";
import CategorizedAndSummrizedByItem from "../../routes/reports/documentReport/reportTypes/categorizedAndSummerizedByItem";
import { useReactToPrint } from "react-to-print";
import * as React from 'react'
import * as XLSX from 'xlsx'
import { BranchContext } from "../context/branchContext";

interface IUserSalesDetailReport {
    onClose: () => void,
    category?: string,
    categoryDesc?: string,
    startDate?: string,
    endDate?: string
}
export default function SalesByCategoryDetailReport(props: IUserSalesDetailReport) {
    const { onClose, category, categoryDesc, startDate, endDate } = props
    const componentRef = React.useRef(null)
    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
        copyStyles: true,
        documentTitle: 'Categorized and summerized by item',
        removeAfterPrint: true,
    })

    const { data: reportData, isFetching } = useQuery({
        queryKey: ['documentReport'],
        queryFn: () => getDocumentReports({
            voucherDefinition: '106,108',
            path: 'categorizedAndSummarizedByArticle',
            voidState: 'False',
            startDateTime: startDate,
            endDateTime: endDate,
            category,
        }),
    })
    const exportTableToExcel = (tableId: string, fileName = 'table.xlsx') => {
        const table = document.getElementById(tableId);
        const workbook = XLSX.utils.table_to_book(table);
        XLSX.writeFile(workbook, fileName);
    };
    const { companyDetail } = React.useContext(BranchContext)
    return (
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
                <Stack direction={'row'} alignItems={'center'} spacing={1} alignSelf={'flex-end'}>
                    <Button
                        size='small'
                        onClick={handlePrint}
                    >
                        Print
                    </Button>
                    <Button
                        size='small'
                        onClick={() => {
                            exportTableToExcel('category-tableId', `${categoryDesc} summerized by item From ${reportData?.filter?.startDateTime || '-'} To ${reportData?.filter?.endDateTime || '-'}.xlsx`)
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
                </Stack>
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
                                        `${categoryDesc} Sales`
                                    }
                                </Typography>
                                <Typography
                                    sx={{
                                        alignSelf: 'center'
                                    }}
                                >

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
                            <CategorizedAndSummrizedByItem data={reportData?.result} tableId={'category-tableId'} />
                        </Stack>
                    ) : (
                        <NoReportDataFound />
                    )}
                </>
            )}
        </Stack>
    )
}