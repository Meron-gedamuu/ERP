import { useContext, useMemo, useState } from 'react';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { useQuery } from '@tanstack/react-query';
import dayjs, { Dayjs } from 'dayjs';
import utc from 'dayjs/plugin/utc';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import axios from '../../../api/axios';
import BASE_URL from '../../../api/apiConfig';
import getUsers from '../../../api/User/getUsersForLogin';
import getActiveDocumentDefinitions from '../../../api/common/getActiveDocumentDefinitions';
import { BranchContext } from '../../../components/context/branchContext';
import {
  getActionChipColor,
  LegacyHistoryFallback,
} from '../../../components/common/changeHistory/ChangeHistoryPrimitives';
import OrganizationHistoryViewer from '../../../components/common/changeHistory/OrganizationHistoryViewer';
import PersonHistoryViewer from '../../../components/common/changeHistory/PersonHistoryViewer';
import ArticleHistoryViewer from '../../../components/common/changeHistory/ArticleHistoryViewer';
import VoucherHistoryViewer from '../../../components/common/changeHistory/VoucherHistoryViewer';
import {
  UnifiedArticlePayload,
  UnifiedOrganizationPayload,
  UnifiedPersonPayload,
} from '../../../api/common/getChangeHistory';
import { UnifiedVoucherPayload } from '../../../api/document/getVoucherHistory';
import { DrawerHeader } from '../../root';

dayjs.extend(utc);

export interface HistoryReportFilters {
  entityType: string[];
  entityCode: string;
  action: string[];
  userCode: string[];
  branch: string[];
  voucherDefinition: string;
  gslType: string;
  startDate: Dayjs | null;
  endDate: Dayjs | null;
  search: string;
  includeRows: boolean;
  includeDetails: boolean;
  limit: number;
}

export interface HistoryReportEntityTypeCount {
  entityType: string;
  count: number;
}

export interface HistoryReportActionCount {
  action: string;
  count: number;
}

export interface HistoryReportBranchCount {
  branch: string | null;
  branchName: string;
  count: number;
}

export interface HistoryReportUserCount {
  userCode: string | null;
  userName: string;
  count: number;
}

export interface HistoryReportDailyTrendPoint {
  date: string;
  count: number;
}

export interface HistoryReportSummary {
  totalChanges: number;
  uniqueEntities: number;
  uniqueUsers: number;
  returnedRows: number;
  truncated: boolean;
  byEntityType: HistoryReportEntityTypeCount[];
  byAction: HistoryReportActionCount[];
  byBranch: HistoryReportBranchCount[];
  byUser: HistoryReportUserCount[];
  dailyTrend: HistoryReportDailyTrendPoint[];
}

export interface HistoryReportRow {
  id: string | number;
  timestamp: string;
  entityType: string;
  entityCode: string;
  action: string;
  schemaVersion: string | null;
  userCode: string | null;
  userName: string;
  branch: string | null;
  branchName: string;
  summary: string;
  changedSections: string[];
  data?: Record<string, unknown>;
  changes?: Record<string, unknown>;
}

export interface HistoryReportData {
  generatedAt: string;
  filters: Record<string, unknown>;
  summary: HistoryReportSummary;
  rows: HistoryReportRow[];
}

export interface HistoryReportApiResponse {
  success: boolean;
  data: HistoryReportData;
}

const ENTITY_TYPE_OPTIONS = ['VOUCHER', 'ARTICLE', 'ORGANIZATION', 'PERSON'];
const ACTION_OPTIONS = [
  'CREATE',
  'CREATE_USER',
  'UPDATE',
  'PRICE_UPDATE',
  'STATUS_CHANGE',
  'BULK_UPDATE',
  'UPDATE_DIMENSION',
  'VOID',
  'DELETE',
];
const GSL_TYPE_OPTIONS = [
  { code: '1', label: 'Item (1)' },
  { code: '2', label: 'Product (2)' },
  { code: '5', label: 'Fixed Asset (5)' },
  { code: '6', label: 'Customer (6)' },
  { code: '7', label: 'Supplier (7)' },
  { code: '36', label: 'Vehicle (36)' },
];
const CHART_COLORS = ['#1976d2', '#2e7d32', '#ed6c02', '#9c27b0', '#0288d1', '#d32f2f'];

const DEFAULT_FILTERS: HistoryReportFilters = {
  entityType: [],
  entityCode: '',
  action: [],
  userCode: [],
  branch: [],
  voucherDefinition: '',
  gslType: '',
  startDate: null,
  endDate: null,
  search: '',
  includeRows: true,
  includeDetails: true,
  limit: 1000,
};

function buildReportQueryParams(
  filters: HistoryReportFilters,
  overrides?: { format?: 'csv'; limit?: number }
): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.entityType.length > 0) params.set('entityType', filters.entityType.join(','));
  if (filters.entityCode.trim()) params.set('entityCode', filters.entityCode.trim());
  if (filters.action.length > 0) params.set('action', filters.action.join(','));
  if (filters.userCode.length > 0) params.set('userCode', filters.userCode.join(','));
  if (filters.branch.length > 0) params.set('branch', filters.branch.join(','));
  if (filters.voucherDefinition) params.set('voucherDefinition', filters.voucherDefinition);
  if (filters.gslType) params.set('gslType', filters.gslType);
  if (filters.startDate?.isValid()) {
    params.set('startDate', filters.startDate.format('YYYY-MM-DD'));
  }
  if (filters.endDate?.isValid()) {
    params.set('endDate', filters.endDate.format('YYYY-MM-DD'));
  }
  if (filters.search.trim()) params.set('search', filters.search.trim());

  const clampedLimit = Math.min(5000, Math.max(1, Number(overrides?.limit ?? filters.limit) || 1000));
  params.set('limit', String(clampedLimit));

  if (overrides?.format === 'csv') {
    params.set('format', 'csv');
  } else {
    params.set('includeRows', String(filters.includeRows));
    params.set('includeDetails', String(filters.includeDetails));
  }
  return params;
}

function formatDateTime(ts?: string): string {
  if (!ts) return '—';
  const parsed = dayjs.utc(ts);
  return parsed.isValid() ? parsed.format('ddd DD MMM YYYY HH:mm:ss') : ts;
}

function renderRowDetailsContent(row: HistoryReportRow) {
  const category = String(
    (row.changes as Record<string, unknown> | undefined)?.category ?? row.entityType ?? ''
  ).toUpperCase();
  const payload =
    row.data ??
    ((row.changes as Record<string, unknown> | undefined)?.data as Record<string, unknown> | undefined);
  const rawChanges = row.changes;

  if (category === 'VOUCHER') {
    return (
      <VoucherHistoryViewer
        data={payload as unknown as UnifiedVoucherPayload}
        changes={rawChanges as Record<string, any>}
        summary={row.summary}
      />
    );
  }

  if (payload && row.schemaVersion === '2.0') {
    switch (category) {
      case 'ORGANIZATION':
        return <OrganizationHistoryViewer data={payload as unknown as UnifiedOrganizationPayload} />;
      case 'PERSON':
        return <PersonHistoryViewer data={payload as unknown as UnifiedPersonPayload} />;
      case 'ARTICLE':
        return <ArticleHistoryViewer data={payload as unknown as UnifiedArticlePayload} />;
      default:
        break;
    }
  }

  return (
    <LegacyHistoryFallback
      summary={row.summary}
      changes={rawChanges as Record<string, any>}
      data={payload as Record<string, any>}
    />
  );
}

export default function ChangeHistoryReport() {
  const { userDetail } = useContext(BranchContext);
  const [draftFilters, setDraftFilters] = useState<HistoryReportFilters>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<HistoryReportFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [selectedRow, setSelectedRow] = useState<HistoryReportRow | null>(null);
  const [csvDownloading, setCsvDownloading] = useState(false);
  const [csvError, setCsvError] = useState<string | null>(null);

  const branchOptions = useMemo(() => {
    const units = userDetail?.organizationunitdefinition;
    if (!Array.isArray(units)) return [];
    return units.map((u: any) => ({
      code: String(u?.code || ''),
      label: String(u?.description || u?.name || u?.code || ''),
    }));
  }, [userDetail]);

  const { data: usersData } = useQuery({
    queryKey: ['audit-report-users'],
    queryFn: getUsers,
    staleTime: 5 * 60 * 1000,
  });

  const userOptions = useMemo(() => {
    if (!Array.isArray(usersData)) return [];
    return usersData.map((u: any) => ({
      code: String(u?.usercode || u?.code || ''),
      label: String(u?.username || u?.user_name || u?.name || u?.usercode || ''),
    }));
  }, [usersData]);

  const { data: voucherDefsData } = useQuery({
    queryKey: ['audit-report-voucher-defs'],
    queryFn: getActiveDocumentDefinitions,
    staleTime: 5 * 60 * 1000,
  });

  const voucherDefOptions = useMemo(() => {
    if (!Array.isArray(voucherDefsData)) return [];
    const list: Array<{ code: string; label: string }> = [];
    voucherDefsData.forEach((group: any) => {
      if (Array.isArray(group?.voucherDefinitions)) {
        group.voucherDefinitions.forEach((vd: any) => {
          list.push({
            code: String(vd?.code ?? ''),
            label: `${vd?.name || vd?.code} (${vd?.code})`,
          });
        });
      }
    });
    return list;
  }, [voucherDefsData]);

  const {
    data: reportData,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery<HistoryReportData>({
    queryKey: [
      'history-report',
      appliedFilters.entityType,
      appliedFilters.entityCode,
      appliedFilters.action,
      appliedFilters.userCode,
      appliedFilters.branch,
      appliedFilters.voucherDefinition,
      appliedFilters.gslType,
      appliedFilters.startDate?.format('YYYY-MM-DD') ?? null,
      appliedFilters.endDate?.format('YYYY-MM-DD') ?? null,
      appliedFilters.search,
      appliedFilters.includeRows,
      appliedFilters.includeDetails,
      appliedFilters.limit,
    ],
    queryFn: async () => {
      const params = buildReportQueryParams(appliedFilters);
      const response = await axios.get<HistoryReportApiResponse>(
        `${BASE_URL}history/report?${params.toString()}`,
        { withCredentials: true }
      );
      return response.data.data;
    },
  });

  const handleRun = () => {
    setPage(0);
    setCsvError(null);
    const same = JSON.stringify(draftFilters) === JSON.stringify(appliedFilters);
    if (same) {
      refetch();
    } else {
      setAppliedFilters({ ...draftFilters });
    }
  };

  const handleReset = () => {
    setPage(0);
    setCsvError(null);
    setDraftFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
  };

  const handleExportCsv = async () => {
    setCsvDownloading(true);
    setCsvError(null);
    try {
      const params = buildReportQueryParams(appliedFilters, {
        format: 'csv',
        limit: 5000,
      });
      const response = await axios.get(`${BASE_URL}history/report?${params.toString()}`, {
        responseType: 'blob',
        withCredentials: true,
      });
      const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `change-history-report-${dayjs().format('YYYY-MM-DD')}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setCsvError(err?.response?.data?.message || err?.message || 'Failed to download CSV export.');
    } finally {
      setCsvDownloading(false);
    }
  };

  const summary = reportData?.summary;
  const rows = Array.isArray(reportData?.rows) ? reportData.rows : [];
  const paginatedRows = rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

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
      {/* Filters */}
      <Paper sx={{ p: 1.5, mb: 1.5, width: '100%', boxSizing: 'border-box' }}>
        <Grid container spacing={1.25} alignItems="center">
          <Grid item xs={12} sm={6} md={3}>
            <Autocomplete
              multiple
              size="small"
              options={ENTITY_TYPE_OPTIONS}
              value={draftFilters.entityType}
              onChange={(_, val) => setDraftFilters((p) => ({ ...p, entityType: val }))}
              renderInput={(params) => <TextField {...params} label="Entity Type" />}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              size="small"
              fullWidth
              label="Entity Code"
              placeholder="Comma-separated codes"
              value={draftFilters.entityCode}
              onChange={(e) => setDraftFilters((p) => ({ ...p, entityCode: e.target.value }))}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Autocomplete
              multiple
              size="small"
              options={ACTION_OPTIONS}
              value={draftFilters.action}
              onChange={(_, val) => setDraftFilters((p) => ({ ...p, action: val }))}
              renderInput={(params) => <TextField {...params} label="Action" />}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Autocomplete
              multiple
              size="small"
              options={userOptions}
              value={userOptions.filter((u) => draftFilters.userCode.includes(u.code))}
              onChange={(_, val) =>
                setDraftFilters((p) => ({ ...p, userCode: val.map((v) => v.code) }))
              }
              getOptionLabel={(opt) => opt.label}
              isOptionEqualToValue={(opt, val) => opt.code === val.code}
              renderInput={(params) => <TextField {...params} label="User" />}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Autocomplete
              multiple
              size="small"
              options={branchOptions}
              value={branchOptions.filter((b) => draftFilters.branch.includes(b.code))}
              onChange={(_, val) =>
                setDraftFilters((p) => ({ ...p, branch: val.map((v) => v.code) }))
              }
              getOptionLabel={(opt) => opt.label}
              isOptionEqualToValue={(opt, val) => opt.code === val.code}
              renderInput={(params) => <TextField {...params} label="Branch" />}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Autocomplete
              size="small"
              options={voucherDefOptions}
              value={
                voucherDefOptions.find((v) => v.code === draftFilters.voucherDefinition) || null
              }
              onChange={(_, val) =>
                setDraftFilters((p) => ({ ...p, voucherDefinition: val?.code || '' }))
              }
              getOptionLabel={(opt) => opt.label}
              isOptionEqualToValue={(opt, val) => opt.code === val.code}
              renderInput={(params) => <TextField {...params} label="Voucher Definition" />}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <FormControl size="small" fullWidth>
              <InputLabel>GSL Type</InputLabel>
              <Select
                label="GSL Type"
                value={draftFilters.gslType}
                onChange={(e) => setDraftFilters((p) => ({ ...p, gslType: e.target.value }))}
              >
                <MenuItem value="">All</MenuItem>
                {GSL_TYPE_OPTIONS.map((g) => (
                  <MenuItem key={g.code} value={g.code}>
                    {g.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <DatePicker
              label="Start Date"
              value={draftFilters.startDate}
              onChange={(val) => setDraftFilters((p) => ({ ...p, startDate: val }))}
              slotProps={{ textField: { size: 'small', fullWidth: true } }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <DatePicker
              label="End Date"
              value={draftFilters.endDate}
              onChange={(val) => setDraftFilters((p) => ({ ...p, endDate: val }))}
              slotProps={{ textField: { size: 'small', fullWidth: true } }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <TextField
              size="small"
              fullWidth
              label="Search"
              placeholder="Summary, entity, user..."
              value={draftFilters.search}
              onChange={(e) => setDraftFilters((p) => ({ ...p, search: e.target.value }))}
            />
          </Grid>
          <Grid item xs={6} sm={3} md={2}>
            <TextField
              size="small"
              fullWidth
              type="number"
              label="Limit (1-5000)"
              inputProps={{ min: 1, max: 5000 }}
              value={draftFilters.limit}
              onChange={(e) =>
                setDraftFilters((p) => ({
                  ...p,
                  limit: Math.min(5000, Math.max(1, Number(e.target.value) || 1000)),
                }))
              }
            />
          </Grid>
          <Grid item xs={12} sm={9} md={7}>
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
              justifyContent="flex-end"
              flexWrap="wrap"
            >
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={draftFilters.includeDetails}
                    onChange={(e) =>
                      setDraftFilters((p) => ({ ...p, includeDetails: e.target.checked }))
                    }
                  />
                }
                label={<Typography variant="caption">Include Details</Typography>}
              />
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={!draftFilters.includeRows}
                    onChange={(e) =>
                      setDraftFilters((p) => ({ ...p, includeRows: !e.target.checked }))
                    }
                  />
                }
                label={<Typography variant="caption">KPIs & Charts Only</Typography>}
              />
              <Button
                size="small"
                variant="outlined"
                startIcon={<RestartAltIcon />}
                onClick={handleReset}
                disabled={isFetching}
              >
                Reset
              </Button>
              <Button
                size="small"
                variant="contained"
                startIcon={<PlayArrowIcon />}
                onClick={handleRun}
                disabled={isFetching}
              >
                {isFetching ? 'Running...' : 'Run'}
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="success"
                startIcon={<DownloadIcon />}
                onClick={handleExportCsv}
                disabled={csvDownloading || isFetching}
              >
                {csvDownloading ? 'Exporting...' : 'Export CSV'}
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Errors & Truncation Notice */}
      {isError && (
        <Alert severity="error" sx={{ mb: 1.5 }}>
          {(error as Error)?.message || 'Failed to load change history report.'}
        </Alert>
      )}
      {csvError && (
        <Alert severity="error" sx={{ mb: 1.5 }} onClose={() => setCsvError(null)}>
          {csvError}
        </Alert>
      )}
      {summary?.truncated && (
        <Alert severity="warning" sx={{ mb: 1.5 }}>
          Showing {summary.returnedRows.toLocaleString()} returned rows out of{' '}
          {summary.totalChanges.toLocaleString()} total matching change events. Refine filters,
          increase the limit (max 5,000), or export CSV to retrieve more records.
        </Alert>
      )}

      {isFetching && !reportData ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress size={32} />
        </Box>
      ) : (
        <>
          {/* KPI Cards */}
          <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
            {[
              { label: 'Total Changes', value: summary?.totalChanges ?? 0, color: 'primary.main' },
              {
                label: 'Unique Entities',
                value: summary?.uniqueEntities ?? 0,
                color: 'success.main',
              },
              { label: 'Unique Users', value: summary?.uniqueUsers ?? 0, color: 'warning.main' },
              { label: 'Returned Rows', value: summary?.returnedRows ?? 0, color: 'info.main' },
            ].map((kpi) => (
              <Grid item xs={6} sm={3} key={kpi.label}>
                <Card elevation={1}>
                  <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      {kpi.label}
                    </Typography>
                    <Typography variant="h5" fontWeight={700} color={kpi.color}>
                      {kpi.value.toLocaleString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Charts */}
          <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
            <Grid item xs={12} md={4} sx={{ minWidth: 0 }}>
              <Paper sx={{ p: 1.5, height: 270, minWidth: 0 }}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                  Changes by Entity Type
                </Typography>
                {summary?.byEntityType?.length ? (
                  <ResponsiveContainer width="100%" height={215}>
                    <PieChart>
                      <Pie
                        data={summary.byEntityType.map((item) => ({ ...item }))}
                        dataKey="count"
                        nameKey="entityType"
                        cx="50%"
                        cy="50%"
                        outerRadius={72}
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {summary.byEntityType.map((entry, idx) => (
                          <Cell
                            key={entry.entityType}
                            fill={CHART_COLORS[idx % CHART_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <RechartsTooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <Typography variant="caption" color="text.secondary">
                    No entity type data.
                  </Typography>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12} md={4} sx={{ minWidth: 0 }}>
              <Paper sx={{ p: 1.5, height: 270, minWidth: 0 }}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                  Changes by Action
                </Typography>
                {summary?.byAction?.length ? (
                  <ResponsiveContainer width="100%" height={215}>
                    <BarChart data={summary.byAction}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="action" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <RechartsTooltip />
                      <Bar dataKey="count" fill="#1976d2" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <Typography variant="caption" color="text.secondary">
                    No action data.
                  </Typography>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12} md={4} sx={{ minWidth: 0 }}>
              <Paper sx={{ p: 1.5, height: 270, minWidth: 0 }}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                  Changes by Branch
                </Typography>
                {summary?.byBranch?.length ? (
                  <ResponsiveContainer width="100%" height={215}>
                    <BarChart data={summary.byBranch}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="branchName" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <RechartsTooltip />
                      <Bar dataKey="count" fill="#2e7d32" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <Typography variant="caption" color="text.secondary">
                    No branch data.
                  </Typography>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12} md={6} sx={{ minWidth: 0 }}>
              <Paper sx={{ p: 1.5, height: 270, minWidth: 0 }}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                  Changes by User
                </Typography>
                {summary?.byUser?.length ? (
                  <ResponsiveContainer width="100%" height={215}>
                    <BarChart data={summary.byUser}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="userName" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <RechartsTooltip />
                      <Bar dataKey="count" fill="#ed6c02" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <Typography variant="caption" color="text.secondary">
                    No user data.
                  </Typography>
                )}
              </Paper>
            </Grid>

            <Grid item xs={12} md={6} sx={{ minWidth: 0 }}>
              <Paper sx={{ p: 1.5, height: 270, minWidth: 0 }}>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                  Daily Trend
                </Typography>
                {summary?.dailyTrend?.length ? (
                  <ResponsiveContainer width="100%" height={215}>
                    <LineChart data={summary.dailyTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <RechartsTooltip />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="#9c27b0"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <Typography variant="caption" color="text.secondary">
                    No daily trend data.
                  </Typography>
                )}
              </Paper>
            </Grid>
          </Grid>

          {/* Data Table */}
          {appliedFilters.includeRows && (
            <Paper
              sx={{
                width: '100%',
                maxWidth: '100%',
                boxSizing: 'border-box',
                overflow: 'hidden',
              }}
            >
              <TableContainer
                sx={{
                  width: '100%',
                  maxWidth: '100%',
                  overflowX: 'auto',
                  display: 'block',
                }}
              >
                <Table size="small" sx={{ width: 'max-content', minWidth: '100%' }}>
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Timestamp</TableCell>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                        Entity Type
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                        Entity Code
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Action</TableCell>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Schema</TableCell>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>User</TableCell>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>Branch</TableCell>
                      <TableCell sx={{ fontWeight: 700, minWidth: 240 }}>Summary</TableCell>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                        Changed Sections
                      </TableCell>
                      {appliedFilters.includeDetails && (
                        <TableCell align="center" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                          Details
                        </TableCell>
                      )}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedRows.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={appliedFilters.includeDetails ? 10 : 9}
                          align="center"
                          sx={{ py: 4 }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            No change history records found for the selected filters.
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedRows.map((row) => (
                        <TableRow
                          key={String(row.id)}
                          hover
                          sx={{ cursor: appliedFilters.includeDetails ? 'pointer' : 'default' }}
                          onDoubleClick={() => {
                            if (appliedFilters.includeDetails) setSelectedRow(row);
                          }}
                        >
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>
                            {formatDateTime(row.timestamp)}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.entityType}</TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                            {row.entityCode}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>
                            <Chip
                              label={row.action || 'UPDATE'}
                              size="small"
                              color={getActionChipColor(row.action)}
                              sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
                            />
                          </TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>
                            {row.schemaVersion || '—'}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>
                            {row.userName || row.userCode || 'System'}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>
                            {row.branchName || row.branch || '—'}
                          </TableCell>
                          <TableCell sx={{ maxWidth: 360 }}>
                            <Typography variant="caption" sx={{ wordBreak: 'break-word' }}>
                              {row.summary || '—'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                              {row.changedSections?.length ? (
                                row.changedSections.map((sec) => (
                                  <Chip
                                    key={sec}
                                    label={sec}
                                    size="small"
                                    variant="outlined"
                                    sx={{ height: 20, fontSize: '0.68rem' }}
                                  />
                                ))
                              ) : (
                                <Typography variant="caption" color="text.secondary">
                                  —
                                </Typography>
                              )}
                            </Stack>
                          </TableCell>
                          {appliedFilters.includeDetails && (
                            <TableCell
                              align="center"
                              onClick={(e) => e.stopPropagation()}
                              onDoubleClick={(e) => e.stopPropagation()}
                            >
                              <Tooltip title="View Change Details">
                                <IconButton size="small" onClick={() => setSelectedRow(row)}>
                                  <VisibilityOutlinedIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          )}
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                component="div"
                count={rows.length}
                page={page}
                onPageChange={(_, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setPage(0);
                }}
                rowsPerPageOptions={[10, 25, 50, 100]}
              />
            </Paper>
          )}
        </>
      )}

      {/* Detailed View Drawer */}
      <Drawer anchor="right" open={Boolean(selectedRow)} onClose={() => setSelectedRow(null)}>
        <DrawerHeader />
        <Box sx={{ width: { xs: '100vw', sm: 480 }, p: 2 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>
                Change Detail
              </Typography>
              {selectedRow && (
                <Typography variant="caption" color="text.secondary">
                  {formatDateTime(selectedRow.timestamp)}
                </Typography>
              )}
            </Box>
            <IconButton size="small" onClick={() => setSelectedRow(null)}>
              <CloseIcon fontSize="small" color="error" />
            </IconButton>
          </Stack>
          <Divider sx={{ mb: 1.5 }} />
          {selectedRow && (
            <Stack spacing={1}>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Chip
                  label={selectedRow.action || 'UPDATE'}
                  size="small"
                  color={getActionChipColor(selectedRow.action)}
                />
                <Typography variant="caption" color="text.secondary">
                  {selectedRow.userName || 'System'}
                </Typography>
              </Stack>
              {selectedRow.summary && (
                <Typography variant="body2" fontWeight={600}>
                  {selectedRow.summary}
                </Typography>
              )}
              {renderRowDetailsContent(selectedRow)}
            </Stack>
          )}
        </Box>
      </Drawer>
    </Box>
  );
}
