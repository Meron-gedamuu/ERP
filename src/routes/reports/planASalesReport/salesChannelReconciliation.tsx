import { useContext, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useQuery } from '@tanstack/react-query';
import dayjs, { Dayjs } from 'dayjs';
import { BranchContext } from '../../../components/context/branchContext';
import getSalesChannelReconciliation from '../../../api/report/salesReport(plan-a)/salesChannelReconciliation';

interface ReconciliationRow {
  date?: string;
  retailSystemSales?: number;
  wholesaleSystemSales?: number;
  dailySales?: number;
  mtdSales?: number;
  retailZReport?: number;
  wholesaleZReport?: number;
  retailDifference?: number;
  wholesaleDifference?: number;
  [key: string]: unknown;
}

interface ReconciliationResponse {
  kdName?: string;
  organizationName?: string;
  branches?: Array<{ code: string; description: string }>;
  filter?: {
    startDate?: string;
    endDate?: string;
    branch?: string[];
    store?: string | null;
    voucherDefinition?: string[];
  };
  rows?: ReconciliationRow[];
  summary?: {
    totals?: {
      retailSystemSales?: number;
      wholesaleSystemSales?: number;
      mtdSales?: number;
      retailZReport?: number;
      wholesaleZReport?: number;
      retailDifference?: number;
      wholesaleDifference?: number;
    };
    contribution?: {
      retailPercent?: number;
      wholesalePercent?: number;
      retailPercentRounded?: number;
      wholesalePercentRounded?: number;
    };
  };
}

interface BranchOption {
  code: string;
  description: string;
}

const YELLOW_BG = '#ffff00';
const CELL_BORDER = '1px solid #333';

function formatAmount(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '0.00';
  }
  return Number(value).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDifference(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '0.00';
  }
  const num = Number(value);
  const absFormatted = Math.abs(num).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return num < 0 ? `(${absFormatted})` : absFormatted;
}

function formatReportDate(value?: string): string {
  if (!value) return '—';
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format('M/D/YYYY') : value;
}

function formatPercent(rounded?: number, exact?: number): string {
  const val = rounded ?? (exact !== undefined ? Math.round(exact) : 0);
  return `${val}%`;
}

export default function SalesChannelReconciliationReport() {
  const { activeBranch, userDetail } = useContext(BranchContext);

  const branchOptions: BranchOption[] = useMemo(() => {
    const orgUnits = userDetail?.organizationunitdefinition;
    if (!Array.isArray(orgUnits)) return [];
    return orgUnits.map((unit: any) => ({
      code: String(unit?.code || ''),
      description: String(unit?.description || unit?.name || unit?.code || ''),
    }));
  }, [userDetail]);

  const [startDate, setStartDate] = useState<Dayjs | null>(dayjs().startOf('month'));
  const [endDate, setEndDate] = useState<Dayjs | null>(dayjs());
  const [selectedBranch, setSelectedBranch] = useState<BranchOption | null>(null);
  const [appliedFilters, setAppliedFilters] = useState<{
    startDate: string;
    endDate: string;
    branch: string;
  }>({
    startDate: dayjs().startOf('month').format('YYYY-MM-DD'),
    endDate: dayjs().format('YYYY-MM-DD'),
    branch: activeBranch || '',
  });

  useEffect(() => {
    if (!selectedBranch && branchOptions.length > 0) {
      const active =
        branchOptions.find((b) => b.code === activeBranch) ?? branchOptions[0];
      setSelectedBranch(active);
      setAppliedFilters((prev) => ({
        ...prev,
        branch: prev.branch || active.code,
      }));
    }
  }, [branchOptions, activeBranch, selectedBranch]);

  const { data, isFetching, isError, error, refetch } = useQuery<ReconciliationResponse>({
    queryKey: [
      'sales-channel-reconciliation',
      appliedFilters.startDate,
      appliedFilters.endDate,
      appliedFilters.branch,
    ],
    queryFn: () =>
      getSalesChannelReconciliation({
        startDate: appliedFilters.startDate,
        endDate: appliedFilters.endDate,
        branch: appliedFilters.branch || undefined,
      }),
    enabled: Boolean(appliedFilters.startDate && appliedFilters.endDate),
  });

  const handleApplyFilters = () => {
    const nextStart = startDate?.isValid()
      ? startDate.format('YYYY-MM-DD')
      : appliedFilters.startDate;
    const nextEnd = endDate?.isValid()
      ? endDate.format('YYYY-MM-DD')
      : nextStart;
    const nextBranch = selectedBranch?.code || activeBranch || '';

    const isSame =
      nextStart === appliedFilters.startDate &&
      nextEnd === appliedFilters.endDate &&
      nextBranch === appliedFilters.branch;

    if (isSame) {
      refetch();
    } else {
      setAppliedFilters({
        startDate: nextStart,
        endDate: nextEnd,
        branch: nextBranch,
      });
    }
  };

  const rows = Array.isArray(data?.rows) ? data.rows : [];
  const totals = data?.summary?.totals;
  const contribution = data?.summary?.contribution;
  const headerTitle = data?.kdName
    ? `KD Name ${data.kdName.replace(/\r?\n/g, ' ')}`
    : selectedBranch?.description
      ? `KD Name ${selectedBranch.description}`
      : 'KD Name';

  return (
    <Box
      sx={{
        p: 1.5,
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        height: '100%',
        overflowY: 'auto',
        overflowX: 'hidden',
      }}
    >
      <Paper sx={{ p: 1.5, mb: 1.5, width: '100%', boxSizing: 'border-box' }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', md: 'center' }}
        >
          <DatePicker
            label="Start Date"
            value={startDate}
            onChange={(value) => setStartDate(value)}
            slotProps={{ textField: { size: 'small' } }}
          />
          <DatePicker
            label="End Date"
            value={endDate}
            onChange={(value) => setEndDate(value)}
            slotProps={{ textField: { size: 'small' } }}
          />
          <Autocomplete
            size="small"
            sx={{ minWidth: 240 }}
            options={branchOptions}
            value={selectedBranch}
            onChange={(_, newValue) => setSelectedBranch(newValue)}
            getOptionLabel={(option) => option.description || option.code}
            isOptionEqualToValue={(option, value) => option.code === value.code}
            renderInput={(params) => <TextField {...params} label="Branch" />}
          />
          <Button
            variant="contained"
            size="small"
            onClick={handleApplyFilters}
            disabled={isFetching}
            sx={{ alignSelf: { xs: 'flex-start', md: 'center' }, minWidth: 110, height: 38 }}
          >
            {isFetching ? 'Loading...' : 'Search'}
          </Button>
        </Stack>
      </Paper>

      {isError && (
        <Alert severity="error" sx={{ mb: 1.5 }}>
          {(error as Error)?.message || 'Failed to load Sales Channel Reconciliation report.'}
        </Alert>
      )}

      <Paper sx={{ p: 1, width: '100%', maxWidth: '100%', boxSizing: 'border-box', overflow: 'hidden' }}>
        {isFetching && !data ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
            <CircularProgress size={28} />
          </Box>
        ) : (
          <TableContainer
            sx={{
              width: '100%',
              maxWidth: '100%',
              overflowX: 'auto',
              display: 'block',
            }}
          >
            <Table
              size="small"
              sx={{
                borderCollapse: 'collapse',
                width: 'max-content',
                minWidth: '100%',
                '& th, & td': {
                  border: CELL_BORDER,
                  px: 1,
                  py: 0.5,
                  fontSize: '0.8rem',
                  whiteSpace: 'nowrap',
                },
              }}
            >
              <TableHead>
                <TableRow>
                  <TableCell
                    colSpan={9}
                    align="center"
                    sx={{ fontWeight: 700, bgcolor: '#ffffff', color: '#000000' }}
                  >
                    {headerTitle}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ bgcolor: '#ffffff' }} />
                  <TableCell
                    colSpan={4}
                    align="center"
                    sx={{ bgcolor: YELLOW_BG, fontWeight: 700, color: '#000000' }}
                  >
                    System sales report
                  </TableCell>
                  <TableCell
                    colSpan={2}
                    align="center"
                    sx={{ bgcolor: YELLOW_BG, fontWeight: 700, color: '#000000' }}
                  >
                    Z report
                  </TableCell>
                  <TableCell
                    colSpan={2}
                    align="center"
                    sx={{ bgcolor: YELLOW_BG, fontWeight: 700, color: '#d32f2f' }}
                  >
                    Difference
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#ffffff' }}>
                    DATE
                  </TableCell>
                  <TableCell
                    align="left"
                    sx={{ fontWeight: 700, bgcolor: '#ffffff', whiteSpace: 'normal !important' }}
                  >
                    Retail system sales report
                  </TableCell>
                  <TableCell
                    align="left"
                    sx={{ fontWeight: 700, bgcolor: '#ffffff', whiteSpace: 'normal !important' }}
                  >
                    Wholesale system sales report
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#ffffff' }}>
                    Daily Sales
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, bgcolor: '#ffffff' }}>
                    Mtd Sales
                  </TableCell>
                  <TableCell
                    align="left"
                    sx={{ fontWeight: 700, bgcolor: '#ffffff', whiteSpace: 'normal !important' }}
                  >
                    Retail Z salesReport
                  </TableCell>
                  <TableCell
                    align="left"
                    sx={{ fontWeight: 700, bgcolor: '#ffffff', whiteSpace: 'normal !important' }}
                  >
                    Wholesale Z sales Report
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, color: '#d32f2f', bgcolor: '#ffffff' }}>
                    Retail D/t
                  </TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700, color: '#d32f2f', bgcolor: '#ffffff' }}>
                    Wholesale D/t
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 2, color: 'text.secondary' }}>
                      <Typography variant="body2" color="text.secondary">
                        No reconciliation records found for the selected date range and branch.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row, index) => {
                    const dailySales =
                      row.dailySales !== undefined
                        ? row.dailySales
                        : Number(row.retailSystemSales ?? 0) +
                          Number(row.wholesaleSystemSales ?? 0);
                    return (
                      <TableRow key={row.date || index}>
                        <TableCell align="right">{formatReportDate(row.date)}</TableCell>
                        <TableCell align="right">{formatAmount(row.retailSystemSales)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>
                          {formatAmount(row.wholesaleSystemSales)}
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>
                          {formatAmount(dailySales)}
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>
                          {formatAmount(row.mtdSales)}
                        </TableCell>
                        <TableCell align="right">{formatAmount(row.retailZReport)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>
                          {formatAmount(row.wholesaleZReport)}
                        </TableCell>
                        <TableCell align="right" sx={{ color: '#d32f2f', fontWeight: 600 }}>
                          {formatDifference(row.retailDifference)}
                        </TableCell>
                        <TableCell align="right" sx={{ color: '#d32f2f', fontWeight: 600 }}>
                          {formatDifference(row.wholesaleDifference)}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}

                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Total</TableCell>
                  <TableCell align="right" sx={{ bgcolor: YELLOW_BG, fontWeight: 700 }}>
                    {formatAmount(totals?.retailSystemSales)}
                  </TableCell>
                  <TableCell align="right" sx={{ bgcolor: YELLOW_BG, fontWeight: 700 }}>
                    {formatAmount(totals?.wholesaleSystemSales)}
                  </TableCell>
                  <TableCell sx={{ bgcolor: YELLOW_BG }} />
                  <TableCell align="right" sx={{ bgcolor: YELLOW_BG, fontWeight: 700 }}>
                    {formatAmount(totals?.mtdSales)}
                  </TableCell>
                  <TableCell align="right" sx={{ bgcolor: YELLOW_BG, fontWeight: 700 }}>
                    {formatAmount(totals?.retailZReport)}
                  </TableCell>
                  <TableCell align="right" sx={{ bgcolor: YELLOW_BG, fontWeight: 700 }}>
                    {formatAmount(totals?.wholesaleZReport)}
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{ bgcolor: YELLOW_BG, fontWeight: 700, color: '#000000' }}
                  >
                    {formatDifference(totals?.retailDifference)}
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{ bgcolor: YELLOW_BG, fontWeight: 700, color: '#000000' }}
                  >
                    {formatDifference(totals?.wholesaleDifference)}
                  </TableCell>
                </TableRow>

                <TableRow>
                  <TableCell sx={{ height: 18 }} />
                  <TableCell colSpan={8} sx={{ bgcolor: YELLOW_BG, height: 18 }} />
                </TableRow>

                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>Contribution %</TableCell>
                  <TableCell align="right" sx={{ color: '#d32f2f', fontWeight: 600 }}>
                    {formatPercent(
                      contribution?.retailPercentRounded,
                      contribution?.retailPercent
                    )}
                  </TableCell>
                  <TableCell align="right" sx={{ color: '#d32f2f', fontWeight: 600 }}>
                    {formatPercent(
                      contribution?.wholesalePercentRounded,
                      contribution?.wholesalePercent
                    )}
                  </TableCell>
                  <TableCell />
                  <TableCell />
                  <TableCell />
                  <TableCell />
                  <TableCell sx={{ border: 'none !important' }} />
                  <TableCell sx={{ border: 'none !important' }} />
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>
    </Box>
  );
}
