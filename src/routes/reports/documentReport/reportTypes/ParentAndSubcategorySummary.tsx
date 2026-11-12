import React, { useState, useMemo } from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import CloseIcon from '@mui/icons-material/Close';

import formatToBirr from '../../../../Utils/formatInBirr';
import { formatNumber } from '../../../../Utils/formatNumber';
import ProcessData from '../../../../Utils/processReportData';
import { StyledTableCell, NotBoldRow } from '../../../../components/common/tableRowAndCell';
import ReportTitle from '../reportTitle';
import DocumentPreview3 from '../../../../components/V/preview/documentPreview3';

// ---------------------------------------------------------------------------
// TypeScript Interfaces
// ---------------------------------------------------------------------------

export interface ArticleItem {
    articleCode?: string;
    articleName?: string;
    quantity: number;
    uomQuantity?: Array<{ quantity?: number; uomDescription?: string;[key: string]: unknown }>;
    defaultUomDescription?: string;
    avgAmount?: number;
    totalAmount: number;
    voucherCode?: string;
    voucherDefinition?: string | number;
    [key: string]: unknown;
}

export interface SubCategoryGroup {
    childCategory: string;
    articles: ArticleItem[];
    totalQuantity: number;
    totalAmount: number;
    averageAmount?: number;
}

export interface ParentCategoryGroup {
    parentCategory: string;
    items: SubCategoryGroup[];
    totalQuantity: number;
    totalAmount: number;
    averageAmount?: number;
}

export interface ParentAndSubcategorySummaryProps {
    data?: unknown;
    tableId?: string;
    additionalInfo?: any;
    voucherDefinition?: string | number;
}

// ---------------------------------------------------------------------------
// Normalization Helper
// ---------------------------------------------------------------------------

function parseNumeric(val: unknown): number {
    if (val === null || val === undefined || val === '') {
        return 0;
    }
    if (typeof val === 'number') {
        return Number.isFinite(val) ? val : 0;
    }
    if (typeof val === 'string') {
        const cleaned = val.replace(/[^0-9.-]/g, '').trim();
        if (!cleaned || cleaned === '-' || cleaned === '.') return 0;
        const parsed = parseFloat(cleaned);
        return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
}

function normalizeToPresentationCategories(raw: unknown): {
    categories: ParentCategoryGroup[];
    grandTotal: number;
    subTotal: number;
    taxAmount: number;
    servCharge: number;
} {
    if (!raw) {
        return { categories: [], grandTotal: 0, subTotal: 0, taxAmount: 0, servCharge: 0 };
    }

    const payload = (raw as Record<string, unknown>)?.data || (raw as Record<string, unknown>)?.result || raw;

    // Check for Categories array in payload across all common property names/wrappers
    const rawCategories = (
        (payload as any)?.Categories ||
        (payload as any)?.categories ||
        (payload as any)?.result?.Categories ||
        (payload as any)?.result?.categories ||
        (payload as any)?.data?.Categories ||
        (payload as any)?.data?.categories ||
        (Array.isArray((payload as any)?.data) ? (payload as any).data : null)
    );

    // Case 1: Structured category response `{ GrandTotal, Categories: [...] }`
    if (Array.isArray(rawCategories) && rawCategories.length > 0 && typeof rawCategories[0] === 'object' && (rawCategories[0]?.items || rawCategories[0]?.SubCategory || rawCategories[0]?.Category || rawCategories[0]?.category)) {
        let computedSubTotal = 0;

        const categories: ParentCategoryGroup[] = (rawCategories as Array<Record<string, unknown>>).map((catObj) => {
            const parentName = String(
                catObj.Category ??
                catObj.category ??
                catObj.parentCategory ??
                catObj.ParentCategory ??
                catObj.name ??
                'Uncategorized'
            ).trim();

            const rawItems = Array.isArray(catObj.items)
                ? (catObj.items as Array<Record<string, unknown>>)
                : Array.isArray(catObj.subCategories)
                    ? (catObj.subCategories as Array<Record<string, unknown>>)
                    : [catObj];

            const subCategories: SubCategoryGroup[] = rawItems.map((item) => {
                const subName = String(
                    item.SubCategory ??
                    item.subCategory ??
                    item.childCategory ??
                    item.ChildCategory ??
                    item.articleChildDesc ??
                    item.category ??
                    item.Category ??
                    item.name ??
                    item.description ??
                    '-'
                ).trim();

                // 1. Direct Quantity extraction
                let subQty = parseNumeric(
                    item.Quantity ??
                    item.quantity ??
                    item.Qty ??
                    item.qty ??
                    item.totalQuantity ??
                    item.TotalQuantity ??
                    item.count
                );

                // 2. Direct Total Amount extraction
                let subTot = parseNumeric(
                    item.TotalAmount ??
                    item.totalAmount ??
                    item.TotalAmt ??
                    item.totalAmt ??
                    item.Total ??
                    item.total ??
                    item.Amount ??
                    item.amount ??
                    item.totalPrice ??
                    item.TotalPrice ??
                    item.lineTotal ??
                    item.LineTotal ??
                    item.netTotal ??
                    item.NetTotal
                );

                // 3. Direct Average Amount extraction
                let subAvg = parseNumeric(
                    item.AverageAmount ??
                    item.averageAmount ??
                    item.AvgAmount ??
                    item.avgAmount ??
                    item.AverageAmt ??
                    item.averageAmt ??
                    item.AvgAmt ??
                    item.avgAmt ??
                    item.avgPrice ??
                    item.AvgPrice ??
                    item.averagePrice ??
                    item.AveragePrice ??
                    item.unitPrice ??
                    item.UnitPrice ??
                    item.unitAmt ??
                    item.UnitAmt ??
                    item.price ??
                    item.Price
                );

                // Check for nested articles array if present
                const rawArticles = Array.isArray(item.articles) && item.articles.length > 0
                    ? (item.articles as Array<Record<string, unknown>>)
                    : [];

                const articles: ArticleItem[] = rawArticles.map((art) => {
                    const aQty = parseNumeric(art.Quantity ?? art.quantity ?? art.Qty ?? art.qty);
                    let aAvg = parseNumeric(art.AverageAmount ?? art.avgAmount ?? art.averageAmount ?? art.unitPrice ?? art.unitAmt ?? art.price);
                    let aTot = parseNumeric(art.TotalAmount ?? art.totalAmount ?? art.TotalAmt ?? art.totalAmt ?? art.amount ?? art.total);
                    if (aTot === 0 && aQty > 0 && aAvg > 0) aTot = aQty * aAvg;
                    if (aAvg === 0 && aQty > 0 && aTot > 0) aAvg = aTot / aQty;

                    return {
                        articleCode: art.articleCode ? String(art.articleCode) : (art.code ? String(art.code) : '-'),
                        articleName: art.articleName ? String(art.articleName) : (art.name ? String(art.name) : '-'),
                        quantity: aQty,
                        uomQuantity: Array.isArray(art.uomQuantity) ? art.uomQuantity : undefined,
                        defaultUomDescription: art.defaultUomDescription ? String(art.defaultUomDescription) : undefined,
                        avgAmount: aAvg,
                        totalAmount: aTot,
                        voucherCode: art.voucherCode ? String(art.voucherCode) : (art.code ? String(art.code) : undefined),
                        voucherDefinition: art.voucherDefinition as string | number | undefined,
                    };
                });

                if (articles.length > 0) {
                    const articlesQty = articles.reduce((acc, a) => acc + a.quantity, 0);
                    const articlesTot = articles.reduce((acc, a) => acc + a.totalAmount, 0);
                    if (subQty === 0 && articlesQty > 0) subQty = articlesQty;
                    if (subTot === 0 && articlesTot > 0) subTot = articlesTot;
                }

                // If one metric is present, ensure the other is calculated if missing
                if (subTot === 0 && subQty > 0 && subAvg > 0) {
                    subTot = subQty * subAvg;
                } else if (subAvg === 0 && subQty > 0 && subTot > 0) {
                    subAvg = subTot / subQty;
                }

                return {
                    childCategory: subName,
                    articles,
                    totalQuantity: subQty,
                    totalAmount: subTot,
                    averageAmount: subAvg,
                };
            });

            const rawCatTotal = (catObj.total as Record<string, unknown>) || (catObj.Total as Record<string, unknown>) || {};
            let catQty = parseNumeric(
                rawCatTotal.Quantity ??
                rawCatTotal.quantity ??
                rawCatTotal.Qty ??
                rawCatTotal.qty ??
                rawCatTotal.totalQuantity
            );
            if (catQty === 0) {
                catQty = subCategories.reduce((acc, sc) => acc + sc.totalQuantity, 0);
            }

            let catTot = parseNumeric(
                rawCatTotal.TotalAmount ??
                rawCatTotal.totalAmount ??
                rawCatTotal.TotalAmt ?? rawCatTotal.totalAmt ??
                rawCatTotal.Total ??
                rawCatTotal.total ??
                rawCatTotal.Amount ??
                rawCatTotal.amount
            );
            if (catTot === 0) {
                catTot = subCategories.reduce((acc, sc) => acc + sc.totalAmount, 0);
            }

            let catAvg = parseNumeric(
                rawCatTotal.AverageAmount ??
                rawCatTotal.averageAmount ??
                rawCatTotal.AvgAmount ??
                rawCatTotal.avgAmount ??
                rawCatTotal.AverageAmt ??
                rawCatTotal.avgAmt ??
                rawCatTotal.unitPrice
            );
            if (catAvg === 0 && catQty > 0 && catTot > 0) {
                catAvg = catTot / catQty;
            } else if (catTot === 0 && catQty > 0 && catAvg > 0) {
                catTot = catQty * catAvg;
            }

            computedSubTotal += catTot;

            return {
                parentCategory: parentName,
                items: subCategories,
                totalQuantity: catQty,
                totalAmount: catTot,
                averageAmount: catAvg,
            };
        });

        let grandTotal = parseNumeric(
            (payload as any).GrandTotal ??
            (payload as any).grandTotal ??
            (payload as any).TotalAmount ??
            (payload as any).totalAmount ??
            (payload as any).subTotal ??
            computedSubTotal
        );
        if (grandTotal === 0 && computedSubTotal > 0) {
            grandTotal = computedSubTotal;
        }

        return {
            categories,
            grandTotal,
            subTotal: computedSubTotal,
            taxAmount: 0,
            servCharge: 0,
        };
    }

    // Case 2: Flat article array (e.g., raw article list formatted via ProcessData)
    const flatList = Array.isArray(payload)
        ? payload
        : Array.isArray((payload as any)?.result)
            ? (payload as any).result
            : [];

    if (flatList.length > 0) {
        const processed = ProcessData(flatList) || [];
        let computedSubTotal = 0;
        let computedTax = 0;
        let computedServ = 0;

        const categories: ParentCategoryGroup[] = processed.map((pRow: any) => {
            const pName = String(pRow.parentCategory || 'Uncategorized').trim();
            const rawSubItems = Array.isArray(pRow.items) ? pRow.items : [];

            const subCategories: SubCategoryGroup[] = rawSubItems.map((sItem: any) => {
                const subName = String(sItem.childCategory || '-').trim();
                const rawArts = Array.isArray(sItem.articles) ? sItem.articles : [];

                const articles: ArticleItem[] = rawArts.map((art: any) => {
                    const q = parseNumeric(art.quantity ?? art.Quantity ?? art.qty ?? art.Qty);
                    let a = parseNumeric(art.avgAmount ?? art.AverageAmount ?? art.avgAmt ?? art.AverageAmt ?? art.unitPrice ?? art.unitAmt ?? art.price);
                    let t = parseNumeric(art.totalAmount ?? art.TotalAmount ?? art.totalAmt ?? art.TotalAmt ?? art.amount ?? art.Amount ?? art.total ?? art.Total);
                    if (t === 0 && q > 0 && a > 0) t = q * a;
                    if (a === 0 && q > 0 && t > 0) a = t / q;

                    return {
                        articleCode: art.articleCode ? String(art.articleCode) : (art.code ? String(art.code) : '-'),
                        articleName: art.articleName ? String(art.articleName) : (art.name ? String(art.name) : '-'),
                        quantity: q,
                        uomQuantity: Array.isArray(art.uomQuantity) ? art.uomQuantity : undefined,
                        defaultUomDescription: art.defaultUomDescription ? String(art.defaultUomDescription) : undefined,
                        avgAmount: a,
                        totalAmount: t,
                        voucherCode: art.voucherCode ? String(art.voucherCode) : (art.code ? String(art.code) : undefined),
                        voucherDefinition: art.voucherDefinition as string | number | undefined,
                    };
                });

                const subQty = articles.reduce((acc, a) => acc + a.quantity, 0);
                const subTot = articles.reduce((acc, a) => acc + a.totalAmount, 0);
                const subAvg = subQty > 0 ? subTot / subQty : 0;

                return {
                    childCategory: subName,
                    articles,
                    totalQuantity: subQty,
                    totalAmount: subTot,
                    averageAmount: subAvg,
                };
            });

            const catQty = subCategories.reduce((acc, sc) => acc + sc.totalQuantity, 0);
            const catTot = subCategories.reduce((acc, sc) => acc + sc.totalAmount, 0);
            const catAvg = catQty > 0 ? catTot / catQty : 0;

            computedSubTotal += catTot;

            return {
                parentCategory: pName,
                items: subCategories,
                totalQuantity: catQty,
                totalAmount: catTot,
                averageAmount: catAvg,
            };
        });

        computedTax = flatList.reduce((acc: number, cv: any) => acc + parseNumeric(cv?.taxAmount || cv?.totalTaxAmt), 0);
        computedServ = flatList.reduce((acc: number, cv: any) => acc + parseNumeric(cv?.totalServCharge || cv?.additionalCharge), 0);

        return {
            categories,
            grandTotal: computedSubTotal + computedTax,
            subTotal: computedSubTotal,
            taxAmount: computedTax,
            servCharge: computedServ,
        };
    }

    return { categories: [], grandTotal: 0, subTotal: 0, taxAmount: 0, servCharge: 0 };
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function ParentAndSubcategorySummary({
    data,
    tableId = 'parentAndSubcategorySummary',
    additionalInfo,
    voucherDefinition,
}: ParentAndSubcategorySummaryProps) {
    // Document Preview State
    const [previewVoucher, setPreviewVoucher] = useState<{
        open: boolean;
        voucherCode?: string;
        voucherDefinition?: string | number;
    }>({ open: false });

    // Normalize Data
    const { categories, grandTotal, subTotal, taxAmount, servCharge } = useMemo(() => {
        return normalizeToPresentationCategories(data);
    }, [data]);

    const handleArticleClick = (article: ArticleItem) => {
        const code = article.voucherCode || article.articleCode;
        if (code && code !== '-') {
            setPreviewVoucher({
                open: true,
                voucherCode: String(code),
                voucherDefinition: article.voucherDefinition || voucherDefinition,
            });
        }
    };

    const title = additionalInfo?.title &&
        additionalInfo.title.trim().toLowerCase() !== 'categorized and summerized by item' &&
        additionalInfo.title.trim().toLowerCase() !== 'categorized and summarized by item'
        ? additionalInfo.title
        : null;

    return (
        <>
            {title && <ReportTitle title={title} />}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 1 }}>
                <TableContainer sx={{ border: '1px solid #cbd5e1' }}>
                    <Table size="small" id={tableId} sx={{ borderCollapse: 'collapse' }}>
                        <TableHead>
                            <TableRow>
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>Category</StyledTableCell>
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>Sub Category</StyledTableCell>
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>Qty</StyledTableCell>
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>Average Amount</StyledTableCell>
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>Total Amount</StyledTableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {categories.map((cat, catIdx) => (
                                <React.Fragment key={`${cat.parentCategory}-${catIdx}`}>
                                    {/* 1. Parent Category Row (#A3E4D7 teal) */}
                                    <NotBoldRow sx={{ backgroundColor: '#989898ff' }}>
                                        <StyledTableCell sx={{ border: '1px solid #989898ff', fontWeight: 'bold' }}>{cat.parentCategory}</StyledTableCell>
                                        <TableCell sx={{ border: '1px solid #989898ff', backgroundColor: '#989898ff' }}></TableCell>
                                        <TableCell sx={{ border: '1px solid #989898ff', backgroundColor: '#989898ff' }}></TableCell>
                                        <TableCell sx={{ border: '1px solid #989898ff', backgroundColor: '#989898ff' }}></TableCell>
                                        <TableCell sx={{ border: '1px solid #989898ff', backgroundColor: '#989898ff' }}></TableCell>
                                    </NotBoldRow>

                                    {/* 2. Compact Subcategory Rows (Alternating light gray and white with light green hover effect) */}
                                    {cat.items.map((sub, subIdx) => {
                                        const isEven = subIdx % 2 === 0;
                                        const rowBg = isEven ? '#f3f4f6' : '#ffffff';
                                        return (
                                            <NotBoldRow
                                                key={`${cat.parentCategory}-${sub.childCategory}-${subIdx}`}
                                                sx={{
                                                    backgroundColor: rowBg,
                                                    transition: 'background-color 0.15s ease',
                                                    '&:hover': {
                                                        backgroundColor: '#e8f5e9 !important',
                                                    },
                                                    '&:hover td': {
                                                        backgroundColor: '#e8f5e9 !important',
                                                    },
                                                }}
                                            >
                                                <TableCell sx={{ border: '1px solid #cbd5e1' }}></TableCell>
                                                <TableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 500 }}>
                                                    {sub.childCategory || '-'}
                                                </TableCell>
                                                <TableCell sx={{ border: '1px solid #cbd5e1' }}>
                                                    {formatNumber(sub.totalQuantity)}
                                                </TableCell>
                                                <TableCell sx={{ border: '1px solid #cbd5e1' }}>
                                                    {sub.averageAmount ? formatNumber(sub.averageAmount) : ''}
                                                </TableCell>
                                                <TableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 500 }}>
                                                    {formatToBirr(sub.totalAmount)}
                                                </TableCell>
                                            </NotBoldRow>
                                        );
                                    })}

                                    {/* 3. Parent Category Total Row (#1D8348 dark green with white text) */}
                                    <NotBoldRow sx={{ backgroundColor: '#1D8348' }}>
                                        <StyledTableCell colSpan={2} sx={{ border: '1px solid #166534', backgroundColor: '#1D8348', color: 'white', fontWeight: 'bold' }}>
                                            {cat.parentCategory} Total
                                        </StyledTableCell>
                                        <StyledTableCell sx={{ border: '1px solid #166534', backgroundColor: '#1D8348', color: 'white', fontWeight: 'bold' }}>
                                            {formatNumber(cat.totalQuantity)}
                                        </StyledTableCell>
                                        <StyledTableCell sx={{ border: '1px solid #166534', backgroundColor: '#1D8348', color: 'white' }}>
                                            {cat.averageAmount ? formatNumber(cat.averageAmount) : ''}
                                        </StyledTableCell>
                                        <StyledTableCell sx={{ border: '1px solid #166534', backgroundColor: '#1D8348', color: 'white', fontWeight: 'bold' }}>
                                            {formatToBirr(cat.totalAmount)}
                                        </StyledTableCell>
                                    </NotBoldRow>
                                </React.Fragment>
                            ))}

                            {/* 4. Summary Section - Merged into bottom of main table */}
                            <TableRow>
                                <TableCell colSpan={5} sx={{ border: 'none', height: 20 }}></TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell colSpan={3} sx={{ border: 'none' }}></TableCell>
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>Subtotal</StyledTableCell>
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                                    {formatToBirr(subTotal || grandTotal)}
                                </StyledTableCell>
                            </TableRow>

                            {servCharge > 0 && (
                                <TableRow>
                                    <TableCell colSpan={3} sx={{ border: 'none' }}></TableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>Additional Charge</StyledTableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1' }}>
                                        {formatToBirr(servCharge)}
                                    </StyledTableCell>
                                </TableRow>
                            )}

                            {taxAmount > 0 && (
                                <TableRow>
                                    <TableCell colSpan={3} sx={{ border: 'none' }}></TableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>Total Tax</StyledTableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1' }}>
                                        {formatToBirr(taxAmount)}
                                    </StyledTableCell>
                                </TableRow>
                            )}

                            <TableRow>
                                <TableCell colSpan={3} sx={{ border: 'none' }}></TableCell>
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>Grand Total</StyledTableCell>
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>
                                    {formatToBirr(grandTotal)}
                                </StyledTableCell>
                            </TableRow>

                            {additionalInfo?.totalDiscount > 0 && (
                                <TableRow>
                                    <TableCell colSpan={3} sx={{ border: 'none' }}></TableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>Total Discount</StyledTableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1' }}>
                                        {formatToBirr(additionalInfo.totalDiscount)}
                                    </StyledTableCell>
                                </TableRow>
                            )}

                            {additionalInfo?.totalWitholding > 0 && (
                                <TableRow>
                                    <TableCell colSpan={3} sx={{ border: 'none' }}></TableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>Total Withholding</StyledTableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1' }}>
                                        {formatToBirr(additionalInfo.totalWitholding)}
                                    </StyledTableCell>
                                </TableRow>
                            )}

                            {(additionalInfo?.totalDiscount > 0 || additionalInfo?.totalWitholding > 0) && (
                                <TableRow>
                                    <TableCell colSpan={3} sx={{ border: 'none' }}></TableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>Net Total</StyledTableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                                        {formatToBirr(
                                            grandTotal -
                                            (additionalInfo.totalDiscount || 0) -
                                            (additionalInfo.totalWitholding || 0)
                                        )}
                                    </StyledTableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Document Preview Drawer */}
                <Drawer
                    anchor="right"
                    open={previewVoucher.open}
                    onClose={() => setPreviewVoucher({ open: false })}
                    PaperProps={{
                        sx: {
                            width: { xs: '100%', sm: 720, md: 880 },
                            boxSizing: 'border-box',
                            p: { xs: 1.5, sm: 2.5 },
                            backgroundColor: '#f8fafc',
                        },
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            pb: 1.5,
                            borderBottom: '1px solid #e2e8f0',
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography
                                variant="h6"
                                sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 600, fontSize: '1.1rem', color: '#0f172a' }}
                            >
                                Document Preview
                            </Typography>
                            {previewVoucher.voucherCode && (
                                <Chip
                                    label={previewVoucher.voucherCode}
                                    size="small"
                                    color="primary"
                                    sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 600 }}
                                />
                            )}
                        </Box>
                        <IconButton
                            onClick={() => setPreviewVoucher({ open: false })}
                            size="small"
                            aria-label="Close document preview"
                        >
                            <CloseIcon />
                        </IconButton>
                    </Box>

                    <Box sx={{ mt: 2, flex: 1, overflowY: 'auto' }}>
                        {previewVoucher.voucherCode ? (
                            <DocumentPreview3
                                handlePreviewClose={() => setPreviewVoucher({ open: false })}
                                providedDocumentCode={previewVoucher.voucherCode}
                                providedDocumentDef={previewVoucher.voucherDefinition ? String(previewVoucher.voucherDefinition) : undefined}
                                origin="sales_report"
                                type="L"
                            />
                        ) : (
                            <Alert severity="info" sx={{ mt: 2 }}>
                                No voucher code associated with this item.
                            </Alert>
                        )}
                    </Box>
                </Drawer>
            </Box>
        </>
    );
}
