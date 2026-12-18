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
import dayjs from "dayjs";
import { BranchContext } from "../context/branchContext";
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function getStartDateEndDate(dateCriterion: 'weekly' | 'monthly' | 'yearly', factor: string | number) {
    if (dateCriterion === 'weekly') {
        const dayIndex = days.indexOf(factor as string);
        const date = dayjs().day(dayIndex).format('YYYY-MM-DD');
        return { startDate: date, endDate: date };
    } else if (dateCriterion === 'monthly') {
        const date = dayjs().date(Number(factor)).format('YYYY-MM-DD');
        return { startDate: date, endDate: date };
    } else if (dateCriterion === 'yearly') {
        const monthIndex = months.indexOf(factor as string);
        const start = dayjs().month(monthIndex).startOf('month').format('YYYY-MM-DD');
        const end = dayjs().month(monthIndex).endOf('month').format('YYYY-MM-DD');
        return { startDate: start, endDate: end };
    }

    // Default to current day
    const today = dayjs().format('YYYY-MM-DD');
    return { startDate: today, endDate: today };
}

interface ITransactionSummaryDetailReport {
    onClose: () => void,
    weekDate: string | number,
    dDef: string,
    type: string,
    dateCriterion: 'weekly' | 'monthly' | 'yearly',
}
export default function TransactionSummaryDetailReport(props: ITransactionSummaryDetailReport) {
    const { onClose, weekDate, dDef, type, dateCriterion } = props
    const { startDate, endDate } = getStartDateEndDate(dateCriterion, weekDate);
    const componentRef = React.useRef(null)
    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
        copyStyles: true,
        documentTitle: 'Categorized and summerized by item',
        removeAfterPrint: true,
    })

    const { data: reportData, isFetching } = useQuery({
        queryKey: ['documentReport', dDef, startDate, endDate],
        queryFn: () => getDocumentReports({
            voucherDefinition: dDef,
            path: 'categorizedAndSummarizedByArticle',
            voidState: 'False',
            startDateTime: startDate,
            endDateTime: endDate,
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
                            exportTableToExcel('weekdate-tableId', `${type} categorized and summerized by item on ${weekDate} .xlsx`)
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
                                        `${dateCriterion === 'weekly' ? `${weekDate} (${dayjs(startDate).format('YYYY-MM-DD')})` : dateCriterion == 'monthly' ? `${dayjs().format('MMMM')} ${weekDate} ${dayjs().format('YYYY')}` : `${weekDate} ${dayjs().format('YYYY')}`} ${type}`
                                    }
                                </Typography>
                            </Stack>
                            <CategorizedAndSummrizedByItem data={reportData?.result} tableId={'weekdate-tableId'} />
                        </Stack>
                    ) : (
                        <NoReportDataFound />
                    )}
                </>
            )}
        </Stack>
    )
}