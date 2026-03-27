import React, { useState, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Button } from '@mui/material';
import { Print as PrintIcon } from '@mui/icons-material';
import './SalesReceiptPreview.css';

export interface SalesReceiptItem {
    no: number;
    invoiceDocNumber: string;
    totalInvoiceAmount: number;
    invoiceCurrency: string;
    remainingAmount: number;
    discountGiven: number;
}

export interface SalesReceiptData {
    taxpayerName: string;
    taxpayerId: string;
    invoiceNumber: string;
    date: string;
    time: string;
    receiptInvoiceType: string;
    type: string;
    irn: string;
    mrc: string;
    qrCode?: string;
    seller: {
        name: string;
        address: string;
        city: string;
        zone: string;
        woreda: string;
        kebele: string;
        hno: string;
        vatNo: string;
        tin: string;
        subTin: string;
    };
    buyer: {
        name: string;
        address: string;
        city: string;
        zone: string;
        woreda: string;
        kebele: string;
        hno: string;
        vatNo: string;
        tin: string;
        subTin: string;
    };
    items: SalesReceiptItem[];
    totalInvoiceAmount: number;
    amountInWords: string;
    paymentMethod: string;
}

const defaultData: SalesReceiptData = {
    taxpayerName: 'Taxpayer M',
    taxpayerId: 'N/A, null',
    invoiceNumber: '2-5-2017 ዓ/ም',
    date: '2025-01-10 G.C',
    time: '',
    receiptInvoiceType: 'የሽያጭ ወይም ደረሰኝ (Receipt Invoice)',
    type: 'አይነት / Type: Sales Receipts',
    irn: 'test-669db00693d1c1e8c621a213b1b3cd07a7406adc6b02dc33580f5245c37d942f',
    mrc: 'F433F2DDA5',
    qrCode: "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",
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
};

const SalesReceiptEinvoiceSample: React.FC<{ data?: SalesReceiptData }> = ({ data = defaultData }) => {
    const [receipt] = useState<SalesReceiptData>(data);
    const componentRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
        documentTitle: `Sales_Receipt_${receipt.invoiceNumber}`,
    });

    return (
        <div className="receipt-preview-container">
            <div className="no-print print-button-container">
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<PrintIcon />}
                    onClick={handlePrint}
                    size="small"
                    sx={{ borderRadius: '8px', textTransform: 'none', px: 3 }}
                >
                    Print Receipt
                </Button>
            </div>

            <div className="receipt-card" ref={componentRef}>
                {/* Header Section */}
                <div className="receipt-header">
                    <div className="taxpayer-info">
                        <div className="taxpayer-name">{receipt.taxpayerName}</div>
                        <div className="taxpayer-id">{receipt.taxpayerId}</div>
                    </div>
                    <div className="receipt-meta">
                        <div className="meta-item">
                            <span className="meta-label">ቁ</span>
                            <span className="meta-value">{receipt.invoiceNumber}</span>
                        </div>
                        <div className="meta-item">
                            <span className="meta-label">Date</span>
                            <span className="meta-value">{receipt.date}</span>
                        </div>
                    </div>
                </div>

                {/* Title Section */}
                <div className="receipt-title-section">
                    <div className="receipt-title">{receipt.receiptInvoiceType}</div>
                    <div className="receipt-type">{receipt.type}</div>
                </div>

                {/* IRN/MRC and QR Code Section */}
                <div className="irn-qr-section">
                    <div className="irn-mrc-section">
                        <div className="irn-line">
                            <span className="irn-label">IRN:</span>
                            <span className="irn-value">{receipt.irn}</span>
                        </div>
                        <div className="mrc-line">
                            <span className="mrc-label">MRC:</span>
                            <span className="mrc-value">{receipt.mrc}</span>
                        </div>
                    </div>
                    <div className="qr-section">
                        <div className="qr-box">
                            {receipt.qrCode ? (
                                <img
                                    src={`data:image/png;base64,${receipt.qrCode}`}
                                    alt="QR Code"
                                    className="qr-image"
                                />
                            ) : (
                                <div className="qr-placeholder">QR Code</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* From/To Section */}
                <div className="from-to-section">
                    {/* From Section */}
                    <div className="party-section">
                        <div className="party-header">
                            <span className="party-label-am">ከ</span>
                            <span className="party-label-en">From</span>
                            <span className="party-name">{receipt.seller.name}</span>
                        </div>
                        <div className="party-details">
                            <div className="detail-row">
                                <div className="detail-item">
                                    <div className="detail-label">አድራሻ / Address</div>
                                    <div className="detail-value">{receipt.seller.address}</div>
                                </div>
                                <div className="detail-item">
                                    <div className="detail-label">ከተማ / City/Town</div>
                                    <div className="detail-value">{receipt.seller.city}</div>
                                </div>
                                <div className="detail-item">
                                    <div className="detail-label">ዞን / ከ/ክ/ከተማ / Zone/Sub city</div>
                                    <div className="detail-value">{receipt.seller.zone}</div>
                                </div>
                            </div>
                            <div className="detail-row">
                                <div className="detail-item">
                                    <div className="detail-label">ወረዳ / Woreda</div>
                                    <div className="detail-value">{receipt.seller.woreda}</div>
                                </div>
                                <div className="detail-item">
                                    <div className="detail-label">ቀበሌ / Kebele</div>
                                    <div className="detail-value">{receipt.seller.kebele}</div>
                                </div>
                                <div className="detail-item">
                                    <div className="detail-label">የቤ.ቁ / H/No</div>
                                    <div className="detail-value">{receipt.seller.hno}</div>
                                </div>
                            </div>
                            <div className="detail-full">
                                <div className="detail-label">የሻጭ ታ.እ.ታ ቁጥር / Seller's VAT Reg.No</div>
                                <div className="detail-value">{receipt.seller.vatNo}</div>
                            </div>
                            <div className="detail-row">
                                <div className="detail-item">
                                    <div className="detail-label">የሻጭ የግብር ከፋይ መለያ ቁጥር / Seller's TIN</div>
                                    <div className="detail-value">{receipt.seller.tin}</div>
                                </div>
                                <div className="detail-item">
                                    <div className="detail-label">ንዑስ-ሰ / Sub-TIN</div>
                                    <div className="detail-value">{receipt.seller.subTin}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* To Section */}
                    <div className="party-section">
                        <div className="party-header">
                            <span className="party-label-am">ለ</span>
                            <span className="party-label-en">To</span>
                            <span className="party-name">{receipt.buyer.name}</span>
                        </div>
                        <div className="party-details">
                            <div className="detail-row">
                                <div className="detail-item">
                                    <div className="detail-label">አድራሻ / Address</div>
                                    <div className="detail-value">{receipt.buyer.address}</div>
                                </div>
                                <div className="detail-item">
                                    <div className="detail-label">ከተማ / City/Town</div>
                                    <div className="detail-value">{receipt.buyer.city}</div>
                                </div>
                                <div className="detail-item">
                                    <div className="detail-label">ዞን / ከ/ክ/ከተማ / Zone/Sub city</div>
                                    <div className="detail-value">{receipt.buyer.zone}</div>
                                </div>
                            </div>
                            <div className="detail-row">
                                <div className="detail-item">
                                    <div className="detail-label">ወረዳ / Woreda</div>
                                    <div className="detail-value">{receipt.buyer.woreda}</div>
                                </div>
                                <div className="detail-item">
                                    <div className="detail-label">ቀበሌ / Kebele</div>
                                    <div className="detail-value">{receipt.buyer.kebele}</div>
                                </div>
                                <div className="detail-item">
                                    <div className="detail-label">የቤ.ቁ / H/No</div>
                                    <div className="detail-value">{receipt.buyer.hno}</div>
                                </div>
                            </div>
                            <div className="detail-full">
                                <div className="detail-label">የገዢ ታ.እ.ታ ቁጥር / Customer's VAT Reg.No</div>
                                <div className="detail-value">{receipt.buyer.vatNo}</div>
                            </div>
                            <div className="detail-row">
                                <div className="detail-item">
                                    <div className="detail-label">የገዢ የግብር ከፋይ መለያ ቁጥር / Customer's TIN</div>
                                    <div className="detail-value">{receipt.buyer.tin}</div>
                                </div>
                                <div className="detail-item">
                                    <div className="detail-label">ንዑስ-ሰ / Sub-TIN</div>
                                    <div className="detail-value">{receipt.buyer.subTin}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Items Table */}
                <table className="receipt-table">
                    <thead>
                        <tr>
                            <th>ተ/ቁ / No.</th>
                            <th>የደረሰኝ ቁጥር / Invoice Doc. Number</th>
                            <th>የደረሰኝ ጠቅላላ ወጪ(ብር) / Total Invoice Amount</th>
                            <th>የገንዘብ ዓይነት / Invoice Currency</th>
                            <th>የቀረ ወጪ(ብር) / Remaining Amount</th>
                            <th>የተሰጠ ቅናሽ / Discount Given</th>
                        </tr>
                    </thead>
                    <tbody>
                        {receipt.items.map((item, index) => (
                            <tr key={index}>
                                <td>{item.no}</td>
                                <td>{item.invoiceDocNumber}</td>
                                <td className="text-right">{item.totalInvoiceAmount.toFixed(2)}</td>
                                <td>{item.invoiceCurrency}</td>
                                <td className="text-right">{item.remainingAmount.toFixed(2)}</td>
                                <td className="text-right">{item.discountGiven}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Total Section */}
                <div className="total-section">
                    <div className="total-label">
                        Total Invoice Amount (ETB) /ጠቅላላ የደረሰኝ ወጪ(ብር) (ብር)
                    </div>
                    <div className="total-value">{receipt.totalInvoiceAmount}</div>
                </div>

                {/* Amount in Words */}
                <div className="words-section">
                    <div className="words-label">ጠቅላላ ዋጋ በፊደል ብር<br />In Words Birr</div>
                    <div className="words-value">{receipt.amountInWords}</div>
                </div>

                {/* Payment Method */}
                <div className="payment-section">
                    <div className="payment-label">የክፍያ ሁኔታ / Mode of Payment</div>
                    <div className="payment-value">አይነት / Type/Method <u>{receipt.paymentMethod}</u></div>
                </div>
            </div>
        </div>
    );
};

export default SalesReceiptEinvoiceSample;