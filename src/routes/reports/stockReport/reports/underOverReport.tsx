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

interface UnderOverItem {
    Category: string;
    SubCategory: string;
    Quantity: number;
    AverageAmount: number;
    TotalAmount: number;
    code?: string;
    voucherCode?: string;
    voucherDefinition?: string | number;
    issuedDate?: string;
    type?: string;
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
    // Data can be directly an array, or wrapped in `resObj.data` or `resObj.result`
    const potentialArray = Array.isArray(data)
        ? data
        : Array.isArray(resObj.data)
            ? resObj.data
            : Array.isArray(resObj.result)
                ? resObj.result
                : undefined;

    const hasLineItems =
        Array.isArray(potentialArray) &&
        potentialArray.some(
            (entry) =>
                entry &&
                typeof entry === 'object' &&
                Array.isArray((entry as Record<string, unknown>).lineItems)
        );

    if (hasLineItems && potentialArray) {
        const groupMap = new Map<
            string,
            {
                id: string;
                van: string;
                vanCode: string;
                consignee: string;
                consigneeName: string;
                categoryName: string;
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
                    : {}) as Record<string, unknown>;

                const itemCode = String(summary.code ?? lineObj.code ?? '').trim();
                const itemOver = (parseNum(summary.over, 0) as number);
                const itemUnder = (parseNum(summary.under, 0) as number);

                // Calculate summary totals from lineItems[].summary to avoid double-counting transactions
                existingGroup.groupOver += itemOver;
                existingGroup.groupUnder += itemUnder;

                const transactions = Array.isArray(lineObj.transaction)
                    ? lineObj.transaction
                    : Array.isArray(lineObj.transactions)
                        ? lineObj.transactions
                        : [];

                if (transactions.length > 0) {
                    for (const tx of transactions) {
                        if (!tx || typeof tx !== 'object') continue;
                        const txObj = tx as Record<string, unknown>;
                        const txQty = (parseNum(txObj.quantity, 0) as number);
                        // Use backend-provided balance for transaction rows
                        const txBal = (parseNum(txObj.balance, 0) as number);
                        // Preserve the API's actual type and balanceType values without silently changing classifications
                        const txType = String(
                            txObj.type ?? txObj.balanceType ?? (txBal >= 0 ? 'Over' : 'Under')
                        ).trim();

                        existingGroup.items.push({
                            Category: existingGroup.categoryName,
                            SubCategory: itemCode || 'Item',
                            code: String(txObj.code ?? itemCode).trim() || itemCode,
                            voucherCode: String(txObj.voucherCode ?? txObj.voucherNo ?? '').trim(),
                            voucherDefinition: (txObj.voucherDefinition ?? txObj.voucherDef ?? txObj.documentDef ?? documentDefnCode) as string | number,
                            issuedDate: txObj.issuedDate
                                ? dayjs(String(txObj.issuedDate)).isValid()
                                    ? dayjs(String(txObj.issuedDate)).format('YYYY-MM-DD')
                                    : String(txObj.issuedDate)
                                : '',
                            type: txType,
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
                    const itemBalance = (parseNum(summary.balance, itemOver - itemUnder) as number);
                    existingGroup.items.push({
                        Category: existingGroup.categoryName,
                        SubCategory: itemCode || 'Item',
                        code: itemCode,
                        voucherCode: 'Summary',
                        issuedDate: '',
                        type: itemBalance >= 0 ? 'Over' : 'Under',
                        Quantity: itemOver + itemUnder,
                        AverageAmount: 0,
                        TotalAmount: itemBalance,
                        over: itemOver,
                        under: itemUnder,
                        balance: itemBalance,
                    });
                }
            }
        }

        const categories: UnderOverCategory[] = [];
        for (const group of groupMap.values()) {
            // Calculate Net Balance as Total Over minus Total Under
            const groupBalance = group.groupOver - group.groupUnder;

            if (group.items.length === 0 && group.groupOver === 0 && group.groupUnder === 0 && groupBalance === 0) {
                continue;
            }

            categories.push({
                id: group.id,
                Category: group.categoryName,
                van: group.van,
                vanCode: group.vanCode,
                consignee: group.consignee,
                consigneeName: group.consigneeName,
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

interface CategoryRowProps {
    category: UnderOverCategory;
    isOpen: boolean;
    onToggle: () => void;
    onItemClick?: (item: UnderOverItem) => void;
}

function CategoryRow({ category, isOpen, onToggle, onItemClick }: CategoryRowProps) {
    const isOverUnder = Boolean(category.isOverUnderFormat);

    return (
        <>
            {/* Category Summary Row */}
            <TableRow
                hover
                sx={{
                    backgroundColor: isOpen ? 'action.hover' : 'inherit',
                    cursor: 'pointer',
                }}
                onClick={onToggle}
            >
                <TableCell
                    width={50}
                    align="center"
                    sx={{ py: 0.5 }}
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggle();
                    }}
                >
                    <IconButton
                        size="small"
                        aria-label={`toggle ${category.van || category.Category}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggle();
                        }}
                    >
                        {isOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                    </IconButton>
                </TableCell>
                {isOverUnder ? (
                    <>
                        <TableCell component="th" scope="row">
                            <Typography variant="body2">
                                {category.van || '—'}
                            </Typography>
                        </TableCell>
                        <TableCell>
                            <Typography variant="body2">
                                {category.consigneeName || category.consignee || '—'}
                            </Typography>
                        </TableCell>
                    </>
                ) : (
                    <TableCell component="th" scope="row">
                        <Typography variant="body2">
                            {category.Category}
                        </Typography>
                    </TableCell>
                )}
                <TableCell align="right">
                    <Typography
                        variant="body2"
                        sx={{
                            color: isOverUnder
                                ? '#87d6ad'
                                : 'inherit',
                        }}
                    >
                        {formatQty(isOverUnder ? category.total?.over : category.total?.Quantity)}
                    </Typography>
                </TableCell>
                <TableCell align="right">
                    <Typography
                        variant="body2"
                        sx={{
                            color: isOverUnder
                                ? (category.total?.under ?? 0) > 0
                                ? '#d32f2f'
                                    : '#87d6ad'
                                : 'inherit',
                        }}
                    >
                        {isOverUnder ? formatQty(category.total?.under) : formatAmount(category.total?.AverageAmount)}
                    </Typography>
                </TableCell>
                <TableCell align="right">
                    <Typography
                        variant="body2"
                        sx={{
                            color: isOverUnder
                                ? (category.total?.balance ?? 0) < 0
                                    ? '#d32f2f'
                                    : '#87d6ad'
                                : 'primary.main',
                        }}
                    >
                        {isOverUnder ? formatQty(category.total?.balance) : formatAmount(category.total?.TotalAmount)}
                    </Typography>
                </TableCell>
            </TableRow>

            {/* Expandable Transaction Details Table */}
            <TableRow>
                <TableCell colSpan={isOverUnder ? 6 : 5} sx={{ py: 0, px: 3, borderBottom: isOpen ? undefined : 'none' }}>
                    <Collapse in={isOpen} timeout="auto" unmountOnExit>
                        <Box sx={{ my: 2 }}>
                            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                                Transaction Details — {category.Category}
                            </Typography>
                            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1 }}>
                                <Table size="small" aria-label={`details for ${category.Category}`}>
                                    <TableHead>
                                        {isOverUnder ? (
                                            <TableRow sx={{ backgroundColor: 'action.selected' }}>
                                                <TableCell sx={{ fontWeight: 'bold' }}>Item Code</TableCell>
                                                <TableCell sx={{ fontWeight: 'bold' }}>Voucher No</TableCell>
                                                <TableCell sx={{ fontWeight: 'bold' }}>Issued Date</TableCell>
                                                <TableCell align="center" sx={{ fontWeight: 'bold' }}>Type</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold' }}>Quantity</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold' }}>Balance</TableCell>
                                            </TableRow>
                                        ) : (
                                            <TableRow sx={{ backgroundColor: 'action.selected' }}>
                                                <TableCell sx={{ fontWeight: 'bold' }}>Sub Category</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold' }}>Quantity</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold' }}>Average Amount</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 'bold' }}>Total Amount</TableCell>
                                            </TableRow>
                                        )}
                                    </TableHead>
                                    <TableBody>
                                        {category.items.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={isOverUnder ? 6 : 4} align="center" sx={{ py: 2, color: 'text.secondary' }}>
                                                    No transactions found
                                                </TableCell>
                                            </TableRow>
                                        ) : isOverUnder ? (
                                            category.items.map((item, index) => {
                                                const isUnder = item.type?.toLowerCase() === 'under';
                                                const balanceVal = item.balance ?? 0;
                                                const isNegative = balanceVal < 0;

                                                return (
                                                    <TableRow
                                                        key={`${item.code}-${item.voucherCode}-${index}`}
                                                        hover
                                                        sx={{ cursor: item.voucherCode || item.code ? 'pointer' : 'default' }}
                                                        onClick={() => {
                                                            if (onItemClick && (item.voucherCode || item.code)) {
                                                                onItemClick(item);
                                                            }
                                                        }}
                                                    >
                                                        <TableCell sx={{ fontFamily: 'monospace' }}>
                                                            {item.code || item.SubCategory || '—'}
                                                        </TableCell>
                                                        <TableCell>{item.voucherCode || '—'}</TableCell>
                                                        <TableCell>{item.issuedDate || '—'}</TableCell>
                                                        <TableCell align="center">
                                                            <Chip
                                                                label={item.type || 'N/A'}
                                                                size="small"
                                                                sx={{
                                                                    fontSize: '0.75rem',
                                                                    height: 22,
                                                                    color: isUnder ? '#d32f2f' : '#87d6ad',
                                                                    borderColor: isUnder ? '#d32f2f' : '#87d6ad',
                                                                    backgroundColor: isUnder ? 'rgba(211, 47, 47, 0.08)' : 'rgba(135, 214, 173, 0.12)',
                                                                }}
                                                                variant="outlined"
                                                            />
                                                        </TableCell>
                                                        <TableCell
                                                            align="right"
                                                            sx={{
                                                                color: isUnder ? '#d32f2f' : '#87d6ad',
                                                            }}
                                                        >
                                                            {formatQty(item.Quantity)}
                                                        </TableCell>
                                                        <TableCell
                                                            align="right"
                                                            sx={{
                                                                color: isNegative ? '#d32f2f' : '#87d6ad',
                                                            }}
                                                        >
                                                            {formatQty(balanceVal)}
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })
                                        ) : (
                                            category.items.map((item, index) => (
                                                <TableRow
                                                    key={`${item.SubCategory}-${index}`}
                                                    hover
                                                    sx={{ cursor: item.voucherCode || item.code ? 'pointer' : 'default' }}
                                                    onClick={() => {
                                                        if (onItemClick && (item.voucherCode || item.code)) {
                                                            onItemClick(item);
                                                        }
                                                    }}
                                                >
                                                    <TableCell>{item.SubCategory}</TableCell>
                                                    <TableCell align="right">{formatQty(item.Quantity)}</TableCell>
                                                    <TableCell align="right">{formatAmount(item.AverageAmount)}</TableCell>
                                                    <TableCell align="right">{formatAmount(item.TotalAmount)}</TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                        {/* Category Subtotal Row */}
                                        {category.total && (
                                            <TableRow sx={{ backgroundColor: 'action.hover' }}>
                                                {isOverUnder ? (
                                                    <>
                                                        <TableCell colSpan={3}>
                                                            Subtotal ({category.van ? `${category.van} — ${category.consigneeName || category.consignee}` : category.Category})
                                                        </TableCell>
                                                        <TableCell align="right">
                                                            <Box component="span" sx={{ color: '#87d6ad' }}>
                                                                Over: {formatQty(category.total.over)}
                                                            </Box>
                                                        </TableCell>
                                                        <TableCell align="right">
                                                            <Box
                                                                component="span"
                                                                sx={{
                                                                    color: (category.total.under ?? 0) > 0 ? '#d32f2f' : '#87d6ad',
                                                                }}
                                                            >
                                                                Under: {formatQty(category.total.under)}
                                                            </Box>
                                                        </TableCell>
                                                        <TableCell
                                                            align="right"
                                                            sx={{
                                                                color:
                                                                    (category.total.balance ?? 0) < 0
                                                                        ? '#d32f2f'
                                                                        : '#87d6ad',
                                                            }}
                                                        >
                                                            Net Balance: {formatQty(category.total.balance)}
                                                        </TableCell>
                                                    </>
                                                ) : (
                                                    <>
                                                        <TableCell>
                                                            {category.total.SubCategory || `${category.Category} Subtotal`}
                                                        </TableCell>
                                                        <TableCell align="right">
                                                            {formatQty(category.total.Quantity)}
                                                        </TableCell>
                                                        <TableCell align="right">
                                                            {formatAmount(category.total.AverageAmount)}
                                                        </TableCell>
                                                        <TableCell align="right" sx={{ color: 'primary.main' }}>
                                                            {formatAmount(category.total.TotalAmount)}
                                                        </TableCell>
                                                    </>
                                                )}
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>
        </>
    );
}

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
            {/* Category Card Header & Summary */}
            <Box
                sx={{
                    p: 1.5,
                    cursor: 'pointer',
                    backgroundColor: isOpen ? 'action.hover' : 'inherit',
                    '&:hover': { backgroundColor: 'action.hover' },
                }}
                onClick={onToggle}
            >
                <Stack spacing={1}>
                    {/* Title & Chevron */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box sx={{ minWidth: 0, flexGrow: 1, pr: 1 }}>
                            {isOverUnder ? (
                                <>
                                    <Typography variant="subtitle2" fontWeight="bold" noWrap>
                                        {category.van || '—'}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" noWrap>
                                        {category.consigneeName || category.consignee || '—'}
                                    </Typography>
                                </>
                            ) : (
                                <Typography variant="subtitle2" fontWeight="bold">
                                    {category.Category}
                                </Typography>
                            )}
                        </Box>
                        <IconButton
                            size="small"
                            aria-label={`toggle ${category.van || category.Category}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                onToggle();
                            }}
                            sx={{ p: 0.5 }}
                        >
                            {isOpen ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                        </IconButton>
                    </Box>

                    {/* Summary Metrics */}
                    {isOverUnder ? (
                        <Grid container spacing={1} sx={{ pt: 0.5 }}>
                            <Grid item xs={4}>
                                <Typography variant="caption" color="text.secondary" display="block">
                                    Total Over
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#87d6ad', fontWeight: 500 }}>
                                    {formatQty(totalOver)}
                                </Typography>
                            </Grid>
                            <Grid item xs={4}>
                                <Typography variant="caption" color="text.secondary" display="block">
                                    Total Under
                                </Typography>
                                <Typography
                                    variant="body2"
                                    sx={{
                                        color: (totalUnder ?? 0) > 0 ? '#d32f2f' : '#87d6ad',
                                        fontWeight: 500,
                                    }}
                                >
                                    {formatQty(totalUnder)}
                                </Typography>
                            </Grid>
                            <Grid item xs={4}>
                                <Typography variant="caption" color="text.secondary" display="block">
                                    Net Balance
                                </Typography>
                                <Typography
                                    variant="body2"
                                    sx={{
                                        color: (netBalance ?? 0) < 0 ? '#d32f2f' : '#87d6ad',
                                        fontWeight: 500,
                                    }}
                                >
                                    {formatQty(netBalance)}
                                </Typography>
                            </Grid>
                        </Grid>
                    ) : (
                        <Grid container spacing={1} sx={{ pt: 0.5 }}>
                            <Grid item xs={4}>
                                <Typography variant="caption" color="text.secondary" display="block">
                                    Quantity
                                </Typography>
                                <Typography variant="body2">
                                    {formatQty(category.total?.Quantity)}
                                </Typography>
                            </Grid>
                            <Grid item xs={4}>
                                <Typography variant="caption" color="text.secondary" display="block">
                                    Avg Amount
                                </Typography>
                                <Typography variant="body2">
                                    {formatAmount(category.total?.AverageAmount)}
                                </Typography>
                            </Grid>
                            <Grid item xs={4}>
                                <Typography variant="caption" color="text.secondary" display="block">
                                    Total Amount
                                </Typography>
                                <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 500 }}>
                                    {formatAmount(category.total?.TotalAmount)}
                                </Typography>
                            </Grid>
                        </Grid>
                    )}
                </Stack>
            </Box>

            {/* Expandable Transaction Details as Responsive Cards */}
            <Collapse in={isOpen} timeout="auto" unmountOnExit>
                <Divider />
                <Box sx={{ p: 1.5, backgroundColor: 'action.selected' }}>
                    <Typography variant="caption" color="text.secondary" fontWeight="bold" sx={{ mb: 1, display: 'block' }}>
                        Transactions ({category.items.length})
                    </Typography>

                    {category.items.length === 0 ? (
                        <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 2 }}>
                            No transactions found
                        </Typography>
                    ) : (
                        <Stack spacing={1}>
                            {category.items.map((item, index) => {
                                const isUnder = item.type?.toLowerCase() === 'under';
                                const balanceVal = item.balance ?? 0;
                                const isNegative = balanceVal < 0;

                                return (
                                    <Paper
                                        key={`${item.code}-${item.voucherCode}-${index}`}
                                        variant="outlined"
                                        sx={{
                                            p: 1.25,
                                            backgroundColor: 'background.paper',
                                            cursor: item.voucherCode || item.code ? 'pointer' : 'default',
                                            borderRadius: 1,
                                            '&:hover': { borderColor: 'primary.main' },
                                        }}
                                        onClick={() => {
                                            if (onItemClick && (item.voucherCode || item.code)) {
                                                onItemClick(item);
                                            }
                                        }}
                                    >
                                        {isOverUnder ? (
                                            <Stack spacing={0.75}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                                                        {item.code || item.SubCategory || '—'}
                                                    </Typography>
                                                    <Chip
                                                        label={item.type || 'N/A'}
                                                        size="small"
                                                        sx={{
                                                            fontSize: '0.7rem',
                                                            height: 20,
                                                            color: isUnder ? '#d32f2f' : '#87d6ad',
                                                            borderColor: isUnder ? '#d32f2f' : '#87d6ad',
                                                            backgroundColor: isUnder ? 'rgba(211, 47, 47, 0.08)' : 'rgba(135, 214, 173, 0.12)',
                                                        }}
                                                        variant="outlined"
                                                    />
                                                </Box>

                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Voucher: {item.voucherCode || '—'}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        {item.issuedDate || '—'}
                                                    </Typography>
                                                </Box>

                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 0.25 }}>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Qty: <Box component="span" sx={{ color: isUnder ? '#d32f2f' : '#87d6ad' }}>{formatQty(item.Quantity)}</Box>
                                                    </Typography>
                                                    <Typography variant="body2" sx={{ color: isNegative ? '#d32f2f' : '#87d6ad', fontWeight: 500 }}>
                                                        Bal: {formatQty(balanceVal)}
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        ) : (
                                            <Stack spacing={0.5}>
                                                <Typography variant="body2" fontWeight={500}>
                                                    {item.SubCategory}
                                                </Typography>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Qty: {formatQty(item.Quantity)}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        Avg: {formatAmount(item.AverageAmount)}
                                                    </Typography>
                                                    <Typography variant="body2" sx={{ color: 'primary.main' }}>
                                                        {formatAmount(item.TotalAmount)}
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        )}
                                    </Paper>
                                );
                            })}
                        </Stack>
                    )}

                    {/* Subtotal Box */}
                    {category.total && (
                        <Box sx={{ mt: 1.5, p: 1, backgroundColor: 'background.paper', borderRadius: 1, border: '1px dashed', borderColor: 'divider' }}>
                            <Typography variant="caption" color="text.secondary" fontWeight="bold" display="block">
                                Subtotal ({category.van ? `${category.van} — ${category.consigneeName || category.consignee}` : category.Category})
                            </Typography>
                            {isOverUnder ? (
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                                    <Typography variant="caption" sx={{ color: '#87d6ad' }}>
                                        Over: {formatQty(category.total.over)}
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: (category.total.under ?? 0) > 0 ? '#d32f2f' : '#87d6ad' }}>
                                        Under: {formatQty(category.total.under)}
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: (category.total.balance ?? 0) < 0 ? '#d32f2f' : '#87d6ad', fontWeight: 600 }}>
                                        Net: {formatQty(category.total.balance)}
                                    </Typography>
                                </Box>
                            ) : (
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                                    <Typography variant="caption">
                                        Qty: {formatQty(category.total.Quantity)}
                                    </Typography>
                                    <Typography variant="caption">
                                        Avg: {formatAmount(category.total.AverageAmount)}
                                    </Typography>
                                    <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 600 }}>
                                        Total: {formatAmount(category.total.TotalAmount)}
                                    </Typography>
                                </Box>
                            )}
                        </Box>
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
        queryKey: ['stores_van', activeBranch],
        queryFn: () => getStores(activeBranch),
        enabled: vanDropdownOpened && Boolean(activeBranch),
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
        ],
        queryFn: () =>
            getUnderOverReport({
                van: appliedParams?.van,
                consignee: appliedParams?.consignee,
                startDate: appliedParams?.startDate,
                endDate: appliedParams?.endDate,
            }),
        enabled: hasRun && appliedParams !== null,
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
                                                    <Typography variant="body2" sx={{ color: '#87d6ad', fontWeight: 600 }}>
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
                                                            color: grandTotalUnder > 0 ? '#d32f2f' : '#87d6ad',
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
                                                            color: grandTotalBalance < 0 ? '#d32f2f' : '#87d6ad',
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
                                <TableContainer sx={{ maxHeight: 650, overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
                                    <Table size="small" stickyHeader aria-label="under over summary table" sx={{ minWidth: 600 }}>
                                        <TableHead>
                                            <TableRow sx={{ '& > th': { fontWeight: 'bold' } }}>
                                                <TableCell width={50} align="center" />
                                                {isOverUnder ? (
                                                    <>
                                                        <TableCell sx={{ fontWeight: 'bold' }}>Van</TableCell>
                                                        <TableCell sx={{ fontWeight: 'bold' }}>Consignee</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>Total Over</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>Total Under</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 'bold' }}>Net Balance</TableCell>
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
                                                    },
                                                }}
                                            >
                                                <TableCell colSpan={isOverUnder ? 3 : 2}>
                                                    Grand Total
                                                </TableCell>
                                                <TableCell align="right" sx={{ color: isOverUnder ? '#87d6ad' : 'inherit' }}>
                                                    {isOverUnder ? formatQty(grandTotalOver) : formatQty(overallQuantity)}
                                                </TableCell>
                                                <TableCell
                                                    align="right"
                                                    sx={{
                                                        color: isOverUnder
                                                            ? grandTotalUnder > 0
                                                                ? '#d32f2f'
                                                                : '#87d6ad'
                                                            : 'inherit',
                                                    }}
                                                >
                                                    {isOverUnder ? formatQty(grandTotalUnder) : '—'}
                                                </TableCell>
                                                <TableCell
                                                    align="right"
                                                    sx={{
                                                        fontSize: '1.05rem',
                                                        color: isOverUnder
                                                            ? grandTotalBalance < 0
                                                                ? '#d32f2f'
                                                                : '#87d6ad'
                                                            : 'primary.main',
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
