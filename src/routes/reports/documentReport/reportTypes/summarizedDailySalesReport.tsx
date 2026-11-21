import React, { useState, useMemo, useEffect } from 'react';
import {
  Box,
  Button,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { NavigateBefore, NavigateNext } from '@mui/icons-material';
import dayjs from 'dayjs';
import * as XLSX from 'xlsx';

import ReportTitle from '../reportTitle';
import NoReportDataFound from '../noReportData';
import { StyledTableCell, NotBoldRow } from '../../../../components/common/tableRowAndCell';
import { formatNumber } from '../../../../Utils/formatNumber';

function applyExcelExportFormatting(wb: XLSX.WorkBook) {
  if (!wb || !wb.SheetNames || wb.SheetNames.length === 0) return;
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  if (!ws || !ws['!ref']) return;

  const range = XLSX.utils.decode_range(ws['!ref']);
  const cols: { wch: number }[] = [];

  for (let C = range.s.c; C <= range.e.c; ++C) {
    if (C === 0) {
      cols.push({ wch: 6 });
    } else if (C === 1) {
      cols.push({ wch: 16 });
    } else if (C === 2) {
      cols.push({ wch: 32 });
    } else if (C === range.e.c) {
      cols.push({ wch: 15 });
    } else {
      // Date columns: allocate sufficient width so Excel never shows ####
      cols.push({ wch: 15 });
      const headerAddr = XLSX.utils.encode_cell({ r: 0, c: C });
      const headerCell = ws[headerAddr];
      if (headerCell) {
        headerCell.z = 'mm/dd/yyyy';
        if (headerCell.t === 'n' && typeof headerCell.v === 'number') {
          headerCell.v = Math.round(headerCell.v);
        }
      }
    }
  }
  ws['!cols'] = cols;
}

if (typeof window !== 'undefined' && !(XLSX.utils.table_to_book as unknown as Record<string, unknown>).__summarizedDailySalesHooked) {
  const originalTableToBook = XLSX.utils.table_to_book;
  XLSX.utils.table_to_book = function (targetTable: HTMLElement, opts?: XLSX.Table2SheetOpts) {
    const wb = originalTableToBook(targetTable, opts);
    try {
      const isTarget =
        targetTable &&
        (targetTable.id === 'summarizedDailySalesReport' ||
          (targetTable.getAttribute && targetTable.getAttribute('id') === 'summarizedDailySalesReport') ||
          (targetTable.getAttribute && targetTable.getAttribute('data-report-type') === 'summarizedDailySalesReport'));

      if (isTarget) {
        applyExcelExportFormatting(wb);
      }
    } catch {
      // Fallback cleanly
    }
    return wb;
  };
  (XLSX.utils.table_to_book as unknown as Record<string, unknown>).__summarizedDailySalesHooked = true;
}

interface SummarizedDailySalesReportProps {
  data: any;
  tableId?: string;
  additionalInfo?: any;
}

interface ItemDailySalesRow {
  articleCode: string;
  articleName: string;
  dailySales: Record<string, number>;
  totalQtySold?: number;
}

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

function normalizeDateStr(d: unknown): string | null {
  if (!d) return null;
  if (typeof d === 'string') {
    const trimmed = d.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
      return trimmed.substring(0, 10);
    }
    if (dayjs(trimmed).isValid()) {
      return dayjs(trimmed).format('YYYY-MM-DD');
    }
  } else if (d instanceof Date || typeof d === 'number') {
    if (dayjs(d).isValid()) {
      return dayjs(d).format('YYYY-MM-DD');
    }
  }
  return null;
}

function extractAmount(obj: any): number {
  if (obj === null || obj === undefined) return 0;
  if (typeof obj !== 'object') return parseNumeric(obj);
  const val =
    obj.qty ??
    obj.Qty ??
    obj.quantity ??
    obj.Quantity ??
    obj.dailySalesAmount ??
    obj.DailySalesAmount ??
    obj.salesAmount ??
    obj.SalesAmount ??
    obj.totalAmount ??
    obj.TotalAmount ??
    obj.dailyAmount ??
    obj.DailyAmount ??
    obj.amount ??
    obj.Amount ??
    obj.netAmount ??
    obj.NetAmount ??
    obj.netTotal ??
    obj.NetTotal ??
    obj.grandTotal ??
    obj.GrandTotal ??
    obj.TotalQtySold ??
    obj.totalQtySold ??
    obj.value ??
    obj.Value ??
    0;
  return parseNumeric(val);
}

function flattenDataRecords(input: any): any[] {
  if (!input) return [];
  if (Array.isArray(input)) return input;

  const target = input.value || input.result || input.data || input.items || input.articles || input;
  if (Array.isArray(target)) return target;

  if (target && typeof target === 'object') {
    const records: any[] = [];
    const entries = Object.entries(target);

    // If keys are date strings: { "2026-11-01": [...], "2026-11-02": [...] }
    const hasDateKeys = entries.some(([key]) => /^\d{4}-\d{2}-\d{2}/.test(key));
    if (hasDateKeys) {
      for (const [key, val] of entries) {
        const dateStr = /^\d{4}-\d{2}-\d{2}/.test(key) ? key.substring(0, 10) : key;
        if (Array.isArray(val)) {
          for (const item of val) {
            if (item && typeof item === 'object') {
              records.push({
                ...item,
                date: item.date || item.salesDate || item.operDate || item.voucherDate || dateStr,
              });
            }
          }
        } else if (val && typeof val === 'object') {
          records.push({
            ...(val as any),
            date: (val as any).date || (val as any).salesDate || (val as any).operDate || dateStr,
          });
        }
      }
      return records;
    }

    // Check if values are arrays (e.g. grouped by category or item)
    let allArrays = true;
    for (const [, val] of entries) {
      if (Array.isArray(val)) {
        records.push(...val);
      } else {
        allArrays = false;
      }
    }
    if (allArrays && records.length > 0) {
      return records;
    }

    return [target];
  }

  return [];
}

export default function SummarizedDailySalesReport({
  data,
  tableId = 'summarizedDailySalesReport',
  additionalInfo,
}: SummarizedDailySalesReportProps) {
  // 1. Extract raw records from backend response
  const rawRecords = useMemo(() => {
    return flattenDataRecords(data);
  }, [data]);

  // 2. Generate full chronological list of dates between start date and end date
  const allDates = useMemo(() => {
    const datesSet = new Set<string>();

    const fromDateStr =
      additionalInfo?.selectedFromDate ||
      additionalInfo?.filter?.fromDate ||
      additionalInfo?.filter?.startDateTime ||
      data?.filter?.fromDate ||
      data?.filter?.startDateTime ||
      data?.fromDate ||
      data?.startDate;

    const toDateStr =
      additionalInfo?.selectedToDate ||
      additionalInfo?.filter?.toDate ||
      additionalInfo?.filter?.endDateTime ||
      data?.filter?.toDate ||
      data?.filter?.endDateTime ||
      data?.toDate ||
      data?.endDate;

    if (fromDateStr && toDateStr) {
      const normFrom = normalizeDateStr(fromDateStr);
      const normTo = normalizeDateStr(toDateStr);
      if (normFrom && normTo) {
        let curr = dayjs(normFrom);
        let end = dayjs(normTo);
        if (curr.isAfter(end)) {
          const tmp = curr;
          curr = end;
          end = tmp;
        }
        while (curr.isBefore(end) || curr.isSame(end, 'day')) {
          datesSet.add(curr.format('YYYY-MM-DD'));
          curr = curr.add(1, 'day');
        }
      }
    }

    // Scan records for explicit date properties or date keys
    if (Array.isArray(rawRecords)) {
      for (const rec of rawRecords) {
        if (!rec || typeof rec !== 'object') continue;

        // Direct date property
        const d =
          rec.date ||
          rec.Date ||
          rec.salesDate ||
          rec.SalesDate ||
          rec.operDate ||
          rec.OperDate ||
          rec.voucherDate ||
          rec.VoucherDate;
        const normD = normalizeDateStr(d);
        if (normD) datesSet.add(normD);

        // Nested dates array or dictionary (e.g. QtyPerDay from API)
        const datesList =
          rec.QtyPerDay ||
          rec.qtyPerDay ||
          rec.qty_per_day ||
          rec.Qty_Per_Day ||
          rec.dates ||
          rec.Dates ||
          rec.dailySales ||
          rec.DailySales ||
          rec.sales ||
          rec.Sales;
        if (Array.isArray(datesList)) {
          for (const item of datesList) {
            const itemDate =
              item?.date ||
              item?.Date ||
              item?.salesDate ||
              item?.SalesDate ||
              item?.operDate ||
              item?.OperDate;
            const normItemDate = normalizeDateStr(itemDate);
            if (normItemDate) datesSet.add(normItemDate);
          }
        } else if (datesList && typeof datesList === 'object') {
          for (const k of Object.keys(datesList)) {
            const normKey = normalizeDateStr(k);
            if (normKey) datesSet.add(normKey);
          }
        }

        // Dynamic date keys on rec
        for (const k of Object.keys(rec)) {
          if (/^\d{4}-\d{2}-\d{2}/.test(k)) {
            const normKey = normalizeDateStr(k);
            if (normKey) datesSet.add(normKey);
          }
        }
      }
    }

    return Array.from(datesSet).sort((a, b) => a.localeCompare(b));
  }, [rawRecords, additionalInfo, data]);

  // 3. Normalize records into structured rows: one row per item
  const itemRows: ItemDailySalesRow[] = useMemo(() => {
    if (!rawRecords || rawRecords.length === 0) return [];

    const itemsMap = new Map<string, ItemDailySalesRow>();

    for (const rec of rawRecords) {
      if (!rec || typeof rec !== 'object') continue;

      const code = String(
        rec.code ||
        rec.articleCode ||
        rec.itemCode ||
        rec.ArticleCode ||
        rec.ItemCode ||
        rec.item ||
        rec.Item ||
        rec.id ||
        ''
      ).trim();

      const name = String(
        rec.name ||
        rec.articleName ||
        rec.itemName ||
        rec.ArticleName ||
        rec.ItemName ||
        rec.Name ||
        rec.description ||
        rec.Description ||
        rec.itemDescription ||
        rec.articleDescription ||
        code
      ).trim();

      if (!code && !name) continue;

      const rowKey = code || name;
      let existing = itemsMap.get(rowKey);
      if (!existing) {
        existing = {
          articleCode: code || '—',
          articleName: name || '—',
          dailySales: {},
          totalQtySold: parseNumeric(rec.TotalQtySold ?? rec.totalQtySold ?? rec.totalAmount ?? rec.TotalAmount ?? 0),
        };
        itemsMap.set(rowKey, existing);
      }

      // Format 1: Flat record with explicit date property
      const flatDate =
        rec.date ||
        rec.Date ||
        rec.salesDate ||
        rec.SalesDate ||
        rec.operDate ||
        rec.OperDate ||
        rec.voucherDate ||
        rec.VoucherDate;
      const normFlatDate = normalizeDateStr(flatDate);

      // Format 2: Nested dates array or dict: e.g. QtyPerDay from API, dates, dailySales, sales
      const datesList =
        rec.QtyPerDay ||
        rec.qtyPerDay ||
        rec.qty_per_day ||
        rec.Qty_Per_Day ||
        rec.dates ||
        rec.Dates ||
        rec.dailySales ||
        rec.DailySales ||
        rec.sales ||
        rec.Sales;
      const hasNestedDates = Boolean(datesList);

      if (normFlatDate && !hasNestedDates) {
        // Simple flat record: { code/articleCode, date, qty/amount }
        const flatAmt = extractAmount(rec);
        existing.dailySales[normFlatDate] = (existing.dailySales[normFlatDate] || 0) + flatAmt;
      }

      if (Array.isArray(datesList)) {
        for (const entry of datesList) {
          const entryDate =
            entry?.date ||
            entry?.Date ||
            entry?.salesDate ||
            entry?.SalesDate ||
            entry?.operDate ||
            entry?.OperDate;
          const normEntryDate = normalizeDateStr(entryDate);
          if (normEntryDate) {
            const entryAmt = extractAmount(entry);
            existing.dailySales[normEntryDate] = (existing.dailySales[normEntryDate] || 0) + entryAmt;
          }
        }
      } else if (datesList && typeof datesList === 'object') {
        for (const [k, v] of Object.entries(datesList)) {
          const normKey = normalizeDateStr(k);
          if (normKey) {
            const amt = extractAmount(v);
            existing.dailySales[normKey] = (existing.dailySales[normKey] || 0) + amt;
          }
        }
      }

      // Format 3: Direct date keys on the record itself: rec['2026-11-01'] = 500
      // Only use this format when no flat date and no nested dates list was found
      if (!normFlatDate && !hasNestedDates) {
        for (const [k, v] of Object.entries(rec)) {
          if (/^\d{4}-\d{2}-\d{2}/.test(k)) {
            const normKey = normalizeDateStr(k);
            if (normKey) {
              const amt = extractAmount(v);
              existing.dailySales[normKey] = (existing.dailySales[normKey] || 0) + amt;
            }
          }
        }
      }
    }

    return Array.from(itemsMap.values());
  }, [rawRecords]);

  // 4. Pagination: 10 dates per page with Next/Previous navigation
  const PAGE_SIZE = 10;
  const [datePageIndex, setDatePageIndex] = useState<number>(0);

  const totalDatePages = useMemo(() => {
    return Math.max(1, Math.ceil(allDates.length / PAGE_SIZE));
  }, [allDates.length]);

  // Reset page index if date range changes
  const dateRangeKey = allDates.length > 0 ? `${allDates[0]}_${allDates[allDates.length - 1]}` : '';
  useEffect(() => {
    setDatePageIndex(0);
  }, [dateRangeKey]);

  useEffect(() => {
    if (datePageIndex >= totalDatePages) {
      setDatePageIndex(0);
    }
  }, [totalDatePages, datePageIndex]);

  // Hook into SheetJS table_to_book for export to format date columns as Short Date and ensure sufficient column widths
  useEffect(() => {
    const originalTableToBook = XLSX.utils.table_to_book;
    const hookedTableToBook = function (targetTable: HTMLElement, opts?: XLSX.Table2SheetOpts) {
      const wb = originalTableToBook(targetTable, opts);
      try {
        const isTarget =
          targetTable &&
          (targetTable.id === tableId ||
            (targetTable.getAttribute && targetTable.getAttribute('id') === tableId) ||
            targetTable.id === 'summarizedDailySalesReport' ||
            (targetTable.getAttribute && targetTable.getAttribute('data-report-type') === 'summarizedDailySalesReport'));

        if (isTarget) {
          applyExcelExportFormatting(wb);
        }
      } catch {
        // Fallback cleanly
      }
      return wb;
    };

    XLSX.utils.table_to_book = hookedTableToBook;
    return () => {
      if (XLSX.utils.table_to_book === hookedTableToBook) {
        XLSX.utils.table_to_book = originalTableToBook;
      }
    };
  }, [tableId]);

  // Currently visible 10 dates
  const visibleDates = useMemo(() => {
    const start = datePageIndex * PAGE_SIZE;
    return allDates.slice(start, start + PAGE_SIZE);
  }, [allDates, datePageIndex]);

  // 5. Calculations:
  // - Column totals for visible dates: sum for each visible date across all items
  const columnTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const d of visibleDates) {
      totals[d] = 0;
    }
    for (const row of itemRows) {
      for (const d of visibleDates) {
        totals[d] += row.dailySales[d] || 0;
      }
    }
    return totals;
  }, [visibleDates, itemRows]);

  // - Full-range column totals (all dates) for export and last-page overall grand total
  const allColumnTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const d of allDates) {
      totals[d] = 0;
    }
    for (const row of itemRows) {
      for (const d of allDates) {
        totals[d] += row.dailySales[d] || 0;
      }
    }
    return totals;
  }, [allDates, itemRows]);

  const allDatesGrandTotal = useMemo(() => {
    return allDates.reduce((acc, d) => acc + (allColumnTotals[d] || 0), 0);
  }, [allDates, allColumnTotals]);

  const isLastPage = datePageIndex >= totalDatePages - 1;

  if (!data || itemRows.length === 0) {
    return (
      <>
        <ReportTitle title="Summarized Daily Sales Report" />
        <NoReportDataFound />
      </>
    );
  }

  return (
    <>
      <ReportTitle title="Summarized Daily Sales Report" />

      {/* ── Hidden full-range export table (all dates × all items) ──────────────
           This element is what exportTableToExcel reads via document.getElementById(tableId).
           It is visually hidden but stays in the DOM so SheetJS can capture it.          */}
      <Box
        id={tableId}
        data-report-type="summarizedDailySalesReport"
        component="table"
        aria-hidden="true"
        sx={{ position: 'absolute', left: '-9999px', top: 0, visibility: 'hidden' }}
      >
        <thead>
          <tr>
            <th>#</th>
            <th>Item Code</th>
            <th>Item Name</th>
            {allDates.map((d) => (
              <th key={d} data-t="d" data-z="mm/dd/yyyy">
                {dayjs(d).isValid() ? dayjs(d).format('MM/DD/YYYY') : d}
              </th>
            ))}
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {itemRows.map((row, idx) => {
            const calculatedTotal = allDates.reduce((acc, d) => acc + (row.dailySales[d] || 0), 0);
            const rowAllTotal = calculatedTotal > 0 ? calculatedTotal : (row.totalQtySold || calculatedTotal);
            return (
              <tr key={row.articleCode || idx}>
                <td>{idx + 1}</td>
                <td>{row.articleCode}</td>
                <td>{row.articleName}</td>
                {allDates.map((d) => (
                  <td key={d}>{row.dailySales[d] ?? 0}</td>
                ))}
                <td>{rowAllTotal}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3}>Total ({itemRows.length} Items)</td>
            {allDates.map((d) => (
              <td key={d}>{allColumnTotals[d] ?? 0}</td>
            ))}
            <td>{allDatesGrandTotal}</td>
          </tr>
        </tfoot>
      </Box>

      {/* ── Visible paginated table (10-day window) ───────────────────────────── */}
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{
          mt: 1,
          borderRadius: 1,
          overflowX: 'auto',
          width: '100%',
        }}
      >
        <Table size="small" aria-label="summarized daily sales table" sx={{ width: '100%', tableLayout: 'auto' }}>
          <TableHead>
            <TableRow>
              <StyledTableCell sx={{ width: 36, minWidth: 36, px: 0.5, fontWeight: 'bold' }}>#</StyledTableCell>
              <StyledTableCell sx={{ minWidth: 90, maxWidth: 110, px: 1, fontWeight: 'bold' }}>Item Code</StyledTableCell>
              <StyledTableCell sx={{ minWidth: 140, px: 1, fontWeight: 'bold' }}>Item Name</StyledTableCell>
              {visibleDates.map((dateStr) => (
                <StyledTableCell
                  key={dateStr}
                  align="right"
                  sx={{ minWidth: 65, px: 0.75, fontWeight: 'bold', whiteSpace: 'nowrap' }}
                >
                  <Typography variant="caption" sx={{ display: 'block', fontWeight: 700, lineHeight: 1.2 }}>
                    {dayjs(dateStr).format('DD MMM')}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'inherit', opacity: 0.85, fontSize: '0.7rem' }}>
                    {dayjs(dateStr).format('YYYY')}
                  </Typography>
                </StyledTableCell>
              ))}
              {isLastPage && (
                <StyledTableCell
                  align="right"
                  sx={{
                    position: 'sticky',
                    right: 0,
                    zIndex: 3,
                    minWidth: 95,
                    width: 100,
                    px: 1,
                    fontWeight: 'bold',
                    bgcolor: '#dbeafe',
                    color: '#1e40af',
                    boxShadow: '-2px 0 5px rgba(0,0,0,0.08)',
                  }}
                >
                  Total
                </StyledTableCell>
              )}
            </TableRow>
          </TableHead>

          <TableBody>
            {itemRows.map((row, idx) => {
              // Item's Total is calculated across the entire selected date range
              const calculatedTotal = allDates.reduce((acc, d) => acc + (row.dailySales[d] || 0), 0);
              const rowAllTotal = calculatedTotal > 0 ? calculatedTotal : (row.totalQtySold || calculatedTotal);

              return (
                <NotBoldRow key={row.articleCode || idx} hover>
                  <StyledTableCell sx={{ width: 36, minWidth: 36, px: 0.5, color: 'text.secondary', fontWeight: 400 }}>
                    {idx + 1}
                  </StyledTableCell>
                  <StyledTableCell sx={{ minWidth: 90, maxWidth: 110, px: 1, fontFamily: 'monospace', fontWeight: 400, whiteSpace: 'nowrap' }}>
                    {row.articleCode}
                  </StyledTableCell>
                  <StyledTableCell sx={{ minWidth: 140, px: 1, fontWeight: 400, wordBreak: 'break-word' }}>
                    {row.articleName}
                  </StyledTableCell>
                  {visibleDates.map((dateStr) => {
                    const amount = row.dailySales[dateStr] ?? 0;
                    return (
                      <StyledTableCell
                        key={dateStr}
                        align="right"
                        sx={{
                          minWidth: 65,
                          px: 0.75,
                          fontFamily: 'monospace',
                          fontWeight: 400,
                          color: amount !== 0 ? 'text.primary' : 'text.disabled',
                        }}
                      >
                        {formatNumber(amount, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </StyledTableCell>
                    );
                  })}
                  {isLastPage && (
                    <StyledTableCell
                      align="right"
                      sx={{
                        position: 'sticky',
                        right: 0,
                        zIndex: 1,
                        minWidth: 95,
                        width: 100,
                        px: 1,
                        fontFamily: 'monospace',
                        fontWeight: 400,
                        bgcolor: '#eff6ff',
                        color: '#1e3a8a',
                        boxShadow: '-2px 0 5px rgba(0,0,0,0.08)',
                      }}
                    >
                      {formatNumber(rowAllTotal, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </StyledTableCell>
                  )}
                </NotBoldRow>
              );
            })}
          </TableBody>

          {/* Footer — shows visible date totals and, on the last page, the overall full-period grand total */}
          <TableFooter sx={{ bgcolor: '#f1f5f9' }}>
            <TableRow>
              <TableCell
                colSpan={3}
                sx={{
                  px: 1,
                  fontWeight: 'bold',
                  fontSize: '0.85rem',
                  borderTop: '2px solid #cbd5e1',
                }}
              >
                Total ({itemRows.length} Items)
              </TableCell>
              {visibleDates.map((dateStr) => (
                <TableCell
                  key={dateStr}
                  align="right"
                  sx={{
                    minWidth: 65,
                    px: 0.75,
                    fontFamily: 'monospace',
                    fontWeight: 'bold',
                    fontSize: '0.85rem',
                    borderTop: '2px solid #cbd5e1',
                  }}
                >
                  {formatNumber(columnTotals[dateStr] || 0, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </TableCell>
              ))}
              {isLastPage && (
                <TableCell
                  align="right"
                  sx={{
                    position: 'sticky',
                    right: 0,
                    zIndex: 3,
                    minWidth: 95,
                    width: 100,
                    px: 1,
                    fontFamily: 'monospace',
                    fontWeight: 'bold',
                    fontSize: '0.9rem',
                    borderTop: '2px solid #cbd5e1',
                    bgcolor: '#dbeafe',
                    color: '#1e40af',
                    boxShadow: '-2px 0 5px rgba(0,0,0,0.08)',
                  }}
                >
                  {formatNumber(allDatesGrandTotal, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </TableCell>
              )}
            </TableRow>
          </TableFooter>
        </Table>
      </TableContainer>

      {/* ── Date Window Navigation Controls (bottom-right) ───────────────────── */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          mt: 1,
          mb: 1,
          '@media print': {
            display: 'none',
          },
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <Button
            variant="outlined"
            size="small"
            startIcon={<NavigateBefore />}
            disabled={datePageIndex === 0}
            onClick={() => setDatePageIndex((prev) => Math.max(0, prev - 1))}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Previous 10 Dates
          </Button>
          <Button
            variant="outlined"
            size="small"
            endIcon={<NavigateNext />}
            disabled={datePageIndex >= totalDatePages - 1}
            onClick={() => setDatePageIndex((prev) => Math.min(totalDatePages - 1, prev + 1))}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Next 10 Dates
          </Button>
        </Stack>
      </Box>
    </>
  );
}


