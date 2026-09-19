import React, { useContext, useMemo, useRef, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Button,
  IconButton,
  Typography,
  Stack,
  TextField,
  Chip,
  InputAdornment,
  Paper,
} from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import { ViewList, GridOn } from '@mui/icons-material';
import { useReactToPrint } from 'react-to-print';
import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { BranchContext } from '../../components/context/branchContext';
import useSmallScreen from '../../Utils/hooks/useSmallScreen';

dayjs.extend(utc);

export interface CountPrintPreviewModalProps {
  open: boolean;
  onClose: () => void;
  store: any;
  date: Dayjs | null;
  period: any;
  salesMode: boolean | undefined;
  salesType: 'sales' | 'return';
  countType: any;
  items: any[];
}

/**
 * Formats count with UOMs, matching the representation in countItemCard.tsx:
 * e.g., '10 pcs, 20 case'
 */
export function formatCountWithUom(item: any): string {
  const balance = item?.computedBalance || [];
  const count = item?.computedCount || [];

  const formatQty = (qty: any): string => {
    if (qty === undefined || qty === null || qty === '') return '0';
    const num = parseFloat(qty);
    if (!Number.isNaN(num)) {
      return Number(num.toFixed(4)).toString();
    }
    return String(qty);
  };

  if (balance.length > 0) {
    const countMap: Record<string, string> = {};
    count.forEach((c: any) => {
      const code = c.uomCode || c.uom;
      if (code) {
        countMap[code] = formatQty(c.qty !== undefined && c.qty !== null ? c.qty : c.quantity);
      }
    });

    const parts = balance.map((b: any) => {
      const val = countMap[b.uomCode];
      let qtyStr = '0';
      if (val !== undefined && val !== '') {
        qtyStr = val;
      } else if (balance.length === 1 && item.totalCount !== undefined && item.totalCount !== null) {
        qtyStr = formatQty(item.totalCount);
      }
      const uomLabel = b.uomDesc || b.uomCode || '';
      return `${qtyStr} ${uomLabel}`.trim();
    });

    return parts.join(', ');
  }

  if (count.length > 0) {
    return count
      .map((c: any) => {
        const qtyStr = formatQty(c.qty !== undefined && c.qty !== null ? c.qty : c.quantity);
        const uomLabel = c.uomDesc || c.uomName || c.uomCode || c.uom || '';
        return `${qtyStr} ${uomLabel}`.trim();
      })
      .join(', ');
  }

  if (item?.totalCount !== undefined && item?.totalCount !== null) {
    const qtyStr = formatQty(item.totalCount);
    const uomLabel = item.uomDescription || item.uom || '';
    return `${qtyStr} ${uomLabel}`.trim();
  }

  return '0';
}

/**
 * Formats difference (current balance - count) with UOMs:
 * e.g., '+2 pcs, -1 case' or '0 pcs'.
 * When salesMode is true, difference is non-negative without sign prefixes.
 */
export function formatDifferenceWithUom(item: any, salesMode?: boolean): string {
  const balance = item?.computedBalance || [];
  const count = item?.computedCount || [];

  const formatQty = (qty: number): string => {
    if (Number.isNaN(qty)) return '0';
    if (salesMode) {
      return Number(Math.abs(qty).toFixed(4)).toString();
    }
    const numStr = Number(qty.toFixed(4)).toString();
    return qty > 0 ? `+${numStr}` : numStr;
  };

  if (balance.length > 0) {
    const countMap: Record<string, number> = {};
    count.forEach((c: any) => {
      const code = c.uomCode || c.uom;
      if (code) {
        const raw = c.qty !== undefined && c.qty !== null ? c.qty : c.quantity;
        countMap[code] = parseFloat(raw || '0') || 0;
      }
    });

    const parts = balance.map((b: any) => {
      let balQty = 0;
      if (b.qty !== undefined && b.qty !== null && b.qty !== '') {
        balQty = parseFloat(b.qty) || 0;
      } else if (item.balance !== undefined && item.balance !== null && item.balance !== '') {
        balQty = parseFloat(item.balance) || 0;
      }

      let countQty = 0;
      if (countMap[b.uomCode] !== undefined) {
        countQty = countMap[b.uomCode];
      } else if (balance.length === 1 && item.totalCount !== undefined && item.totalCount !== null) {
        countQty = parseFloat(item.totalCount) || 0;
      }

      let diff = balQty - countQty;
      if (salesMode) {
        diff = Math.abs(diff);
      }
      const uomLabel = b.uomDesc || b.uomCode || '';
      return `${formatQty(diff)} ${uomLabel}`.trim();
    });

    return parts.join(', ');
  }

  if (count.length > 0) {
    const balTotal = parseFloat(item?.balance || '0') || 0;
    return count
      .map((c: any) => {
        const raw = c.qty !== undefined && c.qty !== null ? c.qty : c.quantity;
        const countQty = parseFloat(raw || '0') || 0;
        let diff = balTotal - countQty;
        if (salesMode) {
          diff = Math.abs(diff);
        }
        const uomLabel = c.uomDesc || c.uomName || c.uomCode || c.uom || '';
        return `${formatQty(diff)} ${uomLabel}`.trim();
      })
      .join(', ');
  }

  const balTotal = parseFloat(item?.balance || '0') || 0;
  const countTotal = parseFloat(item?.totalCount || '0') || 0;
  let diff = balTotal - countTotal;
  if (salesMode) {
    diff = Math.abs(diff);
  }
  const uomLabel = item?.uomDescription || item?.uom || '';
  return `${formatQty(diff)} ${uomLabel}`.trim();
}

export function getItemStatus(item: any): 'OPEN' | 'CLOSED' | '-' {
  if (item?.batch === 'CLOSED' || String(item?.batch).toUpperCase() === 'CLOSED') {
    return 'CLOSED';
  }
  if (item?.remark) {
    return 'OPEN';
  }
  return '-';
}

export default function CountPrintPreviewModal({
  open,
  onClose,
  store,
  date,
  period,
  salesMode,
  salesType,
  countType,
  items,
}: CountPrintPreviewModalProps) {
  const { companyDetail, activeBranch, userDetail } = useContext(BranchContext);
  const { smallScreen } = useSmallScreen();
  const printComponentRef = useRef<HTMLDivElement>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileView, setMobileView] = useState<'list' | 'table'>('list');

  const branchDescription = useMemo(() => {
    let orgDefs: any[] = [];
    if (Array.isArray(userDetail)) {
      orgDefs = userDetail[0]?.organizationunitdefinition || [];
    } else if (userDetail?.organizationunitdefinition) {
      orgDefs = userDetail.organizationunitdefinition;
    }

    if (!orgDefs.length) {
      try {
        const cached = JSON.parse(localStorage.getItem('userDetail') as string);
        if (Array.isArray(cached)) {
          orgDefs = cached[0]?.organizationunitdefinition || [];
        } else if (cached?.organizationunitdefinition) {
          orgDefs = cached.organizationunitdefinition;
        }
      } catch {}
    }

    const currentBranch = orgDefs.find((b: any) => b?.code === activeBranch);
    return currentBranch?.branchdesc || currentBranch?.name || currentBranch?.description || '';
  }, [userDetail, activeBranch]);

  const handlePrint = useReactToPrint({
    content: () => printComponentRef.current,
    documentTitle: `Inventory_Count_${store?.description || 'Store'}_${date ? dayjs.utc(date).format('YYYY-MM-DD') : ''}`,
    copyStyles: true,
    pageStyle: `
      @page {
        size: A4 portrait;
        margin: 10mm 10mm 10mm 10mm;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .no-print {
          display: none !important;
        }
        .print-only-table {
          display: block !important;
        }
        .print-table {
          display: table !important;
          width: 100% !important;
          min-width: 100% !important;
          border-collapse: collapse !important;
          font-size: 10.5px !important;
        }
        .print-table th, .print-table td {
          border: 1px solid #444 !important;
          padding: 4px 6px !important;
        }
        .print-table th {
          background-color: #f3f4f6 !important;
          font-weight: 700 !important;
          text-align: left !important;
        }
        thead {
          display: table-header-group !important;
        }
        tr {
          page-break-inside: avoid !important;
        }
        .paper-preview {
          box-shadow: none !important;
          border: none !important;
          padding: 0 !important;
          margin: 0 !important;
          width: 100% !important;
          max-width: 100% !important;
        }
        .signatures-grid {
          display: grid !important;
          grid-template-columns: 1fr 1fr 1fr !important;
          gap: 20px !important;
        }
      }
    `,
  });

  const filteredItems = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return items;
    return items.filter((item: any) => {
      const code = (item.article || '').toLowerCase();
      const name = (item.name || '').toLowerCase();
      const cat = (item.categoryName || item.category || '').toLowerCase();
      const status = getItemStatus(item).toLowerCase();
      return code.includes(term) || name.includes(term) || cat.includes(term) || status.includes(term);
    });
  }, [items, searchTerm]);

  const openCount = useMemo(() => {
    return items.filter((item) => getItemStatus(item) === 'OPEN').length;
  }, [items]);

  const closedCount = useMemo(() => {
    return items.filter((item) => getItemStatus(item) === 'CLOSED').length;
  }, [items]);

  const firstItem = items?.[0];
  const storeDisplay = firstItem?.storeName || store?.description || store?.name || '-';
  const countDateDisplay = firstItem?.end
    ? dayjs.utc(firstItem.end).format('YYYY-MM-DD')
    : (date ? dayjs.utc(date).format('YYYY-MM-DD') : '-');
  const countTypeDisplay = countType?.description || '-';
  const salesTypeDisplay = salesType === 'return' ? 'Sales Return' : 'Sales';
  const countHeader = salesMode ? (salesType === 'return' ? 'Sales Return' : 'Sales') : 'Count';
  const diffHeader = salesMode ? (salesType === 'sales' ? 'Sales Return' : 'Sales') : 'Difference';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      fullScreen={smallScreen}
      scroll="paper"
      aria-labelledby="print-preview-dialog-title"
    >
      <DialogTitle
        id="print-preview-dialog-title"
        sx={{
          p: { xs: 1.5, sm: 2 },
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #e0e0e0',
          bgcolor: '#fafafa',
        }}
      >
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
          sx={{ flex: 1, pr: 1, minWidth: 0 }}
        >
          <Typography
            variant="subtitle1"
            fontWeight="700"
            sx={{ fontSize: { xs: '0.95rem', sm: '1.1rem' }, lineHeight: 1.2 }}
          >
            Counted Items Preview
          </Typography>
          <Chip
            label={`${items.length} Counted (${openCount} Open, ${closedCount} Closed)`}
            size="small"
            color="primary"
            variant="outlined"
            sx={{ fontSize: '0.72rem', height: 22 }}
          />
        </Stack>
        <IconButton onClick={onClose} size="small" edge="end">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: { xs: 1, sm: 2 }, bgcolor: '#ebedef' }}>
        {/* On-screen Search Bar (hidden during print) */}
        <Box className="no-print" sx={{ mb: { xs: 1, sm: 2 } }}>
          <TextField
            size="small"
            placeholder={smallScreen ? "Search items..." : "Search items in preview by code, name, category, or status..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            fullWidth
            sx={{
              bgcolor: 'background.paper',
              borderRadius: 1,
              '& .MuiOutlinedInput-root': { borderRadius: 1 },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
              endAdornment: searchTerm ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setSearchTerm('')}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />
        </Box>

        {/* Printable Paper Sheet */}
        <Box
          ref={printComponentRef}
          className="paper-preview"
          sx={{
            bgcolor: '#ffffff',
            p: { xs: 1.5, sm: 3, md: 4 },
            borderRadius: 1,
            boxShadow: { xs: 'none', sm: '0 2px 10px rgba(0,0,0,0.08)' },
            maxWidth: '100%',
            color: '#111827',
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif',
          }}
        >
          {/* Document Header */}
          <Box sx={{ pb: 1.5, mb: 2, borderBottom: '2px solid #111827' }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'flex-start' }}
              spacing={{ xs: 1, sm: 1.5 }}
            >
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                  fontWeight="800"
                  sx={{
                    letterSpacing: '0.5px',
                    color: '#111827',
                    fontSize: { xs: '1.15rem', sm: '1.35rem', md: '1.5rem' },
                    lineHeight: 1.25,
                  }}
                >
                  {salesMode
                    ? `${salesTypeDisplay.toUpperCase()} COUNTED ITEMS`
                    : 'INVENTORY COUNT SHEET'}
                </Typography>
                {companyDetail?.companyName && (
                  <Typography
                    variant="subtitle2"
                    fontWeight="600"
                    color="text.secondary"
                    sx={{ mt: 0.25, fontSize: { xs: '0.85rem', sm: '0.95rem' } }}
                  >
                    {companyDetail.companyName}
                  </Typography>
                )}
                {branchDescription && (
                  <Typography variant="caption" color="text.secondary" display="block">
                    Branch: {branchDescription}
                  </Typography>
                )}
              </Box>
              <Box
                sx={{
                  textAlign: { xs: 'left', sm: 'right' },
                  display: { xs: 'flex', sm: 'block' },
                  gap: { xs: 2, sm: 0 },
                  flexWrap: 'wrap',
                }}
              >
                <Typography variant="caption" color="text.secondary" display="block">
                  Printed On: {dayjs().format('YYYY-MM-DD HH:mm')}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  Mode: {salesMode ? 'Sales Mode' : 'Count Mode'}
                </Typography>
              </Box>
            </Stack>
          </Box>

          {/* Metadata Section */}
          <Box
            sx={{
              p: { xs: 1, sm: 1.5 },
              mb: 2,
              bgcolor: '#f9fafb',
              border: '1px solid #e5e7eb',
              borderRadius: 1,
            }}
          >
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr)' },
                gap: { xs: 1, sm: 1.5 },
                fontSize: '0.85rem',
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', fontSize: '0.72rem' }}>
                  Store
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: { xs: '0.8rem', sm: '0.875rem' }, wordBreak: 'break-word' }}>
                  {storeDisplay}
                </Typography>
              </Box>

              <Box sx={{ minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', fontSize: '0.72rem' }}>
                  Count Date
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                  {countDateDisplay}
                </Typography>
              </Box>

              <Box sx={{ minWidth: 0, gridColumn: { xs: 'span 2', sm: 'span 1' } }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', fontSize: '0.72rem' }}>
                  {!salesMode ? 'Count Type' : 'Sales Type'}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, fontSize: { xs: '0.8rem', sm: '0.875rem' }, wordBreak: 'break-word' }}>
                  {!salesMode ? countTypeDisplay : salesTypeDisplay}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Mobile View Mode Switcher (List vs Table) */}
          {smallScreen && (
            <Box
              className="no-print"
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 1.5,
                p: '4px 8px',
                bgcolor: '#f1f5f9',
                borderRadius: 1.5,
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>
                View as: {mobileView === 'list' ? 'Compact List' : 'Print Table'}
              </Typography>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <Button
                  size="small"
                  variant={mobileView === 'list' ? 'contained' : 'text'}
                  color={mobileView === 'list' ? 'primary' : 'inherit'}
                  onClick={() => setMobileView('list')}
                  startIcon={<ViewList fontSize="small" />}
                  sx={{
                    fontSize: '0.72rem',
                    py: 0.25,
                    px: 1,
                    minWidth: 0,
                    textTransform: 'none',
                    boxShadow: 'none',
                  }}
                >
                  List
                </Button>
                <Button
                  size="small"
                  variant={mobileView === 'table' ? 'contained' : 'text'}
                  color={mobileView === 'table' ? 'primary' : 'inherit'}
                  onClick={() => setMobileView('table')}
                  startIcon={<GridOn fontSize="small" />}
                  sx={{
                    fontSize: '0.72rem',
                    py: 0.25,
                    px: 1,
                    minWidth: 0,
                    textTransform: 'none',
                    boxShadow: 'none',
                  }}
                >
                  Table
                </Button>
              </Stack>
            </Box>
          )}

          {/* Option 2: Mobile Compact List View (On-screen for mobile when mobileView === 'list') */}
          {smallScreen && mobileView === 'list' && (
            <Box
              className="no-print"
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                mb: 2.5,
              }}
            >
              {filteredItems.length === 0 ? (
                <Box
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    color: 'text.secondary',
                    bgcolor: '#f9fafb',
                    borderRadius: 1,
                    border: '1px solid #e5e7eb',
                  }}
                >
                  No counted items found matching the filter.
                </Box>
              ) : (
                filteredItems.map((item: any, idx: number) => {
                  const status = getItemStatus(item);
                  const formattedCount = formatCountWithUom(item);
                  const formattedDiff = formatDifferenceWithUom(item, salesMode);
                  const isClosed = status === 'CLOSED';

                  return (
                    <Paper
                      key={item.article || idx}
                      variant="outlined"
                      sx={{
                        p: 1.25,
                        borderRadius: 1.5,
                        bgcolor: '#ffffff',
                        borderColor: '#e5e7eb',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 1.25,
                      }}
                    >
                      {/* Sequence Badge */}
                      <Box
                        sx={{
                          minWidth: 26,
                          height: 26,
                          borderRadius: '50%',
                          bgcolor: '#f3f4f6',
                          color: '#4b5563',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          flexShrink: 0,
                          mt: 0.25,
                        }}
                      >
                        {idx + 1}
                      </Box>

                      {/* Content Area */}
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
                          <Typography
                            variant="body2"
                            fontWeight="700"
                            sx={{
                              color: '#111827',
                              fontSize: '0.85rem',
                              lineHeight: 1.3,
                              wordBreak: 'break-word',
                            }}
                          >
                            {item.name}
                          </Typography>
                          <Chip
                            label={status}
                            size="small"
                            sx={{
                              height: 20,
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              flexShrink: 0,
                              backgroundColor: isClosed ? '#fee2e2' : '#dcfce7',
                              color: isClosed ? '#991b1b' : '#166534',
                              border: `1px solid ${isClosed ? '#f87171' : '#86efac'}`,
                            }}
                          />
                        </Box>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: 'block', mt: 0.25, fontSize: '0.75rem' }}
                        >
                          #{item.article} • {item.categoryName || item.category || '-'}
                        </Typography>

                        <Stack direction="row" spacing={1} sx={{ mt: 0.75 }} flexWrap="wrap" useFlexGap>
                          <Box
                            sx={{
                              p: '3px 8px',
                              bgcolor: '#f8fafc',
                              border: '1px solid #e2e8f0',
                              borderRadius: 1,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 0.5,
                            }}
                          >
                            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.72rem' }}>
                              {countHeader}:
                            </Typography>
                            <Typography variant="caption" sx={{ fontWeight: 700, color: 'primary.main', fontSize: '0.8rem' }}>
                              {formattedCount}
                            </Typography>
                          </Box>

                          <Box
                            sx={{
                              p: '3px 8px',
                              bgcolor: '#f8fafc',
                              border: '1px solid #e2e8f0',
                              borderRadius: 1,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 0.5,
                            }}
                          >
                            <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', fontSize: '0.72rem' }}>
                              {diffHeader}:
                            </Typography>
                            <Typography variant="caption" sx={{ fontWeight: 700, color: '#374151', fontSize: '0.8rem' }}>
                              {formattedDiff}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    </Paper>
                  );
                })
              )}
            </Box>
          )}

          {/* Table View Swipe indicator (when on mobile and in table view) */}
          {smallScreen && mobileView === 'table' && (
            <Typography
              variant="caption"
              color="text.secondary"
              className="no-print"
              sx={{ display: 'block', mb: 0.5, fontStyle: 'italic', fontSize: '0.72rem', textAlign: 'right' }}
            >
              ⇄ Swipe horizontally to see all columns
            </Typography>
          )}

          {/* Items Table (Visible on screen when not smallScreen OR when mobileView === 'table'; ALWAYS visible in print) */}
          <Box
            className={`print-only-table ${smallScreen && mobileView === 'list' ? 'print-only' : ''}`}
            sx={{
              width: '100%',
              overflowX: 'auto',
              WebkitOverflowScrolling: 'touch',
              mb: 2.5,
              border: '1px solid #e5e7eb',
              borderRadius: 1,
              display: {
                xs: mobileView === 'table' ? 'block' : 'none',
                sm: 'block',
              },
            }}
          >
            <table
              className="print-table"
              style={{
                width: '100%',
                minWidth: '660px',
                borderCollapse: 'collapse',
                fontSize: '12px',
                textAlign: 'left',
              }}
            >
              <thead>
                <tr style={{ backgroundColor: '#f3f4f6' }}>
                  <th style={{ border: '1px solid #374151', padding: '6px 8px', width: '36px', minWidth: '36px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                    #
                  </th>
                  <th style={{ border: '1px solid #374151', padding: '6px 8px', width: '120px', minWidth: '100px', whiteSpace: 'nowrap' }}>
                    Item Code
                  </th>
                  <th style={{ border: '1px solid #374151', padding: '6px 8px', minWidth: '160px' }}>
                    Item Name
                  </th>
                  <th style={{ border: '1px solid #374151', padding: '6px 8px', width: '120px', minWidth: '100px', whiteSpace: 'nowrap' }}>
                    Category
                  </th>
                  <th style={{ border: '1px solid #374151', padding: '6px 8px', width: '160px', minWidth: '130px', whiteSpace: 'nowrap' }}>
                    {countHeader}
                  </th>
                  <th style={{ border: '1px solid #374151', padding: '6px 8px', width: '160px', minWidth: '130px', whiteSpace: 'nowrap' }}>
                    {diffHeader}
                  </th>
                  <th style={{ border: '1px solid #374151', padding: '6px 8px', width: '85px', minWidth: '80px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ border: '1px solid #374151', padding: '16px', textAlign: 'center', color: '#6b7280' }}>
                      No counted items found matching the filter.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item: any, idx: number) => {
                    const status = getItemStatus(item);
                    const formattedCount = formatCountWithUom(item);
                    const formattedDiff = formatDifferenceWithUom(item, salesMode);
                    const isClosed = status === 'CLOSED';

                    return (
                      <tr
                        key={item.article || idx}
                        style={{
                          backgroundColor: idx % 2 === 1 ? '#fcfcfc' : '#ffffff',
                        }}
                      >
                        <td style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'center', color: '#6b7280', whiteSpace: 'nowrap' }}>
                          {idx + 1}
                        </td>
                        <td style={{ border: '1px solid #374151', padding: '6px 8px', fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {item.article}
                        </td>
                        <td style={{ border: '1px solid #374151', padding: '6px 8px', wordBreak: 'break-word' }}>
                          {item.name}
                        </td>
                        <td style={{ border: '1px solid #374151', padding: '6px 8px', whiteSpace: 'nowrap' }}>
                          {item.categoryName || item.category || '-'}
                        </td>
                        <td style={{ border: '1px solid #374151', padding: '6px 8px', fontWeight: 600, color: '#1f2937', whiteSpace: 'nowrap' }}>
                          {formattedCount}
                        </td>
                        <td style={{ border: '1px solid #374151', padding: '6px 8px', fontWeight: 600, color: '#1f2937', whiteSpace: 'nowrap' }}>
                          {formattedDiff}
                        </td>
                        <td style={{ border: '1px solid #374151', padding: '6px 8px', textAlign: 'center', whiteSpace: 'nowrap' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              backgroundColor: isClosed ? '#fee2e2' : '#dcfce7',
                              color: isClosed ? '#991b1b' : '#166534',
                              border: `1px solid ${isClosed ? '#f87171' : '#86efac'}`,
                            }}
                          >
                            {status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </Box>

          {/* Document Summary */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              gap: { xs: 1, sm: 2 },
              mb: 4,
              pt: 1.5,
              borderTop: '1px solid #e5e7eb',
            }}
          >
            <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
              Total Counted Items: <Box component="span" sx={{ fontWeight: 700, color: '#111827' }}>{filteredItems.length}</Box>
              {items.length !== filteredItems.length && ` (of ${items.length} total)`}
            </Typography>
            <Stack direction="row" spacing={2.5}>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                Open: <Box component="span" sx={{ fontWeight: 700, color: '#166534' }}>{openCount}</Box>
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.875rem' } }}>
                Closed: <Box component="span" sx={{ fontWeight: 700, color: '#991b1b' }}>{closedCount}</Box>
              </Typography>
            </Stack>
          </Box>

          {/* Signatures Section */}
          <Box
            className="signatures-grid"
            sx={{
              mt: 4,
              pt: 2,
              borderTop: '1px dashed #9ca3af',
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' },
              gap: { xs: 2.5, sm: 3 },
              fontSize: '12px',
            }}
          >
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 3.5 }}>
                Counted By:
              </Typography>
              <Box sx={{ borderBottom: '1px solid #111827', mb: 0.5 }} />
              <Typography variant="caption" color="text.secondary">
                Signature & Date
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 3.5 }}>
                Verified By:
              </Typography>
              <Box sx={{ borderBottom: '1px solid #111827', mb: 0.5 }} />
              <Typography variant="caption" color="text.secondary">
                Signature & Date
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 3.5 }}>
                Approved By:
              </Typography>
              <Box sx={{ borderBottom: '1px solid #111827', mb: 0.5 }} />
              <Typography variant="caption" color="text.secondary">
                Signature & Date
              </Typography>
            </Box>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions
        sx={{
          p: { xs: 1.5, sm: 2 },
          borderTop: '1px solid #e0e0e0',
          bgcolor: '#fafafa',
        }}
      >
        <Button
          onClick={handlePrint}
          variant="contained"
          color="primary"
          startIcon={<PrintIcon />}
          fullWidth={smallScreen}
          sx={{ px: 3, py: smallScreen ? 1 : 0.75 }}
        >
          Print
        </Button>
      </DialogActions>
    </Dialog>
  );
}
