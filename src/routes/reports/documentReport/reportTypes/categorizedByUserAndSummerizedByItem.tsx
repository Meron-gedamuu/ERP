import * as React from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import formatToBirr from '../../../../Utils/formatInBirr';
import { styled } from '@mui/material/styles';
import { Typography } from '@mui/material';

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        backgroundColor: theme.palette.common.black,
        color: theme.palette.common.white,
    },
    [`&.${tableCellClasses.body}`]: {
        backgroundColor: '#A3E4D7',
    },
}));

interface CategorizedUserItemDetail {
    articleCode: string;
    articleName: string;
    quantity: number;
    avgAmount: number;
    totalAmount: number;
    totalServCharge: number;
    totalDiscount: number;
    taxAmount: number;
    uomQuantity?: any[];
}

interface CategorizedByUserItem {
    employeeCode: string | null;
    userCode: string | null;
    userName: string | null;
    fullName: string | null;
    totalQuantity: number;
    totalAmount: number;
    totalServCharge: number;
    totalDiscount: number;
    taxAmount: number;
    items: CategorizedUserItemDetail[];
}

export default function CategorizedByUserAndSummerizedByItem({
    data,
    tableId,
    additionalInfo,
}: {
    data: CategorizedByUserItem[];
    tableId: string;
    additionalInfo?: any;
}) {
    const displayData: CategorizedByUserItem[] = Array.isArray(data) ? data : [];

    const totalAmount = displayData.reduce((acc, cv) => acc + (Number(cv?.totalAmount) || 0), 0);
    const totalTax = displayData.reduce((acc, cv) => acc + (Number(cv?.taxAmount) || 0), 0);
    const totalServiceCharge = displayData.reduce((acc, cv) => acc + (Number(cv?.totalServCharge) || 0), 0);
    const totalDiscount =
        displayData.reduce((acc, cv) => acc + (Number(cv?.totalDiscount) || 0), 0) ||
        Number(additionalInfo?.totalDiscount) ||
        0;
    const totalWitholding = Number(additionalInfo?.totalWitholding) || 0;
    const grandTotal = totalAmount + totalTax;
    const netTotal = grandTotal - totalDiscount - totalWitholding;

    return (
        <>
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Typography>Categorized By User And Summerized By Item</Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 1 }}>
                <TableContainer sx={{ border: '1px solid black', p: 1 }} component={Paper}>
                    <Table style={{ border: 'none' }} size='small' aria-label='simple table' id={tableId}>
                        <TableHead>
                            <TableRow>
                                <TableCell>User Name</TableCell>
                                {/* <TableCell>User Code</TableCell> */}
                                <TableCell>Item Code</TableCell>
                                <TableCell>Item Name</TableCell>
                                <TableCell>Qty</TableCell>
                                <TableCell>Average Amount</TableCell>
                                <TableCell>Total Amount</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {displayData.map((userGroup, groupIndex) => {
                                const groupItems = Array.isArray(userGroup?.items) ? userGroup.items : [];
                                const userNameDisplay =
                                    userGroup?.userName || userGroup?.fullName || userGroup?.userCode || 'Unknown User';
                                const groupKey =
                                    userGroup?.userCode || userGroup?.employeeCode || userGroup?.userName || String(groupIndex);

                                return (
                                    <React.Fragment key={groupKey}>
                                        <TableRow>
                                            <StyledTableCell>{userNameDisplay}</StyledTableCell>
                                            {/* <StyledTableCell>{userGroup?.userCode || groupKey}</StyledTableCell> */}
                                            <StyledTableCell />
                                            <StyledTableCell />
                                            <StyledTableCell />
                                            <StyledTableCell />
                                            <StyledTableCell />
                                        </TableRow>
                                        {groupItems.map((rowItem, index) => (
                                            <TableRow key={rowItem?.articleCode || index}>
                                                <TableCell />
                                                {/* <TableCell /> */}
                                                <TableCell>{rowItem?.articleCode}</TableCell>
                                                <TableCell>{rowItem?.articleName}</TableCell>
                                                <TableCell>{rowItem?.quantity}</TableCell>
                                                <TableCell>
                                                    {typeof rowItem?.avgAmount === 'number'
                                                        ? rowItem.avgAmount.toFixed(2)
                                                        : rowItem?.avgAmount}
                                                </TableCell>
                                                <TableCell>
                                                    {typeof rowItem?.totalAmount === 'number'
                                                        ? rowItem.totalAmount.toFixed(2)
                                                        : rowItem?.totalAmount}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        <TableRow>
                                            <TableCell colSpan={2}></TableCell>
                                            <TableCell style={{ border: '1px solid black', backgroundColor: '#F7DC6F' }}>
                                                {userNameDisplay} Total
                                            </TableCell>
                                            <TableCell style={{ border: '1px solid black', backgroundColor: '#F7DC6F' }}>
                                                {userGroup?.totalQuantity ??
                                                    groupItems.reduce((acc, cv) => acc + (Number(cv?.quantity) || 0), 0)}
                                            </TableCell>
                                            <TableCell style={{ border: '1px solid black', backgroundColor: '#F7DC6F' }}>
                                                {formatToBirr(
                                                    groupItems.reduce((acc, cv) => acc + (Number(cv?.avgAmount) || 0), 0)
                                                )}
                                            </TableCell>
                                            <TableCell style={{ border: '1px solid black', backgroundColor: '#F7DC6F' }}>
                                                {formatToBirr(
                                                    userGroup?.totalAmount ??
                                                        groupItems.reduce((acc, cv) => acc + (Number(cv?.totalAmount) || 0), 0)
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    </React.Fragment>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TableContainer>
                <Box sx={{ alignSelf: 'flex-end' }}>
                    <TableContainer>
                        <Table size='small' sx={{ border: '1px solid black' }}>
                            <TableHead></TableHead>
                            <TableBody>
                                <TableRow>
                                    <TableCell sx={{ border: '1px solid black' }}>Subtotal</TableCell>
                                    <TableCell sx={{ border: '1px solid black' }}>{formatToBirr(totalAmount)}</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell sx={{ border: '1px solid black' }}>Additional Charge</TableCell>
                                    <TableCell sx={{ border: '1px solid black' }}>{formatToBirr(totalServiceCharge)}</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell sx={{ border: '1px solid black' }}>TotalTax</TableCell>
                                    <TableCell sx={{ border: '1px solid black' }}>{formatToBirr(totalTax)}</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell sx={{ border: '1px solid black' }}>Grand Total</TableCell>
                                    <TableCell sx={{ border: '1px solid black' }}>{formatToBirr(grandTotal)}</TableCell>
                                </TableRow>
                                <TableRow>
                                    <TableCell sx={{ border: '1px solid black' }}>Total Discount</TableCell>
                                    <TableCell sx={{ border: '1px solid black' }}>{formatToBirr(totalDiscount)}</TableCell>
                                </TableRow>
                                {totalWitholding > 0 && (
                                    <TableRow>
                                        <TableCell sx={{ border: '1px solid black' }}>Total Witholding</TableCell>
                                        <TableCell sx={{ border: '1px solid black' }}>{formatToBirr(totalWitholding)}</TableCell>
                                    </TableRow>
                                )}
                                <TableRow>
                                    <TableCell sx={{ border: '1px solid black' }}>Net Total</TableCell>
                                    <TableCell sx={{ border: '1px solid black' }}>{formatToBirr(netTotal)}</TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            </Box>
        </>
    );
}
