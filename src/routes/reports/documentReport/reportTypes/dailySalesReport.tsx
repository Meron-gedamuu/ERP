import React, { useState, useMemo, useCallback, useEffect } from 'react';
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
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Divider from '@mui/material/Divider';
import Popover from '@mui/material/Popover';
import Tooltip from '@mui/material/Tooltip';
import TuneIcon from '@mui/icons-material/Tune';
import { createPortal } from 'react-dom';
import dayjs from 'dayjs';

import formatToBirr from '../../../../Utils/formatInBirr';
import { formatNumber } from '../../../../Utils/formatNumber';
import { StyledTableCell, NotBoldRow } from '../../../../components/common/tableRowAndCell';
import NoReportDataFound from '../noReportData';
import DocumentPreview3 from '../../../../components/V/preview/documentPreview3';
import { BranchContext } from '../../../../components/context/branchContext';
import { userDocuments } from '../../../../Utils/sampleDocuments';

// ---------------------------------------------------------------------------
// TypeScript Interfaces (matching backend response property names exactly)
// ---------------------------------------------------------------------------

export interface UomQuantityItem {
    uom?: string;
    uomDescription?: string;
    TotalQuantity?: number;
    [key: string]: unknown;
}

export interface DailySalesNestedSales {
    TotalQuantity?: number | null;
    TotalAmount?: number | null;
    defaultUomDescription?: string;
    defaultUom?: string;
    uomDescription?: string;
    uomQuantity?: UomQuantityItem[];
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
    storeIssue?: number | null;
    StoreIssue?: number | null;
    pcsPerCase?: number | null;
    voucherCode?: string;
    Sales?: DailySalesNestedSales;
    sales?: DailySalesNestedSales;
    [key: string]: unknown;
}

export interface DailySalesSummary {
    subTotal: number | null;
    totalDiscount: number | null;
    taxAmount: number | null;
    withholdingAmount: number | null;
    grandTotal: number;
    depositAmount: number | null;
    zReport: number | null;
    shortageZreport: number | null;
    netTotal?: number | null;
}

export interface DailySalesReportProps {
    data?: unknown;
    tableId?: string;
    additionalInfo?: Record<string, unknown>;
    voucherDefinition?: string | number;
    selectedDate?: string | Date | dayjs.Dayjs;
    selectedColumn?: unknown;
    selectedColumns?: unknown;
    columnCount?: number;
    documentDef?: any[];
    defaultSelectedDocuments?: string | string[];
}

export interface DocumentTypeItem {
    id: string;
    voucherDefinition?: string | number;
    name: string;
    label: string;
    apiName?: string;
}

export interface ColumnDef {
    id: string;
    label: string;
    align?: 'left' | 'right' | 'center';
    minWidth?: number;
    isDateColumn: boolean;
    render: (item: DailySalesApiRecord) => React.ReactNode;
}

export interface DailySalesDisplayConfig {
    columns: {
        openingBalance: boolean;
        storeIssue: boolean;
        sales: boolean;
        closingBalance: boolean;
        salesValue: boolean;
    };
    grandTotals: {
        subTotal: boolean;
        totalDiscount: boolean;
        taxAmount: boolean;
        withholdingAmount: boolean;
        grandTotal: boolean;
        depositAmount: boolean;
    };
    zReport: {
        zReport: boolean;
        shortageZreport: boolean;
    };
}

export const DEFAULT_DAILY_SALES_DISPLAY_CONFIG: DailySalesDisplayConfig = {
    columns: {
        openingBalance: true,
        storeIssue: true,
        sales: true,
        closingBalance: true,
        salesValue: true,
    },
    grandTotals: {
        subTotal: true,
        totalDiscount: true,
        taxAmount: true,
        withholdingAmount: true,
        grandTotal: true,
        depositAmount: true,
    },
    zReport: {
        zReport: true,
        shortageZreport: true,
    },
};

const CONFIG_STORAGE_PREFIX = 'daily_sales_display_config_';

function loadDisplayConfig(companyKey: string): DailySalesDisplayConfig {
    try {
        const raw = localStorage.getItem(`${CONFIG_STORAGE_PREFIX}${companyKey}`);
        if (!raw) return DEFAULT_DAILY_SALES_DISPLAY_CONFIG;
        const parsed = JSON.parse(raw);
        const col = parsed?.columns || {};
        const gt = parsed?.grandTotals || {};
        const zr = parsed?.zReport || {};
        return {
            columns: {
                openingBalance: col.openingBalance !== false,
                storeIssue: col.storeIssue !== false,
                sales: col.sales !== false,
                closingBalance: col.closingBalance !== false,
                salesValue: col.salesValue !== false,
            },
            grandTotals: {
                subTotal: gt.subTotal !== false,
                totalDiscount: gt.totalDiscount !== false,
                taxAmount: gt.taxAmount !== false,
                withholdingAmount: gt.withholdingAmount !== false,
                grandTotal: gt.grandTotal !== false,
                depositAmount: gt.depositAmount !== false,
            },
            zReport: {
                zReport: zr.zReport !== false,
                shortageZreport: zr.shortageZreport !== false,
            },
        };
    } catch {
        return DEFAULT_DAILY_SALES_DISPLAY_CONFIG;
    }
}

function saveDisplayConfig(companyKey: string, config: DailySalesDisplayConfig): void {
    try {
        localStorage.setItem(`${CONFIG_STORAGE_PREFIX}${companyKey}`, JSON.stringify(config));
    } catch (e) {
        console.error('Failed to save display configuration to localStorage', e);
    }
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
    if (item.pcsPerCase !== undefined && item.pcsPerCase !== null) {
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
 * Extracts cell data (quantity & UOM) for a specific document type on an article
 */
function getDocumentCellData(
    item: DailySalesApiRecord,
    docType: DocumentTypeItem
): {
    quantity: number | null;
    uomLabel: string;
} {
    const rawItem = item as Record<string, unknown>;
    const targetName = docType.name.trim().toLowerCase();
    const targetApiName = docType.apiName ? docType.apiName.trim().toLowerCase() : '';
    const targetVDef = docType.voucherDefinition !== undefined && docType.voucherDefinition !== null
        ? String(docType.voucherDefinition).trim()
        : '';

    // 1. Direct property on item matching document name, API name, or voucher definition
    const targetClean = targetName.replace(/[\s_-]/g, '');
    const apiClean = targetApiName ? targetApiName.replace(/[\s_-]/g, '') : '';
    for (const key of Object.keys(rawItem)) {
        const keyLower = key.trim().toLowerCase();
        const keyClean = keyLower.replace(/[\s_-]/g, '');
        if (
            keyLower === targetName ||
            (targetApiName && keyLower === targetApiName) ||
            (targetVDef && keyLower === targetVDef) ||
            (targetClean && keyClean === targetClean) ||
            (apiClean && keyClean === apiClean)
        ) {
            const val = rawItem[key];
            if (val && typeof val === 'object' && !Array.isArray(val)) {
                const obj = val as Record<string, unknown>;
                const qty = parseNullableNumeric(
                    obj.TotalQuantity ?? obj.quantity ?? obj.TotalAmount ?? obj.amount
                );
                if (qty !== null) {
                    const uomBreakdown = formatUomQuantityBreakdown(obj.uomQuantity as UomQuantityItem[] | undefined);
                    const uomLabel = uomBreakdown || String(obj.defaultUomDescription ?? obj.uom ?? '');
                    return { quantity: qty, uomLabel };
                }
            } else if (typeof val === 'number' || (typeof val === 'string' && val.trim() !== '')) {
                const qty = parseNullableNumeric(val);
                if (qty !== null) {
                    return { quantity: qty, uomLabel: '' };
                }
            }
        }
    }

    // 2. Check item.Sales / item.sales object
    const sales = (rawItem.Sales && typeof rawItem.Sales === 'object')
        ? (rawItem.Sales as Record<string, unknown>)
        : ((rawItem.sales && typeof rawItem.sales === 'object') ? (rawItem.sales as Record<string, unknown>) : null);

    if (sales) {
        const salesVDef = sales.VoucherDefinition !== undefined && sales.VoucherDefinition !== null
            ? String(sales.VoucherDefinition).trim()
            : '';
        const salesVName = sales.voucherName ? String(sales.voucherName).trim().toLowerCase() : '';

        const matchesVDef = Boolean(targetVDef && salesVDef && targetVDef === salesVDef);
        const matchesName = Boolean(
            salesVName && (
                salesVName === targetName ||
                (targetApiName && salesVName === targetApiName) ||
                targetName.includes(salesVName) ||
                salesVName.includes(targetName)
            )
        );

        if (matchesVDef || matchesName) {
            const qty = parseNullableNumeric(
                sales.TotalQuantity ?? sales.quantity ?? item.TotalQuantity
            );
            if (qty !== null) {
                const uomBreakdown = formatUomQuantityBreakdown(sales.uomQuantity as UomQuantityItem[] | undefined ?? item.uomQuantity);
                const uomLabel = uomBreakdown || String(sales.defaultUomDescription ?? item.defaultUomDescription ?? sales.uom ?? item.uom ?? '');
                return { quantity: qty, uomLabel };
            }
        }
    }

    // 3. Array of vouchers / documents (e.g. item.voucherData, item.documents, item.vouchers)
    const voucherList = (rawItem.voucherData ?? rawItem.documents ?? rawItem.vouchers ?? rawItem.transactions) as unknown[];
    if (Array.isArray(voucherList)) {
        const found = voucherList.find((v: any) => {
            const vDef = v?.voucherDefinition ?? v?.VoucherDefinition ?? v?.id;
            const vName = String(v?.voucherName ?? v?.name ?? '').trim().toLowerCase();
            return (targetVDef && String(vDef) === targetVDef) || (vName && vName === targetName);
        }) as Record<string, unknown> | undefined;

        if (found) {
            const qty = parseNullableNumeric(
                found.TotalQuantity ?? found.quantity ?? found.TotalAmount ?? found.amount
            );
            if (qty !== null) {
                const uomBreakdown = formatUomQuantityBreakdown(found.uomQuantity as UomQuantityItem[] | undefined);
                const uomLabel = uomBreakdown || String(found.defaultUomDescription ?? found.uom ?? '');
                return { quantity: qty, uomLabel };
            }
        }
    }

    // 4. Issue / Store Issue fallback if document type is Issue
    if (targetName.includes('issue') || targetVDef === '108') {
        const issueQty = parseNullableNumeric(item.issue ?? item.storeIssue);
        if (issueQty !== null && issueQty > 0) {
            return { quantity: issueQty, uomLabel: item.defaultUomDescription || '' };
        }
    }

    // 5. Item root VoucherDefinition match
    if (targetVDef && String(item.VoucherDefinition) === targetVDef) {
        const qty = parseNullableNumeric(item.TotalQuantity);
        if (qty !== null) {
            const uomBreakdown = formatUomQuantityBreakdown(item.uomQuantity);
            const uomLabel = uomBreakdown || (item.defaultUomDescription ? String(item.defaultUomDescription) : '');
            return { quantity: qty, uomLabel };
        }
    }

    return { quantity: null, uomLabel: '' };
}

/**
 * Robustly extracts the array of items from response.articleReport, Categories, or legacy wrappers
 */
export function extractArticleReport(raw: unknown): unknown[] {
    console.log('[extractArticleReport] raw type:', typeof raw, Array.isArray(raw) ? 'isArray' : '', raw && typeof raw === 'object' && !Array.isArray(raw) ? 'keys:' + Object.keys(raw as object).slice(0, 15).join(',') : '');
    if (!raw) return [];
    if (Array.isArray(raw)) {
        console.log('[extractArticleReport] ✅ raw IS array, length:', (raw as unknown[]).length);
        return raw;
    }

    if (typeof raw === 'object' && raw !== null) {
        const rec = raw as Record<string, unknown>;

        // 1. response.articleReport
        if (Array.isArray(rec.articleReport)) return rec.articleReport;
        if (rec.articleReport && typeof rec.articleReport === 'object') {
            return Object.values(rec.articleReport);
        }

        // 2. Nested in rec.data
        if (rec.data && typeof rec.data === 'object') {
            if (Array.isArray(rec.data)) return rec.data;
            const nestedData = rec.data as Record<string, unknown>;
            if (Array.isArray(nestedData.articleReport)) return nestedData.articleReport;
            if (nestedData.articleReport && typeof nestedData.articleReport === 'object') {
                return Object.values(nestedData.articleReport);
            }
            if (Array.isArray(nestedData.data) && nestedData.data.length > 0) return nestedData.data;
            if (Array.isArray(nestedData.items) && nestedData.items.length > 0) return nestedData.items;
            if (Array.isArray(nestedData.result) && nestedData.result.length > 0) return nestedData.result;
            if (Array.isArray(nestedData.articles) && nestedData.articles.length > 0) return nestedData.articles;
        }

        // 3. Nested in rec.result
        if (rec.result && typeof rec.result === 'object') {
            if (Array.isArray(rec.result)) return rec.result;
            const nestedResult = rec.result as Record<string, unknown>;
            if (Array.isArray(nestedResult.articleReport)) return nestedResult.articleReport;
            if (nestedResult.articleReport && typeof nestedResult.articleReport === 'object') {
                return Object.values(nestedResult.articleReport);
            }
            if (Array.isArray(nestedResult.data) && nestedResult.data.length > 0) return nestedResult.data;
            if (Array.isArray(nestedResult.items) && nestedResult.items.length > 0) return nestedResult.items;
            if (Array.isArray(nestedResult.articles) && nestedResult.articles.length > 0) return nestedResult.articles;
        }

        // 4. Categories / categories (Parent and child categories with articles)
        const catList = (rec.Categories ?? rec.categories ?? (rec.data as any)?.Categories ?? (rec.result as any)?.Categories) as unknown[];
        if (Array.isArray(catList) && catList.length > 0) {
            const flattened: unknown[] = [];
            for (const cat of catList) {
                if (cat && typeof cat === 'object') {
                    const c = cat as Record<string, unknown>;
                    const artList = (c.articles ?? c.items ?? c.articleReport ?? c.data) as unknown[];
                    if (Array.isArray(artList)) {
                        flattened.push(...artList);
                    } else if (c.articleCode || c.ItemCode || c.ItemName) {
                        flattened.push(c);
                    }
                }
            }
            if (flattened.length > 0) return flattened;
        }

        // 5. Direct array properties
        if (Array.isArray(rec.items) && rec.items.length > 0) return rec.items;
        if (Array.isArray(rec.articles) && rec.articles.length > 0) return rec.articles;
        if (Array.isArray(rec.records) && rec.records.length > 0) return rec.records;
        if (Array.isArray(rec.rows) && rec.rows.length > 0) return rec.rows;
        if (Array.isArray(rec.result) && rec.result.length > 0) return rec.result;
        if (Array.isArray(rec.data) && rec.data.length > 0) return rec.data;

        // 6. Object dictionary of article objects
        const values = Object.values(rec);
        if (values.length > 0 && values.every((v) => typeof v === 'object' && v !== null && !Array.isArray(v))) {
            const hasArticleProps = values.some((v: any) =>
                v.ItemCode || v.itemCode || v.ArticleCode || v.articleCode ||
                v.ItemName || v.itemName || v.ArticleName || v.articleName ||
                v.TotalQuantity !== undefined || v.quantity !== undefined
            );
            if (hasArticleProps) {
                return values;
            }
        }
    }

    console.warn('[extractArticleReport] ❌ No matching array found in response. Full keys:', raw && typeof raw === 'object' ? Object.keys(raw as object) : raw);
    return [];
}

/**
 * Extracts the grandTotals summary object from the response
 */
export function extractGrandTotals(raw: unknown, additionalInfo?: Record<string, unknown>): Record<string, unknown> {
    if (typeof raw === 'object' && raw !== null && !Array.isArray(raw)) {
        const rec = raw as Record<string, unknown>;
        if (rec.grandTotals && typeof rec.grandTotals === 'object' && !Array.isArray(rec.grandTotals)) {
            return rec.grandTotals as Record<string, unknown>;
        }
        if (rec.grandTotal && typeof rec.grandTotal === 'object' && !Array.isArray(rec.grandTotal)) {
            return rec.grandTotal as Record<string, unknown>;
        }
        if (rec.summary && typeof rec.summary === 'object' && !Array.isArray(rec.summary)) {
            return rec.summary as Record<string, unknown>;
        }
        if (rec.data && typeof rec.data === 'object' && !Array.isArray(rec.data)) {
            const nestedData = rec.data as Record<string, unknown>;
            if (nestedData.grandTotals && typeof nestedData.grandTotals === 'object') {
                return nestedData.grandTotals as Record<string, unknown>;
            }
            if (nestedData.grandTotal && typeof nestedData.grandTotal === 'object') {
                return nestedData.grandTotal as Record<string, unknown>;
            }
            if (nestedData.summary && typeof nestedData.summary === 'object') {
                return nestedData.summary as Record<string, unknown>;
            }
        }
        if (rec.result && typeof rec.result === 'object' && !Array.isArray(rec.result)) {
            const nestedResult = rec.result as Record<string, unknown>;
            if (nestedResult.grandTotals && typeof nestedResult.grandTotals === 'object') {
                return nestedResult.grandTotals as Record<string, unknown>;
            }
            if (nestedResult.grandTotal && typeof nestedResult.grandTotal === 'object') {
                return nestedResult.grandTotal as Record<string, unknown>;
            }
            if (nestedResult.summary && typeof nestedResult.summary === 'object') {
                return nestedResult.summary as Record<string, unknown>;
            }
        }
    }
    if (additionalInfo?.grandTotals && typeof additionalInfo.grandTotals === 'object' && !Array.isArray(additionalInfo.grandTotals)) {
        return additionalInfo.grandTotals as Record<string, unknown>;
    }
    return {};
}

function normalizeDailySalesData(
    raw: unknown,
    additionalInfo?: Record<string, unknown>
): {
    items: DailySalesApiRecord[];
    summary: DailySalesSummary;
} {
    console.log('[normalizeDailySalesData] raw:', raw, 'additionalInfo keys:', additionalInfo ? Object.keys(additionalInfo) : 'none');
    const rawList = extractArticleReport(raw);
    console.log('[normalizeDailySalesData] rawList length:', rawList.length, rawList.length > 0 ? 'first item keys: ' + Object.keys(rawList[0] as object).slice(0, 10).join(',') : '');
    const gt = extractGrandTotals(raw, additionalInfo);
    console.log('[normalizeDailySalesData] grandTotals:', gt);
    const payloadRec = (typeof raw === 'object' && raw !== null && !Array.isArray(raw)) ? (raw as Record<string, unknown>) : {};

    const items: DailySalesApiRecord[] = rawList.map((entry) => {
        const item = (entry && typeof entry === 'object') ? (entry as Record<string, unknown>) : {};

        // Extract document transaction fields from candidate document objects (e.g. DTO Sales, Sales Return, COUNT, etc.)
        const nonDocKeys = new Set([
            'raw', 'item', 'details', 'category', 'branch', 'store',
            'itemcode', 'itemname', 'articlecode', 'articlename',
            'openingbalance', 'closeingbalance', 'closingbalance',
            'voucherdefinition', 'branchcode', 'branchname', 'uomquantity',
            'pcspercase', 'conversionfactor', 'vouchercode', 'vouchernumber', 'voucherno',
            'totalservcharge', 'totaldiscount', 'taxamount', 'issue', 'storeissue', 'sales'
        ]);

        let docQuantitiesSum = 0;
        let docAmountsSum = 0;
        let foundDocData = false;
        let docUomDesc = '';
        let docUomQtyList: unknown = undefined;

        for (const [k, v] of Object.entries(item)) {
            if (v && typeof v === 'object' && !Array.isArray(v) && !nonDocKeys.has(k.toLowerCase())) {
                const docObj = v as Record<string, unknown>;
                const q = parseNullableNumeric(docObj.TotalQuantity ?? docObj.quantity ?? docObj.salesQty);
                const a = parseNullableNumeric(docObj.TotalAmount ?? docObj.totalAmount ?? docObj.amount);
                if (q !== null || a !== null) {
                    foundDocData = true;
                    if (q !== null) docQuantitiesSum += q;
                    if (a !== null) docAmountsSum += a;
                    if (!docUomDesc && (docObj.defaultUomDescription || docObj.uomDescription || docObj.uom)) {
                        docUomDesc = String(docObj.defaultUomDescription ?? docObj.uomDescription ?? docObj.uom);
                    }
                    if (!docUomQtyList && Array.isArray(docObj.uomQuantity)) {
                        docUomQtyList = docObj.uomQuantity;
                    }
                }
            }
        }

        // Nested Sales object per latest API response
        const sales = (item.Sales && typeof item.Sales === 'object' && !Array.isArray(item.Sales))
            ? (item.Sales as Record<string, unknown>)
            : ((item.sales && typeof item.sales === 'object' && !Array.isArray(item.sales))
                ? (item.sales as Record<string, unknown>)
                : item);

        if (item.Sales || item.sales) {
            const sq = parseNullableNumeric(sales.TotalQuantity ?? sales.quantity ?? sales.salesQty);
            const sa = parseNullableNumeric(sales.TotalAmount ?? sales.totalAmount ?? sales.amount);
            if (sq !== null || sa !== null) {
                foundDocData = true;
                if (sq !== null) docQuantitiesSum += sq;
                if (sa !== null) docAmountsSum += sa;
                if (!docUomDesc && (sales.defaultUomDescription || sales.uomDescription || sales.uom)) {
                    docUomDesc = String(sales.defaultUomDescription ?? sales.uomDescription ?? sales.uom);
                }
                if (!docUomQtyList && Array.isArray(sales.uomQuantity)) {
                    docUomQtyList = sales.uomQuantity;
                }
            }
        }

        const VoucherDefinition = parseNullableNumeric(item.VoucherDefinition) ?? undefined;
        const BranchCode = item.BranchCode ? String(item.BranchCode) : undefined;
        const BranchName = item.BranchName ? String(item.BranchName) : undefined;

        // SKU Details: ItemCode & ItemName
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

        // Quantity: from explicitly selected document(s) or Sales.TotalQuantity
        const TotalQuantity = foundDocData
            ? docQuantitiesSum
            : parseNullableNumeric(
                sales.TotalQuantity ??
                item.TotalQuantity ??
                sales.quantity ??
                item.quantity ??
                sales.salesQty
            );

        // Value: from explicitly selected document(s) or Sales.TotalAmount
        const TotalAmount = foundDocData
            ? docAmountsSum
            : parseNullableNumeric(
                sales.TotalAmount ??
                item.TotalAmount ??
                sales.totalAmount ??
                item.totalAmount ??
                sales.amount ??
                item.amount
            );

        const AvgAmount = parseNullableNumeric(sales.AvgAmount ?? item.AvgAmount ?? sales.avgAmount ?? item.avgAmount);
        const totalServCharge = parseNullableNumeric(item.totalServCharge);
        const totalDiscount = parseNullableNumeric(item.totalDiscount);
        const taxAmount = parseNullableNumeric(item.taxAmount);

        // UOM: from document or Sales.defaultUomDescription
        const defaultUomDescription = docUomDesc || (sales.defaultUomDescription !== undefined && sales.defaultUomDescription !== null
            ? String(sales.defaultUomDescription)
            : (item.defaultUomDescription !== undefined && item.defaultUomDescription !== null
                ? String(item.defaultUomDescription)
                : (sales.uomDescription !== undefined && sales.uomDescription !== null
                    ? String(sales.uomDescription)
                    : (sales.defaultUom !== undefined && sales.defaultUom !== null
                        ? String(sales.defaultUom)
                        : (item.uom !== undefined && item.uom !== null ? String(item.uom) : undefined)))));

        const defaultUom = sales.defaultUom ? String(sales.defaultUom) : (item.defaultUom ? String(item.defaultUom) : undefined);
        const uom = item.uom ? String(item.uom) : (sales.uom ? String(sales.uom) : undefined);
        const uomCode = item.uomCode ? String(item.uomCode) : (sales.uomCode ? String(sales.uomCode) : undefined);

        // Nested uomQuantity
        const rawUomQuantity = docUomQtyList ?? sales.uomQuantity ?? item.uomQuantity;
        const uomQuantity: UomQuantityItem[] = Array.isArray(rawUomQuantity)
            ? (rawUomQuantity as Array<Record<string, unknown>>).map((uq) => ({
                uom: uq.uom ? String(uq.uom) : undefined,
                uomDescription: uq.uomDescription ? String(uq.uomDescription) : undefined,
                TotalQuantity: parseNullableNumeric(uq.TotalQuantity) ?? 0,
            }))
            : [];

        // Opening Balance
        const openingBalance = parseNullableNumeric(
            item.openingBalance ?? item.OpeningBalance
        );

        // Closing Balance: closeingBalance
        const closeingBalance = parseNullableNumeric(
            item.closeingBalance ??
            item.closingBalance ??
            item.CloseingBalance ??
            item.ClosingBalance
        );

        // Issue: Do not invent values for missing fields, such as Store Issue
        const issue = parseNullableNumeric(
            item.issue ?? item.Issue ?? item.storeIssue ?? item.StoreIssue
        );

        const pcsPerCase = parseNullableNumeric(item.pcsPerCase ?? item.piecePerCase ?? item.conversionFactor);
        const voucherCode = item.voucherCode
            ? String(item.voucherCode)
            : (item.voucherNumber
                ? String(item.voucherNumber)
                : (item.voucherNo
                    ? String(item.voucherNo)
                    : undefined));

        return {
            ...item,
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
            Sales: sales as DailySalesNestedSales,
        };
    });

    const computedGrandTotal = items.reduce((acc, curr) => {
        return acc + (curr.TotalAmount !== null && curr.TotalAmount !== undefined ? curr.TotalAmount : 0);
    }, 0);

    // Map summary values from grandTotals
    const summary: DailySalesSummary = {
        subTotal: parseNullableNumeric(
            gt.subTotal ??
            gt.subtotal ??
            gt.SubTotal ??
            additionalInfo?.subTotal ??
            payloadRec.subTotal
        ),
        totalDiscount: parseNullableNumeric(
            gt.totalDiscountL ??
            gt.totalDiscount ??
            gt.discount ??
            gt.TotalDiscount ??
            additionalInfo?.totalDiscount ??
            payloadRec.totalDiscount
        ),
        taxAmount: parseNullableNumeric(
            gt.grandTotalTax ??
            gt.taxAmount ??
            gt.totalTax ??
            gt.tax ??
            additionalInfo?.taxAmount ??
            payloadRec.taxAmount
        ),
        withholdingAmount: parseNullableNumeric(
            gt.grandTotalWithhold ??
            gt.withholdingAmount ??
            gt.totalWitholding ??
            gt.withholding ??
            additionalInfo?.totalWitholding ??
            additionalInfo?.withholdingAmount ??
            payloadRec.withholdingAmount
        ),
        grandTotal: parseNullableNumeric(
            gt.grandTotalAmount ??
            gt.grandTotal ??
            gt.netTotal ??
            gt.GrandTotal ??
            additionalInfo?.grandTotal ??
            payloadRec.grandTotal
        ) ?? computedGrandTotal,
        depositAmount: parseNullableNumeric(
            gt.totalDeposit ??
            gt.depositAmount ??
            gt.deposit ??
            gt.DepositAmount ??
            additionalInfo?.depositAmount ??
            payloadRec.depositAmount
        ),
        zReport: parseNullableNumeric(
            gt.totalZReport ??
            gt.zReport ??
            gt.ZReport ??
            gt.z_report ??
            additionalInfo?.zReport ??
            payloadRec.zReport
        ),
        shortageZreport: parseNullableNumeric(
            gt.shortageZreport ??
            gt.shortageZReport ??
            gt.shortage ??
            gt.Shortage ??
            additionalInfo?.shortageZreport ??
            additionalInfo?.shortage ??
            payloadRec.shortage
        ),
        netTotal: parseNullableNumeric(
            gt.netTotal ??
            gt.NetTotal ??
            additionalInfo?.netTotal
        ),
    };

    return { items, summary };
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

/**
 * Parses a comma-separated string or string array of document names into trimmed non-empty names.
 */
export function parseDefaultSelectedDocumentNames(value: unknown): string[] {
    if (Array.isArray(value)) {
        return value.map((v) => String(v ?? '').trim()).filter(Boolean);
    }
    if (typeof value === 'string') {
        return value
            .split(',')
            .map((name) => name.trim())
            .filter(Boolean);
    }
    return [];
}

function getAvailableUserDocuments(): any[] {
    if (Array.isArray(userDocuments)) {
        return userDocuments;
    }
    try {
        const parsed = JSON.parse(localStorage.getItem('userDocuments') || '[]');
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

/**
 * Matches configured document names against available user documents (case-insensitive, preserving order).
 */
export function matchDocumentsByNames(names: string[], availableDocs?: any[]): any[] {
    if (!Array.isArray(names) || names.length === 0) return [];
    const docsList = Array.isArray(availableDocs) ? availableDocs : getAvailableUserDocuments();
    if (docsList.length === 0) return [];

    const matched: any[] = [];
    const seenKeys = new Set<string>();

    names.forEach((rawName) => {
        const targetName = rawName.trim().toLowerCase();
        if (!targetName) return;

        const found = docsList.find((doc: any) => {
            const docName = String(doc?.name ?? doc?.label ?? doc?.apiName ?? '').trim().toLowerCase();
            return docName === targetName;
        });

        if (found) {
            const key = `${found?.voucherDefinition ?? ''}_${String(found?.name ?? '').trim().toLowerCase()}`;
            if (!seenKeys.has(key)) {
                seenKeys.add(key);
                matched.push(found);
            }
        }
    });

    return matched;
}

export default function DailySalesReport({
    data,
    tableId = 'dailySalesReport',
    additionalInfo,
    voucherDefinition,
    selectedDate,
    selectedColumn: selectedColumnProp,
    selectedColumns: selectedColumnsProp,
    documentDef: documentDefProp,
    defaultSelectedDocuments: defaultSelectedDocumentsProp,
}: DailySalesReportProps) {
    // Document Preview State
    const [previewVoucher, setPreviewVoucher] = useState<{
        open: boolean;
        voucherCode?: string;
        voucherDefinition?: string | number;
    }>({ open: false });

    // Company-specific Display Settings
    const { companyDetail } = React.useContext(BranchContext);
    const companyKey = useMemo(() => {
        return String(companyDetail?.id || companyDetail?.code || companyDetail?.name || 'default').trim();
    }, [companyDetail]);
    const companyName = String(companyDetail?.name || 'Current Company').trim();

    const [displayConfig, setDisplayConfig] = useState<DailySalesDisplayConfig>(() => {
        return loadDisplayConfig(companyKey);
    });

    useEffect(() => {
        setDisplayConfig(loadDisplayConfig(companyKey));
    }, [companyKey]);

    const handleToggle = useCallback((
        group: 'columns' | 'grandTotals' | 'zReport',
        key: string,
        value: boolean
    ) => {
        setDisplayConfig((prev) => {
            const updated: DailySalesDisplayConfig = {
                ...prev,
                [group]: {
                    ...prev[group],
                    [key]: value,
                },
            };
            saveDisplayConfig(companyKey, updated);
            return updated;
        });
    }, [companyKey]);

    const handleResetToDefault = useCallback(() => {
        setDisplayConfig(DEFAULT_DAILY_SALES_DISPLAY_CONFIG);
        saveDisplayConfig(companyKey, DEFAULT_DAILY_SALES_DISPLAY_CONFIG);
    }, [companyKey]);

    // Popover State & Toggle Handlers for Display Settings
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const popoverOpen = Boolean(anchorEl);

    const handleTogglePopover = useCallback((event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl((prev) => (prev ? null : event.currentTarget));
    }, []);

    const handleClosePopover = useCallback(() => {
        setAnchorEl(null);
    }, []);

    // Slot portal target (positioned immediately before Print button in DocumentReportPage)
    const [portalNode, setPortalNode] = useState<HTMLElement | null>(() => {
        return typeof document !== 'undefined' ? document.getElementById('daily-sales-settings-slot') : null;
    });

    useEffect(() => {
        if (!portalNode) {
            const el = document.getElementById('daily-sales-settings-slot');
            if (el) {
                setPortalNode(el);
            }
        }
    }, [portalNode]);

    // Normalize Data from response.articleReport and response.grandTotals
    const { items, summary } = useMemo(() => {
        return normalizeDailySalesData(data, additionalInfo);
    }, [data, additionalInfo]);

    // Format selected date (e.g. 03-Nov) for centered header above date-related columns
    const formattedDate = useMemo(() => {
        const filterInfo = additionalInfo?.filter as Record<string, unknown> | undefined;
        const start = filterInfo?.startDateTime as string | undefined;
        const end = filterInfo?.endDateTime as string | undefined;
        const isShowAll = Boolean(
            additionalInfo?.isShowAll ||
            additionalInfo?.dateCriterion === 'showall' ||
            selectedDate === 'All Dates' ||
            start === '1970-01-01' ||
            start?.startsWith('1970-01-01') ||
            end === '2099-12-31' ||
            end?.startsWith('2099-12-31')
        );

        if (isShowAll) {
            return 'All Dates';
        }

        if (start && end && start !== end) {
            const d1 = dayjs(start);
            const d2 = dayjs(end);
            if (d1.isValid() && d2.isValid()) {
                if (d1.format('YYYY-MM-DD') === d2.format('YYYY-MM-DD')) {
                    return d1.format('DD-MMM');
                }
                return `${d1.format('DD-MMM')} - ${d2.format('DD-MMM')}`;
            }
            return `${start} - ${end}`;
        }

        const rawDate =
            selectedDate ??
            additionalInfo?.date ??
            additionalInfo?.selectedDate ??
            start ??
            end ??
            filterInfo?.fromDate;

        if (rawDate) {
            const parsed = dayjs(rawDate as string | number | Date | dayjs.Dayjs);
            if (parsed.isValid()) {
                return parsed.format('DD-MMM');
            }
        }
        return dayjs().format('DD-MMM');
    }, [selectedDate, additionalInfo]);

    // Dynamically detect when document types are explicitly selected in filters
    const selectedDocumentTypes: DocumentTypeItem[] = useMemo(() => {
        const rawDocs =
            documentDefProp ??
            additionalInfo?.documentDef ??
            additionalInfo?.selectedDocuments;

        // Explicit document selection from filters (preserve empty array if manually cleared)
        if (Array.isArray(rawDocs)) {
            if (rawDocs.length === 0) {
                return [];
            }
            return rawDocs.map((doc: any, idx: number) => {
                const vDef = doc?.voucherDefinition ?? doc?.voucherDef ?? doc?.id ?? doc?.code;
                const name = String(doc?.name ?? doc?.label ?? doc?.moduleDescription ?? `Document ${idx + 1}`).trim();
                return {
                    id: String(vDef ?? `doc_${idx}`),
                    voucherDefinition: vDef,
                    name: name,
                    label: name,
                };
            });
        }

        // Fallback to configured default selected documents only when no explicit documentDef array is provided
        const defaultNames = parseDefaultSelectedDocumentNames(
            defaultSelectedDocumentsProp ?? additionalInfo?.defaultSelectedDocuments
        );
        if (defaultNames.length > 0) {
            const matchedDocs = matchDocumentsByNames(defaultNames);
            return matchedDocs.map((doc: any, idx: number) => {
                const vDef = doc?.voucherDefinition ?? doc?.voucherDef ?? doc?.id ?? doc?.code;
                const name = String(doc?.name ?? doc?.label ?? doc?.moduleDescription ?? `Document ${idx + 1}`).trim();
                return {
                    id: String(vDef ?? `doc_${idx}`),
                    voucherDefinition: vDef,
                    name: name,
                    label: name,
                };
            });
        }

        return [];
    }, [documentDefProp, additionalInfo, defaultSelectedDocumentsProp]);

    const handleItemClick = useCallback((item: DailySalesApiRecord, vDef?: string | number) => {
        if (item.voucherCode && item.voucherCode !== '-') {
            setPreviewVoucher({
                open: true,
                voucherCode: String(item.voucherCode),
                voucherDefinition: vDef || item.VoucherDefinition || voucherDefinition,
            });
        }
    }, [voucherDefinition]);

    // Available Report Columns (Dynamically includes separate columns for each selected document type)
    const allColumns: ColumnDef[] = useMemo(() => {
        const baseNonDateCols: ColumnDef[] = [
            {
                id: 'sku',
                label: 'SKU Name',
                align: 'left',
                minWidth: 180,
                isDateColumn: false,
                render: (item) => (
                    <>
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
                    </>
                ),
            },
            {
                id: 'pcsPerCase',
                label: 'Pcs/Case',
                align: 'right',
                minWidth: 90,
                isDateColumn: false,
                render: (item) => {
                    const val = getPcsPerCase(item);
                    return val !== null ? formatNumber(val) : '-';
                },
            },
        ];

        const openingCol: ColumnDef = {
            id: 'openingBalance',
            label: 'Opening Balance',
            align: 'right',
            minWidth: 120,
            isDateColumn: true,
            render: (item) => (
                item.openingBalance !== null && item.openingBalance !== undefined
                    ? formatNumber(item.openingBalance)
                    : '-'
            ),
        };

        const issueCol: ColumnDef = {
            id: 'issue',
            label: 'Store Issue',
            align: 'right',
            minWidth: 100,
            isDateColumn: true,
            render: (item) => (
                item.issue !== null && item.issue !== undefined
                    ? formatNumber(item.issue)
                    : (item.storeIssue !== null && item.storeIssue !== undefined
                        ? formatNumber(item.storeIssue)
                        : '-')
            ),
        };

        const salesCol: ColumnDef = {
            id: 'sales',
            label: 'Sales',
            align: 'right',
            minWidth: 110,
            isDateColumn: true,
            render: (item) => {
                const qty = item.TotalQuantity !== null && item.TotalQuantity !== undefined
                    ? item.TotalQuantity
                    : (item.Sales?.TotalQuantity !== null && item.Sales?.TotalQuantity !== undefined ? item.Sales.TotalQuantity : null);
                if (qty !== null && qty !== undefined) {
                    const uomBreakdown = formatUomQuantityBreakdown(item.Sales?.uomQuantity ?? item.uomQuantity);
                    const uomLabel = uomBreakdown || (item.Sales?.defaultUomDescription || item.defaultUomDescription || '');
                    return (
                        <>
                            <Typography
                                variant="body2"
                                sx={{
                                    fontWeight: 500,
                                    cursor: item.voucherCode && item.voucherCode !== '-' ? 'pointer' : 'default',
                                    '&:hover': item.voucherCode && item.voucherCode !== '-' ? { textDecoration: 'underline' } : {},
                                }}
                                onClick={() => handleItemClick(item, '106')}
                            >
                                {formatNumber(qty)}
                            </Typography>
                            {uomLabel && (
                                <Typography
                                    variant="caption"
                                    sx={{ color: 'text.secondary', display: 'block', fontSize: '0.75rem' }}
                                >
                                    {uomLabel}
                                </Typography>
                            )}
                        </>
                    );
                }
                return '-';
            },
        };

        const closingCol: ColumnDef = {
            id: 'closingBalance',
            label: 'Closing Balance',
            align: 'right',
            minWidth: 120,
            isDateColumn: true,
            render: (item) => {
                const isNegative = item.closeingBalance !== null && item.closeingBalance !== undefined && item.closeingBalance < 0;
                return (
                    <Typography
                        variant="body2"
                        sx={{
                            color: isNegative ? 'error.main' : 'inherit',
                            fontWeight: isNegative ? 600 : 'normal',
                        }}
                    >
                        {item.closeingBalance !== null && item.closeingBalance !== undefined
                            ? formatNumber(item.closeingBalance)
                            : '-'}
                    </Typography>
                );
            },
        };

        const salesValueCol: ColumnDef = {
            id: 'salesValue',
            label: 'Sales Value',
            align: 'right',
            minWidth: 130,
            isDateColumn: true,
            render: (item) => (
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {item.TotalAmount !== null && item.TotalAmount !== undefined
                        ? formatToBirr(item.TotalAmount)
                        : '-'}
                </Typography>
            ),
        };

        const uomCol: ColumnDef = {
            id: 'uom',
            label: 'UOM',
            align: 'left',
            minWidth: 80,
            isDateColumn: false,
            render: (item) => (
                <Typography variant="body2">
                    {item.defaultUomDescription || item.uom || '-'}
                </Typography>
            ),
        };

        // When document types are explicitly selected, create a separate column for each selected type
        if (selectedDocumentTypes.length > 0) {
            const docCols: ColumnDef[] = selectedDocumentTypes.map((docType) => {
                return {
                    id: `doc_${docType.id}`,
                    label: docType.label,
                    align: 'right',
                    minWidth: 110,
                    isDateColumn: true,
                    render: (item) => {
                        const cellData = getDocumentCellData(item, docType);
                        if (cellData.quantity !== null && cellData.quantity !== undefined) {
                            return (
                                <>
                                    <Typography
                                        variant="body2"
                                        sx={{
                                            fontWeight: 500,
                                            cursor: item.voucherCode && item.voucherCode !== '-' ? 'pointer' : 'default',
                                            '&:hover': item.voucherCode && item.voucherCode !== '-' ? { textDecoration: 'underline' } : {},
                                        }}
                                        onClick={() => handleItemClick(item, docType.voucherDefinition)}
                                    >
                                        {formatNumber(cellData.quantity)}
                                    </Typography>
                                    {cellData.uomLabel && (
                                        <Typography
                                            variant="caption"
                                            sx={{ color: 'text.secondary', display: 'block', fontSize: '0.75rem' }}
                                        >
                                            {cellData.uomLabel}
                                        </Typography>
                                    )}
                                </>
                            );
                        }
                        return '-';
                    },
                };
            });

            return [
                ...baseNonDateCols,
                openingCol,
                ...docCols,
                closingCol,
                salesValueCol,
                uomCol,
            ];
        }

        // Default IFtun configuration: Opening Balance, Store Issue, Sales, Closing Balance, Sales Value
        return [
            ...baseNonDateCols,
            openingCol,
            issueCol,
            salesCol,
            closingCol,
            salesValueCol,
            uomCol,
        ];
    }, [selectedDocumentTypes, handleItemClick]);

    // Active columns
    const activeColumns: ColumnDef[] = useMemo(() => {
        const rawSelected =
            selectedColumnProp ??
            selectedColumnsProp ??
            additionalInfo?.selectedColumn ??
            additionalInfo?.selectedColumns;

        const isShowAllColumns =
            (typeof rawSelected === 'string' && (
                rawSelected.trim().toLowerCase() === 'showall' ||
                rawSelected.trim().toLowerCase() === 'show all' ||
                rawSelected.trim().toLowerCase() === 'all'
            )) ||
            (Array.isArray(rawSelected) && rawSelected.some((c) => {
                const s = typeof c === 'string'
                    ? c.trim().toLowerCase()
                    : String((c as any)?.id ?? (c as any)?.key ?? (c as any)?.name ?? '').trim().toLowerCase();
                return s === 'showall' || s === 'show all' || s === 'all';
            })) ||
            (typeof rawSelected === 'object' && rawSelected !== null && !Array.isArray(rawSelected) && (
                Boolean((rawSelected as Record<string, unknown>)['showall']) ||
                Boolean((rawSelected as Record<string, unknown>)['Show All']) ||
                Boolean((rawSelected as Record<string, unknown>)['all'])
            ));

        if (isShowAllColumns) {
            return allColumns;
        }

        return allColumns.filter((c) => c.id !== 'uom');
    }, [allColumns, selectedColumnProp, selectedColumnsProp, additionalInfo]);

    const configuredColumns = useMemo(() => {
        return activeColumns.filter((col) => {
            const idLower = col.id.toLowerCase();
            const labelLower = col.label.toLowerCase().trim();

            if (idLower === 'openingbalance' || labelLower === 'opening balance') {
                return Boolean(displayConfig.columns.openingBalance);
            }
            if (idLower === 'closingbalance' || labelLower === 'closing balance') {
                return Boolean(displayConfig.columns.closingBalance);
            }
            if (idLower === 'salesvalue' || labelLower === 'sales value' || labelLower === 'total value') {
                return Boolean(displayConfig.columns.salesValue);
            }
            if (idLower === 'issue' || labelLower === 'store issue' || labelLower === 'issue') {
                return Boolean(displayConfig.columns.storeIssue);
            }
            if (idLower === 'sales' || labelLower === 'sales') {
                return Boolean(displayConfig.columns.sales);
            }
            return true;
        });
    }, [activeColumns, displayConfig.columns]);

    // Dynamic Column Counts for alignment & colspans
    const columnCount = configuredColumns.length;
    const spacerColSpan = columnCount > 2 ? columnCount - 2 : 0;

    const settingsButtonAndPopover = (
        <>
            <Tooltip title="Display Settings">
                <IconButton
                    size="small"
                    onClick={handleTogglePopover}
                    sx={{
                        color: popoverOpen ? 'primary.main' : '#475569',
                        backgroundColor: popoverOpen ? '#e0f2fe' : 'transparent',
                        border: '1px solid #cbd5e1',
                        borderRadius: '4px',
                        p: '5px',
                        height: '30px',
                        width: '30px',
                        '&:hover': {
                            backgroundColor: '#f1f5f9',
                            borderColor: '#94a3b8',
                        },
                    }}
                >
                    <TuneIcon sx={{ fontSize: 18 }} />
                </IconButton>
            </Tooltip>

            <Popover
                open={popoverOpen}
                anchorEl={anchorEl}
                onClose={handleClosePopover}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                PaperProps={{
                    sx: {
                        p: 2,
                        width: 280,
                        maxHeight: '80vh',
                        overflowY: 'auto',
                        borderRadius: '8px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                        border: '1px solid #e2e8f0',
                    },
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 1, mb: 1.5, borderBottom: '1px solid #e2e8f0' }}>
                    <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0f172a' }}>
                            Display Settings
                        </Typography>
                        {(companyName || formattedDate) && (
                            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', fontSize: '0.72rem' }}>
                                {companyName}{formattedDate && formattedDate !== 'All Dates' ? ` • ${formattedDate}` : ''}
                            </Typography>
                        )}
                    </Box>
                    <Button
                        size="small"
                        variant="text"
                        onClick={handleResetToDefault}
                        sx={{
                            textTransform: 'none',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: 'primary.main',
                            p: 0.5,
                            minWidth: 'auto',
                        }}
                    >
                        Reset to Default
                    </Button>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    {/* Group 1: Table Columns */}
                    <Box>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', mb: 0.5 }}>
                            Table Columns
                        </Typography>
                        <FormGroup sx={{ pl: 0.5 }}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={displayConfig.columns.openingBalance}
                                        onChange={(e) => handleToggle('columns', 'openingBalance', e.target.checked)}
                                        sx={{ p: 0.5 }}
                                    />
                                }
                                label={<Typography variant="body2" sx={{ fontSize: '0.825rem' }}>Opening Balance</Typography>}
                                sx={{ my: -0.25 }}
                            />
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={displayConfig.columns.storeIssue}
                                        onChange={(e) => handleToggle('columns', 'storeIssue', e.target.checked)}
                                        sx={{ p: 0.5 }}
                                    />
                                }
                                label={<Typography variant="body2" sx={{ fontSize: '0.825rem' }}>Store Issue</Typography>}
                                sx={{ my: -0.25 }}
                            />
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={displayConfig.columns.sales}
                                        onChange={(e) => handleToggle('columns', 'sales', e.target.checked)}
                                        sx={{ p: 0.5 }}
                                    />
                                }
                                label={<Typography variant="body2" sx={{ fontSize: '0.825rem' }}>Sales</Typography>}
                                sx={{ my: -0.25 }}
                            />
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={displayConfig.columns.closingBalance}
                                        onChange={(e) => handleToggle('columns', 'closingBalance', e.target.checked)}
                                        sx={{ p: 0.5 }}
                                    />
                                }
                                label={<Typography variant="body2" sx={{ fontSize: '0.825rem' }}>Closing Balance</Typography>}
                                sx={{ my: -0.25 }}
                            />
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={displayConfig.columns.salesValue}
                                        onChange={(e) => handleToggle('columns', 'salesValue', e.target.checked)}
                                        sx={{ p: 0.5 }}
                                    />
                                }
                                label={<Typography variant="body2" sx={{ fontSize: '0.825rem' }}>Sales Value</Typography>}
                                sx={{ my: -0.25 }}
                            />
                        </FormGroup>
                    </Box>

                    <Divider sx={{ borderColor: '#f1f5f9' }} />

                    {/* Group 2: Grand Totals */}
                    <Box>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', mb: 0.5 }}>
                            Grand Totals
                        </Typography>
                        <FormGroup sx={{ pl: 0.5 }}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={displayConfig.grandTotals.subTotal}
                                        onChange={(e) => handleToggle('grandTotals', 'subTotal', e.target.checked)}
                                        sx={{ p: 0.5 }}
                                    />
                                }
                                label={<Typography variant="body2" sx={{ fontSize: '0.825rem' }}>Subtotal</Typography>}
                                sx={{ my: -0.25 }}
                            />
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={displayConfig.grandTotals.totalDiscount}
                                        onChange={(e) => handleToggle('grandTotals', 'totalDiscount', e.target.checked)}
                                        sx={{ p: 0.5 }}
                                    />
                                }
                                label={<Typography variant="body2" sx={{ fontSize: '0.825rem' }}>Total Discount</Typography>}
                                sx={{ my: -0.25 }}
                            />
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={displayConfig.grandTotals.taxAmount}
                                        onChange={(e) => handleToggle('grandTotals', 'taxAmount', e.target.checked)}
                                        sx={{ p: 0.5 }}
                                    />
                                }
                                label={<Typography variant="body2" sx={{ fontSize: '0.825rem' }}>Tax Amount</Typography>}
                                sx={{ my: -0.25 }}
                            />
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={displayConfig.grandTotals.withholdingAmount}
                                        onChange={(e) => handleToggle('grandTotals', 'withholdingAmount', e.target.checked)}
                                        sx={{ p: 0.5 }}
                                    />
                                }
                                label={<Typography variant="body2" sx={{ fontSize: '0.825rem' }}>Withholding Amount</Typography>}
                                sx={{ my: -0.25 }}
                            />
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={displayConfig.grandTotals.grandTotal}
                                        onChange={(e) => handleToggle('grandTotals', 'grandTotal', e.target.checked)}
                                        sx={{ p: 0.5 }}
                                    />
                                }
                                label={<Typography variant="body2" sx={{ fontSize: '0.825rem', fontWeight: 600 }}>Grand Total</Typography>}
                                sx={{ my: -0.25 }}
                            />
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={displayConfig.grandTotals.depositAmount}
                                        onChange={(e) => handleToggle('grandTotals', 'depositAmount', e.target.checked)}
                                        sx={{ p: 0.5 }}
                                    />
                                }
                                label={<Typography variant="body2" sx={{ fontSize: '0.825rem' }}>Deposit Amount</Typography>}
                                sx={{ my: -0.25 }}
                            />
                        </FormGroup>
                    </Box>

                    <Divider sx={{ borderColor: '#f1f5f9' }} />

                    {/* Group 3: Z Report */}
                    <Box>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', mb: 0.5 }}>
                            Z Report
                        </Typography>
                        <FormGroup sx={{ pl: 0.5 }}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={displayConfig.zReport.zReport}
                                        onChange={(e) => handleToggle('zReport', 'zReport', e.target.checked)}
                                        sx={{ p: 0.5 }}
                                    />
                                }
                                label={<Typography variant="body2" sx={{ fontSize: '0.825rem' }}>Z Report</Typography>}
                                sx={{ my: -0.25 }}
                            />
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        size="small"
                                        checked={displayConfig.zReport.shortageZreport}
                                        onChange={(e) => handleToggle('zReport', 'shortageZreport', e.target.checked)}
                                        sx={{ p: 0.5 }}
                                    />
                                }
                                label={<Typography variant="body2" sx={{ fontSize: '0.825rem' }}>Shortage Z Report</Typography>}
                                sx={{ my: -0.25 }}
                            />
                        </FormGroup>
                    </Box>
                </Box>
            </Popover>
        </>
    );

    return (
        <Box sx={{ width: '100%' }}>
            {portalNode ? createPortal(settingsButtonAndPopover, portalNode) : null}

            <TableContainer sx={{ border: '1px solid #cbd5e1', overflowX: 'auto', width: '100%' }}>
                <Table size="small" id={tableId} sx={{ borderCollapse: 'collapse', minWidth: { xs: 650, sm: 800 } }}>
                    <TableHead>
                        <TableRow>
                            {configuredColumns.map((col) => (
                                <StyledTableCell
                                    key={col.id}
                                    align={col.align}
                                    sx={{
                                        border: '1px solid #cbd5e1',
                                        fontWeight: 'bold',
                                        backgroundColor: '#f8fafc',
                                        verticalAlign: 'middle',
                                        minWidth: col.minWidth,
                                    }}
                                >
                                    {col.label}
                                </StyledTableCell>
                            ))}
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {items.length === 0 ? (
                            /* Empty state when articleReport has no records */
                            <TableRow>
                                <TableCell
                                    colSpan={columnCount}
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
                            /* Data Rows with alternating background and hover effect */
                            items.map((item, idx) => {
                                const isEven = idx % 2 === 0;
                                const rowBg = isEven ? '#f3f4f6' : '#ffffff';
                                const isClickable = Boolean(item.voucherCode && item.voucherCode !== '-');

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
                                        {configuredColumns.map((col) => (
                                            <TableCell
                                                key={col.id}
                                                align={col.align}
                                                sx={{ border: '1px solid #cbd5e1' }}
                                            >
                                                {col.render(item)}
                                            </TableCell>
                                        ))}
                                    </NotBoldRow>
                                );
                            })
                        )}

                        {/* Spacer Row before Summary */}
                        <TableRow>
                            <TableCell colSpan={columnCount} sx={{ border: 'none', height: 20 }} />
                        </TableRow>

                        {/* Summary Section from grandTotals */}
                        {/* 1. Subtotal */}
                        {displayConfig.grandTotals.subTotal && (
                            <TableRow>
                                {spacerColSpan > 0 && <TableCell colSpan={spacerColSpan} sx={{ border: 'none' }} />}
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                                    Subtotal
                                </StyledTableCell>
                                <StyledTableCell align="right" sx={{ border: '1px solid #cbd5e1' }}>
                                    {summary.subTotal !== null ? formatToBirr(summary.subTotal) : '-'}
                                </StyledTableCell>
                            </TableRow>
                        )}

                        {/* 2. Total Discount */}
                        {displayConfig.grandTotals.totalDiscount && (
                            <TableRow>
                                {spacerColSpan > 0 && <TableCell colSpan={spacerColSpan} sx={{ border: 'none' }} />}
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                                    Total Discount
                                </StyledTableCell>
                                <StyledTableCell align="right" sx={{ border: '1px solid #cbd5e1' }}>
                                    {summary.totalDiscount !== null ? formatToBirr(summary.totalDiscount) : '-'}
                                </StyledTableCell>
                            </TableRow>
                        )}

                        {/* 3. Tax Amount */}
                        {displayConfig.grandTotals.taxAmount && (
                            <TableRow>
                                {spacerColSpan > 0 && <TableCell colSpan={spacerColSpan} sx={{ border: 'none' }} />}
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                                    Tax Amount
                                </StyledTableCell>
                                <StyledTableCell align="right" sx={{ border: '1px solid #cbd5e1' }}>
                                    {summary.taxAmount !== null ? formatToBirr(summary.taxAmount) : '-'}
                                </StyledTableCell>
                            </TableRow>
                        )}

                        {/* 4. Withholding Amount */}
                        {displayConfig.grandTotals.withholdingAmount && (
                            <TableRow>
                                {spacerColSpan > 0 && <TableCell colSpan={spacerColSpan} sx={{ border: 'none' }} />}
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                                    Withholding Amount
                                </StyledTableCell>
                                <StyledTableCell align="right" sx={{ border: '1px solid #cbd5e1' }}>
                                    {summary.withholdingAmount !== null ? formatToBirr(summary.withholdingAmount) : '-'}
                                </StyledTableCell>
                            </TableRow>
                        )}

                        {/* 5. Grand Total (Highlighted) */}
                        {displayConfig.grandTotals.grandTotal && (
                            <TableRow>
                                {spacerColSpan > 0 && <TableCell colSpan={spacerColSpan} sx={{ border: 'none' }} />}
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>
                                    Grand Total
                                </StyledTableCell>
                                <StyledTableCell align="right" sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold', backgroundColor: '#f0f0f0' }}>
                                    {formatToBirr(summary.grandTotal)}
                                </StyledTableCell>
                            </TableRow>
                        )}

                        {/* 6. Deposit Amount */}
                        {displayConfig.grandTotals.depositAmount && (
                            <TableRow>
                                {spacerColSpan > 0 && <TableCell colSpan={spacerColSpan} sx={{ border: 'none' }} />}
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                                    Deposit Amount
                                </StyledTableCell>
                                <StyledTableCell align="right" sx={{ border: '1px solid #cbd5e1' }}>
                                    {summary.depositAmount !== null ? formatToBirr(summary.depositAmount) : '-'}
                                </StyledTableCell>
                            </TableRow>
                        )}

                        {/* 7. Z Report */}
                        {displayConfig.zReport.zReport && (
                            <TableRow>
                                {spacerColSpan > 0 && <TableCell colSpan={spacerColSpan} sx={{ border: 'none' }} />}
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                                    Z Report
                                </StyledTableCell>
                                <StyledTableCell align="right" sx={{ border: '1px solid #cbd5e1' }}>
                                    {summary.zReport !== null ? formatToBirr(summary.zReport) : '-'}
                                </StyledTableCell>
                            </TableRow>
                        )}

                        {/* 8. Shortage Z Report */}
                        {displayConfig.zReport.shortageZreport && (
                            <TableRow>
                                {spacerColSpan > 0 && <TableCell colSpan={spacerColSpan} sx={{ border: 'none' }} />}
                                <StyledTableCell sx={{ border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                                    Shortage Z Report
                                </StyledTableCell>
                                <StyledTableCell
                                    align="right"
                                    sx={{
                                        border: '1px solid #cbd5e1',
                                        color: summary.shortageZreport !== null && summary.shortageZreport > 0 ? 'error.main' : 'inherit',
                                        fontWeight: summary.shortageZreport !== null && summary.shortageZreport > 0 ? 600 : 'normal',
                                    }}
                                >
                                    {summary.shortageZreport !== null ? formatToBirr(summary.shortageZreport) : '-'}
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
    );
}
