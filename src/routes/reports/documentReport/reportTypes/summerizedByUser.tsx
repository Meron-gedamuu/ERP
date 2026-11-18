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

const mockSummerizedUserData = [
    {
        userCode: 'USR-001',
        userName: 'abebe.b',
        fullName: 'Abebe Bikila',
        role: 'Senior Sales Representative',
        subTotal: 145200.0,
        additionalCharge: 1200.0,
        discount: 5000.0,
        totalTaxAmt: 21210.0,
        grandTotal: 162610.0,
    },
    {
        userCode: 'USR-002',
        userName: 'chala.k',
        fullName: 'Chala Kebede',
        role: 'Store Officer',
        subTotal: 98450.0,
        additionalCharge: 800.0,
        discount: 2500.0,
        totalTaxAmt: 14505.0,
        grandTotal: 111255.0,
    },
    {
        userCode: 'USR-003',
        userName: 'tigist.h',
        fullName: 'Tigist Haile',
        role: 'Sales Supervisor',
        subTotal: 210800.0,
        additionalCharge: 2400.0,
        discount: 8000.0,
        totalTaxAmt: 30780.0,
        grandTotal: 235980.0,
    },
    {
        userCode: 'USR-004',
        userName: 'mulugeta.a',
        fullName: 'Mulugeta Assefa',
        role: 'Cashier / Sales',
        subTotal: 76300.0,
        additionalCharge: 500.0,
        discount: 1500.0,
        totalTaxAmt: 11295.0,
        grandTotal: 86595.0,
    },
    {
        userCode: 'USR-005',
        userName: 'selam.t',
        fullName: 'Selam Tesfaye',
        role: 'Sales Representative',
        subTotal: 132600.0,
        additionalCharge: 1100.0,
        discount: 4200.0,
        totalTaxAmt: 19425.0,
        grandTotal: 148925.0,
    },
    {
        userCode: 'USR-006',
        userName: 'dawit.w',
        fullName: 'Dawit Wolde',
        role: 'Sales Representative',
        subTotal: 88900.0,
        additionalCharge: 650.0,
        discount: 3000.0,
        totalTaxAmt: 12982.5,
        grandTotal: 99532.5,
    },
];

export default function SummerizedByUser({
    data,
    tableId,
}: {
    data: any;
    tableId: string;
    additionalInfo?: any;
}) {
    const displayData = Array.isArray(data) && data.length > 0 ? data : mockSummerizedUserData;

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
                            {displayData?.map((reportData: any, index: number) => (
                                <NotBoldRow key={reportData?.userCode || reportData?.usercode || index}>
                                    <StyledTableCell>
                                        {(reportData?.userName || reportData?.personName || reportData?.userCode)?.toUpperCase()}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {reportData?.fullName || reportData?.personName || reportData?.name || reportData?.role || '-'}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {typeof reportData?.subTotal === 'number'
                                            ? formatToBirr(reportData?.subTotal)
                                            : reportData?.subTotal}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {typeof reportData?.additionalCharge === 'number'
                                            ? formatToBirr(reportData?.additionalCharge)
                                            : reportData?.additionalCharge}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {typeof reportData?.discount === 'number'
                                            ? formatToBirr(reportData?.discount)
                                            : reportData?.discount}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {typeof (reportData?.totalTaxAmt ?? reportData?.taxAmount) === 'number'
                                            ? formatToBirr(reportData?.totalTaxAmt ?? reportData?.taxAmount)
                                            : reportData?.totalTaxAmt ?? reportData?.taxAmount}
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {typeof reportData?.grandTotal === 'number'
                                            ? formatToBirr(reportData?.grandTotal)
                                            : reportData?.grandTotal}
                                    </StyledTableCell>
                                </NotBoldRow>
                            ))}
                            <StyledTableRow>
                                <StyledTableCell>
                                    Count: <span style={{ fontWeight: 'bolder' }}>{displayData?.length}</span>
                                </StyledTableCell>
                                <StyledTableCell></StyledTableCell>
                                <StyledTableCell></StyledTableCell>
                                <StyledTableCell style={{ backgroundColor: '#F7DC6F' }}>
                                    {formatToBirr(displayData?.reduce((acc: number, cv: any) => acc + (Number(cv?.subTotal) || 0), 0))}
                                </StyledTableCell>
                                <StyledTableCell style={{ backgroundColor: '#F7DC6F' }}>
                                    {formatToBirr(
                                        displayData?.reduce((acc: number, cv: any) => acc + (Number(cv?.additionalCharge) || 0), 0)
                                    )}
                                </StyledTableCell>
                                <StyledTableCell style={{ backgroundColor: '#F7DC6F' }}>
                                    {formatToBirr(displayData?.reduce((acc: number, cv: any) => acc + (Number(cv?.discount) || 0), 0))}
                                </StyledTableCell>
                                <StyledTableCell style={{ backgroundColor: '#F7DC6F' }}>
                                    {formatToBirr(
                                        displayData?.reduce(
                                            (acc: number, cv: any) => acc + (Number(cv?.totalTaxAmt ?? cv?.taxAmount) || 0),
                                            0
                                        )
                                    )}
                                </StyledTableCell>
                                <StyledTableCell style={{ backgroundColor: '#F7DC6F' }}>
                                    {formatToBirr(displayData?.reduce((acc: number, cv: any) => acc + (Number(cv?.grandTotal) || 0), 0))}
                                </StyledTableCell>
                            </StyledTableRow>
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
        </>
    );
}
