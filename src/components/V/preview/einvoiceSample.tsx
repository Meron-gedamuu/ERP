import React, { useState, useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Button } from '@mui/material';
import { Print as PrintIcon } from '@mui/icons-material';
import './EInvoicePreview.css';

export interface EInvoiceItem {
    no: number;
    description: string;
    natureOfSupply: string;
    uom: string;
    qty: number;
    price: number;
    tax: string;
    total: number;
}

export interface EInvoiceData {
    invoiceNo: string;
    date: string;
    time: string;
    traderInfo: {
        logo?: string;
        name: string;
        registeredNames: string;
        taxpayerName: string;
        address: string;
    };
    invoiceTitle: string;
    subTitle: string;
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
        vatRegistrationDate: string;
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
        vatRegistrationDate: string;
    };
    items: EInvoiceItem[];
    totals: {
        totalEtb: number;
        taxableTotal: number;
        taxRate: number;
        taxAmount: number;
        totalIncludingTax: number;
        withheldAmount: number;
        collectedAmount: number | string;
        exchangeRate: string;
    };
    amountInWords: string;
    payment: {
        method: string;
        reference: string;
        serviceProvider: string;
        voucherNo: string;
    };
    ticket: {
        no: string;
        from: string;
        to: string;
    };
    bottomInfo: string;
}

const defaultData: EInvoiceData = {
    invoiceNo: "1",
    date: "27-03-2025",
    time: "09:27:33",
    qrCode: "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",
    traderInfo: {
        name: "Tekeba plc 10",
        registeredNames: "{{በንግድ ፈቃድ የተመዘገቡ የዘርፍ ስያሜዎች}}",
        taxpayerName: "{{የግለሰብ ግብር ከፋይ ስም}}",
        address: "{{አድራሻና የንግድ ስም}}"
    },
    invoiceTitle: "{{የታክስ አይነት}} ደረሰኝ (B2C Invoice)",
    subTitle: "({{አይነት}}) ሽያጭ (N/A Sales)",
    irn: "4db7889452e33193ec4dc0c7e7b073b2e274de1360e89fc794b458b697565b42",
    mrc: "4C814F5A3C",
    seller: {
        name: "Tekeba plc 10",
        address: "",
        city: "101",
        zone: "",
        woreda: "13",
        kebele: "",
        hno: "",
        vatNo: "43256663343256663322",
        tin: "0095419509",
        subTin: "",
        vatRegistrationDate: "N/A"
    },
    buyer: {
        name: "Hollee Lyons",
        address: "",
        city: "101",
        zone: "N/A",
        woreda: "N/A",
        kebele: "N/A",
        hno: "903",
        vatNo: "N/A",
        tin: "N/A",
        subTin: "N/A",
        vatRegistrationDate: "N/A"
    },
    items: [
        { no: 1, description: "Carson Rodgers", natureOfSupply: "Goods", uom: "kilogram", qty: 1, price: 275, tax: "VATEX", total: 275 },
        { no: 2, description: "Beverly updated", natureOfSupply: "Goods", uom: "kilogram", qty: 1, price: 333, tax: "VATEX", total: 333 }
    ],
    totals: {
        totalEtb: 608,
        taxableTotal: 608,
        taxRate: 15,
        taxAmount: 608,
        totalIncludingTax: 608,
        withheldAmount: 0,
        collectedAmount: "N/A",
        exchangeRate: ""
    },
    amountInWords: "N/A",
    payment: {
        method: "CASH",
        reference: "N/A",
        serviceProvider: "N/A",
        voucherNo: "N/A"
    },
    ticket: {
        no: "",
        from: "N/A",
        to: "N/A"
    },
    bottomInfo: "በN/A በ N/A ቅ/ፅ/ ቤት በN/A ቀን N/A ወር N/A ዓ/ም በኮምፒውተር ፕሮግራም ጥቅም ላይ እንዲውል የተፈቀደ።"
};

const EInvoiceSample: React.FC<{ data?: EInvoiceData }> = ({ data = defaultData }) => {
    const [invoice] = useState<EInvoiceData>(data);
    const componentRef = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
        documentTitle: `Invoice_${invoice.invoiceNo}`,
    });

    return (
        <div className="invoice-preview-container">
            <div className="no-print print-button-container">
                <Button
                    variant="contained"
                    color="primary"
                    startIcon={<PrintIcon />}
                    onClick={handlePrint}
                    size="small"
                    sx={{ borderRadius: '8px', textTransform: 'none', px: 3 }}
                >
                    Print
                </Button>
            </div>

            <div className="invoice-card" ref={componentRef}>
                {/* Main Header */}
                <div className="main-header">
                    <div className="trader-info">
                        <div className="logo-box">
                            {invoice.traderInfo.logo ? <img src={invoice.traderInfo.logo} alt="Logo" /> : "{{Trader's permitted Logo image}}"}
                        </div>
                        <div className="trader-text">
                            <div>{invoice.traderInfo.registeredNames}</div>
                            <div>{invoice.traderInfo.taxpayerName}</div>
                            <div>{invoice.traderInfo.address}</div>
                        </div>
                    </div>

                    <div className="invoice-meta">
                        <div className="meta-row">
                            <div className="meta-labels">
                                <span>የደረሰኝ ቁጥር</span>
                                <span>Invoice No</span>
                            </div>
                            <div className="meta-value">{invoice.invoiceNo}</div>
                        </div>
                        <div className="meta-row">
                            <div className="meta-labels">
                                <span>ቀን</span>
                                <span>Date</span>
                            </div>
                            <div className="meta-value" style={{ minWidth: '120px' }}>
                                {invoice.date}
                                <div style={{ fontSize: '10px', borderTop: '1px solid #ddd', marginTop: '2px' }}>{invoice.time}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Title and IRN/MRC */}
                <div style={{ textAlign: 'center', marginBottom: '10px' }}>
                    <div style={{ fontSize: '14px', fontWeight: 'bold' }}>{invoice.invoiceTitle}</div>
                    <div style={{ fontSize: '12px' }}>{invoice.subTitle}</div>
                </div>

                <div className="qr-irn-container">
                    <div className="irn-mrc-box">
                        <div>
                            <span className="label">IRN:</span>
                            <span className="value" style={{ borderBottom: '1px solid #000', paddingBottom: '1px' }}>{invoice.irn}</span>
                        </div>
                        <div style={{ marginTop: '5px' }}>
                            <span className="label">MRC:</span>
                            <span className="value" style={{ borderBottom: '1px solid #000', paddingBottom: '1px' }}>{invoice.mrc}</span>
                        </div>
                    </div>
                    <div>
                        {/* QR Code */}
                        <div className="qr-container-box">
                            {invoice.qrCode ? (
                                <img
                                    src={`data:image/png;base64,${invoice.qrCode}`}
                                    alt="QR Code"
                                    className="qr-image"
                                />
                            ) : (
                                <div className="qr-placeholder">QR Code</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Addresses */}
                <div className="addresses">
                    {/* From Section */}
                    <div className="address-col">
                        <div className="address-header">
                            <span className="label">ከ</span>
                            <span className="label-en">From</span>
                            <span className="value">{invoice.seller.name}</span>
                        </div>
                        <div className="grid-3">
                            <div className="label-pair">
                                <div className="pair-labels">አድራሻ / Address</div>
                                <div className="pair-value">{invoice.seller.address}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">ከተማ / City/Town</div>
                                <div className="pair-value">{invoice.seller.city}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">ዞን / ከ/ክ/ከተማ / Zone/Sub city</div>
                                <div className="pair-value">{invoice.seller.zone}</div>
                            </div>
                        </div>
                        <div className="grid-3" style={{ marginTop: '10px' }}>
                            <div className="label-pair">
                                <div className="pair-labels">ወረዳ / Woreda</div>
                                <div className="pair-value">{invoice.seller.woreda}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">ቀበሌ / Kebele</div>
                                <div className="pair-value">{invoice.seller.kebele}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">የቤ.ቁ / H/No</div>
                                <div className="pair-value">{invoice.seller.hno}</div>
                            </div>
                        </div>
                        <div className="label-pair" style={{ marginTop: '10px' }}>
                            <div className="pair-labels">የሻጭ ታ.እ.ታ ቁጥር / Seller's VAT Reg.No</div>
                            <div className="pair-value">{invoice.seller.vatNo}</div>
                        </div>
                        <div className="grid-2" style={{ marginTop: '10px' }}>
                            <div className="label-pair">
                                <div className="pair-labels">የሻጭ የግብር ከፋይ መለያ ቁጥር / Seller's TIN</div>
                                <div className="pair-value">{invoice.seller.tin}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">ንዑስ-ሰ / Sub-TIN</div>
                                <div className="pair-value">{invoice.seller.subTin}</div>
                            </div>
                        </div>
                        <div className="label-pair" style={{ marginTop: '10px' }}>
                            <div className="pair-labels">ለታ.እ.ታ የተመዘገቡበት ቀን / Date of VAT Registration</div>
                            <div className="pair-value">{invoice.seller.vatRegistrationDate}</div>
                        </div>
                    </div>

                    {/* To Section */}
                    <div className="address-col">
                        <div className="address-header">
                            <span className="label">ለ</span>
                            <span className="label-en">To</span>
                            <span className="value">{invoice.buyer.name}</span>
                        </div>
                        <div className="grid-3">
                            <div className="label-pair">
                                <div className="pair-labels">አድራሻ / Address</div>
                                <div className="pair-value">{invoice.buyer.address}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">ከተማ / City/Town</div>
                                <div className="pair-value">{invoice.buyer.city}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">ዞን / ከ/ክ/ከተማ / Zone/Sub city</div>
                                <div className="pair-value">{invoice.buyer.zone}</div>
                            </div>
                        </div>
                        <div className="grid-3" style={{ marginTop: '10px' }}>
                            <div className="label-pair">
                                <div className="pair-labels">ወረዳ / Woreda</div>
                                <div className="pair-value">{invoice.buyer.woreda}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">ቀበሌ / Kebele</div>
                                <div className="pair-value">{invoice.buyer.kebele}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">የቤ.ቁ / H/No</div>
                                <div className="pair-value">{invoice.buyer.hno}</div>
                            </div>
                        </div>
                        <div className="label-pair" style={{ marginTop: '10px' }}>
                            <div className="pair-labels">የገዢ ታ.እ.ታ ቁጥር / Customer's VAT Reg.No</div>
                            <div className="pair-value">{invoice.buyer.vatNo}</div>
                        </div>
                        <div className="grid-2" style={{ marginTop: '10px' }}>
                            <div className="label-pair">
                                <div className="pair-labels">የገዢ የግብር ከፋይ መለያ ቁጥር / Customer's TIN</div>
                                <div className="pair-value">{invoice.buyer.tin}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">ንዑስ-ሰ / Sub-TIN</div>
                                <div className="pair-value">{invoice.buyer.subTin}</div>
                            </div>
                        </div>
                        <div className="label-pair" style={{ marginTop: '10px' }}>
                            <div className="pair-labels">ለታ.እ.ታ የተመዘገቡበት ቀን / Date of VAT Registration</div>
                            <div className="pair-value">{invoice.buyer.vatRegistrationDate}</div>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <table className="items-table" style={{ marginTop: '15px' }}>
                    <thead>
                        <tr>
                            <th>ተ/ቁ / No.</th>
                            <th>የዕቃው አይነት / Description</th>
                            <th>ምድብ / Nature of Supply</th>
                            <th>መጠኪያ / UoM</th>
                            <th className="text-right">ብዛት / Quantity</th>
                            <th className="text-right">የአንዱ ዋጋ / Unit Price</th>
                            <th className="text-right">ታክስ ኮድ / Tax Code</th>
                            <th className="text-right">ጠቅላላ ዋጋ / Total Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoice.items.map((item, index) => (
                            <tr key={index}>
                                <td>{item.no}</td>
                                <td>{item.description}</td>
                                <td>{item.natureOfSupply}</td>
                                <td>{item.uom}</td>
                                <td className="text-right">{item.qty}</td>
                                <td className="text-right">{item.price}</td>
                                <td className="text-right">{item.tax}</td>
                                <td className="text-right">{item.total}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Summary Section */}
                <div className="totals-container">
                    <div className="total-row">
                        <span className="total-label">ድምር / Total ETB</span>
                        <span className="total-val">{invoice.totals.totalEtb}</span>
                    </div>
                    <div className="total-row">
                        <span className="total-label">ታክስ የሚከፈልበት ድምር / Taxable Total</span>
                        <span className="total-val">{invoice.totals.taxableTotal}</span>
                    </div>
                    <div className="total-row">
                        <span className="total-label">ታክስ / Tax {invoice.totals.taxRate}%</span>
                        <span className="total-val">{invoice.totals.taxAmount}</span>
                    </div>
                    <div className="total-row" style={{ fontWeight: 'bold' }}>
                        <span className="total-label">ጠቅላላ ዋጋ ከታክስ ጋር / Total including Tax</span>
                        <span className="total-val">{invoice.totals.totalIncludingTax}</span>
                    </div>
                    <div className="total-row">
                        <span className="total-label">በግዢ ተይዞ የቀረ መጠን / Withheld Amount</span>
                        <span className="total-val">{invoice.totals.withheldAmount}</span>
                    </div>
                    <div className="total-row">
                        <span className="total-label">የተከፈለ መጠን / Collected Amount</span>
                        <span className="total-val">{invoice.totals.collectedAmount}</span>
                    </div>
                    <div className="total-row">
                        <span className="total-label">Exchange Rate to Birr</span>
                        <span className="total-val">{invoice.totals.exchangeRate}</span>
                    </div>
                </div>

                {/* Amount in Words */}
                <div className="words-section" style={{ borderTop: '1px solid #ddd', paddingTop: '10px' }}>
                    <div className="words-label">ጠቅላላ ዋጋ በፊደል ብር <br /> In Words Birr</div>
                    <div className="words-value">{invoice.amountInWords}</div>
                </div>

                {/* Footer details */}
                <div className="footer-details" style={{ marginTop: '20px' }}>
                    <div>
                        <div style={{ display: 'flex', gap: '40px' }}>
                            <div>
                                <div className="footer-input-label">የክፍያ ሁኔታ/ Mode of Payment</div>
                                <div className="footer-input-val">አይነት / Type/Method <u>{invoice.payment.method}</u></div>
                            </div>
                            <div>
                                <div className="footer-input-label">ማጣቀሻ / Reference</div>
                                <div className="footer-input-val"><u>{invoice.payment.reference}</u></div>
                            </div>
                        </div>
                        <div style={{ marginTop: '15px' }}>
                            <div className="footer-input-label">አገልግሎት ሰጪ / Service Provider <u>{invoice.payment.serviceProvider}</u></div>
                        </div>
                        <div style={{ marginTop: '15px' }}>
                            <div className="footer-input-label">የቫውቸር ቁጥር / Voucher No <u>{invoice.payment.voucherNo}</u></div>
                        </div>
                    </div>

                    <div>
                        <div style={{ display: 'flex', gap: '20px' }}>
                            <div>
                                <div className="footer-input-label">ቲኬት / Ticket</div>
                                <div className="footer-input-val">h <u>{invoice.ticket.from}</u></div>
                            </div>
                            <div style={{ alignSelf: 'flex-end' }}>
                                <div className="footer-input-val">እስከ <u>{invoice.ticket.to}</u></div>
                            </div>
                        </div>
                        <div className="receiver-sign" style={{ marginTop: '30px' }}>
                            <div className="receiver-sign-label">የተቀባዩ ስምና ፊርማ / Receiver Name & Signature</div>
                            <div className="receiver-sign-line">{invoice.buyer.name}</div>
                        </div>
                    </div>
                </div>

                {/* Bottom line */}
                <div className="system-info" style={{ textAlign: 'center', marginTop: '30px' }}>
                    {invoice.bottomInfo}
                </div>
            </div>
        </div>
    );
};

export default EInvoiceSample;