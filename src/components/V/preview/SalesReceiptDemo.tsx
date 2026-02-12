import React, { useState } from 'react';
import { Box, Button, TextField, Typography, Paper } from '@mui/material';
import SalesReceiptEinvoiceSample, { SalesReceiptData } from './salesReceiptEinvoiceSample';

const SalesReceiptDemo: React.FC = () => {
    const [receiptData, setReceiptData] = useState<SalesReceiptData>({
        taxpayerName: 'Taxpayer M',
        taxpayerId: 'N/A, null',
        invoiceNumber: '2-5-2017 ዓ/ም',
        date: '2025-01-10 G.C',
        time: '',
        receiptInvoiceType: 'የሽያጭ ወይም ደረሰኝ (Receipt Invoice)',
        type: 'አይነት / Type: Sales Receipts',
        irn: 'test-669db00693d1c1e8c621a213b1b3cd07a7406adc6b02dc33580f5245c37d942f',
        mrc: 'F433F2DDA5',
        qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=IRN:test-669db00693d1c1e8c621a213b1b3cd07a7406adc6b02dc33580f5245c37d942f',
        seller: {
            name: 'Taxpayer M',
            address: 'N/A',
            city: '101',
            zone: 'N/A',
            woreda: '13',
            kebele: 'N/A',
            hno: 'N/A',
            vatNo: '43256663343256663322',
            tin: '008390736',
            subTin: 'N/A'
        },
        buyer: {
            name: 'Taxpayer A',
            address: 'N/A',
            city: '101',
            zone: 'N/A',
            woreda: '574',
            kebele: 'N/A',
            hno: '101',
            vatNo: 'N/A',
            tin: 'N/A',
            subTin: 'N/A'
        },
        items: [
            {
                no: 1,
                invoiceDocNumber: '77',
                totalInvoiceAmount: 12644.25,
                invoiceCurrency: 'ETB',
                remainingAmount: 11644.25,
                discountGiven: 1000
            }
        ],
        totalInvoiceAmount: 1000,
        amountInWords: 'one thousand birr',
        paymentMethod: 'CASH'
    });

    const handleUpdateField = (field: string, value: any) => {
        setReceiptData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleUpdateSeller = (field: string, value: string) => {
        setReceiptData(prev => ({
            ...prev,
            seller: {
                ...prev.seller,
                [field]: value
            }
        }));
    };

    const handleUpdateBuyer = (field: string, value: string) => {
        setReceiptData(prev => ({
            ...prev,
            buyer: {
                ...prev.buyer,
                [field]: value
            }
        }));
    };

    const handleAddItem = () => {
        const newItem = {
            no: receiptData.items.length + 1,
            invoiceDocNumber: '',
            totalInvoiceAmount: 0,
            invoiceCurrency: 'ETB',
            remainingAmount: 0,
            discountGiven: 0
        };
        setReceiptData(prev => ({
            ...prev,
            items: [...prev.items, newItem]
        }));
    };

    const handleUpdateItem = (index: number, field: string, value: any) => {
        setReceiptData(prev => ({
            ...prev,
            items: prev.items.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            )
        }));
    };

    return (
        <Box sx={{ display: 'flex', gap: 3, p: 3, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
            {/* Control Panel */}
            <Paper sx={{ width: '350px', p: 3, height: 'fit-content', position: 'sticky', top: 20 }}>
                <Typography variant="h6" gutterBottom>
                    Edit Receipt Data
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                    <TextField
                        label="Taxpayer Name"
                        size="small"
                        value={receiptData.taxpayerName}
                        onChange={(e) => handleUpdateField('taxpayerName', e.target.value)}
                    />

                    <TextField
                        label="Invoice Number"
                        size="small"
                        value={receiptData.invoiceNumber}
                        onChange={(e) => handleUpdateField('invoiceNumber', e.target.value)}
                    />

                    <TextField
                        label="Date"
                        size="small"
                        value={receiptData.date}
                        onChange={(e) => handleUpdateField('date', e.target.value)}
                    />

                    <Typography variant="subtitle2" sx={{ mt: 2 }}>Seller Info</Typography>
                    <TextField
                        label="Seller Name"
                        size="small"
                        value={receiptData.seller.name}
                        onChange={(e) => handleUpdateSeller('name', e.target.value)}
                    />
                    <TextField
                        label="Seller TIN"
                        size="small"
                        value={receiptData.seller.tin}
                        onChange={(e) => handleUpdateSeller('tin', e.target.value)}
                    />

                    <Typography variant="subtitle2" sx={{ mt: 2 }}>Buyer Info</Typography>
                    <TextField
                        label="Buyer Name"
                        size="small"
                        value={receiptData.buyer.name}
                        onChange={(e) => handleUpdateBuyer('name', e.target.value)}
                    />
                    <TextField
                        label="Buyer City"
                        size="small"
                        value={receiptData.buyer.city}
                        onChange={(e) => handleUpdateBuyer('city', e.target.value)}
                    />

                    <Typography variant="subtitle2" sx={{ mt: 2 }}>Payment</Typography>
                    <TextField
                        label="Total Amount"
                        size="small"
                        type="number"
                        value={receiptData.totalInvoiceAmount}
                        onChange={(e) => handleUpdateField('totalInvoiceAmount', parseFloat(e.target.value))}
                    />
                    <TextField
                        label="Amount in Words"
                        size="small"
                        value={receiptData.amountInWords}
                        onChange={(e) => handleUpdateField('amountInWords', e.target.value)}
                    />
                    <TextField
                        label="Payment Method"
                        size="small"
                        value={receiptData.paymentMethod}
                        onChange={(e) => handleUpdateField('paymentMethod', e.target.value)}
                    />

                    <Button
                        variant="outlined"
                        onClick={handleAddItem}
                        sx={{ mt: 2 }}
                    >
                        Add Item
                    </Button>
                </Box>
            </Paper>

            {/* Receipt Preview */}
            <Box sx={{ flex: 1 }}>
                <SalesReceiptEinvoiceSample data={receiptData} />
            </Box>
        </Box>
    );
};

export default SalesReceiptDemo;
