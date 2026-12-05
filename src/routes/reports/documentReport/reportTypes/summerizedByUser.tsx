import * as React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Box from '@mui/material/Box';
import formatToBirr from '../../../../Utils/formatInBirr';
import { StyledTableCell, NotBoldRow, StyledTableRow } from '../../../../components/common/tableRowAndCell';
import ReportTitle from '../reportTitle';

interface SummarizedByUserItem {
    employeeCode: string;
    userCode: string;
    userName: string;
    fullName: string;
    subTotal: number;
    additionalCharge: number;
    discount: number;
    tax: number;
    grandTotal: number;
}

export default function SummerizedByUser({
    data,
    tableId,
}: {
    data: SummarizedByUserItem[];
    tableId: string;
    additionalInfo?: any;
}) {
    const displayData: SummarizedByUserItem[] = Array.isArray(data) ? data : [];

    return (
        <>
            <ReportTitle title='Summerized By User' />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 1 }}>
                <TableContainer>
                    <Table size='small' id={tableId}>
                        <TableHead>
                            <TableRow>
                                <StyledTableCell>User Name</StyledTableCell>
                                <StyledTableCell>Full Name</StyledTableCell>
                                <StyledTableCell>SubTotal</StyledTableCell>
                                <StyledTableCell>Additional charge</StyledTableCell>
                                <StyledTableCell>Discount</StyledTableCell>
                                <StyledTableCell>Tax</StyledTableCell>
                                <StyledTableCell>Grand Total</StyledTableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {displayData.map((reportData, index) => (
                                <NotBoldRow key={reportData?.userCode || reportData?.employeeCode || index}>
                                    <StyledTableCell>
                                        {(reportData?.userName || reportData?.userCode || '-')?.toUpperCase()}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {reportData?.fullName || '-'}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {typeof reportData?.subTotal === 'number'
                                            ? formatToBirr(reportData.subTotal)
                                            : reportData?.subTotal ?? '-'}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {typeof reportData?.additionalCharge === 'number'
                                            ? formatToBirr(reportData.additionalCharge)
                                            : reportData?.additionalCharge ?? '-'}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {typeof reportData?.discount === 'number'
                                            ? formatToBirr(reportData.discount)
                                            : reportData?.discount ?? '-'}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {typeof reportData?.tax === 'number'
                                            ? formatToBirr(reportData.tax)
                                            : reportData?.tax ?? '-'}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {typeof reportData?.grandTotal === 'number'
                                            ? formatToBirr(reportData.grandTotal)
                                            : reportData?.grandTotal ?? '-'}
                                    </StyledTableCell>
                                </NotBoldRow>
                            ))}
                            <StyledTableRow>
                                <StyledTableCell>
                                    Count: <span style={{ fontWeight: 'bolder' }}>{displayData.length}</span>
                                </StyledTableCell>
                                <StyledTableCell></StyledTableCell>
                                <StyledTableCell style={{ backgroundColor: '#F7DC6F' }}>
                                    {formatToBirr(displayData.reduce((acc, cv) => acc + (Number(cv?.subTotal) || 0), 0))}
                                </StyledTableCell>
                                <StyledTableCell style={{ backgroundColor: '#F7DC6F' }}>
                                    {formatToBirr(
                                        displayData.reduce((acc, cv) => acc + (Number(cv?.additionalCharge) || 0), 0)
                                    )}
                                </StyledTableCell>
                                <StyledTableCell style={{ backgroundColor: '#F7DC6F' }}>
                                    {formatToBirr(displayData.reduce((acc, cv) => acc + (Number(cv?.discount) || 0), 0))}
                                </StyledTableCell>
                                <StyledTableCell style={{ backgroundColor: '#F7DC6F' }}>
                                    {formatToBirr(displayData.reduce((acc, cv) => acc + (Number(cv?.tax) || 0), 0))}
                                </StyledTableCell>
                                <StyledTableCell style={{ backgroundColor: '#F7DC6F' }}>
                                    {formatToBirr(displayData.reduce((acc, cv) => acc + (Number(cv?.grandTotal) || 0), 0))}
                                </StyledTableCell>
                            </StyledTableRow>
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
        </>
    );
}
