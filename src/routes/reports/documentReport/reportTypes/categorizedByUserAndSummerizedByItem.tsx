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
import { constructData } from '../../../../Utils/groupData';

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        backgroundColor: theme.palette.common.black,
        color: theme.palette.common.white,
    },
    [`&.${tableCellClasses.body}`]: {
        backgroundColor: '#A3E4D7',
    },
}));

const mockCategorizedUserData = [
    {
        userCode: 'USR-001',
        userName: 'Abebe Bikila',
        fullName: 'Abebe Bikila',
        articleCode: 'ART-00101',
        articleName: 'Reinforcement Steel Bar 12mm',
        quantity: 120,
        avgAmount: 1150.0,
        totalAmount: 138000.0,
        taxAmount: 20700.0,
        totalServCharge: 1000.0,
    },
    {
        userCode: 'USR-001',
        userName: 'Abebe Bikila',
        fullName: 'Abebe Bikila',
        articleCode: 'ART-00102',
        articleName: 'Ordinary Portland Cement 50kg',
        quantity: 45,
        avgAmount: 760.0,
        totalAmount: 34200.0,
        taxAmount: 5130.0,
        totalServCharge: 500.0,
    },
    {
        userCode: 'USR-002',
        userName: 'Chala Kebede',
        fullName: 'Chala Kebede',
        articleCode: 'ART-00201',
        articleName: 'Corrugated Iron Sheet 32G',
        quantity: 80,
        avgAmount: 620.0,
        totalAmount: 49600.0,
        taxAmount: 7440.0,
        totalServCharge: 400.0,
    },
    {
        userCode: 'USR-002',
        userName: 'Chala Kebede',
        fullName: 'Chala Kebede',
        articleCode: 'ART-00205',
        articleName: 'Binding Wire 1.5mm (Coil)',
        quantity: 25,
        avgAmount: 1450.0,
        totalAmount: 36250.0,
        taxAmount: 5437.5,
        totalServCharge: 350.0,
    },
    {
        userCode: 'USR-003',
        userName: 'Tigist Haile',
        fullName: 'Tigist Haile',
        articleCode: 'ART-00301',
        articleName: 'Hollow Concrete Block (HCB) 15cm',
        quantity: 1500,
        avgAmount: 42.0,
        totalAmount: 63000.0,
        taxAmount: 9450.0,
        totalServCharge: 1200.0,
    },
    {
        userCode: 'USR-003',
        userName: 'Tigist Haile',
        fullName: 'Tigist Haile',
        articleCode: 'ART-00308',
        articleName: 'Ceramic Floor Tiles 40x40',
        quantity: 90,
        avgAmount: 950.0,
        totalAmount: 85500.0,
        taxAmount: 12825.0,
        totalServCharge: 800.0,
    },
    {
        userCode: 'USR-004',
        userName: 'Mulugeta Assefa',
        fullName: 'Mulugeta Assefa',
        articleCode: 'ART-00402',
        articleName: 'Emulsion Wall Paint 20L (White)',
        quantity: 35,
        avgAmount: 2200.0,
        totalAmount: 77000.0,
        taxAmount: 11550.0,
        totalServCharge: 600.0,
    },
];

export default function CategorizedByUserAndSummerizedByItem({
    data,
    tableId,
    additionalInfo,
}: {
    data: any;
    tableId: string;
    additionalInfo?: any;
}) {
    const displayData = Array.isArray(data) && data.length > 0 ? data : mockCategorizedUserData;
    const groupingKey = displayData.some((item: any) => item?.userCode)
        ? 'userCode'
        : displayData.some((item: any) => item?.usercode)
            ? 'usercode'
            : 'consigneeCode';
    const modifiedData = constructData(displayData, groupingKey);

    const totalAmount = displayData?.reduce((acc: number, cv: any) => acc + (Number(cv?.totalAmount) || 0), 0);
    const totalTax = displayData?.reduce(
        (acc: number, cv: any) => acc + (Number(cv?.taxAmount ?? cv?.totalTaxAmt) || 0),
        0
    );
    const totalServiceCharge = displayData?.reduce(
        (acc: number, cv: any) => acc + (Number(cv?.totalServCharge ?? cv?.additionalCharge) || 0),
        0
    );
    const totalDiscount = Number(additionalInfo?.totalDiscount) || 0;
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
                            {Object.keys(modifiedData)?.map((key: string) => {
                                const groupItems = modifiedData[key] || [];
                                const firstItem = groupItems?.at(0);
                                const userNameDisplay =
                                    firstItem?.userName || firstItem?.personName || firstItem?.fullName || 'User ' + key;
                                const userCodeDisplay = firstItem?.userCode || firstItem?.usercode || key;

                                return (
                                    <React.Fragment key={key}>
                                        <TableRow>
                                            <StyledTableCell>{userNameDisplay}</StyledTableCell>
                                            {/* <StyledTableCell>{userCodeDisplay}</StyledTableCell> */}
                                            <StyledTableCell />
                                            <StyledTableCell />
                                            <StyledTableCell />
                                            <StyledTableCell />
                                            <StyledTableCell />
                                        </TableRow>
                                        {groupItems?.map((rowItem: any, index: number) => (
                                            <TableRow key={rowItem?.articleCode || index}>
                                                <TableCell />
                                                {/* <TableCell /> */}
                                                <TableCell>{rowItem?.articleCode}</TableCell>
                                                <TableCell>{rowItem?.articleName}</TableCell>
                                                <TableCell>{rowItem?.quantity}</TableCell>
                                                <TableCell>
                                                    {typeof rowItem?.avgAmount === 'number'
                                                        ? rowItem?.avgAmount.toFixed(2)
                                                        : rowItem?.avgAmount}
                                                </TableCell>
                                                <TableCell>
                                                    {typeof rowItem?.totalAmount === 'number'
                                                        ? rowItem?.totalAmount.toFixed(2)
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
                                                {groupItems?.reduce((acc: any, cv: any) => acc + (Number(cv?.quantity) || 0), 0)}
                                            </TableCell>
                                            <TableCell style={{ border: '1px solid black', backgroundColor: '#F7DC6F' }}>
                                                {formatToBirr(
                                                    groupItems?.reduce((acc: any, cv: any) => acc + (Number(cv?.avgAmount) || 0), 0)
                                                )}
                                            </TableCell>
                                            <TableCell style={{ border: '1px solid black', backgroundColor: '#F7DC6F' }}>
                                                {formatToBirr(
                                                    groupItems?.reduce((acc: any, cv: any) => acc + (Number(cv?.totalAmount) || 0), 0)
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
