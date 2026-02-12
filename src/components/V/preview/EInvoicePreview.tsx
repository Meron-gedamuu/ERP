import React, { useState } from 'react';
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
    items: EInvoiceItem[];
    totals: {
        totalEtb: number;
        taxableTotal: number;
        tax: number;
        totalIncludingTax: number;
        withheldAmount: number;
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
    traderInfo: {
        name: "Tekeba plc 10",
        registeredNames: "የንግድ ፈቃድ የተመዘገቡ የንግድ ስሞች",
        taxpayerName: "የግለሰብ ግብር ከፋይ ስም",
        address: "አድራሻና የንግድ ስም"
    },
    invoiceTitle: "የታክስ ደረሰኝ(B2C Invoice)",
    subTitle: "(N/A Sales)",
    irn: "4db7889452e33193ec4dc0c7e7b073b2e274de1360e89fc794b458b697565b42",
    mrc: "4C814F5A3C",
    seller: {
        name: "Tekeba plc 10",
        address: "",
        city: "101",
        zone: "N/A",
        woreda: "13",
        kebele: "N/A",
        hno: "N/A",
        vatNo: "43256663343256663322",
        tin: "0095419509",
        subTin: "N/A"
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
        subTin: "N/A"
    },
    items: [
        { no: 1, description: "Carson Rodgers", natureOfSupply: "Goods", uom: "kilogram", qty: 1, price: 275, tax: "VATEX", total: 275 },
        { no: 2, description: "Beverly updated", natureOfSupply: "Goods", uom: "kilogram", qty: 1, price: 333, tax: "VATEX", total: 333 }
    ],
    totals: {
        totalEtb: 608,
        taxableTotal: 608,
        tax: 0,
        totalIncludingTax: 608,
        withheldAmount: 0
    },
    amountInWords: "Six Hundred and Eight Birr Only",
    payment: {
        method: "CASH",
        reference: "N/A",
        serviceProvider: "N/A",
        voucherNo: "N/A"
    },
    ticket: {
        no: "N/A",
        from: "N/A",
        to: "N/A"
    },
    bottomInfo: "በN/A በ N/A ቅ/ፅ/ ቤት በN/A ቀን N/A ወር N/A ዓ/ም በኮምፒውተር ፕሮግራም ጥቅም ላይ እንዲውል የተፈቀደ።"
};

const EInvoicePreview: React.FC<{ data?: EInvoiceData }> = ({ data = defaultData }) => {
    const [invoice] = useState<EInvoiceData>(data);

    return (
        <div className="invoice-preview-container">
            <div className="invoice-card">
                {/* Main Header */}
                <div className="main-header">
                    <div className="trader-info">
                        <div className="logo-box">{invoice.traderInfo.logo || "Trader's Logo"}</div>
                        <div className="trader-text">
                            <div className="trader-name">{invoice.traderInfo.name}</div>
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
                            <div className="meta-value" style={{ minWidth: '180px' }}>{invoice.date}</div>
                        </div>
                        <div className="meta-row">
                            <div className="meta-labels">
                                <span>ሰአት</span>
                                <span>Time</span>
                            </div>
                            <div className="meta-value" style={{ minWidth: '180px' }}>{invoice.time}</div>
                        </div>
                    </div>
                </div>

                {/* Title */}
                <div className="title-section">
                    <h1>{invoice.invoiceTitle}</h1>
                    <p>{invoice.subTitle}</p>
                </div>

                {/* IRN / MRC & QR */}
                <div className="qr-irn-container">
                    <div className="irn-mrc-box">
                        <div>
                            <span className="label">IRN:</span>
                            <span className="value">{invoice.irn}</span>
                        </div>
                        <div>
                            <span className="label">MRC:</span>
                            <span className="value">{invoice.mrc}</span>
                        </div>
                    </div>
                    <div className="qr-box">
                        {/* Static QR placeholder for now */}
                        <div className="qr-pixel"></div><div></div><div className="qr-pixel"></div><div></div>
                        <div></div><div className="qr-pixel"></div><div></div><div className="qr-pixel"></div>
                        <div className="qr-pixel"></div><div></div><div className="qr-pixel"></div><div></div>
                        <div></div><div className="qr-pixel"></div><div></div><div className="qr-pixel"></div>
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
                                <div className="pair-labels">ከተማ / City / Town</div>
                                <div className="pair-value">{invoice.seller.city}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">ዞን / Zone / Sub city</div>
                                <div className="pair-value">{invoice.seller.zone}</div>
                            </div>
                        </div>
                        <div className="grid-3">
                            <div className="label-pair">
                                <div className="pair-labels">ወረዳ / Woreda</div>
                                <div className="pair-value">{invoice.seller.woreda}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">ቀበሌ / Kebele</div>
                                <div className="pair-value">{invoice.seller.kebele}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">የቤ.ቁ / H / No</div>
                                <div className="pair-value">{invoice.seller.hno}</div>
                            </div>
                        </div>
                        <div className="label-pair">
                            <div className="pair-labels">የሽያጭ ታ.እ.ታ ቁጥር / Seller's VAT Reg.No</div>
                            <div className="pair-value">{invoice.seller.vatNo}</div>
                        </div>
                        <div className="grid-2">
                            <div className="label-pair">
                                <div className="pair-labels">የሽያጭ የግብር ከፋይ መለያ ቁጥር / Seller's TIN</div>
                                <div className="pair-value">{invoice.seller.tin}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">ንዑስ-ሰ / Sub-TIN</div>
                                <div className="pair-value">{invoice.seller.subTin}</div>
                            </div>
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
                                <div className="pair-labels">ከተማ / City / Town</div>
                                <div className="pair-value">{invoice.buyer.city}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">ዞን / Zone / Sub city</div>
                                <div className="pair-value">{invoice.buyer.zone}</div>
                            </div>
                        </div>
                        <div className="grid-3">
                            <div className="label-pair">
                                <div className="pair-labels">ወረዳ / Woreda</div>
                                <div className="pair-value">{invoice.buyer.woreda}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">ቀበሌ / Kebele</div>
                                <div className="pair-value">{invoice.buyer.kebele}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">የቤ.ቁ / H / No</div>
                                <div className="pair-value">{invoice.buyer.hno}</div>
                            </div>
                        </div>
                        <div className="label-pair">
                            <div className="pair-labels">የገዢ ታ.እ.ታ ቁጥር / Customer's VAT Reg.No</div>
                            <div className="pair-value">{invoice.buyer.vatNo}</div>
                        </div>
                        <div className="grid-2">
                            <div className="label-pair">
                                <div className="pair-labels">የገዢ የግብር ከፋይ መለያ ቁጥር / Customer's TIN</div>
                                <div className="pair-value">{invoice.buyer.tin}</div>
                            </div>
                            <div className="label-pair">
                                <div className="pair-labels">ንዑስ-ሰ / Sub-TIN</div>
                                <div className="pair-value">{invoice.buyer.subTin}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <table className="items-table">
                    <thead>
                        <tr>
                            <th>ተ/ቁ / No.</th>
                            <th>የእቃው አይነት / Description</th>
                            <th>ምድብ / Nature of Supply</th>
                            <th>መጠኪያ / UoM</th>
                            <th className="text-center">ብዛት / Qty</th>
                            <th className="text-center">የአንዱ ዋጋ / Price</th>
                            <th className="text-center">ታክስ ኮድ / Tax</th>
                            <th className="text-right">ጠቅላላ / Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoice.items.map((item, index) => (
                            <tr key={index}>
                                <td>{item.no}</td>
                                <td><b>{item.description}</b></td>
                                <td>{item.natureOfSupply}</td>
                                <td>{item.uom}</td>
                                <td className="text-center">{item.qty}</td>
                                <td className="text-center">{item.price}</td>
                                <td className="text-center">{item.tax}</td>
                                <td className="text-right">{item.total}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Summary */}
                <div className="totals-container">
                    <div className="total-row">
                        <span className="total-label">ድምር(ETB) / Total ETB</span>
                        <span className="total-val">{invoice.totals.totalEtb}</span>
                    </div>
                    <div className="total-row">
                        <span className="total-label">ታክስ የሚከፈልበት ድምር / Taxable Total</span>
                        <span className="total-val">{invoice.totals.taxableTotal}</span>
                    </div>
                    <div className="total-row">
                        <span className="total-label">ታክስ / Tax</span>
                        <span className="total-val">{invoice.totals.tax}</span>
                    </div>
                    <div className="total-row highlight">
                        <span className="total-label">ጠቅላላ ዋጋ ከታክስ ጋር / Total including Tax</span>
                        <span className="total-val">{invoice.totals.totalIncludingTax}</span>
                    </div>
                    <div className="total-row">
                        <span className="total-label">በግዢ ተይዞ የቀረ መጠን / Withheld Amount</span>
                        <span className="total-val">{invoice.totals.withheldAmount}</span>
                    </div>
                </div>

                {/* Words */}
                <div className="words-section">
                    <div className="words-label">ጠቅላላ ዋጋ በፊደል ብር <br /> In Words Birr</div>
                    <div className="words-value">{invoice.amountInWords}</div>
                </div>

                {/* Footer Grid */}
                <div className="footer-details">
                    <div>
                        <div className="footer-block-title">የክፍያ ሁኔታ / Mode of Payment</div>
                        <div className="grid-2">
                            <div className="footer-input-row">
                                <div className="footer-input-label">አይነት / Type / Method</div>
                                <div className="footer-input-val" style={{ textDecoration: 'underline dotted' }}>{invoice.payment.method}</div>
                            </div>
                            <div className="footer-input-row">
                                <div className="footer-input-label">ማጣቀሻ / Reference</div>
                                <div className="footer-input-val">{invoice.payment.reference}</div>
                            </div>
                        </div>
                        <div className="footer-input-row">
                            <div className="footer-input-label">አገልግሎት ሰጪ / Service Provider</div>
                            <div className="footer-input-val">{invoice.payment.serviceProvider}</div>
                        </div>
                        <div className="footer-input-row">
                            <div className="footer-input-label">ቫውቸር ቁጥር / Voucher No</div>
                            <div className="footer-input-val">{invoice.payment.voucherNo}</div>
                        </div>
                    </div>

                    <div>
                        <div className="footer-block-title">ቲኬት / Ticket</div>
                        <div className="grid-3">
                            <div className="footer-input-row">
                                <div className="footer-input-label">ቁጥር / No.</div>
                                <div className="footer-input-val">{invoice.ticket.no}</div>
                            </div>
                            <div className="footer-input-row">
                                <div className="footer-input-label">ከ / From</div>
                                <div className="footer-input-val">{invoice.ticket.from}</div>
                            </div>
                            <div className="footer-input-row">
                                <div className="footer-input-label">እስከ / To</div>
                                <div className="footer-input-val">{invoice.ticket.to}</div>
                            </div>
                        </div>
                        <div className="receiver-sign">
                            <div className="receiver-sign-label">የተቀባዩ ስምና ፊርማ / Receiver Name & Signature</div>
                            <div className="receiver-sign-line">{invoice.buyer.name}</div>
                        </div>
                    </div>
                </div>

                {/* Bottom System Line */}
                <div className="system-info">
                    {invoice.bottomInfo}
                </div>
            </div>
        </div>
    );
};

export default EInvoicePreview;
