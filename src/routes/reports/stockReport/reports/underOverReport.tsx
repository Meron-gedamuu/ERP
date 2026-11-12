import { useContext, useEffect, useMemo, useState } from 'react';
import {
    Autocomplete,
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Collapse,
    createFilterOptions,
    Divider,
    Drawer,
    FormControl,
    Grid,
    IconButton,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    SelectChangeEvent,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableFooter,
    TableHead,
    TableRow,
    TextField,
    Typography,
    useTheme,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import SubdirectoryArrowRightIcon from '@mui/icons-material/SubdirectoryArrowRight';
import { DatePicker } from '@mui/x-date-pickers';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import match from 'autosuggest-highlight/match';
import parse from 'autosuggest-highlight/parse';
import { useSearchParams } from 'react-router-dom';
import getConsigneeOfDocumentDef from '../../../../api/document/getConsigneeOfADocumentDef';
import getStores from '../../../../api/Warehouse/store/getStores';
import getUnderOverReport from '../../../../api/report/stock report/getUnderOverReport';
import { BranchContext } from '../../../../components/context/branchContext';
import dateCriteria from '../../../../Utils/dateCriteria';
import { formatNumber } from '../../../../Utils/formatNumber';
import useReactRouterQuery from '../../../../Utils/hooks/useQuery';
import useDate from '../../../../Utils/hooks/useDate';
import useSmallScreen from '../../../../Utils/hooks/useSmallScreen';
import DocumentPreview3 from '../../../../components/V/preview/documentPreview3';
import DateExtn, { DateExtnValue } from '../../../v/DateExtn';
import { DrawerHeader } from '../../../root';

// Hard-code documentDefnCode = 106 for now
const documentDefnCode = 106;

const rowHoverBgSx = {
    transition: 'background-color 0.15s ease',
    '&:hover': {
        backgroundColor: (t: any) => (t.palette.mode === 'dark' ? 'rgba(46, 125, 50, 0.16) !important' : '#e8f5e9 !important'),
    },
    '&.MuiTableRow-hover:hover': {
        backgroundColor: (t: any) => (t.palette.mode === 'dark' ? 'rgba(46, 125, 50, 0.16) !important' : '#e8f5e9 !important'),
    },
    '&:hover > td, &:hover > th': {
        backgroundColor: (t: any) => (t.palette.mode === 'dark' ? 'rgba(46, 125, 50, 0.16) !important' : '#e8f5e9 !important'),
    },
    '&.MuiTableRow-hover:hover > td, &.MuiTableRow-hover:hover > th': {
        backgroundColor: (t: any) => (t.palette.mode === 'dark' ? 'rgba(46, 125, 50, 0.16) !important' : '#e8f5e9 !important'),
    },
};

const tableHoverStyles = {
    '& .MuiTableBody-root > .MuiTableRow-root:hover, & .MuiTableBody-root > .MuiTableRow-root.MuiTableRow-hover:hover': {
        backgroundColor: (t: any) => (t.palette.mode === 'dark' ? 'rgba(46, 125, 50, 0.16) !important' : '#e8f5e9 !important'),
    },
    '& .MuiTableBody-root > .MuiTableRow-root:hover > td, & .MuiTableBody-root > .MuiTableRow-root:hover > th, & .MuiTableBody-root > .MuiTableRow-root.MuiTableRow-hover:hover > td, & .MuiTableBody-root > .MuiTableRow-root.MuiTableRow-hover:hover > th': {
        backgroundColor: (t: any) => (t.palette.mode === 'dark' ? 'rgba(46, 125, 50, 0.16) !important' : '#e8f5e9 !important'),
    },
    '& .MuiTableFooter-root > .MuiTableRow-root:hover, & .MuiTableFooter-root > .MuiTableRow-root.MuiTableRow-hover:hover': {
        backgroundColor: (t: any) => (t.palette.mode === 'dark' ? 'rgba(46, 125, 50, 0.16) !important' : '#e8f5e9 !important'),
    },
    '& .MuiTableFooter-root > .MuiTableRow-root:hover > td, & .MuiTableFooter-root > .MuiTableRow-root:hover > th, & .MuiTableFooter-root > .MuiTableRow-root.MuiTableRow-hover:hover > td, & .MuiTableFooter-root > .MuiTableRow-root.MuiTableRow-hover:hover > th': {
        backgroundColor: (t: any) => (t.palette.mode === 'dark' ? 'rgba(46, 125, 50, 0.16) !important' : '#e8f5e9 !important'),
    },
};

interface ConsigneeOption {
    code: string;
    name: string;
    [key: string]: unknown;
}

interface ConsigneeParsedData {
    label: string;
    options: ConsigneeOption[];
}

interface VanOption {
    code: string;
    description: string;
    [key: string]: unknown;
}

interface UnderOverTransaction {
    code: string;
    voucherCode: string;
    voucherDefinition?: string | number;
    issuedDate: string;
    quantity: number;
    balance: number;
    balanceType: string;
    type: string;
}

interface UnderOverItemSummary {
    code: string;
    name: string;
    over: number;
    under: number;
    balance: number;
}

interface UnderOverLineItem {
    summary: UnderOverItemSummary;
    transactions: UnderOverTransaction[];
}

interface UnderOverItem {
    Category: string;
    SubCategory: string;
    Quantity: number;
    AverageAmount: number;
    TotalAmount: number;
    code?: string;
    name?: string;
    voucherCode?: string;
    voucherDefinition?: string | number;
    issuedDate?: string;
    type?: string;
    balanceType?: string;
    over?: number;
    under?: number;
    balance?: number;
}

interface UnderOverCategoryTotal {
    Category: string;
    SubCategory?: string;
    Quantity: number;
    AverageAmount: number;
    TotalAmount: number;
    over?: number;
    under?: number;
    balance?: number;
}

interface UnderOverCategory {
    id?: string;
    Category: string;
    van?: string;
    vanCode?: string;
    consignee?: string;
    consigneeName?: string;
    lineItems: UnderOverLineItem[];
    items: UnderOverItem[];
    total: UnderOverCategoryTotal;
    isOverUnderFormat?: boolean;
}

function formatAmount(num: number | undefined | null): string {
    if (num === null || num === undefined || isNaN(num)) return '-';
    return formatNumber(num, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatQty(num: number | undefined | null): string {
    if (num === null || num === undefined || isNaN(num)) return '-';
    return formatNumber(num, { maximumFractionDigits: 2 });
}

function formatDate(dateStr: string | undefined): string {
    if (!dateStr) return '—';
    const parsed = dayjs(dateStr);
    return parsed.isValid() ? parsed.format('YYYY-MM-DD') : dateStr;
}

/**
 * Extracts and normalizes the consignee options and group label from the API response.
 * The endpoint `${BASE_URL}voucher/headerReferenceConsignee?voucherDefinition=${documentDefnCode}`
 * returns consignee groups (with `gslName` and `consignee` list) where each item has `name` and `code`.
 */
function parseConsigneeResponse(data: unknown): ConsigneeParsedData {
    if (!data) {
        return { label: 'Consignee', options: [] };
    }

    let label = 'Consignee';
    let rawList: unknown[] = [];

    if (Array.isArray(data)) {
        const firstItem = data[0] as Record<string, unknown> | undefined;
        if (typeof firstItem?.gslName === 'string' && firstItem.gslName.trim()) {
            label = firstItem.gslName.trim();
        }

        const hasNestedConsignee = data.some(
            (item) => typeof item === 'object' && item !== null && Array.isArray((item as Record<string, unknown>).consignee)
        );

        if (hasNestedConsignee) {
            rawList = data.flatMap((group) => {
                if (typeof group === 'object' && group !== null && Array.isArray((group as Record<string, unknown>).consignee)) {
                    return (group as Record<string, unknown>).consignee as unknown[];
                }
                return [];
            });
        } else {
            rawList = data;
        }
    } else if (typeof data === 'object' && data !== null) {
        const dataObj = data as Record<string, unknown>;
        if (typeof dataObj.gslName === 'string' && dataObj.gslName.trim()) {
            label = dataObj.gslName.trim();
        }

        if (Array.isArray(dataObj.consignee)) {
            rawList = dataObj.consignee;
        } else if (Array.isArray(dataObj.data)) {
            rawList = dataObj.data;
        }
    }

    const map = new Map<string, ConsigneeOption>();
    for (const item of rawList) {
        if (!item || typeof item !== 'object') continue;
        const itemObj = item as Record<string, unknown>;

        const code = String(
            itemObj.code ?? itemObj.consigneeCode ?? itemObj.id ?? itemObj.consignee ?? ''
        ).trim();

        const name = String(
            itemObj.name ?? itemObj.consigneeName ?? itemObj.description ?? itemObj.label ?? code
        ).trim();

        if (!code && !name) continue;

        const key = code || name;
        if (!map.has(key)) {
            map.set(key, {
                ...itemObj,
                code: code || name,
                name: name || code,
            });
        }
    }

    return {
        label: label || 'Consignee',
        options: Array.from(map.values()),
    };
}

/**
 * Normalizes store/van options from getStores response:
 * `${BASE_URL}organization/company/?type=LKUP000000490`
 */
function parseVanResponse(data: unknown): VanOption[] {
    if (!data) return [];
    const list = Array.isArray(data)
        ? data
        : typeof data === 'object' && data !== null && Array.isArray((data as Record<string, unknown>).data)
            ? ((data as Record<string, unknown>).data as unknown[])
            : [];

    const map = new Map<string, VanOption>();
    for (const item of list) {
        if (!item || typeof item !== 'object') continue;
        const itemObj = item as Record<string, unknown>;

        const code = String(itemObj.code ?? itemObj.id ?? '').trim();
        const description = String(
            itemObj.description ?? itemObj.name ?? itemObj.abbriviation ?? code
        ).trim();

        if (!code && !description) continue;
        const key = code || description;
        if (!map.has(key)) {
            map.set(key, {
                ...itemObj,
                code: code || description,
                description: description || code,
            });
        }
    }

    return Array.from(map.values());
}

function parseNum(val: unknown, fallback: number | null = 0): number | null {
    if (val === null || val === undefined) return fallback;
    if (typeof val === 'number') return isNaN(val) ? fallback : val;
    if (typeof val === 'string') {
        const cleaned = val.replace(/,/g, '').trim();
        if (cleaned === '') return fallback;
        const parsed = Number(cleaned);
        return isNaN(parsed) ? fallback : parsed;
    }
    return fallback;
}

/**
 * Robust extractor for report categories mapping:
 * - Supports Real Under/Over API format with `lineItems`, `summary` (`over`, `under`, `balance`),
 *   and nested `transaction` details.
 * - Supports Category / Product format with `Categories`, `SubCategory`, `Quantity`, `AverageAmount`, `TotalAmount`.
 * - Accurately computes or passes through subtotals and Grand Totals.
 * - Deduplicates categories and filters out empty placeholder rows.
 */
function extractCategories(data: unknown): UnderOverCategory[] {
    if (!data || typeof data !== 'object') return [];
    const resObj = data as Record<string, unknown>;

    // 1. Check for Real Under/Over format with lineItems:
    // Supports single summary object { van, lineItems: [...] }, an array of objects [{ van, lineItems: [...] }],
    // or wrapped in resObj.data / resObj.result.
    let potentialArray: unknown[] = [];
    if (Array.isArray(data)) {
        potentialArray = data;
    } else if (Array.isArray(resObj.lineItems)) {
        potentialArray = [resObj];
    } else if (Array.isArray(resObj.data)) {
        potentialArray = resObj.data;
    } else if (resObj.data && typeof resObj.data === 'object' && Array.isArray((resObj.data as Record<string, unknown>).lineItems)) {
        potentialArray = [resObj.data];
    } else if (Array.isArray(resObj.result)) {
        potentialArray = resObj.result;
    } else if (resObj.result && typeof resObj.result === 'object' && Array.isArray((resObj.result as Record<string, unknown>).lineItems)) {
        potentialArray = [resObj.result];
    } else if (resObj.van || resObj.consignee) {
        potentialArray = [resObj];
    }

    const hasLineItems =
        potentialArray.length > 0 &&
        potentialArray.some(
            (entry) =>
                entry &&
                typeof entry === 'object' &&
                (Array.isArray((entry as Record<string, unknown>).lineItems) ||
                    Boolean((entry as Record<string, unknown>).summary) ||
                    Boolean((entry as Record<string, unknown>).van))
        );

    if (hasLineItems && potentialArray.length > 0) {
        const groupMap = new Map<
            string,
            {
                id: string;
                van: string;
                vanCode: string;
                consignee: string;
                consigneeName: string;
                categoryName: string;
                lineItems: UnderOverLineItem[];
                items: UnderOverItem[];
                groupOver: number;
                groupUnder: number;
            }
        >();

        for (const groupItem of potentialArray) {
            if (!groupItem || typeof groupItem !== 'object') continue;
            const grp = groupItem as Record<string, unknown>;

            const van = String(grp.van ?? '').trim();
            const vanCode = String(grp.vanCode ?? '').trim();
            const consignee = String(grp.consignee ?? '').trim();
            const consigneeName = String(grp.consigneeName ?? '').trim();

            const groupKey = `${vanCode || van}___${consignee || consigneeName}`;
            const categoryName =
                [van, consigneeName].filter(Boolean).join(' — ') ||
                van ||
                consigneeName ||
                consignee ||
                'Under Over Group';

            if (!groupMap.has(groupKey)) {
                groupMap.set(groupKey, {
                    id: groupKey,
                    van,
                    vanCode,
                    consignee,
                    consigneeName,
                    categoryName,
                    lineItems: [],
                    items: [],
                    groupOver: 0,
                    groupUnder: 0,
                });
            }

            const existingGroup = groupMap.get(groupKey);
            if (!existingGroup) continue;
            const rawLineItems = Array.isArray(grp.lineItems) ? grp.lineItems : [];

            for (const line of rawLineItems) {
                if (!line || typeof line !== 'object') continue;
                const lineObj = line as Record<string, unknown>;
                const summary = (lineObj.summary && typeof lineObj.summary === 'object'
                    ? lineObj.summary
                    : lineObj) as Record<string, unknown>;

                const itemCode = String(summary.code ?? lineObj.code ?? '').trim();
                const itemName = String(summary.name ?? summary.itemName ?? lineObj.name ?? itemCode).trim();
                const itemOver = (parseNum(summary.over, 0) as number);
                const itemUnder = (parseNum(summary.under, 0) as number);
                const itemBalance = (parseNum(summary.balance, itemOver - itemUnder) as number);

                // Calculate summary totals from lineItems[].summary to avoid double-counting transactions
                existingGroup.groupOver += itemOver;
                existingGroup.groupUnder += itemUnder;

                const transactions = Array.isArray(lineObj.transaction)
                    ? lineObj.transaction
                    : Array.isArray(lineObj.transactions)
                        ? lineObj.transactions
                        : [];

                const parsedTransactions: UnderOverTransaction[] = [];

                if (transactions.length > 0) {
                    for (const tx of transactions) {
                        if (!tx || typeof tx !== 'object') continue;
                        const txObj = tx as Record<string, unknown>;
                        const txQty = (parseNum(txObj.quantity ?? txObj.qty, 0) as number);
                        // Use backend-provided balance for transaction rows
                        const txBal = (parseNum(txObj.balance, 0) as number);
                        // Preserve the API's actual type and balanceType values without silently changing classifications
                        const txBalType = String(
                            txObj.balanceType ?? (txBal >= 0 ? 'Over' : 'Under')
                        ).trim();
                        const txType = String(
                            txObj.type ?? txBalType
                        ).trim();
                        const txVoucher = String(txObj.voucherCode ?? txObj.voucherNo ?? '').trim();
                        const txDate = txObj.issuedDate ? String(txObj.issuedDate).trim() : '';
                        const txDef = (txObj.voucherDefinition ?? txObj.voucherDef ?? txObj.documentDef ?? documentDefnCode) as string | number;

                        parsedTransactions.push({
                            code: String(txObj.code ?? itemCode).trim() || itemCode,
                            voucherCode: txVoucher,
                            voucherDefinition: txDef,
                            issuedDate: txDate,
                            quantity: txQty,
                            balance: txBal,
                            balanceType: txBalType,
                            type: txType,
                        });

                        existingGroup.items.push({
                            Category: existingGroup.categoryName,
                            SubCategory: itemName || itemCode || 'Item',
                            code: String(txObj.code ?? itemCode).trim() || itemCode,
                            name: itemName,
                            voucherCode: txVoucher,
                            voucherDefinition: txDef,
                            issuedDate: txDate,
                            type: txType,
                            balanceType: txBalType,
                            Quantity: txQty,
                            AverageAmount: 0,
                            TotalAmount: txBal,
                            over: txType.toLowerCase() === 'over' ? txQty : 0,
                            under: txType.toLowerCase() === 'under' ? txQty : 0,
                            balance: txBal,
                        });
                    }
                } else {
                    // Keep summary line item if no transaction breakdown
                    existingGroup.items.push({
                        Category: existingGroup.categoryName,
                        SubCategory: itemName || itemCode || 'Item',
                        code: itemCode,
                        name: itemName,
                        voucherCode: 'Summary',
                        issuedDate: '',
                        type: itemBalance >= 0 ? 'Over' : 'Under',
                        balanceType: itemBalance >= 0 ? 'Over' : 'Under',
                        Quantity: itemOver + itemUnder,
                        AverageAmount: 0,
                        TotalAmount: itemBalance,
                        over: itemOver,
                        under: itemUnder,
                        balance: itemBalance,
                    });
                }

                existingGroup.lineItems.push({
                    summary: {
                        code: itemCode,
                        name: itemName || itemCode || 'Item',
                        over: itemOver,
                        under: itemUnder,
                        balance: itemBalance,
                    },
                    transactions: parsedTransactions,
                });
            }
        }

        const categories: UnderOverCategory[] = [];
        for (const group of groupMap.values()) {
            // Calculate Net Balance as Total Over minus Total Under
            const groupBalance = group.groupOver - group.groupUnder;

            if (group.lineItems.length === 0 && group.groupOver === 0 && group.groupUnder === 0 && groupBalance === 0) {
                continue;
            }

            categories.push({
                id: group.id,
                Category: group.categoryName,
                van: group.van,
                vanCode: group.vanCode,
                consignee: group.consignee,
                consigneeName: group.consigneeName,
                lineItems: group.lineItems,
                items: group.items,
                total: {
                    Category: group.categoryName,
                    SubCategory: 'Subtotal',
                    Quantity: group.groupOver + group.groupUnder,
                    AverageAmount: 0,
                    TotalAmount: groupBalance,
                    over: group.groupOver,
                    under: group.groupUnder,
                    balance: groupBalance,
                },
                isOverUnderFormat: true,
            });
        }

        return categories;
    }

    // 2. Format B: Category / Product structure
    let rawList: unknown[] = [];

    const candidateCategories =
        resObj.Categories ||
        resObj.categories ||
        (resObj.data && typeof resObj.data === 'object' && !Array.isArray(resObj.data)
            ? (resObj.data as Record<string, unknown>).Categories || (resObj.data as Record<string, unknown>).categories
            : undefined) ||
        (resObj.result && typeof resObj.result === 'object' && !Array.isArray(resObj.result)
            ? (resObj.result as Record<string, unknown>).Categories || (resObj.result as Record<string, unknown>).categories
            : undefined);

    if (Array.isArray(candidateCategories)) {
        rawList = candidateCategories;
    } else if (candidateCategories && typeof candidateCategories === 'object') {
        rawList = Object.entries(candidateCategories).map(([key, val]) => {
            if (Array.isArray(val)) {
                return { Category: key, items: val };
            }
            if (val && typeof val === 'object') {
                return { Category: key, ...(val as Record<string, unknown>) };
            }
            return { Category: key };
        });
    } else if (Array.isArray(resObj.data)) {
        rawList = resObj.data;
    } else if (Array.isArray(data)) {
        rawList = data;
    } else if (Array.isArray(resObj.result)) {
        rawList = resObj.result;
    }

    if (!rawList || rawList.length === 0) return [];

    const isGrouped = rawList.some((entry) => {
        if (!entry || typeof entry !== 'object') return false;
        const obj = entry as Record<string, unknown>;
        return (
            (Array.isArray(obj.items) && obj.items.length > 0) ||
            (Array.isArray(obj.Items) && obj.Items.length > 0) ||
            (Array.isArray(obj.details) && obj.details.length > 0) ||
            Boolean(obj.total && typeof obj.total === 'object') ||
            Boolean(obj.Total && typeof obj.Total === 'object')
        );
    });

    const categoryMap = new Map<string, { items: UnderOverItem[]; totalFromApi?: UnderOverCategoryTotal }>();

    if (isGrouped) {
        for (const catItem of rawList) {
            if (!catItem || typeof catItem !== 'object') continue;
            const catObj = catItem as Record<string, unknown>;

            const rawItems = Array.isArray(catObj.items)
                ? catObj.items
                : Array.isArray(catObj.Items)
                    ? catObj.Items
                    : Array.isArray(catObj.details)
                        ? catObj.details
                        : [];

            let categoryName = String(
                catObj.Category ?? catObj.category ?? catObj.name ?? catObj.categoryName ?? ''
            ).trim();

            if (!categoryName && rawItems.length > 0) {
                const firstItem = rawItems[0] as Record<string, unknown>;
                categoryName = String(firstItem?.Category ?? firstItem?.category ?? '').trim();
            }

            if (!categoryName) {
                if (rawItems.length === 0) continue;
                categoryName = 'Uncategorized';
            }

            const parsedItems: UnderOverItem[] = [];
            for (const item of rawItems) {
                if (!item || typeof item !== 'object') continue;
                const itObj = item as Record<string, unknown>;

                const subCategory = String(
                    itObj.SubCategory ??
                    itObj.subCategory ??
                    itObj.sub_category ??
                    itObj.name ??
                    itObj.article ??
                    itObj.articleName ??
                    itObj.description ??
                    ''
                ).trim();

                const quantity = (parseNum(itObj.Quantity ?? itObj.quantity ?? itObj.qty ?? itObj.Qty, 0) as number);
                const totalAmount = (parseNum(
                    itObj.TotalAmount ?? itObj.totalAmount ?? itObj.total_amount ?? itObj.amount ?? itObj.Amount,
                    0
                ) as number);

                const rawAvg = parseNum(
                    itObj.AverageAmount ?? itObj.averageAmount ?? itObj.avgAmount ?? itObj.averagePrice,
                    null
                );
                const averageAmount = rawAvg !== null ? rawAvg : quantity > 0 ? totalAmount / quantity : 0;

                if (!subCategory && quantity === 0 && totalAmount === 0) continue;

                parsedItems.push({
                    Category: String(itObj.Category ?? itObj.category ?? categoryName).trim() || categoryName,
                    SubCategory: subCategory || 'General',
                    Quantity: quantity,
                    AverageAmount: averageAmount,
                    TotalAmount: totalAmount,
                });
            }

            const rawTotal = (catObj.total || catObj.Total) as Record<string, unknown> | undefined;
            let totalFromApi: UnderOverCategoryTotal | undefined = undefined;

            if (rawTotal && typeof rawTotal === 'object') {
                const apiQty = parseNum(rawTotal.Quantity ?? rawTotal.quantity ?? rawTotal.qty, null);
                const apiTotalAmt = parseNum(rawTotal.TotalAmount ?? rawTotal.totalAmount ?? rawTotal.amount, null);
                const apiAvgAmt = parseNum(rawTotal.AverageAmount ?? rawTotal.averageAmount ?? rawTotal.avgAmount, null);

                if (apiQty !== null || apiTotalAmt !== null || apiAvgAmt !== null) {
                    const qty = apiQty !== null ? apiQty : parsedItems.reduce((s, i) => s + i.Quantity, 0);
                    const totalAmt = apiTotalAmt !== null ? apiTotalAmt : parsedItems.reduce((s, i) => s + i.TotalAmount, 0);
                    const avgAmt = apiAvgAmt !== null ? apiAvgAmt : qty > 0 ? totalAmt / qty : 0;

                    totalFromApi = {
                        Category: categoryName,
                        SubCategory: String(rawTotal.SubCategory ?? rawTotal.subCategory ?? 'Total'),
                        Quantity: qty,
                        AverageAmount: avgAmt,
                        TotalAmount: totalAmt,
                    };
                }
            }

            const existing = categoryMap.get(categoryName);
            if (existing) {
                existing.items.push(...parsedItems);
                if (!existing.totalFromApi && totalFromApi) {
                    existing.totalFromApi = totalFromApi;
                }
            } else {
                categoryMap.set(categoryName, {
                    items: parsedItems,
                    totalFromApi,
                });
            }
        }
    } else {
        for (const item of rawList) {
            if (!item || typeof item !== 'object') continue;
            const itObj = item as Record<string, unknown>;

            const categoryName = String(
                itObj.Category ?? itObj.category ?? itObj.categoryName ?? ''
            ).trim() || 'General';

            const subCategory = String(
                itObj.SubCategory ??
                itObj.subCategory ??
                itObj.sub_category ??
                itObj.name ??
                itObj.article ??
                itObj.articleName ??
                itObj.description ??
                ''
            ).trim();

            const quantity = (parseNum(itObj.Quantity ?? itObj.quantity ?? itObj.qty ?? itObj.Qty, 0) as number);
            const totalAmount = (parseNum(
                itObj.TotalAmount ?? itObj.totalAmount ?? itObj.total_amount ?? itObj.amount ?? itObj.Amount,
                0
            ) as number);

            const rawAvg = parseNum(
                itObj.AverageAmount ?? itObj.averageAmount ?? itObj.avgAmount ?? itObj.averagePrice,
                null
            );
            const averageAmount = rawAvg !== null ? rawAvg : quantity > 0 ? totalAmount / quantity : 0;

            if (!subCategory && quantity === 0 && totalAmount === 0) continue;

            const underOverItem: UnderOverItem = {
                Category: categoryName,
                SubCategory: subCategory || 'General',
                Quantity: quantity,
                AverageAmount: averageAmount,
                TotalAmount: totalAmount,
            };

            const existing = categoryMap.get(categoryName);
            if (existing) {
                existing.items.push(underOverItem);
            } else {
                categoryMap.set(categoryName, { items: [underOverItem] });
            }
        }
    }

    const result: UnderOverCategory[] = [];
    for (const [categoryName, { items, totalFromApi }] of categoryMap.entries()) {
        if (items.length === 0 && (!totalFromApi || (totalFromApi.Quantity === 0 && totalFromApi.TotalAmount === 0))) {
            continue;
        }

        let finalTotal: UnderOverCategoryTotal;
        if (totalFromApi) {
            finalTotal = totalFromApi;
        } else {
            const totalQty = items.reduce((sum, i) => sum + i.Quantity, 0);
            const totalAmount = items.reduce((sum, i) => sum + i.TotalAmount, 0);
            const avgAmount = totalQty > 0 ? totalAmount / totalQty : 0;

            finalTotal = {
                Category: categoryName,
                SubCategory: 'Total',
                Quantity: totalQty,
                AverageAmount: avgAmount,
                TotalAmount: totalAmount,
            };
        }

        result.push({
            id: categoryName,
            Category: categoryName,
            lineItems: items.map((it) => ({
                summary: {
                    code: it.code || it.SubCategory || '',
                    name: it.name || it.SubCategory || it.Category || 'Item',
                    over: it.Quantity,
                    under: 0,
                    balance: it.TotalAmount,
                },
                transactions: [],
            })),
            items,
            total: finalTotal,
            isOverUnderFormat: false,
        });
    }

    return result;
}

function extractGrandTotal(data: unknown, categoriesList: UnderOverCategory[]): number {
    if (data && typeof data === 'object') {
        const resObj = data as Record<string, unknown>;
        const rawVal =
            resObj.GrandTotal ??
            resObj.grandTotal ??
            resObj.grand_total ??
            (resObj.data && typeof resObj.data === 'object' && !Array.isArray(resObj.data)
                ? (resObj.data as Record<string, unknown>).GrandTotal ??
                (resObj.data as Record<string, unknown>).grandTotal ??
                (resObj.data as Record<string, unknown>).grand_total
                : undefined) ??
            (resObj.result && typeof resObj.result === 'object' && !Array.isArray(resObj.result)
                ? (resObj.result as Record<string, unknown>).GrandTotal ??
                (resObj.result as Record<string, unknown>).grandTotal ??
                (resObj.result as Record<string, unknown>).grand_total
                : undefined);

        const parsed = parseNum(rawVal, null);
        if (parsed !== null && parsed > 0) {
            return parsed;
        }
    }
    // Calculate totals only when the API does not provide them
    return categoriesList.reduce((sum, cat) => sum + (cat.total?.TotalAmount || 0), 0);
}

function extractGrandQuantity(data: unknown, categoriesList: UnderOverCategory[]): number {
    if (data && typeof data === 'object') {
        const resObj = data as Record<string, unknown>;
        const rawVal =
            resObj.GrandTotalQuantity ??
            resObj.grandTotalQuantity ??
            resObj.TotalQuantity ??
            resObj.totalQuantity ??
            (resObj.data && typeof resObj.data === 'object' && !Array.isArray(resObj.data)
                ? (resObj.data as Record<string, unknown>).GrandTotalQuantity ??
                (resObj.data as Record<string, unknown>).grandTotalQuantity ??
                (resObj.data as Record<string, unknown>).TotalQuantity ??
                (resObj.data as Record<string, unknown>).totalQuantity
                : undefined);

        const parsed = parseNum(rawVal, null);
        if (parsed !== null && parsed > 0) {
            return parsed;
        }
    }
    return categoriesList.reduce((sum, cat) => sum + (cat.total?.Quantity || 0), 0);
}

const consigneeFilterOptions = createFilterOptions<ConsigneeOption>({
    stringify: (option) => `${option.name} ${option.code}`,
});

const vanFilterOptions = createFilterOptions<VanOption>({
    stringify: (option) => `${option.description} ${option.code}`,
});

// ─── ItemRow: level-2 row (item summary) → expands to level-3 transactions ───
interface ItemRowProps {
    lineItem: UnderOverLineItem;
    colSpan: number;
    rowIndex?: number;
    onItemClick?: (item: UnderOverItem) => void;
}

function ItemRow({ lineItem, colSpan, rowIndex = 0, onItemClick }: ItemRowProps) {
    const [open, setOpen] = useState(false);
    const { summary, transactions } = lineItem;
    const balanceColor = (summary.balance ?? 0) < 0 ? '#d32f2f' : '#2e7d32';
    const isItemEven = rowIndex % 2 === 0;
    const itemDefaultBg = isItemEven ? 'background.paper' : (t: any) => (t.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : '#f8fafc');

    return (
        <>
            {/* Level 2: item summary row */}
            <TableRow
                hover
                sx={{
                    cursor: 'pointer',
                    backgroundColor: open
                        ? (t) => (t.palette.mode === 'dark' ? 'rgba(25, 118, 210, 0.15)' : 'rgba(25, 118, 210, 0.06)')
                        : itemDefaultBg,
                    ...rowHoverBgSx,
                }}
                onClick={() => setOpen((o) => !o)}
            >
                <TableCell align="center" sx={{ width: 48, minWidth: 48, maxWidth: 48, py: 0.5, px: 0, verticalAlign: 'middle' }}>
                    <IconButton
                        size="small"
                        color={open ? 'primary' : 'default'}
                        onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}
                        aria-label={`toggle transactions for ${summary.name}`}
                    >
                        {open ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small" />}
                    </IconButton>
                </TableCell>
                <TableCell sx={{ width: 140, minWidth: 140, maxWidth: 160, verticalAlign: 'middle', px: 1.5, fontFamily: 'monospace' }}>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                        {summary.code || '—'}
                    </Typography>
                </TableCell>
                <TableCell sx={{ minWidth: 200, verticalAlign: 'middle', px: 1.5 }}>
                    <Typography variant="body2" noWrap title={summary.name}>
                        {summary.name || summary.code || '—'}
                    </Typography>
                </TableCell>
                <TableCell align="right" sx={{ width: 110, minWidth: 110, verticalAlign: 'middle' }}>
                    <Typography variant="body2" sx={{ color: summary.over > 0 ? '#2e7d32' : 'inherit', fontWeight: summary.over > 0 ? 600 : 'inherit' }}>
                        {formatQty(summary.over)}
                    </Typography>
                </TableCell>
                <TableCell align="right" sx={{ width: 110, minWidth: 110, verticalAlign: 'middle' }}>
                    <Typography variant="body2" sx={{ color: (summary.under ?? 0) > 0 ? '#d32f2f' : '#2e7d32' }}>
                        {formatQty(summary.under)}
                    </Typography>
                </TableCell>
                <TableCell align="right" sx={{ width: 120, minWidth: 120, verticalAlign: 'middle' }}>
                    <Typography variant="body2" sx={{ color: balanceColor, fontWeight: (summary.balance ?? 0) > 0 ? 600 : 'inherit' }}>
                        {formatQty(summary.balance)}
                    </Typography>
                </TableCell>
            </TableRow>

            {/* Level 3: transaction rows */}
            {transactions.length > 0 && (
                <TableRow>
                    <TableCell
                        colSpan={colSpan}
                        sx={{
                            py: 0,
                            px: 0,
                            borderBottom: open ? undefined : 'none',
                            backgroundColor: (t) => (t.palette.mode === 'dark' ? 'rgba(0,0,0,0.2)' : '#f8fafc'),
                        }}
                    >
                        <Collapse in={open} timeout="auto" unmountOnExit>
                            <Box
                                sx={{
                                    width: '100%',
                                    py: 1.5,
                                    pl: { xs: 1.5, md: 5 },
                                    pr: { xs: 1.5, md: 2.5 },
                                    boxSizing: 'border-box',
                                }}
                            >
                                {/* Level-3 guide rail */}
                                <Box
                                    sx={{
                                        borderLeft: (t) =>
                                            `2px dashed ${t.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : '#cbd5e1'}`,
                                        pl: { xs: 1.5, md: 2 },
                                    }}
                                >
                                    <Box sx={{ pb: 1, display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                        <SubdirectoryArrowRightIcon sx={{ fontSize: 18, color: 'primary.main' }} />
                                        <Chip
                                            label={`TRANSACTIONS (${transactions.length})`}
                                            size="small"
                                            sx={{
                                                fontWeight: 600,
                                                fontSize: '0.68rem',
                                                height: 20,
                                                backgroundColor: (t) =>
                                                    t.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : '#e2e8f0',
                                                color: 'text.secondary',
                                            }}
                                        />
                                        <Typography variant="caption" color="text.secondary">
                                            Vouchers for <strong>{summary.name || summary.code}</strong>
                                        </Typography>
                                    </Box>

                                    <TableContainer
                                        component={Paper}
                                        elevation={1}
                                        sx={{
                                            width: '100%',
                                            borderRadius: 1.5,
                                            border: (t) => `1px solid ${t.palette.divider}`,
                                            backgroundColor: 'background.paper',
                                            overflow: 'hidden',
                                            ...tableHoverStyles,
                                        }}
                                    >
                                        <Table size="small" sx={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                                            <TableHead>
                                                <TableRow
                                                    sx={{
                                                        backgroundColor: (t) =>
                                                            t.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : '#f8fafc',
                                                        borderBottom: (t) => `1px solid ${t.palette.divider}`,
                                                        '& > th': {
                                                            fontSize: '0.74rem',
                                                            fontWeight: 600,
                                                            color: 'text.secondary',
                                                            textTransform: 'uppercase',
                                                            letterSpacing: '0.3px',
                                                            verticalAlign: 'middle',
                                                        },
                                                    }}
                                                >
                                                    <TableCell sx={{ width: '26%', textAlign: 'left', verticalAlign: 'middle' }}>Voucher Code</TableCell>
                                                    <TableCell align="center" sx={{ width: '13%', textAlign: 'center', verticalAlign: 'middle' }}>Document Type</TableCell>
                                                    <TableCell align="left" sx={{ width: '19%', textAlign: 'left', verticalAlign: 'middle' }}>Issued Date</TableCell>
                                                    <TableCell align="right" sx={{ width: '14%', textAlign: 'right', verticalAlign: 'middle' }}>Quantity</TableCell>
                                                    <TableCell align="right" sx={{ width: '14%', textAlign: 'right', verticalAlign: 'middle' }}>Balance</TableCell>
                                                    <TableCell align="center" sx={{ width: '14%', textAlign: 'center', verticalAlign: 'middle' }}>Balance Type</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {transactions.map((tx, txIdx) => {
                                                    const txIsUnder = tx.type?.toLowerCase() === 'under';
                                                    const txBalNeg = tx.balance < 0;
                                                    const isTxEven = txIdx % 2 === 0;
                                                    const txBg = isTxEven ? 'background.paper' : (t: any) => (t.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : '#f8fafc');
                                                    const txItem: UnderOverItem = {
                                                        Category: summary.name,
                                                        SubCategory: summary.name,
                                                        Quantity: tx.quantity,
                                                        AverageAmount: 0,
                                                        TotalAmount: tx.balance,
                                                        code: tx.code,
                                                        voucherCode: tx.voucherCode,
                                                        voucherDefinition: tx.voucherDefinition,
                                                        issuedDate: tx.issuedDate,
                                                        type: tx.type,
                                                        balanceType: tx.balanceType,
                                                        balance: tx.balance,
                                                    };
                                                    return (
                                                        <TableRow
                                                            key={`${tx.voucherCode}-${txIdx}`}
                                                            hover
                                                            sx={{
                                                                cursor: tx.voucherCode ? 'pointer' : 'default',
                                                                backgroundColor: txBg,
                                                                ...rowHoverBgSx,
                                                            }}
                                                            onClick={() => {
                                                                if (onItemClick && tx.voucherCode) onItemClick(txItem);
                                                            }}
                                                        >
                                                            <TableCell
                                                                sx={{
                                                                    width: '26%',
                                                                    textAlign: 'left',
                                                                    verticalAlign: 'middle',
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    whiteSpace: 'nowrap',
                                                                }}
                                                            >
                                                                <Typography
                                                                    variant="body2"
                                                                    sx={{
                                                                        fontSize: '0.8rem',
                                                                        fontWeight: 500,
                                                                        color: tx.voucherCode ? 'primary.main' : 'inherit',
                                                                    }}
                                                                >
                                                                    {tx.voucherCode || '—'}
                                                                </Typography>
                                                            </TableCell>
                                                            <TableCell align="center" sx={{ width: '13%', textAlign: 'center', verticalAlign: 'middle' }}>
                                                                <Chip
                                                                    label={tx.type || '—'}
                                                                    size="small"
                                                                    variant="outlined"
                                                                    sx={{
                                                                        fontSize: '0.68rem',
                                                                        height: 20,
                                                                        fontWeight: 600,
                                                                        color: tx.type?.toLowerCase() === 'under' ? '#d32f2f' : '#2e7d32',
                                                                        borderColor: tx.type?.toLowerCase() === 'under' ? '#d32f2f' : '#2e7d32',
                                                                        backgroundColor: tx.type?.toLowerCase() === 'under' ? 'rgba(211,47,47,0.08)' : 'rgba(46,125,50,0.08)',
                                                                    }}
                                                                />
                                                            </TableCell>
                                                            <TableCell align="left" sx={{ width: '19%', textAlign: 'left', verticalAlign: 'middle', fontSize: '0.8rem' }}>
                                                                {formatDate(tx.issuedDate)}
                                                            </TableCell>
                                                            <TableCell align="right" sx={{ width: '14%', textAlign: 'right', verticalAlign: 'middle', fontSize: '0.8rem', color: txIsUnder ? '#d32f2f' : '#2e7d32', fontWeight: 600 }}>
                                                                {formatQty(tx.quantity)}
                                                            </TableCell>
                                                            <TableCell align="right" sx={{ width: '14%', textAlign: 'right', verticalAlign: 'middle', fontSize: '0.8rem', color: txBalNeg ? '#d32f2f' : '#2e7d32', fontWeight: 600 }}>
                                                                {formatQty(tx.balance)}
                                                            </TableCell>
                                                            <TableCell align="center" sx={{ width: '14%', textAlign: 'center', verticalAlign: 'middle' }}>
                                                                <Chip
                                                                    label={tx.balanceType || '—'}
                                                                    size="small"
                                                                    variant="outlined"
                                                                    sx={{
                                                                        fontSize: '0.68rem',
                                                                        height: 20,
                                                                        fontWeight: 600,
                                                                        color: tx.balanceType?.toLowerCase() === 'under' ? '#d32f2f' : '#2e7d32',
                                                                        borderColor: tx.balanceType?.toLowerCase() === 'under' ? '#d32f2f' : '#2e7d32',
                                                                        backgroundColor: tx.balanceType?.toLowerCase() === 'under' ? 'rgba(211,47,47,0.08)' : 'rgba(46,125,50,0.08)',
                                                                    }}
                                                                />
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                })}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </Box>
                            </Box>
                        </Collapse>
                    </TableCell>
                </TableRow>
            )}
        </>
    );
}

// ─── CategoryRow: level-1 row (van/consignee summary) → expands to items ─────
interface CategoryRowProps {
    category: UnderOverCategory;
    isOpen: boolean;
    onToggle: () => void;
    onItemClick?: (item: UnderOverItem) => void;
}

function CategoryRow({ category, isOpen, onToggle, onItemClick }: CategoryRowProps) {
    const isOverUnder = Boolean(category.isOverUnderFormat);
    // colSpan for the full-width collapse cell: 1 toggle + columns
    const totalCols = isOverUnder ? 6 : 5;

    return (
        <>
            {/* Level 1: van/consignee summary row */}
            <TableRow
                hover
                sx={{
                    backgroundColor: isOpen ? 'action.hover' : 'inherit',
                    cursor: 'pointer',
                    ...rowHoverBgSx,
                }}
                onClick={onToggle}
            >
                <TableCell align="center" sx={{ width: 50, minWidth: 50, maxWidth: 50, py: 0.5, px: 0, verticalAlign: 'middle' }}>
                    <IconButton
                        size="small"
                        aria-label={`toggle ${category.van || category.Category}`}
                        onClick={(e) => { e.stopPropagation(); onToggle(); }}
                    >
                        {isOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                    </IconButton>
                </TableCell>
                {isOverUnder ? (
                    <>
                        <TableCell component="th" scope="row" sx={{ width: 160, minWidth: 160, maxWidth: 160, verticalAlign: 'middle', px: 1.5 }}>
                            <Typography variant="body2">{category.van || '—'}</Typography>
                        </TableCell>
                        <TableCell sx={{ verticalAlign: 'middle', px: 1.5 }}>
                            <Typography variant="body2">{category.consigneeName || category.consignee || '—'}</Typography>
                        </TableCell>
                        <TableCell align="right" sx={{ width: 140, minWidth: 140, maxWidth: 140, verticalAlign: 'middle' }}>
                            <Typography variant="body2" sx={{ color: '#2e7d32', fontWeight: 600 }}>
                                {formatQty(category.total?.over)}
                            </Typography>
                        </TableCell>
                        <TableCell align="right" sx={{ width: 140, minWidth: 140, maxWidth: 140, verticalAlign: 'middle' }}>
                            <Typography variant="body2" sx={{ color: (category.total?.under ?? 0) > 0 ? '#d32f2f' : '#2e7d32' }}>
                                {formatQty(category.total?.under)}
                            </Typography>
                        </TableCell>
                        <TableCell align="right" sx={{ width: 150, minWidth: 150, maxWidth: 150, verticalAlign: 'middle' }}>
                            <Typography variant="body2" sx={{ color: (category.total?.balance ?? 0) < 0 ? '#d32f2f' : '#2e7d32', fontWeight: (category.total?.balance ?? 0) > 0 ? 600 : 'inherit' }}>
                                {formatQty(category.total?.balance)}
                            </Typography>
                        </TableCell>
                    </>
                ) : (
                    <TableCell component="th" scope="row">
                        <Typography variant="body2">{category.Category}</Typography>
                    </TableCell>
                )}
                {!isOverUnder && (
                    <>
                        <TableCell align="right">
                            <Typography variant="body2">{formatQty(category.total?.Quantity)}</Typography>
                        </TableCell>
                        <TableCell align="right">
                            <Typography variant="body2">{formatAmount(category.total?.AverageAmount)}</Typography>
                        </TableCell>
                        <TableCell align="right">
                            <Typography variant="body2" sx={{ color: 'primary.main' }}>{formatAmount(category.total?.TotalAmount)}</Typography>
                        </TableCell>
                    </>
                )}
            </TableRow>

            {/* Level 2 + 3: items and their transactions */}
            <TableRow>
                <TableCell colSpan={totalCols} sx={{ py: 0, px: 0, borderBottom: isOpen ? undefined : 'none', backgroundColor: 'action.hover' }}>
                    <Collapse in={isOpen} timeout="auto" unmountOnExit>
                        <Box sx={{ width: '100%', py: 1.5, pl: { xs: 1, md: 3 }, pr: { xs: 1, md: 2 }, boxSizing: 'border-box' }}>
                            {isOverUnder ? (
                                <Box
                                    sx={{
                                        borderLeft: (t) => `3px solid ${t.palette.primary.main}`,
                                        pl: { xs: 1, md: 2 },
                                    }}
                                >
                                    {/* Items sub-header */}
                                    <Box sx={{ pb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Chip
                                            label={`ITEMS (${category.lineItems.length})`}
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                            sx={{ fontWeight: 'bold', fontSize: '0.72rem', height: 22 }}
                                        />
                                        <Typography variant="caption" color="text.secondary">
                                            Products for <strong>{category.van || category.Category}</strong> ({category.consigneeName || category.consignee || '—'})
                                        </Typography>
                                    </Box>
                                    <TableContainer
                                        component={Paper}
                                        variant="outlined"
                                        sx={{
                                            width: '100%',
                                            borderRadius: 1.5,
                                            overflow: 'hidden',
                                            backgroundColor: 'background.paper',
                                        }}
                                    >
                                        <Table size="small" aria-label={`items for ${category.Category}`} sx={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                                            <TableHead>
                                                <TableRow
                                                    sx={{
                                                        backgroundColor: (t) =>
                                                            t.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : '#eef2f6',
                                                        borderBottom: 1,
                                                        borderColor: 'divider',
                                                        '& > th': {
                                                            fontWeight: 'bold',
                                                            fontSize: '0.78rem',
                                                            letterSpacing: '0.3px',
                                                            color: 'text.primary',
                                                            verticalAlign: 'middle',
                                                        },
                                                    }}
                                                >
                                                    <TableCell align="center" sx={{ width: 48, minWidth: 48, maxWidth: 48, px: 0, verticalAlign: 'middle' }} />
                                                    <TableCell sx={{ fontWeight: 'bold', width: 140, minWidth: 140, maxWidth: 160, verticalAlign: 'middle', px: 1.5 }}>Item Code</TableCell>
                                                    <TableCell sx={{ fontWeight: 'bold', minWidth: 200, verticalAlign: 'middle', px: 1.5 }}>Item Name</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 'bold', width: 110, minWidth: 110, verticalAlign: 'middle' }}>Over</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 'bold', width: 110, minWidth: 110, verticalAlign: 'middle' }}>Under</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 'bold', width: 120, minWidth: 120, verticalAlign: 'middle' }}>Balance</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {category.lineItems.length === 0 ? (
                                                    <TableRow>
                                                        <TableCell colSpan={6} align="center" sx={{ py: 2, color: 'text.secondary' }}>
                                                            No items found
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    category.lineItems.map((li, liIdx) => (
                                                        <ItemRow
                                                            key={`${li.summary.code}-${liIdx}`}
                                                            lineItem={li}
                                                            colSpan={6}
                                                            onItemClick={onItemClick}
                                                        />
                                                    ))
                                                )}
                                                {/* Items subtotal row */}
                                                {category.total && (
                                                    <TableRow
                                                        hover
                                                        sx={{
                                                            backgroundColor: (t) =>
                                                                t.palette.mode === 'dark' ? 'rgba(255,255,255,0.06)' : '#f1f5f9',
                                                            borderTop: (t) => `2px solid ${t.palette.divider}`,
                                                            ...rowHoverBgSx,
                                                        }}
                                                    >
                                                        <TableCell colSpan={3} sx={{ pl: 2, fontWeight: 'bold', fontSize: '0.82rem', verticalAlign: 'middle' }}>
                                                            Items Subtotal
                                                        </TableCell>
                                                        <TableCell align="right" sx={{ width: 110, minWidth: 110, fontWeight: 'bold', color: '#2e7d32', verticalAlign: 'middle' }}>
                                                            {formatQty(category.total.over)}
                                                        </TableCell>
                                                        <TableCell
                                                            align="right"
                                                            sx={{
                                                                width: 110,
                                                                minWidth: 110,
                                                                fontWeight: 'bold',
                                                                color: (category.total.under ?? 0) > 0 ? '#d32f2f' : '#2e7d32',
                                                                verticalAlign: 'middle',
                                                            }}
                                                        >
                                                            {formatQty(category.total.under)}
                                                        </TableCell>
                                                        <TableCell
                                                            align="right"
                                                            sx={{
                                                                width: 120,
                                                                minWidth: 120,
                                                                fontWeight: 'bold',
                                                                color: (category.total.balance ?? 0) < 0 ? '#d32f2f' : '#2e7d32',
                                                                verticalAlign: 'middle',
                                                            }}
                                                        >
                                                            {formatQty(category.total.balance)}
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </Box>
                            ) : (
                                // Non-over-under format: flat item list
                                <Box
                                    sx={{
                                        borderLeft: (t) => `3px solid ${t.palette.primary.main}`,
                                        pl: { xs: 1, md: 2 },
                                    }}
                                >
                                    <TableContainer component={Paper} variant="outlined" sx={{ width: '100%', borderRadius: 1.5, overflow: 'hidden' }}>
                                        <Table size="small" aria-label={`details for ${category.Category}`}>
                                            <TableHead>
                                                <TableRow sx={{ backgroundColor: 'action.selected' }}>
                                                    <TableCell sx={{ fontWeight: 'bold' }}>Sub Category</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>Quantity</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>Average Amount</TableCell>
                                                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>Total Amount</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {category.items.length === 0 ? (
                                                    <TableRow>
                                                        <TableCell colSpan={4} align="center" sx={{ py: 2, color: 'text.secondary' }}>
                                                            No items found
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    category.items.map((item, index) => (
                                                        <TableRow
                                                            key={`${item.SubCategory}-${index}`}
                                                            hover
                                                            sx={{ ...rowHoverBgSx }}
                                                        >
                                                            <TableCell>{item.SubCategory}</TableCell>
                                                            <TableCell align="right">{formatQty(item.Quantity)}</TableCell>
                                                            <TableCell align="right">{formatAmount(item.AverageAmount)}</TableCell>
                                                            <TableCell align="right">{formatAmount(item.TotalAmount)}</TableCell>
                                                        </TableRow>
                                                    ))
                                                )}
                                                {category.total && (
                                                    <TableRow hover sx={{ backgroundColor: 'action.hover', ...rowHoverBgSx }}>
                                                        <TableCell>{category.total.SubCategory || `${category.Category} Subtotal`}</TableCell>
                                                        <TableCell align="right">{formatQty(category.total.Quantity)}</TableCell>
                                                        <TableCell align="right">{formatAmount(category.total.AverageAmount)}</TableCell>
                                                        <TableCell align="right" sx={{ color: 'primary.main' }}>{formatAmount(category.total.TotalAmount)}</TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </Box>
                            )}
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>
        </>
    );
}

// ─── ItemCard: mobile level-2 card (item summary) → expands to transactions ──
interface ItemCardProps {
    lineItem: UnderOverLineItem;
    onItemClick?: (item: UnderOverItem) => void;
}

function ItemCard({ lineItem, onItemClick }: ItemCardProps) {
    const [open, setOpen] = useState(false);
    const { summary, transactions } = lineItem;
    const balColor = (summary.balance ?? 0) < 0 ? '#d32f2f' : '#2e7d32';

    return (
        <Paper variant="outlined" sx={{ borderRadius: 1, overflow: 'hidden' }}>
            <Box
                sx={{
                    p: 1.25,
                    cursor: 'pointer',
                    '&:hover': {
                        backgroundColor: (t) => (t.palette.mode === 'dark' ? 'rgba(46, 125, 50, 0.16)' : '#e8f5e9'),
                    },
                    backgroundColor: open ? 'action.hover' : 'inherit',
                    transition: 'background-color 0.15s ease',
                }}
                onClick={() => setOpen((o) => !o)}
            >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box sx={{ flexGrow: 1, pr: 1, minWidth: 0 }}>
                        {summary.code && (
                            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace', display: 'block' }}>
                                {summary.code}
                            </Typography>
                        )}
                        <Typography variant="body2" fontWeight={500} noWrap title={summary.name}>
                            {summary.name || summary.code || '—'}
                        </Typography>
                    </Box>
                    <IconButton size="small" sx={{ p: 0.25 }} onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}>
                        {open ? <KeyboardArrowUpIcon fontSize="small" /> : <KeyboardArrowDownIcon fontSize="small" />}
                    </IconButton>
                </Box>
                <Grid container spacing={1} sx={{ mt: 0.25 }}>
                    <Grid item xs={4}>
                        <Typography variant="caption" color="text.secondary" display="block">Over</Typography>
                        <Typography variant="body2" sx={{ color: summary.over > 0 ? '#2e7d32' : 'text.secondary', fontWeight: summary.over > 0 ? 600 : 'inherit' }}>
                            {formatQty(summary.over)}
                        </Typography>
                    </Grid>
                    <Grid item xs={4}>
                        <Typography variant="caption" color="text.secondary" display="block">Under</Typography>
                        <Typography variant="body2" sx={{ color: (summary.under ?? 0) > 0 ? '#d32f2f' : '#2e7d32' }}>
                            {formatQty(summary.under)}
                        </Typography>
                    </Grid>
                    <Grid item xs={4}>
                        <Typography variant="caption" color="text.secondary" display="block">Balance</Typography>
                        <Typography variant="body2" sx={{ color: balColor, fontWeight: (summary.balance ?? 0) > 0 ? 600 : 500 }}>
                            {formatQty(summary.balance)}
                        </Typography>
                    </Grid>
                </Grid>
            </Box>
            {transactions.length > 0 && (
                <Collapse in={open} timeout="auto" unmountOnExit>
                    <Divider />
                    <Box sx={{ p: 1, backgroundColor: 'action.selected' }}>
                        <Typography variant="caption" color="text.secondary" fontWeight="bold" display="block" sx={{ mb: 0.75 }}>
                            Transactions ({transactions.length})
                        </Typography>
                        <Stack spacing={0.75}>
                            {transactions.map((tx, txIdx) => {
                                const txIsUnder = tx.type?.toLowerCase() === 'under';
                                const txBalNeg = tx.balance < 0;
                                const txItem: UnderOverItem = {
                                    Category: summary.name,
                                    SubCategory: summary.name,
                                    Quantity: tx.quantity,
                                    AverageAmount: 0,
                                    TotalAmount: tx.balance,
                                    code: tx.code,
                                    voucherCode: tx.voucherCode,
                                    voucherDefinition: tx.voucherDefinition,
                                    issuedDate: tx.issuedDate,
                                    type: tx.type,
                                    balanceType: tx.balanceType,
                                    balance: tx.balance,
                                };
                                return (
                                    <Paper
                                        key={`${tx.voucherCode}-${txIdx}`}
                                        variant="outlined"
                                        sx={{ p: 1, borderRadius: 1, cursor: tx.voucherCode ? 'pointer' : 'default', '&:hover': { borderColor: 'primary.main' }, backgroundColor: 'background.paper' }}
                                        onClick={() => { if (onItemClick && tx.voucherCode) onItemClick(txItem); }}
                                    >
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                            <Typography variant="body2" fontWeight={500}>{tx.voucherCode || '—'}</Typography>
                                            <Box sx={{ display: 'flex', gap: 0.5 }}>
                                                <Chip label={tx.type || '—'} size="small" variant="outlined" sx={{ fontSize: '0.65rem', height: 18, fontWeight: 600, color: tx.type?.toLowerCase() === 'under' ? '#d32f2f' : '#2e7d32', borderColor: tx.type?.toLowerCase() === 'under' ? '#d32f2f' : '#2e7d32', backgroundColor: tx.type?.toLowerCase() === 'under' ? 'rgba(211,47,47,0.08)' : 'rgba(46,125,50,0.08)' }} />
                                                <Chip label={tx.balanceType || '—'} size="small" variant="outlined" sx={{ fontSize: '0.65rem', height: 18, fontWeight: 600, color: tx.balanceType?.toLowerCase() === 'under' ? '#d32f2f' : '#2e7d32', borderColor: tx.balanceType?.toLowerCase() === 'under' ? '#d32f2f' : '#2e7d32', backgroundColor: tx.balanceType?.toLowerCase() === 'under' ? 'rgba(211,47,47,0.08)' : 'rgba(46,125,50,0.08)' }} />
                                            </Box>
                                        </Box>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant="caption" color="text.secondary">{formatDate(tx.issuedDate)}</Typography>
                                            <Box sx={{ display: 'flex', gap: 2 }}>
                                                <Typography variant="caption" color="text.secondary">Qty: <Box component="span" sx={{ color: txIsUnder ? '#d32f2f' : '#2e7d32', fontWeight: 600 }}>{formatQty(tx.quantity)}</Box></Typography>
                                                <Typography variant="caption" sx={{ color: txBalNeg ? '#d32f2f' : '#2e7d32', fontWeight: 600 }}>Bal: {formatQty(tx.balance)}</Typography>
                                            </Box>
                                        </Box>
                                    </Paper>
                                );
                            })}
                        </Stack>
                    </Box>
                </Collapse>
            )}
        </Paper>
    );
}

// ─── CategoryCard: mobile level-1 card (van/consignee) → expands to items ────
interface CategoryCardProps {
    category: UnderOverCategory;
    isOpen: boolean;
    onToggle: () => void;
    onItemClick?: (item: UnderOverItem) => void;
}

function CategoryCard({ category, isOpen, onToggle, onItemClick }: CategoryCardProps) {
    const isOverUnder = Boolean(category.isOverUnderFormat);
    const totalOver = category.total?.over ?? (isOverUnder ? 0 : category.total?.Quantity);
    const totalUnder = category.total?.under ?? 0;
    const netBalance = category.total?.balance ?? category.total?.TotalAmount ?? 0;

    return (
        <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
            {/* Level 1: van/consignee card header */}
            <Box
                sx={{
                    p: 1.5,
                    cursor: 'pointer',
                    backgroundColor: isOpen ? 'action.hover' : 'inherit',
                    '&:hover': {
                        backgroundColor: (t) => (t.palette.mode === 'dark' ? 'rgba(46, 125, 50, 0.16)' : '#e8f5e9'),
                    },
                    transition: 'background-color 0.15s ease',
                }}
                onClick={onToggle}
            >
                <Stack spacing={1}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box sx={{ minWidth: 0, flexGrow: 1, pr: 1 }}>
                            {isOverUnder ? (
                                <>
                                    <Typography variant="subtitle2" fontWeight="bold" noWrap>{category.van || '—'}</Typography>
                                    <Typography variant="body2" color="text.secondary" noWrap>{category.consigneeName || category.consignee || '—'}</Typography>
                                </>
                            ) : (
                                <Typography variant="subtitle2" fontWeight="bold">{category.Category}</Typography>
                            )}
                        </Box>
                        <IconButton size="small" sx={{ p: 0.5 }} onClick={(e) => { e.stopPropagation(); onToggle(); }} aria-label={`toggle ${category.van || category.Category}`}>
                            {isOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                        </IconButton>
                    </Box>
                    {isOverUnder ? (
                        <Grid container spacing={1} sx={{ pt: 0.5 }}>
                            <Grid item xs={4}>
                                <Typography variant="caption" color="text.secondary" display="block">Total Over</Typography>
                                <Typography variant="body2" sx={{ color: '#2e7d32', fontWeight: 600 }}>{formatQty(totalOver)}</Typography>
                            </Grid>
                            <Grid item xs={4}>
                                <Typography variant="caption" color="text.secondary" display="block">Total Under</Typography>
                                <Typography variant="body2" sx={{ color: (totalUnder ?? 0) > 0 ? '#d32f2f' : '#2e7d32', fontWeight: 500 }}>{formatQty(totalUnder)}</Typography>
                            </Grid>
                            <Grid item xs={4}>
                                <Typography variant="caption" color="text.secondary" display="block">Net Balance</Typography>
                                <Typography variant="body2" sx={{ color: (netBalance ?? 0) < 0 ? '#d32f2f' : '#2e7d32', fontWeight: (netBalance ?? 0) > 0 ? 600 : 500 }}>{formatQty(netBalance)}</Typography>
                            </Grid>
                        </Grid>
                    ) : (
                        <Grid container spacing={1} sx={{ pt: 0.5 }}>
                            <Grid item xs={4}>
                                <Typography variant="caption" color="text.secondary" display="block">Quantity</Typography>
                                <Typography variant="body2">{formatQty(category.total?.Quantity)}</Typography>
                            </Grid>
                            <Grid item xs={4}>
                                <Typography variant="caption" color="text.secondary" display="block">Avg Amount</Typography>
                                <Typography variant="body2">{formatAmount(category.total?.AverageAmount)}</Typography>
                            </Grid>
                            <Grid item xs={4}>
                                <Typography variant="caption" color="text.secondary" display="block">Total Amount</Typography>
                                <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 500 }}>{formatAmount(category.total?.TotalAmount)}</Typography>
                            </Grid>
                        </Grid>
                    )}
                </Stack>
            </Box>

            {/* Level 2: items (and their transactions) */}
            <Collapse in={isOpen} timeout="auto" unmountOnExit>
                <Divider />
                <Box sx={{ p: 1.25, backgroundColor: 'action.selected' }}>
                    {isOverUnder ? (
                        <>
                            <Typography variant="caption" color="text.secondary" fontWeight="bold" display="block" sx={{ mb: 0.75 }}>
                                Items ({category.lineItems.length})
                            </Typography>
                            {category.lineItems.length === 0 ? (
                                <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 1.5 }}>No items found</Typography>
                            ) : (
                                <Stack spacing={0.75}>
                                    {category.lineItems.map((li, liIdx) => (
                                        <ItemCard key={`${li.summary.code}-${liIdx}`} lineItem={li} onItemClick={onItemClick} />
                                    ))}
                                </Stack>
                            )}
                            {category.total && (
                                <Box sx={{ mt: 1.25, p: 1, backgroundColor: 'background.paper', borderRadius: 1, border: '1px dashed', borderColor: 'divider' }}>
                                    <Typography variant="caption" color="text.secondary" fontWeight="bold" display="block">Subtotal</Typography>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                                        <Typography variant="caption" sx={{ color: '#2e7d32', fontWeight: 600 }}>Over: {formatQty(category.total.over)}</Typography>
                                        <Typography variant="caption" sx={{ color: (category.total.under ?? 0) > 0 ? '#d32f2f' : '#2e7d32' }}>Under: {formatQty(category.total.under)}</Typography>
                                        <Typography variant="caption" sx={{ color: (category.total.balance ?? 0) < 0 ? '#d32f2f' : '#2e7d32', fontWeight: (category.total.balance ?? 0) > 0 ? 600 : 'inherit' }}>Net: {formatQty(category.total.balance)}</Typography>
                                    </Box>
                                </Box>
                            )}
                        </>
                    ) : (
                        <>
                            <Typography variant="caption" color="text.secondary" fontWeight="bold" display="block" sx={{ mb: 0.75 }}>
                                Items ({category.items.length})
                            </Typography>
                            {category.items.length === 0 ? (
                                <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 1.5 }}>No items found</Typography>
                            ) : (
                                <Stack spacing={0.75}>
                                    {category.items.map((item, index) => (
                                        <Paper key={`${item.SubCategory}-${index}`} variant="outlined" sx={{ p: 1, borderRadius: 1, backgroundColor: 'background.paper' }}>
                                            <Typography variant="body2" fontWeight={500}>{item.SubCategory}</Typography>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.25 }}>
                                                <Typography variant="caption" color="text.secondary">Qty: {formatQty(item.Quantity)}</Typography>
                                                <Typography variant="caption" color="text.secondary">Avg: {formatAmount(item.AverageAmount)}</Typography>
                                                <Typography variant="body2" sx={{ color: 'primary.main' }}>{formatAmount(item.TotalAmount)}</Typography>
                                            </Box>
                                        </Paper>
                                    ))}
                                </Stack>
                            )}
                            {category.total && (
                                <Box sx={{ mt: 1.25, p: 1, backgroundColor: 'background.paper', borderRadius: 1, border: '1px dashed', borderColor: 'divider' }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography variant="caption">Qty: {formatQty(category.total.Quantity)}</Typography>
                                        <Typography variant="caption">Avg: {formatAmount(category.total.AverageAmount)}</Typography>
                                        <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 600 }}>Total: {formatAmount(category.total.TotalAmount)}</Typography>
                                    </Box>
                                </Box>
                            )}
                        </>
                    )}
                </Box>
            </Collapse>
        </Paper>
    );
}

export default function UnderOverReport() {
    const theme = useTheme();
    const { smallScreen } = useSmallScreen();
    const { activeBranch } = useContext(BranchContext);
    const query = useReactRouterQuery();

    // Van filter state (defaults to null so no van filter restricts records by default)
    const [selectedVan, setSelectedVan] = useState<VanOption | null>(null);
    const [vanInputValue, setVanInputValue] = useState('');
    // Van options lazy-load state: only fetch when dropdown is clicked/opened
    const [vanDropdownOpened, setVanDropdownOpened] = useState(false);

    // Consignee filter state (defaults to null so no consignee filter restricts records by default)
    const [selectedConsignee, setSelectedConsignee] = useState<ConsigneeOption | null>(null);
    const [consigneeInputValue, setConsigneeInputValue] = useState('');
    // Consignee options lazy-load state: only fetch when dropdown is clicked/opened
    const [consigneeDropdownOpened, setConsigneeDropdownOpened] = useState(false);

    // Item detail preview state
    const [previewOpen, setPreviewOpen] = useState(false);
    const [selectedVoucherCode, setSelectedVoucherCode] = useState<string>('');
    const [selectedDocumentDef, setSelectedDocumentDef] = useState<string | number>(documentDefnCode);

    const [searchParams, setSearchParams] = useSearchParams();

    const addSearchParam = (name: string, value: string) => {
        const p = new URLSearchParams(searchParams.toString());
        p.set(name, value);
        setSearchParams(p);
    };

    const removeParams = (...names: string[]) => {
        const p = new URLSearchParams(searchParams.toString());
        names.forEach((name) => p.delete(name));
        setSearchParams(p);
    };

    const handleItemClick = (item: UnderOverItem) => {
        const vCode = item.voucherCode || item.code;
        if (!vCode) return;
        const vDef = item.voucherDefinition || documentDefnCode;
        setSelectedVoucherCode(vCode);
        setSelectedDocumentDef(vDef);
        setPreviewOpen(true);
        addSearchParam('detailOpen', 'true');
        addSearchParam('type', 'L');
        addSearchParam('selectedDocument', vCode);
    };

    const handlePreviewClose = () => {
        setPreviewOpen(false);
        setSelectedVoucherCode('');
        removeParams('detailOpen', 'type', 'selectedDocument', 'binCardItem');
    };

    useEffect(() => {
        const selectedDoc = query.get('selectedDocument');
        const isDetailOpen = query.get('detailOpen') === 'true';
        if (selectedDoc && isDetailOpen) {
            setSelectedVoucherCode(selectedDoc);
            setPreviewOpen(true);
        }
    }, [query]);

    // Date criteria defaults to 'showall' so records are not restricted by current date on initial load
    const initialDateCriterion = query.get('dateCriteria') || 'showall';
    const [dateCriterion, setDateCriterion] = useState<string>(initialDateCriterion);
    const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});

    // Reuse existing useDate hook for date selection, range initialization, and handling
    const { fromDate, toDate, handleFromDate, handleToDate } = useDate(dateCriterion, false);

    // Derive startDate and endDate based on selected date criteria:
    // - Daily: Selected date.
    // - Weekly: Start of current week through today.
    // - Monthly: First day of selected month through today if current month; otherwise through that month's last day.
    // - Annually: Start of selected year through today if current year; otherwise through that year's last day.
    // - At the Day Of: Selected date.
    // - Custom Range: User-selected From and To dates.
    // - Show All: No date restrictions.
    const { queryStartDate, queryEndDate } = useMemo(() => {
        if (dateCriterion === 'showall') {
            return {
                queryStartDate: undefined,
                queryEndDate: undefined,
            };
        }

        const today = dayjs().startOf('day');

        switch (dateCriterion) {
            case 'daily': {
                const date = fromDate?.isValid() ? fromDate.startOf('day') : today;
                const formatted = date.format('YYYY-MM-DD');
                return {
                    queryStartDate: formatted,
                    queryEndDate: formatted,
                };
            }
            case 'weekly': {
                const base = fromDate?.isValid() ? fromDate.startOf('day') : today;
                const weekStart = base.startOf('week');
                const isCurrentWeek = base.isSame(today, 'week');
                const weekEnd = isCurrentWeek ? today : base.endOf('week');
                return {
                    queryStartDate: weekStart.format('YYYY-MM-DD'),
                    queryEndDate: weekEnd.format('YYYY-MM-DD'),
                };
            }
            case 'monthly': {
                const base = fromDate?.isValid() ? fromDate.startOf('day') : today;
                const monthStart = base.startOf('month');
                const isCurrentMonth = base.isSame(today, 'month') && base.isSame(today, 'year');
                const monthEnd = isCurrentMonth ? today : base.endOf('month');
                return {
                    queryStartDate: monthStart.format('YYYY-MM-DD'),
                    queryEndDate: monthEnd.format('YYYY-MM-DD'),
                };
            }
            case 'annually': {
                const base = fromDate?.isValid() ? fromDate.startOf('day') : today;
                const yearStart = base.startOf('year');
                const isCurrentYear = base.isSame(today, 'year');
                const yearEnd = isCurrentYear ? today : base.endOf('year');
                return {
                    queryStartDate: yearStart.format('YYYY-MM-DD'),
                    queryEndDate: yearEnd.format('YYYY-MM-DD'),
                };
            }
            case 'atdo': {
                const date = fromDate?.isValid() ? fromDate.startOf('day') : today;
                const formatted = date.format('YYYY-MM-DD');
                return {
                    queryStartDate: formatted,
                    queryEndDate: formatted,
                };
            }
            case 'cr': {
                return {
                    queryStartDate: fromDate?.isValid() ? fromDate.format('YYYY-MM-DD') : undefined,
                    queryEndDate: toDate?.isValid() ? toDate.format('YYYY-MM-DD') : undefined,
                };
            }
            default:
                return {
                    queryStartDate: undefined,
                    queryEndDate: undefined,
                };
        }
    }, [dateCriterion, fromDate, toDate]);

    interface AppliedReportParams {
        van?: string;
        consignee?: string;
        dateCriterion: string;
        startDate?: string;
        endDate?: string;
    }

    const [hasRun, setHasRun] = useState(false);
    const [appliedParams, setAppliedParams] = useState<AppliedReportParams | null>(null);
    console.log('appliedparmas', appliedParams)

    // Fetch Van / Store options using existing getStores API:
    // `${BASE_URL}organization/company/?type=LKUP000000490`
    // Lazy-loaded: only enabled when dropdown is clicked/opened
    const {
        data: rawStores,
        isLoading: isStoresLoading,
        isFetching: isStoresFetching,
        isError: isStoresError,
        error: storesError,
        refetch: refetchStores,
    } = useQuery({
        queryKey: ['stores_van', activeBranch, query],
        queryFn: () => getStores(activeBranch),
        enabled: (vanDropdownOpened || Boolean(query.get('van'))) && Boolean(activeBranch),
        staleTime: Infinity,
    });

    const vanOptions = useMemo(() => parseVanResponse(rawStores), [rawStores]);

    // Fetch consignee options from existing API:
    // `${BASE_URL}voucher/headerReferenceConsignee?voucherDefinition=${documentDefnCode}`
    // Lazy-loaded: only enabled when dropdown is clicked/opened
    const {
        data: rawConsignees,
        isLoading: isConsigneesLoading,
        isFetching: isConsigneesFetching,
        isError: isConsigneesError,
        error: consigneesError,
        refetch: refetchConsignees,
    } = useQuery({
        queryKey: ['get_consignees', documentDefnCode],
        queryFn: () => getConsigneeOfDocumentDef(documentDefnCode),
        enabled: consigneeDropdownOpened,
        staleTime: Infinity,
    });

    const { label: consigneeLabel, options: consigneeOptions } = useMemo(
        () => parseConsigneeResponse(rawConsignees),
        [rawConsignees]
    );

    // Fetch Under/Over Report using existing API and supported parameters (van, consignee, startDate, endDate)
    // Only enabled when user has clicked "Run Report"
    const {
        data: reportData,
        isLoading: isReportLoading,
        isFetching: isReportFetching,
        isError: isReportError,
        error: reportError,
        refetch: refetchReport,
    } = useQuery({
        queryKey: [
            'under_over_report',
            appliedParams?.van || 'all',
            appliedParams?.consignee || 'all',
            appliedParams?.dateCriterion || 'none',
            appliedParams?.startDate || 'none',
            appliedParams?.endDate || 'none',
            query,
        ],
        queryFn: () =>
            getUnderOverReport({
                van: appliedParams?.van || query.get('van'),
                consignee: appliedParams?.consignee,
                startDate: appliedParams?.startDate,
                endDate: appliedParams?.endDate,
            }),
        enabled: Boolean(query.get('van')) || (hasRun && appliedParams !== null),
    });

    const handleRunReport = () => {
        const nextParams: AppliedReportParams = {
            van: selectedVan?.code || undefined,
            consignee: selectedConsignee?.code || undefined,
            dateCriterion,
            startDate: queryStartDate,
            endDate: queryEndDate,
        };
        setHasRun(true);
        setAppliedParams(nextParams);
        if (
            appliedParams &&
            appliedParams.van === nextParams.van &&
            appliedParams.consignee === nextParams.consignee &&
            appliedParams.dateCriterion === nextParams.dateCriterion &&
            appliedParams.startDate === nextParams.startDate &&
            appliedParams.endDate === nextParams.endDate
        ) {
            refetchReport();
        }
    };

    // Extract categories and grandTotal using resilient mapper
    const categories = useMemo(() => extractCategories(reportData), [reportData]);
    const isOverUnder = useMemo(() => categories.some((c) => c.isOverUnderFormat), [categories]);
    const grandTotal = useMemo(() => extractGrandTotal(reportData, categories), [reportData, categories]);
    const overallQuantity = useMemo(
        () => extractGrandQuantity(reportData, categories),
        [reportData, categories]
    );
    const grandTotalOver = useMemo(
        () => categories.reduce((sum, cat) => sum + (cat.total?.over || 0), 0),
        [categories]
    );
    const grandTotalUnder = useMemo(
        () => categories.reduce((sum, cat) => sum + (cat.total?.under || 0), 0),
        [categories]
    );
    const grandTotalBalance = useMemo(
        () => grandTotalOver - grandTotalUnder,
        [grandTotalOver, grandTotalUnder]
    );

    // Expand categories by default when data loads
    useEffect(() => {
        if (categories.length > 0) {
            setOpenCategories((prev) => {
                const next: Record<string, boolean> = { ...prev };
                categories.forEach((cat) => {
                    const key = cat.id || cat.Category;
                    if (next[key] === undefined) {
                        next[key] = true;
                    }
                });
                return next;
            });
        }
    }, [categories]);

    const toggleCategory = (categoryKey: string) => {
        setOpenCategories((prev) => ({
            ...prev,
            [categoryKey]: !prev[categoryKey],
        }));
    };

    const isAllExpanded = useMemo(() => {
        if (categories.length === 0) return false;
        return categories.every((cat) => openCategories[cat.id || cat.Category]);
    }, [categories, openCategories]);

    const handleToggleAll = () => {
        const nextState = !isAllExpanded;
        const updated: Record<string, boolean> = {};
        categories.forEach((cat) => {
            updated[cat.id || cat.Category] = nextState;
        });
        setOpenCategories(updated);
    };

    const getStoresErrorMessage = (): string => {
        if (!storesError) return 'Failed to load vans';
        if (storesError instanceof Error) return storesError.message;
        return 'Failed to load vans';
    };

    const getConsigneesErrorMessage = (): string => {
        if (!consigneesError) return 'Failed to load consignees';
        if (consigneesError instanceof Error) return consigneesError.message;
        return 'Failed to load consignees';
    };

    const getReportErrorMessage = (): string => {
        if (!reportError) return 'Failed to load Under Over report';
        if (reportError instanceof Error) return reportError.message;
        return 'Failed to load Under Over report';
    };

    const handleDateCriteriaChange = (event: SelectChangeEvent) => {
        const nextVal = event.target.value;
        setDateCriterion(nextVal);
        addSearchParam('dateCriteria', nextVal);
        if (nextVal === 'atdo' || nextVal === 'daily') {
            handleFromDate(dayjs());
            handleToDate(dayjs());
        } else if (nextVal === 'weekly') {
            handleFromDate(dayjs().startOf('week'));
            handleToDate(dayjs());
        } else if (nextVal === 'monthly') {
            handleFromDate(dayjs().startOf('month'));
            handleToDate(dayjs());
        } else if (nextVal === 'annually') {
            handleFromDate(dayjs().startOf('year'));
            handleToDate(dayjs());
        } else if (nextVal === 'cr') {
            handleFromDate(dayjs().startOf('month'));
            handleToDate(dayjs());
        } else if (nextVal === 'showall') {
            handleFromDate(null);
            handleToDate(null);
        }
    };
    useEffect(() => {
        const defaultVanCode = query.get('van')
        if (defaultVanCode && Array.isArray(vanOptions) && vanOptions.length > 0) {
            const defaultVan = vanOptions.find((v: any) => v.code === defaultVanCode);
            if (defaultVan) {
                setSelectedVan(defaultVan);
                setHasRun(true)
            }
        }
    }, [vanOptions, query])
    return (
        <Stack spacing={1} sx={{ p: { xs: 0.75, sm: 1 }, pt: { xs: 0.5, sm: 0.75 }, height: '100%' }}>
            {/* Filter Bar */}
            <Paper variant="outlined" sx={{ px: { xs: 1.25, sm: 1.5 }, py: { xs: 1, sm: 1.25 } }}>
                <Grid container spacing={{ xs: 1, sm: 1.25 }} alignItems="center">
                    {/* Van Filter Dropdown */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Autocomplete
                            id="van-select"
                            options={vanOptions}
                            value={selectedVan}
                            onOpen={() => setVanDropdownOpened(true)}
                            onFocus={() => setVanDropdownOpened(true)}
                            onChange={(_event, newValue) => {
                                setSelectedVan(newValue);
                            }}
                            inputValue={vanInputValue}
                            onInputChange={(_event, newInputValue) => {
                                setVanInputValue(newInputValue);
                            }}
                            getOptionLabel={(option) => option.description || ''}
                            isOptionEqualToValue={(option, val) => option.code === val.code}
                            filterOptions={vanFilterOptions}
                            loading={isStoresLoading || isStoresFetching}
                            loadingText="Loading vans..."
                            noOptionsText={
                                isStoresError
                                    ? 'Error loading vans'
                                    : isStoresLoading
                                        ? 'Loading vans...'
                                        : 'No vans found'
                            }
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Van"
                                    size="small"
                                    error={isStoresError}
                                    helperText={
                                        isStoresError
                                            ? getStoresErrorMessage()
                                            : vanDropdownOpened && !isStoresLoading && vanOptions.length === 0
                                                ? 'No vans available'
                                                : ''
                                    }
                                    InputProps={{
                                        ...params.InputProps,
                                        endAdornment: (
                                            <>
                                                {isStoresLoading || isStoresFetching ? (
                                                    <CircularProgress size={18} color="inherit" />
                                                ) : null}
                                                {params.InputProps.endAdornment}
                                            </>
                                        ),
                                    }}
                                />
                            )}
                            renderOption={(props, option, { inputValue }) => {
                                const { key, ...otherProps } = props;
                                const descMatches = match(option.description, inputValue, { insideWords: true });
                                const descParts = parse(option.description, descMatches);

                                return (
                                    <Box
                                        component="li"
                                        key={key || option.code}
                                        sx={{
                                            width: '100%',
                                        }}
                                        {...otherProps}
                                    >
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {descParts.map((part, index) => (
                                                <span
                                                    key={index}
                                                    style={{
                                                        fontWeight: part.highlight ? 700 : 400,
                                                        color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                    }}
                                                >
                                                    {part.text}
                                                </span>
                                            ))}
                                        </Typography>
                                    </Box>
                                );
                            }}
                        />
                    </Grid>

                    {/* Consignee Filter Dropdown */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Autocomplete
                            id="consignee-select"
                            options={consigneeOptions}
                            value={selectedConsignee}
                            onOpen={() => setConsigneeDropdownOpened(true)}
                            onFocus={() => setConsigneeDropdownOpened(true)}
                            onChange={(_event, newValue) => {
                                setSelectedConsignee(newValue);
                            }}
                            inputValue={consigneeInputValue}
                            onInputChange={(_event, newInputValue) => {
                                setConsigneeInputValue(newInputValue);
                            }}
                            getOptionLabel={(option) => option.name || option.code || ''}
                            isOptionEqualToValue={(option, val) => option.code === val.code}
                            filterOptions={consigneeFilterOptions}
                            loading={isConsigneesLoading || isConsigneesFetching}
                            loadingText="Loading consignees..."
                            noOptionsText={
                                isConsigneesError
                                    ? 'Error loading consignees'
                                    : isConsigneesLoading
                                        ? 'Loading consignees...'
                                        : 'No consignees found'
                            }
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label={consigneeLabel}
                                    size="small"
                                    error={isConsigneesError}
                                    helperText={
                                        isConsigneesError
                                            ? getConsigneesErrorMessage()
                                            : consigneeDropdownOpened && !isConsigneesLoading && consigneeOptions.length === 0
                                                ? 'No consignees available'
                                                : ''
                                    }
                                    InputProps={{
                                        ...params.InputProps,
                                        endAdornment: (
                                            <>
                                                {isConsigneesLoading || isConsigneesFetching ? (
                                                    <CircularProgress size={18} color="inherit" />
                                                ) : null}
                                                {params.InputProps.endAdornment}
                                            </>
                                        ),
                                    }}
                                />
                            )}
                            renderOption={(props, option, { inputValue }) => {
                                const { key, ...otherProps } = props;
                                const nameMatches = match(option.name, inputValue, { insideWords: true });
                                const nameParts = parse(option.name, nameMatches);
                                const codeMatches = match(option.code, inputValue, { insideWords: true });
                                const codeParts = parse(option.code, codeMatches);

                                return (
                                    <Box
                                        component="li"
                                        key={key || option.code}
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            width: '100%',
                                            gap: 1,
                                        }}
                                        {...otherProps}
                                    >
                                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {nameParts.map((part, index) => (
                                                    <span
                                                        key={index}
                                                        style={{
                                                            fontWeight: part.highlight ? 700 : 400,
                                                            color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                        }}
                                                    >
                                                        {part.text}
                                                    </span>
                                                ))}
                                            </Typography>
                                        </Box>

                                        {option.code && (
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    color: 'text.secondary',
                                                    flexShrink: 0,
                                                    backgroundColor: 'action.hover',
                                                    px: 0.75,
                                                    py: 0.25,
                                                    borderRadius: 0.5,
                                                }}
                                            >
                                                {codeParts.map((part, index) => (
                                                    <span
                                                        key={index}
                                                        style={{
                                                            fontWeight: part.highlight ? 700 : 400,
                                                            color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                        }}
                                                    >
                                                        {part.text}
                                                    </span>
                                                ))}
                                            </Typography>
                                        )}
                                    </Box>
                                );
                            }}
                        />
                    </Grid>

                    {/* Date Criteria Selector */}
                    <Grid item xs={12} sm={6} md={3}>
                        <FormControl fullWidth size="small">
                            <InputLabel id="date-criteria-select-label">Date Criteria</InputLabel>
                            <Select
                                labelId="date-criteria-select-label"
                                id="date-criteria-select"
                                value={dateCriterion}
                                label="Date Criteria"
                                onChange={handleDateCriteriaChange}
                            >
                                {dateCriteria.map((dc) => (
                                    <MenuItem key={dc.id} value={dc.id}>
                                        {dc.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>

                    {/* Daily: Editable date picker, defaulting to current date */}
                    {dateCriterion === 'daily' && (
                        <Grid item xs={12} sm={6} md={3}>
                            <DatePicker
                                label="Date"
                                value={fromDate}
                                onChange={(val) => {
                                    handleFromDate(val);
                                    handleToDate(val);
                                }}
                                slotProps={{ textField: { size: 'small', fullWidth: true } }}
                            />
                        </Grid>
                    )}

                    {/* Weekly: Filter by the selected week */}
                    {dateCriterion === 'weekly' && (
                        <Grid item xs={12} sm={6} md={3}>
                            <DatePicker
                                label="Week of"
                                value={fromDate}
                                onChange={(val) => {
                                    handleFromDate(val);
                                    handleToDate(val ? (val.isSame(dayjs(), 'week') ? dayjs() : val.endOf('week')) : null);
                                }}
                                slotProps={{
                                    textField: {
                                        size: 'small',
                                        fullWidth: true,
                                        helperText: queryStartDate && queryEndDate
                                            ? `${queryStartDate} - ${queryEndDate}`
                                            : undefined,
                                    },
                                }}
                            />
                        </Grid>
                    )}

                    {/* Monthly: Select a month and year */}
                    {dateCriterion === 'monthly' && (
                        <Grid item xs={12} sm={6} md={3}>
                            <DatePicker
                                views={['year', 'month']}
                                label="Month & Year"
                                value={fromDate}
                                onChange={(val) => {
                                    handleFromDate(val);
                                    handleToDate(val ? (val.isSame(dayjs(), 'month') && val.isSame(dayjs(), 'year') ? dayjs() : val.endOf('month')) : null);
                                }}
                                slotProps={{
                                    textField: {
                                        size: 'small',
                                        fullWidth: true,
                                        helperText: queryStartDate && queryEndDate
                                            ? `${queryStartDate} - ${queryEndDate}`
                                            : undefined,
                                    },
                                }}
                            />
                        </Grid>
                    )}

                    {/* Annually: Select a year */}
                    {dateCriterion === 'annually' && (
                        <Grid item xs={12} sm={6} md={3}>
                            <DatePicker
                                views={['year']}
                                label="Year"
                                value={fromDate}
                                onChange={(val) => {
                                    handleFromDate(val);
                                    handleToDate(val ? (val.isSame(dayjs(), 'year') ? dayjs() : val.endOf('year')) : null);
                                }}
                                slotProps={{
                                    textField: {
                                        size: 'small',
                                        fullWidth: true,
                                        helperText: queryStartDate && queryEndDate
                                            ? `${queryStartDate} - ${queryEndDate}`
                                            : undefined,
                                    },
                                }}
                            />
                        </Grid>
                    )}

                    {/* At the Day Of: Select a specific date using DateExtn component */}
                    {dateCriterion === 'atdo' && (
                        <Grid item xs={12} sm={6} md={3}>
                            <DateExtn
                                extnCode="atdoDate"
                                extnName="Specific Date"
                                selectionTypes={[]}
                                value={{
                                    extnCode: 'atdoDate',
                                    extnName: 'Specific Date',
                                    date: fromDate?.isValid() ? fromDate.format('YYYY-MM-DD HH:mm:ss.SSS') : null,
                                }}
                                onChange={(val: DateExtnValue) => {
                                    const next = val?.date ? dayjs(val.date) : null;
                                    handleFromDate(next);
                                    handleToDate(next);
                                }}
                            />
                        </Grid>
                    )}

                    {/* Custom Range: Show From and To date pickers only when selected */}
                    {dateCriterion === 'cr' && (
                        <>
                            <Grid item xs={12} sm={6} md={2}>
                                <DatePicker
                                    label="From"
                                    value={fromDate}
                                    onChange={(val) => handleFromDate(val)}
                                    slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={2}>
                                <DatePicker
                                    label="To"
                                    value={toDate}
                                    onChange={(val) => handleToDate(val)}
                                    slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                />
                            </Grid>
                        </>
                    )}

                    {/* Show All: No date pickers displayed */}

                    {/* Run / Refresh Report Button */}
                    <Grid item xs={12} sm={6} md={dateCriterion === 'cr' ? 2 : 3}>
                        <Button
                            variant="contained"
                            size="small"
                            fullWidth
                            onClick={handleRunReport}
                            disabled={isReportLoading || isReportFetching}
                            sx={{ height: 40 }}
                        >
                            {isReportFetching ? 'Loading...' : 'Run Report'}
                        </Button>
                    </Grid>
                </Grid>

                {/* Van / Store Error Alert */}
                {isStoresError && (
                    <Box sx={{ mt: 1 }}>
                        <Alert
                            severity="error"
                            action={
                                <Button color="inherit" size="small" onClick={() => refetchStores()}>
                                    Retry
                                </Button>
                            }
                        >
                            {getStoresErrorMessage()}
                        </Alert>
                    </Box>
                )}

                {/* Consignees Error Alert */}
                {isConsigneesError && (
                    <Box sx={{ mt: 1 }}>
                        <Alert
                            severity="error"
                            action={
                                <Button color="inherit" size="small" onClick={() => refetchConsignees()}>
                                    Retry
                                </Button>
                            }
                        >
                            {getConsigneesErrorMessage()}
                        </Alert>
                    </Box>
                )}
            </Paper>

            {/* Report Data / Status Section */}
            {!hasRun ? (
                <Paper variant="outlined" sx={{ p: { xs: 1.25, sm: 2 }, flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', py: 3, gap: 1 }}>
                        <Typography variant="body1" color="text.secondary" textAlign="center">
                            Select date criteria and filters, then click <strong>Run Report</strong> to view data.
                        </Typography>
                    </Box>
                </Paper>
            ) : isReportLoading || isReportFetching ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', py: 4, gap: 2 }}>
                    <CircularProgress />
                    <Typography color="text.secondary">Loading Under Over report...</Typography>
                </Box>
            ) : isReportError ? (
                <Alert
                    severity="error"
                    action={
                        <Button color="inherit" size="small" onClick={() => refetchReport()}>
                            Retry
                        </Button>
                    }
                >
                    {getReportErrorMessage()}
                </Alert>
            ) : (
                <Paper variant="outlined" sx={{ p: { xs: 1, sm: 1.25 }, flexGrow: 1 }}>
                    {categories.length > 0 ? (
                        <Box>
                            {/* Table / Cards Toolbar */}
                            <Box sx={{ display: 'flex', justifyContent: { xs: 'stretch', sm: 'flex-end' }, alignItems: 'center', mb: 1 }}>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    fullWidth={smallScreen}
                                    onClick={handleToggleAll}
                                >
                                    {isAllExpanded ? 'Collapse All' : 'Expand All'}
                                </Button>
                            </Box>

                            {/* Mobile View: Responsive Cards on Small Screens */}
                            {smallScreen ? (
                                <Stack spacing={1}>
                                    {categories.map((category) => {
                                        const categoryKey = category.id || category.Category;
                                        return (
                                            <CategoryCard
                                                key={categoryKey}
                                                category={category}
                                                isOpen={Boolean(openCategories[categoryKey])}
                                                onToggle={() => toggleCategory(categoryKey)}
                                                onItemClick={handleItemClick}
                                            />
                                        );
                                    })}

                                    {/* Mobile Grand Total Card */}
                                    <Paper
                                        variant="outlined"
                                        sx={{
                                            p: 1.5,
                                            mt: 1,
                                            backgroundColor: 'action.selected',
                                            border: (t) => `2px solid ${t.palette.divider}`,
                                            borderRadius: 2,
                                        }}
                                    >
                                        <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1 }}>
                                            Grand Total
                                        </Typography>
                                        {isOverUnder ? (
                                            <Grid container spacing={1}>
                                                <Grid item xs={4}>
                                                    <Typography variant="caption" color="text.secondary" display="block">
                                                        Total Over
                                                    </Typography>
                                                    <Typography variant="body2" sx={{ color: '#2e7d32', fontWeight: 700 }}>
                                                        {formatQty(grandTotalOver)}
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={4}>
                                                    <Typography variant="caption" color="text.secondary" display="block">
                                                        Total Under
                                                    </Typography>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{
                                                            color: grandTotalUnder > 0 ? '#d32f2f' : '#2e7d32',
                                                            fontWeight: 600,
                                                        }}
                                                    >
                                                        {formatQty(grandTotalUnder)}
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={4}>
                                                    <Typography variant="caption" color="text.secondary" display="block">
                                                        Net Balance
                                                    </Typography>
                                                    <Typography
                                                        variant="body2"
                                                        sx={{
                                                            color: grandTotalBalance < 0 ? '#d32f2f' : '#2e7d32',
                                                            fontWeight: 700,
                                                        }}
                                                    >
                                                        {formatQty(grandTotalBalance)}
                                                    </Typography>
                                                </Grid>
                                            </Grid>
                                        ) : (
                                            <Grid container spacing={1}>
                                                <Grid item xs={4}>
                                                    <Typography variant="caption" color="text.secondary" display="block">
                                                        Total Quantity
                                                    </Typography>
                                                    <Typography variant="body2" fontWeight={600}>
                                                        {formatQty(overallQuantity)}
                                                    </Typography>
                                                </Grid>
                                                <Grid item xs={8}>
                                                    <Typography variant="caption" color="text.secondary" display="block">
                                                        Total Amount
                                                    </Typography>
                                                    <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 700 }}>
                                                        {formatAmount(grandTotal)}
                                                    </Typography>
                                                </Grid>
                                            </Grid>
                                        )}
                                    </Paper>
                                </Stack>
                            ) : (
                                /* Desktop View: Existing Table Layout */
                                <TableContainer
                                    sx={{
                                        maxHeight: 650,
                                        overflowX: 'auto',
                                        WebkitOverflowScrolling: 'touch',
                                        '& .MuiTableBody-root .MuiTableRow-root.MuiTableRow-hover:hover': {
                                            backgroundColor: (t) => (t.palette.mode === 'dark' ? 'rgba(46, 125, 50, 0.16) !important' : '#e8f5e9 !important'),
                                        },
                                    }}
                                >
                                    <Table size="small" stickyHeader aria-label="under over summary table" sx={{ minWidth: 600, width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                                        <TableHead>
                                            <TableRow sx={{ '& > th': { fontWeight: 'bold', verticalAlign: 'middle' } }}>
                                                <TableCell align="center" sx={{ width: 50, minWidth: 50, maxWidth: 50, px: 0 }} />
                                                {isOverUnder ? (
                                                    <>
                                                        <TableCell sx={{ fontWeight: 'bold', width: 160, minWidth: 160, maxWidth: 160, verticalAlign: 'middle', px: 1.5 }}>Van</TableCell>
                                                        <TableCell sx={{ fontWeight: 'bold', verticalAlign: 'middle', px: 1.5 }}>Consignee</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 'bold', width: 140, minWidth: 140, maxWidth: 140, verticalAlign: 'middle' }}>Total Over</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 'bold', width: 140, minWidth: 140, maxWidth: 140, verticalAlign: 'middle' }}>Total Under</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 'bold', width: 150, minWidth: 150, maxWidth: 150, verticalAlign: 'middle' }}>Net Balance</TableCell>
                                                    </>
                                                ) : (
                                                    <>
                                                        <TableCell sx={{ fontWeight: 'bold' }}>Category</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>Total Quantity</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>Average Amount</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>Total Amount</TableCell>
                                                    </>
                                                )}
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {categories.map((category) => {
                                                const categoryKey = category.id || category.Category;
                                                return (
                                                    <CategoryRow
                                                        key={categoryKey}
                                                        category={category}
                                                        isOpen={Boolean(openCategories[categoryKey])}
                                                        onToggle={() => toggleCategory(categoryKey)}
                                                        onItemClick={handleItemClick}
                                                    />
                                                );
                                            })}
                                        </TableBody>
                                        <TableFooter sx={{ position: 'sticky', bottom: 0, zIndex: 3, backgroundColor: 'background.paper' }}>
                                            <TableRow
                                                sx={{
                                                    backgroundColor: 'action.selected',
                                                    borderTop: (t) => `2px solid ${t.palette.divider}`,
                                                    '& > *': {
                                                        fontSize: '0.95rem',
                                                        verticalAlign: 'middle',
                                                    },
                                                }}
                                            >
                                                <TableCell colSpan={isOverUnder ? 3 : 2} sx={{ verticalAlign: 'middle', fontWeight: 'bold', pl: 2 }}>
                                                    Grand Total
                                                </TableCell>
                                                <TableCell align="right" sx={{ width: isOverUnder ? 140 : undefined, minWidth: isOverUnder ? 140 : undefined, maxWidth: isOverUnder ? 140 : undefined, color: isOverUnder ? '#2e7d32' : 'inherit', verticalAlign: 'middle', fontWeight: 'bold' }}>
                                                    {isOverUnder ? formatQty(grandTotalOver) : formatQty(overallQuantity)}
                                                </TableCell>
                                                <TableCell
                                                    align="right"
                                                    sx={{
                                                        width: isOverUnder ? 140 : undefined,
                                                        minWidth: isOverUnder ? 140 : undefined,
                                                        maxWidth: isOverUnder ? 140 : undefined,
                                                        color: isOverUnder
                                                            ? grandTotalUnder > 0
                                                                ? '#d32f2f'
                                                                : '#2e7d32'
                                                            : 'inherit',
                                                        verticalAlign: 'middle',
                                                        fontWeight: 'bold',
                                                    }}
                                                >
                                                    {isOverUnder ? formatQty(grandTotalUnder) : '—'}
                                                </TableCell>
                                                <TableCell
                                                    align="right"
                                                    sx={{
                                                        width: isOverUnder ? 150 : undefined,
                                                        minWidth: isOverUnder ? 150 : undefined,
                                                        maxWidth: isOverUnder ? 150 : undefined,
                                                        fontSize: '1.05rem',
                                                        color: isOverUnder
                                                            ? grandTotalBalance < 0
                                                                ? '#d32f2f'
                                                                : '#2e7d32'
                                                            : 'primary.main',
                                                        verticalAlign: 'middle',
                                                        fontWeight: 'bold',
                                                    }}
                                                >
                                                    {isOverUnder ? formatQty(grandTotalBalance) : formatAmount(grandTotal)}
                                                </TableCell>
                                            </TableRow>
                                        </TableFooter>
                                    </Table>
                                </TableContainer>
                            )}
                        </Box>
                    ) : (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 3 }}>
                            <Typography color="text.secondary">
                                No records found for the selected criteria.
                            </Typography>
                        </Box>
                    )}
                </Paper>
            )}

            {/* Document Preview Drawer */}
            <Drawer
                anchor="right"
                open={previewOpen}
                onClose={handlePreviewClose}
                PaperProps={{
                    sx: {
                        width: { xs: '100%', sm: 600, md: 800 },
                        maxWidth: '100vw',
                    },
                }}
            >
                <DrawerHeader />
                {previewOpen && selectedVoucherCode && (
                    <DocumentPreview3
                        handlePreviewClose={handlePreviewClose}
                        providedDocumentCode={selectedVoucherCode}
                        providedDocumentDef={String(selectedDocumentDef)}
                        origin="binCard"
                        type="L"
                    />
                )}
            </Drawer>
        </Stack>
    );
}
