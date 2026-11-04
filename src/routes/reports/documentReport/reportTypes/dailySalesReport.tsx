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
import dayjs from 'dayjs';

import formatToBirr from '../../../../Utils/formatInBirr';
import { formatNumber } from '../../../../Utils/formatNumber';
import { StyledTableCell, NotBoldRow } from '../../../../components/common/tableRowAndCell';
import NoReportDataFound from '../noReportData';
import DocumentPreview3 from '../../../../components/V/preview/documentPreview3';

// ---------------------------------------------------------------------------
// TypeScript Interfaces (matching backend response property names exactly)
// ---------------------------------------------------------------------------

export interface UomQuantityItem {
    uom?: string;
    uomDescription?: string;
    TotalQuantity?: number;
    [key: string]: unknown;
}

export interface DailySalesApiRecord {
    VoucherDefinition?: number;
    BranchCode?: string;
    BranchName?: string;
    ItemCode?: string;
    ItemName?: string;
    articleChildDesc?: string;
    articleParentDesc?: string;
    TotalQuantity?: number | null;
    AvgAmount?: number | null;
    TotalAmount?: number | null;
    totalServCharge?: number | null;
    totalDiscount?: number | null;
    taxAmount?: number | null;
    defaultUom?: string;
    defaultUomDescription?: string;
    uom?: string;
    uomCode?: string;
    uomQuantity?: UomQuantityItem[];
    openingBalance?: number | null;
    closeingBalance?: number | null;
    closingBalance?: number | null;
    issue?: number | null;
    Issue?: number | null;
    pcsPerCase?: number | null;
    voucherCode?: string;
    [key: string]: unknown;
}

export interface DailySalesSummary {
    grandTotal: number;
    depositAmount: number | null;
    withholdingAmount: number | null;
    shortage: number | null;
    zReport: number | null;
}

export interface DailySalesReportProps {
    data?: unknown;
    tableId?: string;
    additionalInfo?: Record<string, unknown>;
    voucherDefinition?: string | number;
    selectedDate?: string | Date | dayjs.Dayjs;
}

// ---------------------------------------------------------------------------
// Helper Functions
// ---------------------------------------------------------------------------

function parseNumeric(val: unknown): number {
    if (val === null || val === undefined || val === '') return 0;
    if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
    if (typeof val === 'string') {
        const cleaned = val.replace(/,/g, '').trim();
        if (!cleaned || cleaned === '-' || cleaned === '.') return 0;
        const parsed = parseFloat(cleaned);
        return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
}

function parseNullableNumeric(val: unknown): number | null {
    if (val === null || val === undefined || val === '') return null;
    if (typeof val === 'number') return Number.isFinite(val) ? val : null;
    if (typeof val === 'string') {
        const trimmed = val.trim();
        if (!trimmed || trimmed === '-') return null;
        const cleaned = trimmed.replace(/,/g, '');
        const parsed = parseFloat(cleaned);
        return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
}

/**
 * Dynamically retrieves quantity from uomQuantity matching target uomDescription
 */
function getUomQuantityByDescription(
    uomQuantities: UomQuantityItem[] | undefined,
    targetDesc: string
): number | null {
    if (!Array.isArray(uomQuantities) || uomQuantities.length === 0) return null;
    const match = uomQuantities.find((uq) => {
        const desc = String(uq?.uomDescription || '').trim().toLowerCase();
        return desc === targetDesc.toLowerCase();
    });
    if (!match || match.TotalQuantity === undefined || match.TotalQuantity === null) return null;
    return parseNullableNumeric(match.TotalQuantity);
}

/**
 * Dynamically calculates Pcs/Case from uomQuantity (Case and PCS)
 * Formula: (TotalQuantity - PCS_Quantity) / Case_Quantity
 */
function getPcsPerCase(item: DailySalesApiRecord): number | null {
    if (item.pcsPerCase !== undefined && item.pcsPerCase !== null && item.pcsPerCase !== '') {
        return parseNullableNumeric(item.pcsPerCase);
    }
    const caseQty = getUomQuantityByDescription(item.uomQuantity, 'Case');
    const pcsQty = getUomQuantityByDescription(item.uomQuantity, 'PCS');
    const totalQty = parseNullableNumeric(item.TotalQuantity);

    if (caseQty !== null && caseQty > 0 && totalQty !== null) {
        const loosePcs = pcsQty !== null ? pcsQty : 0;
        const calculated = (totalQty - loosePcs) / caseQty;
        if (Number.isFinite(calculated) && calculated > 0) {
            return Math.round(calculated);
        }
    }
    return null;
}

/**
 * Formats uom breakdown dynamically (e.g., "114 Case, 34 PCS")
 */
function formatUomQuantityBreakdown(uomQuantities?: UomQuantityItem[]): string {
    if (!Array.isArray(uomQuantities) || uomQuantities.length === 0) return '';
    return uomQuantities
        .filter((uq) => {
            const qty = parseNullableNumeric(uq?.TotalQuantity);
            return qty !== null && qty > 0;
        })
        .map((uq) => {
            const qty = parseNumeric(uq.TotalQuantity);
            const desc = uq.uomDescription ? String(uq.uomDescription).trim() : '';
            return `${formatNumber(qty)} ${desc}`.trim();
        })
        .join(', ');
}

/**
 * Robustly extracts the array of items whether the backend returned:
 * - A direct JSON array [...]
 * - An object wrapper { data: [...] }
 * - An object wrapper { result: [...] }
 * - An object wrapper { items: [...] }
 * - An object wrapper { articles: [...] }
 * - Nested objects like { data: { data: [...] } } or { data: { items: [...] } }
 */
export function extractItemsList(raw: unknown): unknown[] {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;

    if (typeof raw === 'object' && raw !== null) {
        const rec = raw as Record<string, unknown>;

        // 1. Direct array properties with items
        if (Array.isArray(rec.data) && rec.data.length > 0) return rec.data;
        if (Array.isArray(rec.result) && rec.result.length > 0) return rec.result;
        if (Array.isArray(rec.items) && rec.items.length > 0) return rec.items;
        if (Array.isArray(rec.articles) && rec.articles.length > 0) return rec.articles;
        if (Array.isArray(rec.records) && rec.records.length > 0) return rec.records;
        if (Array.isArray(rec.rows) && rec.rows.length > 0) return rec.rows;

        // 2. Nested rec.data (e.g. Axios response or wrapped API payload)
        if (rec.data && typeof rec.data === 'object') {
            if (Array.isArray(rec.data)) return rec.data;
            const nestedData = rec.data as Record<string, unknown>;
            if (Array.isArray(nestedData.data) && nestedData.data.length > 0) return nestedData.data;
            if (Array.isArray(nestedData.items) && nestedData.items.length > 0) return nestedData.items;
            if (Array.isArray(nestedData.result) && nestedData.result.length > 0) return nestedData.result;
            if (Array.isArray(nestedData.articles) && nestedData.articles.length > 0) return nestedData.articles;
        }

        // 3. Nested rec.result
        if (rec.result && typeof rec.result === 'object') {
            if (Array.isArray(rec.result)) return rec.result;
            const nestedResult = rec.result as Record<string, unknown>;
            if (Array.isArray(nestedResult.data) && nestedResult.data.length > 0) return nestedResult.data;
            if (Array.isArray(nestedResult.items) && nestedResult.items.length > 0) return nestedResult.items;
        }

        // 4. Return explicit empty array property if present
        if (Array.isArray(rec.data)) return rec.data;
        if (Array.isArray(rec.result)) return rec.result;
        if (Array.isArray(rec.items)) return rec.items;
    }

    return [];
}

function normalizeDailySalesData(
    raw: unknown,
    additionalInfo?: Record<string, unknown>
): {
    items: DailySalesApiRecord[];
    summary: DailySalesSummary;
} {
    if (!raw) {
        return {
            items: [],
            summary: {
                grandTotal: parseNumeric(additionalInfo?.grandTotal),
                depositAmount: parseNullableNumeric(additionalInfo?.depositAmount),
                withholdingAmount: parseNullableNumeric(additionalInfo?.totalWitholding ?? additionalInfo?.withholdingAmount),
                shortage: parseNullableNumeric(additionalInfo?.shortage),
                zReport: parseNullableNumeric(additionalInfo?.zReport),
            },
        };
    }

    const rawList = extractItemsList(raw);
    const payloadRec = (typeof raw === 'object' && raw !== null && !Array.isArray(raw)) ? (raw as Record<string, unknown>) : {};

    const items: DailySalesApiRecord[] = rawList.map((entry) => {
        const item = (entry && typeof entry === 'object') ? (entry as Record<string, unknown>) : {};

        const VoucherDefinition = parseNullableNumeric(item.VoucherDefinition) ?? undefined;
        const BranchCode = item.BranchCode ? String(item.BranchCode) : undefined;
        const BranchName = item.BranchName ? String(item.BranchName) : undefined;
        const ItemCode = item.ItemCode !== undefined && item.ItemCode !== null
            ? String(item.ItemCode)
            : (item.itemCode !== undefined && item.itemCode !== null
                ? String(item.itemCode)
                : (item.ArticleCode !== undefined && item.ArticleCode !== null
                    ? String(item.ArticleCode)
                    : (item.articleCode !== undefined && item.articleCode !== null
                        ? String(item.articleCode)
                        : (item.code !== undefined && item.code !== null
                            ? String(item.code)
                            : undefined))));

        const ItemName = item.ItemName !== undefined && item.ItemName !== null
            ? String(item.ItemName)
            : (item.itemName !== undefined && item.itemName !== null
                ? String(item.itemName)
                : (item.ArticleName !== undefined && item.ArticleName !== null
                    ? String(item.ArticleName)
                    : (item.articleName !== undefined && item.articleName !== null
                        ? String(item.articleName)
                        : (item.articleChildDesc !== undefined && item.articleChildDesc !== null
                            ? String(item.articleChildDesc)
                            : (item.name !== undefined && item.name !== null
                                ? String(item.name)
                                : undefined)))));

        const articleChildDesc = item.articleChildDesc ? String(item.articleChildDesc) : undefined;
        const articleParentDesc = item.articleParentDesc ? String(item.articleParentDesc) : undefined;

        const TotalQuantity = parseNullableNumeric(item.TotalQuantity ?? item.quantity ?? item.salesQty);
        const AvgAmount = parseNullableNumeric(item.AvgAmount ?? item.avgAmount);
        const TotalAmount = parseNullableNumeric(item.TotalAmount ?? item.totalAmount ?? item.amount);
        const totalServCharge = parseNullableNumeric(item.totalServCharge);
        const totalDiscount = parseNullableNumeric(item.totalDiscount);
        const taxAmount = parseNullableNumeric(item.taxAmount);

        const defaultUom = item.defaultUom ? String(item.defaultUom) : undefined;
        const defaultUomDescription = item.defaultUomDescription ? String(item.defaultUomDescription) : undefined;
        const uom = item.uom ? String(item.uom) : undefined;
        const uomCode = item.uomCode ? String(item.uomCode) : undefined;

        const uomQuantity: UomQuantityItem[] = Array.isArray(item.uomQuantity)
            ? (item.uomQuantity as Array<Record<string, unknown>>).map((uq) => ({
                uom: uq.uom ? String(uq.uom) : undefined,
                uomDescription: uq.uomDescription ? String(uq.uomDescription) : undefined,
                TotalQuantity: parseNullableNumeric(uq.TotalQuantity) ?? 0,
            }))
            : [];

        const openingBalance = parseNullableNumeric(item.openingBalance);
        const closeingBalance = parseNullableNumeric(item.closeingBalance ?? item.closingBalance);
        const issue = parseNullableNumeric(item.issue ?? item.Issue);
        const pcsPerCase = parseNullableNumeric(item.pcsPerCase ?? item.piecePerCase ?? item.conversionFactor);
        const voucherCode = item.voucherCode ? String(item.voucherCode) : (ItemCode ? String(ItemCode) : undefined);

        return {
            VoucherDefinition,
            BranchCode,
            BranchName,
            ItemCode,
            ItemName,
            articleChildDesc,
            articleParentDesc,
            TotalQuantity,
            AvgAmount,
            TotalAmount,
            totalServCharge,
            totalDiscount,
            taxAmount,
            defaultUom,
            defaultUomDescription,
            uom,
            uomCode,
            uomQuantity,
            openingBalance,
            closeingBalance,
            issue,
            pcsPerCase,
            voucherCode,
        };
    });

    const computedGrandTotal = items.reduce((acc, curr) => {
        return acc + (curr.TotalAmount !== null && curr.TotalAmount !== undefined ? curr.TotalAmount : 0);
    }, 0);

    const summary: DailySalesSummary = {
        grandTotal: parseNullableNumeric(
            additionalInfo?.grandTotal ??
            payloadRec.grandTotal ??
            payloadRec.GrandTotal
        ) ?? computedGrandTotal,
        depositAmount: parseNullableNumeric(
            additionalInfo?.depositAmount ??
            payloadRec.depositAmount ??
            payloadRec.DepositAmount
        ),
        withholdingAmount: parseNullableNumeric(
            additionalInfo?.totalWitholding ??
            additionalInfo?.withholdingAmount ??
            payloadRec.withholdingAmount ??
            payloadRec.WithholdingAmount ??
            payloadRec.totalWitholding
        ),
        shortage: parseNullableNumeric(
            additionalInfo?.shortage ??
            payloadRec.shortage ??
            payloadRec.Shortage
        ),
        zReport: parseNullableNumeric(
            additionalInfo?.zReport ??
            payloadRec.zReport ??
            payloadRec.ZReport ??
            payloadRec.z_report
        ),
    };

    return { items, summary };
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function DailySalesReport({
    data,
    tableId = 'dailySalesReport',
    additionalInfo,
    voucherDefinition = '106',
    selectedDate,
}: DailySalesReportProps) {
    // Document Preview State
    const [previewVoucher, setPreviewVoucher] = useState<{
        open: boolean;
        voucherCode?: string;
        voucherDefinition?: string | number;
    }>({ open: false });

    // Normalize Data exactly matching backend properties
    const { items, summary } = useMemo(() => {
        console.log('[DailySalesReport] Raw data prop received:', data);
        const result = normalizeDailySalesData(data, additionalInfo);
        console.log('[DailySalesReport] Extracted rawList count:', result.items.length, result.items);
        console.log('[DailySalesReport] Final mapped table rows count:', result.items.length, result.items);
        return result;
    }, [data, additionalInfo]);

    // Format selected date (e.g. 03-Nov) for centered header above date-related columns
    const formattedDate = useMemo(() => {
        const rawDate =
            selectedDate ??
            additionalInfo?.date ??
            additionalInfo?.selectedDate ??
            additionalInfo?.filter?.startDateTime ??
            additionalInfo?.filter?.fromDate;

        if (rawDate) {
            const parsed = dayjs(rawDate);
            if (parsed.isValid()) {
                return parsed.format('DD-MMM');
            }
        }
        return dayjs().format('DD-MMM');
    }, [selectedDate, additionalInfo]);

    const handleItemClick = (item: DailySalesApiRecord) => {
        if (item.voucherCode && item.voucherCode !== '-') {
            setPreviewVoucher({
                open: true,
                voucherCode: String(item.voucherCode),
                voucherDefinition: item.VoucherDefinition || voucherDefinition || '106',
            });
        }
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 1, width: '100%' }}>
            <TableContainer sx={{ border: '1px solid #cbd5e1', overflowX: 'auto', width: '100%' }}>
                <Table size="small" id={tableId} sx={{ borderCollapse: 'collapse', minWidth: { xs: 650, sm: 800 } }}>
                    <TableHead>
                        {/* Row 1: Item specs (rowSpan 2) & centered selected date above date-related columns */}
                        <TableRow>
                            <StyledTableCell
                                rowSpan={2}
                                sx={{
                                    border: '1px solid #cbd5e1',
                                    fontWeight: 'bold',
                                    backgroundColor: '#f8fafc',
                                    verticalAlign: 'middle',
                                    minWidth: 180,
                                }}
                            >
                                SKU Name
                            </StyledTableCell>
                            <StyledTableCell
                                rowSpan={2}
                                align="right"
                                sx={{
                                    border: '1px solid #cbd5e1',
                                    fontWeight: 'bold',
                                    backgroundColor: '#f8fafc',
                                    verticalAlign: 'middle',
                                    minWidth: 90,
                                }}
                            >
                                Pcs/Case
                            </StyledTableCell>
                            <StyledTableCell
                                colSpan={5}
                                align="center"
                                sx={{
                                    border: '1px solid #cbd5e1',
                                    fontWeight: 'bold',
                                    backgroundColor: '#f1f5f9',
                                    color: '#0f172a',
                                    fontSize: '0.9rem',
                                }}
                            >
                                {formattedDate}
                            </StyledTableCell>
                        </TableRow>

                        {/* Row 2: Date-related sub-headers */}
                        <TableRow>
                            <StyledTableCell
                                align="right"
                                sx={{
                                    border: '1px solid #cbd5e1',
                                    fontWeight: 'bold',
                                    backgroundColor: '#f8fafc',
                                    minWidth: 120,
                                }}
                            >
                                Opening Balance
                            </StyledTableCell>
                            <StyledTableCell
                                align="right"
                                sx={{
                                    border: '1px solid #cbd5e1',
                                    fontWeight: 'bold',
                                    backgroundColor: '#f8fafc',
                                    minWidth: 90,
                                }}
                            >
                                Issue
                            </StyledTableCell>
                            <StyledTableCell
                                align="right"
                                sx={{
                                    border: '1px solid #cbd5e1',
                                    fontWeight: 'bold',
                                    backgroundColor: '#f8fafc',
                                    minWidth: 110,
                                }}
                            >
                                Sales
                            </StyledTableCell>
                            <StyledTableCell
                                align="right"
                                sx={{
                                    border: '1px solid #cbd5e1',
                                    fontWeight: 'bold',
                                    backgroundColor: '#f8fafc',
                                    minWidth: 120,
                                }}
                            >
                                Closing Balance
                            </StyledTableCell>
                            <StyledTableCell
                                align="right"
                                sx={{
                                    border: '1px solid #cbd5e1',
                                    fontWeight: 'bold',
                                    backgroundColor: '#f8fafc',
                                    minWidth: 130,
                                }}
                            >
                                Sales Value
                            </StyledTableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {items.length === 0 ? (
                            /* Empty state until backend data is available */
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    sx={{
                                        border: '1px solid #cbd5e1',
                                        py: 6,
                                        textAlign: 'center',
                                        backgroundColor: '#ffffff',
                                    }}
                                >
                                    <NoReportDataFound />
                                </TableCell>
                            </TableRow>
                        ) : (
                            <>
                                {/* Data Rows with alternating light gray and white and light green hover effect */}
                                {items.map((item, idx) => {
                                    const isEven = idx % 2 === 0;
                                    const rowBg = isEven ? '#f3f4f6' : '#ffffff';
                                    const isClickable = Boolean(item.voucherCode && item.voucherCode !== '-');

                                    const pcsPerCase = getPcsPerCase(item);
                                    const uomBreakdown = formatUomQuantityBreakdown(item.uomQuantity);

                                    return (
                                        <NotBoldRow
                                            key={`${item.ItemCode || item.ItemName || idx}-${idx}`}
                                            onClick={isClickable ? () => handleItemClick(item) : undefined}
                                            sx={{
                                                backgroundColor: rowBg,
                                                cursor: isClickable ? 'pointer' : 'default',
                                                transition: 'background-color 0.15s ease',
                                                '&:hover': {
                                                    backgroundColor: '#e8f5e9 !important',
                                                },
                                                '&:hover td': {
                                                    backgroundColor: '#e8f5e9 !important',
                                                },
                                            }}
                                        >
                                            {/* SKU Name */}
                                            <TableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 500 }}>
                                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                    {item.ItemName || item.ItemCode || '-'}
                                                </Typography>
                                                {item.ItemCode && item.ItemName && item.ItemCode !== item.ItemName && (
                                                    <Typography
                                                        variant="caption"
                                                        sx={{ color: 'text.secondary', display: 'block', fontSize: '0.75rem' }}
                                                    >
                                                        {item.ItemCode}
                                                    </Typography>
                                                )}
                                            </TableCell>

                                            {/* Pcs/Case */}
                                            <TableCell align="right" sx={{ border: '1px solid #cbd5e1' }}>
                                                {pcsPerCase !== null ? formatNumber(pcsPerCase) : '-'}
                                            </TableCell>

                                            {/* Opening Balance */}
                                            <TableCell align="right" sx={{ border: '1px solid #cbd5e1' }}>
                                                {item.openingBalance !== null && item.openingBalance !== undefined
                                                    ? formatNumber(item.openingBalance)
                                                    : '-'}
                                            </TableCell>

                                            {/* Issue (not assumed or calculated without confirmed rules) */}
                                            <TableCell align="right" sx={{ border: '1px solid #cbd5e1' }}>
                                                {item.issue !== null && item.issue !== undefined
                                                    ? formatNumber(item.issue)
                                                    : '-'}
                                            </TableCell>

                                            {/* Sales (TotalQuantity with dynamic uom breakdown) */}
                                            <TableCell align="right" sx={{ border: '1px solid #cbd5e1' }}>
                                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                    {item.TotalQuantity !== null && item.TotalQuantity !== undefined
                                                        ? formatNumber(item.TotalQuantity)
                                                        : '-'}
                                                </Typography>
                                                {uomBreakdown && (
                                                    <Typography
                                                        variant="caption"
                                                        sx={{ color: 'text.secondary', display: 'block', fontSize: '0.75rem' }}
                                                    >
                                                        {uomBreakdown}
                                                    </Typography>
                                                )}
                                            </TableCell>

                                            {/* Closing Balance (handles empty, zero, and negative values) */}
                                            <TableCell
                                                align="right"
                                                sx={{
                                                    border: '1px solid #cbd5e1',
                                                    color: (item.closeingBalance !== null && item.closeingBalance !== undefined && item.closeingBalance < 0)
                                                        ? 'error.main'
                                                        : 'inherit',
                                                    fontWeight: (item.closeingBalance !== null && item.closeingBalance !== undefined && item.closeingBalance < 0)
                                                        ? 600
                                                        : 'normal',
                                                }}
                                            >
                                                {item.closeingBalance !== null && item.closeingBalance !== undefined
                                                    ? formatNumber(item.closeingBalance)
                                                    : '-'}
                                            </TableCell>

                                            {/* Sales Value (TotalAmount) */}
                                            <TableCell align="right" sx={{ border: '1px solid #cbd5e1', fontWeight: 500 }}>
                                                {item.TotalAmount !== null && item.TotalAmount !== undefined
                                                    ? formatToBirr(item.TotalAmount)
                                                    : '-'}
                                            </TableCell>
                                        </NotBoldRow>
                                    );
                                })}

                                {/* Summary Section at the bottom */}
                                <TableRow>
                                    <TableCell colSpan={7} sx={{ border: 'none', height: 20 }}></TableCell>
                                </TableRow>

                                {/* Grand Total */}
                                <TableRow>
                                    <TableCell colSpan={5} sx={{ border: 'none' }}></TableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>
                                        Grand Total
                                    </StyledTableCell>
                                    <StyledTableCell align="right" sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>
                                        {formatToBirr(summary.grandTotal)}
                                    </StyledTableCell>
                                </TableRow>

                                {/* Deposit Amount */}
                                <TableRow>
                                    <TableCell colSpan={5} sx={{ border: 'none' }}></TableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                                        Deposit Amount
                                    </StyledTableCell>
                                    <StyledTableCell align="right" sx={{ border: '1px solid #cbd5e1' }}>
                                        {summary.depositAmount !== null ? formatToBirr(summary.depositAmount) : '-'}
                                    </StyledTableCell>
                                </TableRow>

                                {/* Withholding Amount */}
                                <TableRow>
                                    <TableCell colSpan={5} sx={{ border: 'none' }}></TableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                                        Withholding Amount
                                    </StyledTableCell>
                                    <StyledTableCell align="right" sx={{ border: '1px solid #cbd5e1' }}>
                                        {summary.withholdingAmount !== null ? formatToBirr(summary.withholdingAmount) : '-'}
                                    </StyledTableCell>
                                </TableRow>

                                {/* Shortage */}
                                <TableRow>
                                    <TableCell colSpan={5} sx={{ border: 'none' }}></TableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                                        Shortage
                                    </StyledTableCell>
                                    <StyledTableCell
                                        align="right"
                                        sx={{
                                            border: '1px solid #cbd5e1',
                                            color: summary.shortage !== null && summary.shortage > 0 ? 'error.main' : 'inherit',
                                            fontWeight: summary.shortage !== null && summary.shortage > 0 ? 600 : 'normal',
                                        }}
                                    >
                                        {summary.shortage !== null ? formatToBirr(summary.shortage) : '-'}
                                    </StyledTableCell>
                                </TableRow>

                                {/* Z Report */}
                                <TableRow>
                                    <TableCell colSpan={5} sx={{ border: 'none' }}></TableCell>
                                    <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                                        Z Report
                                    </StyledTableCell>
                                    <StyledTableCell align="right" sx={{ border: '1px solid #cbd5e1' }}>
                                        {summary.zReport !== null ? formatToBirr(summary.zReport) : '-'}
                                    </StyledTableCell>
                                </TableRow>
                            </>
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
                            providedDocumentDef={String(previewVoucher.voucherDefinition || '106')}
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
    );
}
