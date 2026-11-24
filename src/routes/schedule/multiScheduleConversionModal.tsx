import { useState, useMemo, useContext, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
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
  Autocomplete,
  Tooltip,
  Alert,
} from '@mui/material';
import {
  Close,
  PublishedWithChanges,
  Inventory2Outlined,
  ShuffleOutlined,
  DeleteOutline,
  CalculateOutlined,
  PlaylistAddCheckOutlined,
} from '@mui/icons-material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import getItems from '../../api/Warehouse/item/getItems';
import getScheduleProductConversion from '../../api/schedule/calculateScheduleProductConversion';
import substituteScheduleProductConversion, {
  ScheduleSubstituteData,
} from '../../api/schedule/substituteScheduleProductConversion';
import { BranchContext } from '../../components/context/branchContext';

const cleanDescription = (text?: string): string => {
  if (!text) return '';
  return String(text)
    .replace(/\s*\(\s*(?:LUKP|LKUP|LUK)\w*\s*\)/gi, '')
    .trim();
};

export interface MultiConversionRow {
  id: string;
  schedule: any;
  scheduleCode?: string;
  customer: string;
  customerName: string;
  site: string;
  sourceArticleCode: string;
  sourceArticleName: string;
  totalQty: number;
  producedQty: number;
  availableQty: number;
  sourceQty: string;
  targetQty: string;
  calculationMode: 'source' | 'target';
  targetArticle: any | null;
  targetInputValue: string;
}

export interface RowCalculationResult {
  sourceQtyConsumed: number;
  conversionRatio: number;
  targetQtyGenerated: number;
  remainingSourceBalance: number;
  schedulesImpacted: any[];
  canConvert: boolean;
  isValid: boolean;
  isCalculating: boolean;
  errorMessage?: string;
}

export interface MultiScheduleConversionModalProps {
  open: boolean;
  onClose: () => void;
  schedules: any[];
  excludeScheduleCode?: boolean;
  onSuccess?: () => void;
}

interface MultiConversionRowItemProps {
  row: MultiConversionRow;
  index: number;
  excludeScheduleCode: boolean;
  systemArticles: any[];
  isLoadingSystemArticles: boolean;
  onTargetArticleChange: (rowId: string, article: any) => void;
  onTargetInputChange: (rowId: string, inputVal: string) => void;
  onSourceQuantityChange: (rowId: string, qty: string) => void;
  onTargetQuantityChange: (rowId: string, qty: string) => void;
  onSyncQuantities: (rowId: string, sourceQty: string, targetQty: string) => void;
  onRemoveRow: (rowId: string) => void;
  onCalculationChange: (rowId: string, result: RowCalculationResult | null) => void;
}

function MultiConversionRowItem({
  row,
  index,
  excludeScheduleCode,
  systemArticles,
  isLoadingSystemArticles,
  onTargetArticleChange,
  onTargetInputChange,
  onSourceQuantityChange,
  onTargetQuantityChange,
  onSyncQuantities,
  onRemoveRow,
  onCalculationChange,
}: MultiConversionRowItemProps) {
  const targetArticleCode =
    row.targetArticle?.ArticleCode ||
    row.targetArticle?.code ||
    row.targetArticle?.productCode ||
    row.targetArticle?.articleCode ||
    '';

  const numSourceQty = Math.max(0, Number(row.sourceQty) || 0);
  const numTargetQty = Math.max(0, Number(row.targetQty) || 0);

  const isSourceExceeded = numSourceQty > row.availableQty;
  const isSourceInvalid = isNaN(numSourceQty) || numSourceQty <= 0 || isSourceExceeded;
  const isTargetInvalid = isNaN(numTargetQty) || numTargetQty <= 0;

  const isTargetSameAsSource =
    Boolean(targetArticleCode) &&
    targetArticleCode.trim().toLowerCase() === row.sourceArticleCode.trim().toLowerCase();

  // Query is enabled when target is selected and active mode has a positive valid quantity
  const isQueryEnabled = Boolean(
    row.sourceArticleCode &&
    targetArticleCode &&
    !isTargetSameAsSource &&
    (row.calculationMode === 'source' ? numSourceQty > 0 : numTargetQty > 0)
  );

  // Live calculation query for this specific row (source-driven or target-driven)
  const {
    data: calculationResponse,
    isLoading: isCalculating,
    isSuccess: isCalculationSuccess,
    isError: isCalculationError,
    error: calculationError,
  } = useQuery({
    queryKey: [
      'calculate_schedule_conversion_row',
      row.id,
      row.sourceArticleCode,
      targetArticleCode,
      row.calculationMode,
      row.calculationMode === 'source' ? numSourceQty : numTargetQty,
      excludeScheduleCode ? '' : (row.scheduleCode || ''),
      row.site || '',
      row.customer || '',
    ],
    queryFn: () =>
      getScheduleProductConversion({
        sourceArticle: row.sourceArticleCode,
        targetArticle: targetArticleCode,
        sourceQty: row.calculationMode === 'source' ? numSourceQty : undefined,
        targetQty: row.calculationMode === 'target' ? numTargetQty : undefined,
        site: row.site || undefined,
        customer: row.customer || undefined,
        scheduleCode: excludeScheduleCode ? undefined : (row.scheduleCode || undefined),
      }),
    enabled: isQueryEnabled,
  });

  // Extract calculation response data
  const calcData = useMemo(() => {
    if (!calculationResponse) return null;
    if (
      calculationResponse?.data &&
      typeof calculationResponse.data === 'object' &&
      !Array.isArray(calculationResponse.data)
    ) {
      return calculationResponse.data;
    }
    if (
      calculationResponse?.result &&
      typeof calculationResponse.result === 'object' &&
      !Array.isArray(calculationResponse.result)
    ) {
      return calculationResponse.result;
    }
    return calculationResponse;
  }, [calculationResponse]);

  const conversionRatio =
    Number(
      calcData?.ratio ??
      calcData?.conversionRatio ??
      calcData?.conversionFactor ??
      calcData?.factor ??
      1
    ) || 1;

  // Actual quantities from calculation API (source-driven or target-driven)
  const sourceQtyConsumed =
    calcData?.sourceQtyConsumed != null
      ? Number(calcData.sourceQtyConsumed)
      : calcData?.sourceQty != null
        ? Number(calcData.sourceQty)
        : calcData?.deductedQty != null
          ? Number(calcData.deductedQty)
          : (row.calculationMode === 'target' && conversionRatio > 0
              ? numTargetQty / conversionRatio
              : numSourceQty);

  const targetQtyGenerated =
    calcData?.targetQtyGenerated != null
      ? Number(calcData.targetQtyGenerated)
      : calcData?.targetQty != null
        ? Number(calcData.targetQty)
        : calcData?.convertedQty != null
          ? Number(calcData.convertedQty)
          : (row.calculationMode === 'source' && numSourceQty > 0
              ? numSourceQty * conversionRatio
              : numTargetQty);

  const effectiveAvailableQuantity =
    calcData?.effectiveAvailableQuantity != null
      ? Number(calcData.effectiveAvailableQuantity)
      : row.availableQty;

  const remainingSourceBalance =
    calcData?.remainingSourceBalance != null
      ? Number(calcData.remainingSourceBalance)
      : calcData?.remainingScheduledQty != null
        ? Number(calcData.remainingScheduledQty)
        : calcData?.remainingQty != null
          ? Number(calcData.remainingQty)
          : Math.max(0, effectiveAvailableQuantity - sourceQtyConsumed);

  const isCalculatedSourceExceeded = sourceQtyConsumed > row.availableQty;

  // Sync calculated quantities back to row state when calculations succeed
  useEffect(() => {
    if (!isQueryEnabled || isCalculating || !isCalculationSuccess || !calcData) return;

    if (row.calculationMode === 'source' && targetQtyGenerated != null) {
      const formattedTarget = Number(targetQtyGenerated).toFixed(2);
      if (row.targetQty !== formattedTarget) {
        onSyncQuantities(row.id, row.sourceQty, formattedTarget);
      }
    } else if (row.calculationMode === 'target' && sourceQtyConsumed != null) {
      const formattedSource = Number(sourceQtyConsumed).toFixed(2);
      if (row.sourceQty !== formattedSource) {
        onSyncQuantities(row.id, formattedSource, row.targetQty);
      }
    }
  }, [
    row.id,
    row.calculationMode,
    isQueryEnabled,
    isCalculating,
    isCalculationSuccess,
    calcData,
    targetQtyGenerated,
    sourceQtyConsumed,
    row.sourceQty,
    row.targetQty,
    onSyncQuantities,
  ]);

  const schedulesImpacted = useMemo(() => {
    const list =
      calcData?.schedulesImpacted ||
      calcData?.impactedSchedules ||
      calcData?.schedules ||
      calcData?.affectedSchedules ||
      calcData?.details ||
      calcData?.items ||
      (Array.isArray(calculationResponse) ? calculationResponse : null);
    return Array.isArray(list) ? list : [];
  }, [calcData, calculationResponse]);

  const canConvert =
    calcData?.canConvert !== false &&
    calcData?.success !== false &&
    !isCalculatedSourceExceeded &&
    sourceQtyConsumed > 0;

  const calculationErrorMessage =
    (calculationError as any)?.message ||
    (isCalculatedSourceExceeded
      ? `Required source quantity (${sourceQtyConsumed.toFixed(2)} m³) exceeds maximum available (${row.availableQty} m³).`
      : null) ||
    (calcData?.success === false ? calcData?.message : null) ||
    (calcData?.canConvert === false
      ? calcData?.message || 'Conversion not supported for this product pair.'
      : null);

  // Send calculation result to parent for aggregation
  useEffect(() => {
    if (!isQueryEnabled || isCalculating || !isCalculationSuccess || !calcData) {
      onCalculationChange(row.id, null);
      return;
    }

    onCalculationChange(row.id, {
      sourceQtyConsumed,
      conversionRatio,
      targetQtyGenerated: targetQtyGenerated ?? 0,
      remainingSourceBalance,
      schedulesImpacted,
      canConvert,
      isValid: canConvert && !isCalculationError && Boolean(targetArticleCode) && !isCalculatedSourceExceeded,
      isCalculating,
      errorMessage: calculationErrorMessage,
    });
  }, [
    row.id,
    isQueryEnabled,
    isCalculationSuccess,
    calcData,
    sourceQtyConsumed,
    conversionRatio,
    targetQtyGenerated,
    remainingSourceBalance,
    schedulesImpacted,
    canConvert,
    isCalculationError,
    targetArticleCode,
    isCalculating,
    isCalculatedSourceExceeded,
    calculationErrorMessage,
    onCalculationChange,
  ]);

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        bgcolor: '#ffffff',
        borderRadius: 1.5,
        borderColor: isCalculationError || (calcData && !canConvert) ? '#fca5a5' : '#cbd5e1',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      }}
    >
      <Stack spacing={1.5}>
        {/* Row Header Bar */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{
            pb: 1,
            borderBottom: '1px dashed #e2e8f0',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
            <Chip
              size="small"
              label={`#${index + 1}`}
              color="primary"
              sx={{ fontWeight: 'bold', height: 22, minWidth: 28 }}
            />
            {row.scheduleCode && (
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                sx={{ fontFamily: 'monospace', color: 'primary.main' }}
              >
                Schedule #{row.scheduleCode}
              </Typography>
            )}
            <Typography variant="body2" fontWeight="600" color="text.primary">
              {row.customerName || row.customer || 'Customer'}
            </Typography>
            {row.site && (
              <Chip
                size="small"
                variant="outlined"
                label={`Site: ${row.site}`}
                sx={{ height: 20, fontSize: '0.72rem' }}
              />
            )}
          </Stack>

          {/* Remove Row Action */}
          <Tooltip title="Remove row from conversion">
            <IconButton
              size="small"
              color="error"
              onClick={() => onRemoveRow(row.id)}
              aria-label={`Remove row #${index + 1}`}
              sx={{
                border: '1px solid #fee2e2',
                bgcolor: '#fef2f2',
                '&:hover': { bgcolor: '#fee2e2' },
              }}
            >
              <DeleteOutline fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>

        {/* Source Item Context Badges */}
        <Box
          sx={{
            p: 1.25,
            bgcolor: '#f8fafc',
            borderRadius: 1,
            border: '1px solid #e2e8f0',
          }}
        >
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} sm={6} md={6}>
              <Stack direction="row" spacing={1} alignItems="center">
                <Inventory2Outlined fontSize="small" color="action" />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Source Product
                  </Typography>
                  <Typography variant="body2" fontWeight="600">
                    {row.sourceArticleCode}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {cleanDescription(row.sourceArticleName)}
                  </Typography>
                </Box>
              </Stack>
            </Grid>

            <Grid item xs={4} sm={2} md={2}>
              <Typography variant="caption" color="text.secondary">
                Total Qty
              </Typography>
              <Typography variant="body2" fontWeight="bold">
                {row.totalQty} m³
              </Typography>
            </Grid>

            <Grid item xs={4} sm={2} md={2}>
              <Typography variant="caption" color="text.secondary">
                Produced
              </Typography>
              <Typography variant="body2" fontWeight="bold" color="text.secondary">
                {row.producedQty} m³
              </Typography>
            </Grid>

            <Grid item xs={4} sm={2} md={2}>
              <Typography variant="caption" color="success.dark">
                Available to Convert
              </Typography>
              <Typography variant="body2" fontWeight="bold" color="success.main">
                {row.availableQty} m³
              </Typography>
            </Grid>
          </Grid>
        </Box>

        {/* Target Article Selection & Quantity Inputs (Source & Target) */}
        <Grid container spacing={2} alignItems="flex-start">
          {/* Target Article Autocomplete */}
          <Grid item xs={12} md={6}>
            <Stack spacing={0.5}>
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <ShuffleOutlined fontSize="small" color="primary" />
                <Typography variant="caption" fontWeight="bold" color="text.secondary">
                  Target Article Selection
                </Typography>
              </Stack>

              <Autocomplete
                options={systemArticles}
                getOptionLabel={(option: any) => {
                  if (!option) return '';
                  if (typeof option === 'string') {
                    return cleanDescription(option);
                  }
                  const code =
                    option?.ArticleCode || option?.code || option?.articleCode || '';
                  const name = cleanDescription(
                    option?.ArticleName || option?.name || option?.articleName || ''
                  );
                  if (code && name && name !== code) {
                    return `${code} - ${name}`;
                  }
                  return name || code || '';
                }}
                filterOptions={(options, state) => {
                  const input = state.inputValue.toLowerCase().trim();
                  if (!input) return options;
                  const tokens = input.split(/\s+/).filter(Boolean);
                  return options.filter((option: any) => {
                    const code = String(
                      option?.ArticleCode || option?.code || option?.articleCode || ''
                    ).toLowerCase();
                    const name = cleanDescription(
                      option?.ArticleName || option?.name || option?.articleName || ''
                    ).toLowerCase();
                    const matchCode = code.includes(input);
                    const matchName = name.includes(input);
                    const matchTokens = tokens.every(
                      (token) => code.includes(token) || name.includes(token)
                    );
                    return matchCode || matchName || matchTokens;
                  });
                }}
                renderOption={(props, option: any) => {
                  const code =
                    option?.ArticleCode || option?.code || option?.articleCode || '';
                  const name = cleanDescription(
                    option?.ArticleName || option?.name || option?.articleName || ''
                  );
                  return (
                    <Box component="li" {...props} key={props.key || code || option?.id || name}>
                      <Stack spacing={0.25} sx={{ width: '100%' }}>
                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                          {code ? (
                            <Typography variant="body2" fontWeight="600" color="primary.main">
                              {code}
                            </Typography>
                          ) : null}
                          {option?.Unit && (
                            <Typography variant="caption" color="text.secondary">
                              {option.Unit}
                            </Typography>
                          )}
                        </Stack>
                        <Typography variant="body2" color="text.primary">
                          {name}
                        </Typography>
                      </Stack>
                    </Box>
                  );
                }}
                value={row.targetArticle}
                inputValue={row.targetInputValue}
                onInputChange={(_, newInputValue) =>
                  onTargetInputChange(row.id, newInputValue)
                }
                onChange={(_, newValue) =>
                  onTargetArticleChange(row.id, newValue)
                }
                isOptionEqualToValue={(option, value) => {
                  if (!option || !value) return false;
                  const optCode =
                    option?.ArticleCode || option?.code || option?.productCode || option?.articleCode;
                  const valCode =
                    value?.ArticleCode || value?.code || value?.productCode || value?.articleCode;
                  return optCode === valCode;
                }}
                loading={isLoadingSystemArticles}
                noOptionsText={
                  isLoadingSystemArticles
                    ? 'Loading convertible products...'
                    : 'No convertible products available'
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    size="small"
                    label="Target Product / Article"
                    placeholder="Search by article name or code..."
                    required
                    error={Boolean(
                      isTargetSameAsSource ||
                      (!row.targetArticle && row.targetInputValue)
                    )}
                    helperText={
                      isTargetSameAsSource
                        ? 'Target cannot be the same as source product'
                        : undefined
                    }
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {isLoadingSystemArticles ? (
                            <CircularProgress color="inherit" size={16} />
                          ) : null}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
              />
            </Stack>
          </Grid>

          {/* Source Quantity Input */}
          <Grid item xs={12} sm={6} md={3}>
            <Stack spacing={0.5}>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Typography variant="caption" fontWeight="bold" color="text.secondary">
                  Source Qty (m³)
                </Typography>
                {row.calculationMode === 'source' && (
                  <Chip size="small" label="Driving" color="primary" sx={{ height: 16, fontSize: '0.62rem' }} />
                )}
              </Stack>
              <TextField
                size="small"
                label="Source Qty"
                type="number"
                fullWidth
                required
                value={row.sourceQty}
                onChange={(e) => onSourceQuantityChange(row.id, e.target.value)}
                error={isSourceInvalid || (row.calculationMode === 'target' && isCalculatedSourceExceeded)}
                helperText={
                  isSourceExceeded
                    ? `Exceeds max (${row.availableQty} m³)`
                    : row.calculationMode === 'target' && isCalculatedSourceExceeded
                    ? `Requires ${sourceQtyConsumed.toFixed(2)} m³ (max ${row.availableQty})`
                    : numSourceQty <= 0
                    ? 'Must be > 0'
                    : `Max available: ${row.availableQty} m³`
                }
                inputProps={{
                  min: 0.01,
                  max: row.availableQty,
                  step: 0.1,
                }}
                InputProps={{
                  endAdornment: (
                    <Button
                      size="small"
                      onClick={() => onSourceQuantityChange(row.id, String(row.availableQty))}
                      disabled={row.availableQty <= 0 || row.sourceQty === String(row.availableQty)}
                      sx={{ minWidth: 'auto', p: '2px 4px', fontSize: '0.68rem', textTransform: 'none', ml: 0.5 }}
                    >
                      Max
                    </Button>
                  ),
                }}
              />
            </Stack>
          </Grid>

          {/* Target Quantity Input */}
          <Grid item xs={12} sm={6} md={3}>
            <Stack spacing={0.5}>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Typography variant="caption" fontWeight="bold" color="text.secondary">
                  Target Qty (m³)
                </Typography>
                {row.calculationMode === 'target' && (
                  <Chip size="small" label="Driving" color="secondary" sx={{ height: 16, fontSize: '0.62rem' }} />
                )}
              </Stack>
              <TextField
                size="small"
                label="Target Qty"
                type="number"
                fullWidth
                required
                placeholder={row.calculationMode === 'source' && isCalculating ? 'Calculating...' : 'Target quantity'}
                value={row.targetQty}
                onChange={(e) => onTargetQuantityChange(row.id, e.target.value)}
                error={isTargetInvalid && row.calculationMode === 'target'}
                helperText={
                  row.calculationMode === 'target' && isTargetInvalid
                    ? 'Must be > 0'
                    : 'Can be lower or higher'
                }
                inputProps={{
                  min: 0.01,
                  step: 0.1,
                }}
              />
            </Stack>
          </Grid>
        </Grid>

        {/* Live Calculation Results for this row */}
        {isCalculating && (
          <Box
            sx={{
              p: 1.25,
              bgcolor: '#f8fafc',
              borderRadius: 1,
              border: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
            }}
          >
            <CircularProgress size={16} color="primary" />
            <Typography variant="caption" color="text.secondary">
              Calculating conversion ratio and remaining schedule balance...
            </Typography>
          </Box>
        )}

        {(isCalculationError || (calcData && !canConvert)) && isQueryEnabled && (
          <Alert severity="warning" sx={{ py: 0.5, fontSize: '0.8rem' }}>
            {calculationErrorMessage || 'Conversion calculation rejected for this product pair.'}
          </Alert>
        )}

        {!isCalculating && isCalculationSuccess && calcData && isQueryEnabled && (
          <Box
            sx={{
              p: 1.25,
              bgcolor: '#fafafa',
              borderRadius: 1,
              border: '1px solid #e2e8f0',
            }}
          >
            <Grid container spacing={1.5} alignItems="center">
              <Grid item xs={12} sm={4}>
                <Box
                  sx={{
                    p: 1,
                    bgcolor: '#fef2f2',
                    borderRadius: 1,
                    textAlign: 'center',
                    border: '1px solid #fee2e2',
                  }}
                >
                  <Typography variant="caption" color="error.dark" display="block">
                    Source Consumed
                  </Typography>
                  <Typography variant="subtitle2" fontWeight="bold" color="error.main">
                    {sourceQtyConsumed.toFixed(2)} m³
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Box
                  sx={{
                    p: 1,
                    bgcolor: '#f0fdf4',
                    borderRadius: 1,
                    textAlign: 'center',
                    border: '1px solid #dcfce7',
                  }}
                >
                  <Typography variant="caption" color="success.dark" display="block">
                    Target Generated
                  </Typography>
                  <Typography variant="subtitle2" fontWeight="bold" color="success.main">
                    {targetQtyGenerated != null ? Number(targetQtyGenerated).toFixed(2) : '—'} m³
                  </Typography>
                  {conversionRatio !== 1 && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ fontSize: '0.68rem', display: 'block' }}
                    >
                      Ratio: {conversionRatio}
                    </Typography>
                  )}
                </Box>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Box
                  sx={{
                    p: 1,
                    bgcolor: '#f8fafc',
                    borderRadius: 1,
                    textAlign: 'center',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <Typography variant="caption" color="text.secondary" display="block">
                    Remaining Balance
                  </Typography>
                  <Typography variant="subtitle2" fontWeight="bold" color="text.primary">
                    {remainingSourceBalance.toFixed(2)} m³
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Impacted Schedules table for this row */}
        {!isCalculating && isCalculationSuccess && calcData && isQueryEnabled && schedulesImpacted.length > 0 && (
          <Paper variant="outlined" sx={{ p: 1.5, bgcolor: '#ffffff', borderRadius: 1 }}>
            <Stack spacing={1}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <PlaylistAddCheckOutlined fontSize="small" color="primary" />
                <Typography variant="caption" fontWeight="bold" color="text.secondary">
                  schedulesImpacted
                </Typography>
                <Chip
                  size="small"
                  label={`${schedulesImpacted.length} schedule(s) impacted`}
                  color="primary"
                  variant="outlined"
                  sx={{ height: 18, fontSize: '0.68rem' }}
                />
              </Stack>
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1 }}>
                <Table size="small" aria-label="Impacted schedules table">
                  <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold', fontSize: '0.72rem', py: 0.5 }}>scheduleCode</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', fontSize: '0.72rem', py: 0.5 }}>salesVoucher</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', fontSize: '0.72rem', py: 0.5 }}>Article</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', fontSize: '0.72rem', py: 0.5 }} align="right">allocatedDeduction</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', fontSize: '0.72rem', py: 0.5 }} align="right">remainingScheduledQty</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', fontSize: '0.72rem', py: 0.5 }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {schedulesImpacted.map((item: any, idx: number) => {
                      const code = item?.scheduleCode || item?.code || item?.id || row.scheduleCode || '—';
                      const voucher = item?.salesVoucher || item?.voucher || item?.voucherCode || '—';
                      const artCode =
                        item?.articleCode ||
                        item?.productCode ||
                        item?.article ||
                        item?.sourceArticle ||
                        (idx === 0 ? row.sourceArticleCode : targetArticleCode);
                      const artName =
                        item?.articleName ||
                        item?.productName ||
                        item?.sourceArticleName ||
                        item?.name ||
                        item?.description ||
                        (idx === 0 ? row.sourceArticleName : row.targetArticle?.ArticleName || 'Target Product');
                      const allocatedDeductionVal =
                        item?.allocatedDeduction ??
                        item?.deduction ??
                        item?.adjustment ??
                        item?.sourceQtyConsumed ??
                        (idx === 0 ? sourceQtyConsumed : 0);
                      const remainingScheduledQtyVal =
                        item?.remainingScheduledQty ??
                        item?.remainingQty ??
                        item?.resultingQty ??
                        (idx === 0 ? remainingSourceBalance : targetQtyGenerated);
                      const status = item?.status || item?.scheduleStatus || 'impacted';

                      return (
                        <TableRow key={idx}>
                          <TableCell sx={{ fontSize: '0.72rem', py: 0.5, fontFamily: 'monospace' }}>{code}</TableCell>
                          <TableCell sx={{ fontSize: '0.72rem', py: 0.5 }}>{voucher}</TableCell>
                          <TableCell sx={{ fontSize: '0.72rem', py: 0.5 }}>
                            <Typography variant="caption" fontWeight="600" display="block">{artCode}</Typography>
                            <Typography variant="caption" color="text.secondary">{cleanDescription(artName)}</Typography>
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.72rem', py: 0.5 }} align="right">
                            {Number(allocatedDeductionVal).toFixed(2)} m³
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.72rem', py: 0.5 }} align="right">
                            {Number(remainingScheduledQtyVal).toFixed(2)} m³
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.72rem', py: 0.5 }}>
                            <Chip size="small" label={status} color="primary" variant="outlined" sx={{ height: 18, fontSize: '0.68rem' }} />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Stack>
          </Paper>
        )}
      </Stack>
    </Paper>
  );
}

export default function MultiScheduleConversionModal({
  open,
  onClose,
  schedules = [],
  excludeScheduleCode = false,
  onSuccess,
}: MultiScheduleConversionModalProps) {
  const { activeBranch } = useContext(BranchContext);

  // Target articles query (same query as single conversion modal)
  const {
    data: systemArticlesResponse,
    isLoading: isLoadingSystemArticles,
  } = useQuery({
    queryKey: ['system_conversion_articles'],
    queryFn: () => getItems({ type: 2, branch: activeBranch }),
    staleTime: 5 * 60 * 1000,
  });

  const systemArticles = useMemo(() => {
    return Array.isArray(systemArticlesResponse)
      ? systemArticlesResponse
      : (systemArticlesResponse?.data || []);
  }, [systemArticlesResponse]);

  // Internal state for selected rows to allow editing and removing
  const [rows, setRows] = useState<MultiConversionRow[]>([]);

  // Calculation results per row: keyed by row.id
  const [calculations, setCalculations] = useState<Record<string, RowCalculationResult | null>>({});

  // Initialize or reset rows whenever modal opens or schedules change
  useEffect(() => {
    if (!open) return;

    const initialRows: MultiConversionRow[] = (schedules || []).map((sch, idx) => {
      const totalQty = Number(sch?.quantity ?? sch?.qty ?? 0);
      const producedQty = Number(sch?.producedQuantity ?? sch?.qty_now ?? 0);
      const availableQty = Number(
        sch?.remainingQty ?? Math.max(0, totalQty - producedQty)
      );
      const defaultQty = availableQty > 0 ? String(availableQty) : String(totalQty);
      const sourceArticleCode = String(
        sch?.sourceArticle || sch?.productCode || sch?.article || sch?.articleCode || ''
      );
      const sourceArticleName = String(
        sch?.productName || sch?.name || sch?.sourceArticleName || sourceArticleCode
      );
      const customer = String(
        (typeof sch?.customer === 'object' ? sch?.customer?.code : sch?.customer) ||
        sch?.customerCode || sch?.consignee || ''
      );
      const customerName = String(
        sch?.customerName || sch?.customerTradeName || customer
      );
      const site = String(
        (typeof sch?.site === 'object' ? sch?.site?.name || sch?.site?.code : sch?.site) ||
        sch?.siteName || sch?.lqprojectname1 || ''
      );
      const scheduleCode = excludeScheduleCode
        ? undefined
        : String(sch?.scheduleCode || sch?.code || sch?.id || '');

      return {
        id: String(sch?.pk || sch?.id || sch?.scheduleCode || `row-${idx}`),
        schedule: sch,
        scheduleCode,
        customer,
        customerName,
        site,
        sourceArticleCode,
        sourceArticleName,
        totalQty,
        producedQty,
        availableQty,
        sourceQty: defaultQty,
        targetQty: '',
        calculationMode: 'source' as const,
        targetArticle: null,
        targetInputValue: '',
      };
    });

    setRows(initialRows);
    setCalculations({});
  }, [open, schedules, excludeScheduleCode]);

  // Handle target article selection for a specific row
  const handleTargetArticleChange = (rowId: string, newArticle: any) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === rowId ? { ...r, targetArticle: newArticle } : r
      )
    );
  };

  // Handle input value change for a row's target autocomplete
  const handleTargetInputChange = (rowId: string, newInputValue: string) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === rowId ? { ...r, targetInputValue: newInputValue } : r
      )
    );
  };

  // Handle source quantity change (source-driven calculation)
  const handleSourceQuantityChange = (rowId: string, newQty: string) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === rowId
          ? { ...r, sourceQty: newQty, calculationMode: 'source' }
          : r
      )
    );
  };

  // Handle target quantity change (target-driven calculation)
  const handleTargetQuantityChange = (rowId: string, newQty: string) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === rowId
          ? { ...r, targetQty: newQty, calculationMode: 'target' }
          : r
      )
    );
  };

  // Sync calculated quantities back to row state without switching user driving mode
  const handleSyncQuantities = useCallback(
    (rowId: string, syncedSourceQty: string, syncedTargetQty: string) => {
      setRows((prev) =>
        prev.map((r) =>
          r.id === rowId
            ? { ...r, sourceQty: syncedSourceQty, targetQty: syncedTargetQty }
            : r
        )
      );
    },
    []
  );

  // Allow removing individual rows from conversion
  const handleRemoveRow = (rowId: string) => {
    setRows((prev) => prev.filter((r) => r.id !== rowId));
    setCalculations((prev) => {
      const copy = { ...prev };
      delete copy[rowId];
      return copy;
    });
  };

  // Update calculation results for a specific row
  const handleCalculationChange = useCallback((rowId: string, result: RowCalculationResult | null) => {
    setCalculations((prev) => {
      if (prev[rowId] === result) return prev;
      return { ...prev, [rowId]: result };
    });
  }, []);

  // Aggregated summary across all rows using actual calculation results
  const summary = useMemo(() => {
    let totalSourceConsumed = 0;
    let totalTargetGenerated = 0;
    let totalRemainingBalance = 0;
    let calculatedRowsCount = 0;

    rows.forEach((r) => {
      const calc = calculations[r.id];
      if (calc && calc.isValid) {
        totalSourceConsumed += calc.sourceQtyConsumed;
        totalTargetGenerated += calc.targetQtyGenerated;
        totalRemainingBalance += calc.remainingSourceBalance;
        calculatedRowsCount += 1;
      } else {
        // Fallback remaining balance for uncalculated rows is their availableQty
        totalRemainingBalance += r.availableQty;
      }
    });

    const isAnyCalculating = rows.some((r) => calculations[r.id]?.isCalculating);
    const allRowsCalculated = rows.length > 0 && calculatedRowsCount === rows.length;

    return {
      totalSourceConsumed,
      totalTargetGenerated,
      totalRemainingBalance,
      calculatedRowsCount,
      isAnyCalculating,
      allRowsCalculated,
    };
  }, [rows, calculations]);

  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Submit conversion documents via POST /api/schedule/conversion/substitute
  const handleConvertAll = async () => {
    if (!summary.allRowsCalculated) {
      toast.error('Please configure a valid target article and quantity for all rows.');
      return;
    }

    // Validate that each row's source consumption does not exceed available quantity
    for (const r of rows) {
      const calc = calculations[r.id];
      if (!calc || !calc.isValid || !calc.canConvert) {
        toast.error(`Schedule #${r.scheduleCode || r.id} has an invalid or rejected conversion calculation.`);
        return;
      }
      const sourceConsumed = calc.sourceQtyConsumed != null ? calc.sourceQtyConsumed : Number(r.sourceQty);
      if (sourceConsumed > r.availableQty) {
        toast.error(
          `Schedule #${r.scheduleCode || r.id} source quantity (${sourceConsumed.toFixed(2)} m³) exceeds available (${r.availableQty} m³).`
        );
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await Promise.all(
        rows.map((r) => {
          const targetArticleCode =
            r.targetArticle?.ArticleCode ||
            r.targetArticle?.code ||
            r.targetArticle?.productCode ||
            r.targetArticle?.articleCode ||
            '';
          const calc = calculations[r.id];
          const payload: ScheduleSubstituteData = {
            targetArticle: targetArticleCode,
            sourceArticle: r.sourceArticleCode,
            sourceQty: String(calc?.sourceQtyConsumed != null ? calc.sourceQtyConsumed : r.sourceQty),
            targetQty: String(calc?.targetQtyGenerated != null ? calc.targetQtyGenerated : r.targetQty),
            customer: r.customer || undefined,
            site: r.site || undefined,
            scheduleCode: excludeScheduleCode ? undefined : (r.scheduleCode || undefined),
          };
          return substituteScheduleProductConversion(payload);
        })
      );

      toast.success(
        `Successfully converted ${rows.length} schedule item${rows.length === 1 ? '' : 's'}.`
      );
      queryClient.invalidateQueries({ queryKey: ['plant_schedules'] });
      queryClient.invalidateQueries({ queryKey: ['get_schedules'] });
      onSuccess?.();
      onClose();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create conversion document.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      scroll="paper"
      aria-labelledby="multi-schedule-conversion-title"
    >
      {/* Dialog Header */}
      <DialogTitle sx={{ p: 2, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <PublishedWithChanges color="primary" sx={{ fontSize: 28 }} />
            <Box>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="h6" fontWeight="bold">
                  Multi-Schedule Conversion
                </Typography>
                <Chip
                  size="small"
                  label={excludeScheduleCode ? 'Plant Schedule' : 'Production Schedule'}
                  color={excludeScheduleCode ? 'secondary' : 'primary'}
                  variant="outlined"
                  sx={{ fontWeight: 600 }}
                />
                <Chip
                  size="small"
                  label={`${rows.length} Item${rows.length === 1 ? '' : 's'}`}
                  color="default"
                  sx={{ fontWeight: 600 }}
                />
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Configure target article and conversion quantity for each schedule row with live calculation and aggregated volume analysis.
              </Typography>
            </Box>
          </Stack>
          <IconButton onClick={onClose} size="small" aria-label="Close dialog">
            <Close color="error" />
          </IconButton>
        </Stack>
      </DialogTitle>

      {/* Dialog Content */}
      <DialogContent sx={{ p: 2.5, bgcolor: '#f1f5f9' }}>
        {rows.length === 0 ? (
          <Alert severity="info" sx={{ mt: 2 }}>
            All schedule rows have been removed from this conversion. Close this dialog to reselect rows from the schedule table.
          </Alert>
        ) : (
          <Stack spacing={2}>
            {/* Live Aggregated Conversion Summary Banner */}
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                bgcolor: '#ffffff',
                borderRadius: 1.5,
                borderColor: '#cbd5e1',
                boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
              }}
            >
              <Stack spacing={1.5}>
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  flexWrap="wrap"
                  gap={1}
                >
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <CalculateOutlined color="primary" />
                    <Typography variant="subtitle2" fontWeight="bold">
                      Aggregated Conversion Summary
                    </Typography>
                  </Stack>
                  <Chip
                    size="small"
                    label={`${summary.calculatedRowsCount} of ${rows.length} rows calculated`}
                    color={summary.allRowsCalculated ? 'success' : 'default'}
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
                </Stack>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <Box
                      sx={{
                        p: 1.5,
                        bgcolor: '#fef2f2',
                        borderRadius: 1.25,
                        border: '1px solid #fecaca',
                        textAlign: 'center',
                      }}
                    >
                      <Typography variant="caption" color="error.dark" fontWeight="500">
                        Total Source Consumed
                      </Typography>
                      <Typography variant="h6" fontWeight="bold" color="error.main">
                        {summary.totalSourceConsumed.toFixed(2)} m³
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Box
                      sx={{
                        p: 1.5,
                        bgcolor: '#f0fdf4',
                        borderRadius: 1.25,
                        border: '1px solid #bbf7d0',
                        textAlign: 'center',
                      }}
                    >
                      <Typography variant="caption" color="success.dark" fontWeight="500">
                        Total Target Generated
                      </Typography>
                      <Typography variant="h6" fontWeight="bold" color="success.main">
                        {summary.totalTargetGenerated.toFixed(2)} m³
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={4}>
                    <Box
                      sx={{
                        p: 1.5,
                        bgcolor: '#f8fafc',
                        borderRadius: 1.25,
                        border: '1px solid #e2e8f0',
                        textAlign: 'center',
                      }}
                    >
                      <Typography variant="caption" color="text.secondary" fontWeight="500">
                        Total Remaining Balance
                      </Typography>
                      <Typography variant="h6" fontWeight="bold" color="text.primary">
                        {summary.totalRemainingBalance.toFixed(2)} m³
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Stack>
            </Paper>

            {/* Individual Schedule Rows */}
            {rows.map((row, index) => (
              <MultiConversionRowItem
                key={row.id}
                row={row}
                index={index}
                excludeScheduleCode={excludeScheduleCode}
                systemArticles={systemArticles}
                isLoadingSystemArticles={isLoadingSystemArticles}
                onTargetArticleChange={handleTargetArticleChange}
                onTargetInputChange={handleTargetInputChange}
                onSourceQuantityChange={handleSourceQuantityChange}
                onTargetQuantityChange={handleTargetQuantityChange}
                onSyncQuantities={handleSyncQuantities}
                onRemoveRow={handleRemoveRow}
                onCalculationChange={handleCalculationChange}
              />
            ))}
          </Stack>
        )}
      </DialogContent>

      {/* Dialog Footer */}
      <DialogActions
        sx={{
          p: 2,
          bgcolor: '#f8fafc',
          borderTop: '1px solid #e2e8f0',
          justifyContent: 'space-between',
        }}
      >
        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
          <Typography variant="body2" color="text.secondary">
            Total Selected: <strong>{rows.length}</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Source Consumed: <strong>{summary.totalSourceConsumed.toFixed(2)} m³</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Target Generated: <strong>{summary.totalTargetGenerated.toFixed(2)} m³</strong>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Remaining Balance: <strong>{summary.totalRemainingBalance.toFixed(2)} m³</strong>
          </Typography>
        </Stack>

        <Stack direction="row" spacing={1.5}>
          <Button variant="outlined" color="inherit" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : <PublishedWithChanges />}
            onClick={handleConvertAll}
            disabled={!summary.allRowsCalculated || summary.isAnyCalculating || isSubmitting}
          >
            {isSubmitting ? 'Converting...' : `Convert (${rows.length} ${rows.length === 1 ? 'Item' : 'Items'})`}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
