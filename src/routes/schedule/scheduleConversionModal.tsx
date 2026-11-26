import React, { useMemo, useState, useCallback } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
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
  Alert,
  Modal,
} from '@mui/material';
import {
  Close,
  PublishedWithChanges,
  Inventory2Outlined,
  CalculateOutlined,
  PlaylistAddCheckOutlined,
  ShuffleOutlined,
  CheckCircleOutline,
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast, { Toaster } from 'react-hot-toast';
import getAvailableProductsConversion from '../../api/schedule/getAvailableProductsForConversion';
import calculateConversionQuantities from '../../api/schedule/calculateConversionQuantities';
import submitScheduleConversion from '../../api/schedule/submitScheduleConversion';
import getItems from '../../api/Warehouse/item/getItems';
import { BranchContext } from '../../components/context/branchContext';

export interface IScheduleConversionModalProps {
  schedule?: any;
  schedules?: any[];
  open?: boolean;
  onClose: () => void;
  excludeScheduleCode?: boolean;
  onSuccess?: () => void;
}

const isLukCode = (code?: string): boolean => {
  if (!code) return false;
  const clean = String(code).trim().toUpperCase();
  return (
    clean === 'LUK' ||
    clean.startsWith('LUK') ||
    clean === 'LKUP' ||
    clean.startsWith('LKUP') ||
    clean === 'LUKP' ||
    clean.startsWith('LUKP')
  );
};

const cleanDescription = (text?: string): string => {
  if (!text) return '';
  return String(text)
    .replace(/\s*\(\s*(?:LUKP|LKUP|LUK)\w*\s*\)/gi, '')
    .trim();
};

const getScheduleItemId = (scheduleItem: any, index: number): string =>
  String(scheduleItem?.id || scheduleItem?.pk || scheduleItem?.xsBillCode || scheduleItem?.scheduleCode || index);

const getScheduleCode = (scheduleItem: any): string =>
  String(scheduleItem?.scheduleCode || scheduleItem?.code || scheduleItem?.id || '').trim();

const getCustomerCode = (scheduleItem: any): string => {
  const raw =
    scheduleItem?.customer ||
    scheduleItem?.consignee ||
    scheduleItem?.customerCode ||
    scheduleItem?.consigneeCode ||
    scheduleItem?.pk_Customer;
  if (raw && typeof raw === 'object') {
    return String(raw.code || raw.OrganizationCode || raw.id || '');
  }
  if (typeof raw === 'string' || typeof raw === 'number') {
    const s = String(raw).trim();
    if (s && s !== 'null' && s !== 'undefined' && s !== '—') return s;
  }
  return '';
};

const getSiteCode = (scheduleItem: any): string => {
  const raw =
    scheduleItem?.site ||
    scheduleItem?.siteName ||
    scheduleItem?.site_name ||
    scheduleItem?.lqprojectname1 ||
    scheduleItem?.project ||
    scheduleItem?.projectName ||
    scheduleItem?.customerSite ||
    scheduleItem?.customer?.site ||
    scheduleItem?.consigneeDetails?.site;
  if (raw && typeof raw === 'object') {
    return String(raw.name || raw.code || raw.site || '');
  }
  if (typeof raw === 'string' || typeof raw === 'number') {
    const trimmed = String(raw).trim();
    if (
      trimmed &&
      trimmed !== '—' &&
      trimmed !== '-' &&
      trimmed.toLowerCase() !== 'null' &&
      trimmed.toLowerCase() !== 'undefined'
    ) {
      return trimmed;
    }
  }
  return '';
};

const getSourceArticleCode = (scheduleItem: any): string => {
  const raw =
    scheduleItem?.sourceArticle ||
    scheduleItem?.productCode ||
    scheduleItem?.article ||
    scheduleItem?.articleCode;
  if (raw && typeof raw === 'object') {
    return String(raw.code || raw.articleCode || raw.productCode || '');
  }
  if (typeof raw === 'string' || typeof raw === 'number') {
    const s = String(raw).trim();
    if (s && s !== 'null' && s !== 'undefined' && s !== '—') return s;
  }
  return '';
};

const getScheduleInitialAvailable = (scheduleItem: any): number => {
  const totalQty = Number(scheduleItem?.quantity ?? scheduleItem?.qty ?? 0);
  const producedQty = Number(scheduleItem?.producedQuantity ?? scheduleItem?.qty_now ?? 0);
  const availableRemainingQty = Math.max(0, totalQty - producedQty);
  return Number(
    scheduleItem?.effectiveAvailableQuantity ??
      scheduleItem?.effectiveAvailableQty ??
      scheduleItem?.remainingQty ??
      scheduleItem?.availableQty ??
      availableRemainingQty
  );
};

interface ConversionTableRowItemProps {
  scheduleItem: any;
  index: number;
  excludeScheduleCode?: boolean;
  effectiveAvailableQuantity: number;
  sourceQty: string;
  onSourceQtyChange: (id: string, value: string) => void;
  targetQtyCovered: number | null;
  isCalculating: boolean;
}

function ConversionTableRowItem({
  scheduleItem,
  index,
  excludeScheduleCode = false,
  effectiveAvailableQuantity,
  sourceQty,
  onSourceQtyChange,
  targetQtyCovered,
  isCalculating,
}: ConversionTableRowItemProps) {
  const itemId = getScheduleItemId(scheduleItem, index);
  const scheduleCode = excludeScheduleCode ? '' : getScheduleCode(scheduleItem);
  const sourceArticleCode = getSourceArticleCode(scheduleItem);
  const sourceArticleName =
    scheduleItem?.name ||
    scheduleItem?.productName ||
    scheduleItem?.articleName ||
    sourceArticleCode;

  const numSourceQty = Math.max(0, Number(sourceQty) || 0);
  const isSourceExceeded =
    effectiveAvailableQuantity > 0 && numSourceQty > effectiveAvailableQuantity;
  const isSourceQtyInvalid = numSourceQty <= 0 || isSourceExceeded;

  return (
    <TableRow hover sx={{ bgcolor: isSourceQtyInvalid ? '#fff5f5' : 'inherit' }}>
      <TableCell sx={{ py: 1 }}>
        <Stack spacing={0.25}>
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <Chip
              size="small"
              label={`#${index + 1}`}
              color="primary"
              sx={{ height: 18, fontSize: '0.68rem', fontWeight: 600 }}
            />
            <Typography variant="body2" fontWeight="600" sx={{ fontSize: '0.82rem' }}>
              {scheduleCode
                ? `#${scheduleCode}`
                : scheduleItem?.pk
                  ? `Bill #${scheduleItem.pk}`
                  : `Item #${index + 1}`}
            </Typography>
          </Stack>
          <Typography
            variant="caption"
            color="text.secondary"
            title={`${sourceArticleCode} ${sourceArticleName ? `(${cleanDescription(sourceArticleName)})` : ''}`}
            sx={{
              display: '-webkit-box',
              WebkitLineClamp: 1,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              fontSize: '0.72rem',
              maxWidth: 220,
            }}
          >
            {sourceArticleCode} {sourceArticleName ? `(${cleanDescription(sourceArticleName)})` : ''}
          </Typography>
        </Stack>
      </TableCell>

      <TableCell sx={{ py: 1 }} align="right">
        <Typography variant="body2" fontWeight="600" color="primary.main" sx={{ fontSize: '0.82rem' }}>
          {effectiveAvailableQuantity.toFixed(2)}
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
          m³
        </Typography>
      </TableCell>

      <TableCell sx={{ py: 1 }}>
        <Stack direction="row" spacing={0.5} alignItems="center">
          <TextField
            type="number"
            size="small"
            value={sourceQty}
            onChange={(e) => onSourceQtyChange(itemId, e.target.value)}
            error={isSourceQtyInvalid}
            helperText={isSourceExceeded ? `Max: ${effectiveAvailableQuantity}` : undefined}
            inputProps={{
              min: 0.01,
              max: effectiveAvailableQuantity > 0 ? effectiveAvailableQuantity : undefined,
              step: 'any',
              style: { padding: '4px 8px', fontSize: '0.82rem' },
            }}
            sx={{ width: 85 }}
          />
          {effectiveAvailableQuantity > 0 && (
            <Button
              variant="outlined"
              size="small"
              onClick={() => onSourceQtyChange(itemId, String(effectiveAvailableQuantity))}
              sx={{
                minWidth: 'auto',
                px: 0.75,
                py: 0.25,
                fontSize: '0.68rem',
                height: 28,
                whiteSpace: 'nowrap',
              }}
            >
              Fill Max
            </Button>
          )}
        </Stack>
      </TableCell>

      <TableCell sx={{ py: 1 }} align="right">
        {isCalculating ? (
          <CircularProgress size={14} />
        ) : targetQtyCovered != null ? (
          <Typography variant="body2" fontWeight="bold" color="success.main" sx={{ fontSize: '0.82rem' }}>
            +{Number(targetQtyCovered).toFixed(2)} m³
          </Typography>
        ) : (
          <Typography variant="caption" color="text.secondary">
            —
          </Typography>
        )}
      </TableCell>
    </TableRow>
  );
}

export default function ScheduleConversionModal({
  schedule,
  schedules,
  open,
  onClose,
  excludeScheduleCode = false,
  onSuccess,
}: IScheduleConversionModalProps) {
  const queryClient = useQueryClient();
  const { activeBranch } = React.useContext(BranchContext);

  const selectedSchedules = useMemo(() => {
    if (Array.isArray(schedules) && schedules.length > 0) {
      return schedules;
    }
    if (schedule) {
      return [schedule];
    }
    return [];
  }, [schedules, schedule]);

  const [targetArticle, setTargetArticle] = useState<any>(null);
  const [targetInputValue, setTargetInputValue] = useState<string>('');
  const [sourceQtys, setSourceQtys] = useState<Record<string, string>>({});
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const handleSourceQtyChange = useCallback((id: string, value: string) => {
    setSourceQtys((prev) => ({
      ...prev,
      [id]: value,
    }));
  }, []);

  const firstSchedule = selectedSchedules[0];
  const firstCustomerCode = useMemo(() => getCustomerCode(firstSchedule), [firstSchedule]);
  const firstSourceArticleCode = useMemo(() => getSourceArticleCode(firstSchedule), [firstSchedule]);
  const firstSiteCode = useMemo(() => getSiteCode(firstSchedule), [firstSchedule]);

  const commaSeparatedScheduleCodes = useMemo(() => {
    if (excludeScheduleCode) return '';
    return selectedSchedules
      .map((s) => getScheduleCode(s))
      .filter(Boolean)
      .join(',');
  }, [selectedSchedules, excludeScheduleCode]);

  // Single availability query for all selected schedules
  const {
    data: availabilityResponse,
    isLoading: isLoadingAvailability,
    isError: isAvailabilityError,
    error: availabilityError,
  } = useQuery({
    queryKey: [
      'available_products_conversion',
      excludeScheduleCode ? 'plant' : 'production',
      commaSeparatedScheduleCodes,
      excludeScheduleCode ? firstCustomerCode : '',
      excludeScheduleCode ? firstSourceArticleCode : '',
      excludeScheduleCode ? firstSiteCode : '',
    ],
    queryFn: () => {
      if (!excludeScheduleCode) {
        return getAvailableProductsConversion({
          scheduleCode: commaSeparatedScheduleCodes,
        });
      }
      return getAvailableProductsConversion({
        customer: firstCustomerCode || undefined,
        sourceArticle: firstSourceArticleCode || undefined,
        site: firstSiteCode || undefined,
      });
    },
    enabled: excludeScheduleCode
      ? Boolean(firstSourceArticleCode)
      : Boolean(commaSeparatedScheduleCodes),
    staleTime: 60 * 1000,
  });

  const availabilityData = useMemo(() => {
    if (!availabilityResponse) return null;
    if (
      availabilityResponse?.data &&
      typeof availabilityResponse.data === 'object' &&
      !Array.isArray(availabilityResponse.data)
    ) {
      return availabilityResponse.data;
    }
    if (
      availabilityResponse?.result &&
      typeof availabilityResponse.result === 'object' &&
      !Array.isArray(availabilityResponse.result)
    ) {
      return availabilityResponse.result;
    }
    return availabilityResponse;
  }, [availabilityResponse]);

  const rowAvailabilityMap = useMemo(() => {
    const map: Record<string, number> = {};
    const sourcesList = Array.isArray(availabilityData?.sources)
      ? availabilityData.sources
      : null;

    selectedSchedules.forEach((sch, idx) => {
      const id = getScheduleItemId(sch, idx);
      const schCode = getScheduleCode(sch);
      const matchedSource = sourcesList?.find(
        (s: any) => String(s?.scheduleCode || '').trim() === schCode
      );

      if (matchedSource) {
        const val =
          matchedSource?.effectiveAvailableQuantity ??
          matchedSource?.effectiveAvailableQty ??
          matchedSource?.availableQuantity ??
          matchedSource?.availableQty ??
          matchedSource?.remainingQuantity ??
          matchedSource?.remainingQty;
        if (val != null) {
          map[id] = Number(val);
          return;
        }
      }

      if (selectedSchedules.length === 1 && availabilityData) {
        const singleVal =
          availabilityData?.effectiveAvailableQuantity ??
          availabilityData?.effectiveAvailableQty ??
          availabilityData?.availableQuantity ??
          availabilityData?.availableQty ??
          availabilityData?.remainingQuantity ??
          availabilityData?.remainingQty;
        if (singleVal != null) {
          map[id] = Number(singleVal);
          return;
        }
      }

      map[id] = getScheduleInitialAvailable(sch);
    });

    return map;
  }, [selectedSchedules, availabilityData]);

  // System target articles query
  const {
    data: systemArticlesResponse,
    isLoading: isLoadingSystemArticles,
  } = useQuery({
    queryKey: ['system_conversion_articles', activeBranch],
    queryFn: () => getItems({ type: 2, branch: activeBranch }),
    staleTime: 5 * 60 * 1000,
  });

  const systemArticles = useMemo(() => {
    return Array.isArray(systemArticlesResponse)
      ? systemArticlesResponse
      : (systemArticlesResponse?.data || []);
  }, [systemArticlesResponse]);

  // Target article options: filter out any source article codes
  const targetArticleOptions = useMemo(() => {
    const list = Array.isArray(systemArticles) ? systemArticles : [];
    const sourceCodes = new Set(
      selectedSchedules
        .map((s) => getSourceArticleCode(s))
        .filter(Boolean)
        .map((c) => c.trim().toLowerCase())
    );

    return list.filter((item: any) => {
      const code = String(
        item?.ArticleCode || item?.code || item?.productCode || item?.articleCode || ''
      ).trim().toLowerCase();
      return !code || !sourceCodes.has(code);
    });
  }, [systemArticles, selectedSchedules]);

  // Target article code
  const targetArticleCode = useMemo(() => {
    return (
      targetArticle?.code ||
      targetArticle?.productCode ||
      targetArticle?.ProductCode ||
      targetArticle?.articleCode ||
      targetArticle?.ArticleCode ||
      targetArticle?.targetArticle ||
      targetArticle?.article ||
      targetArticle?.itemCode ||
      targetArticle?.ItemCode ||
      ''
    );
  }, [targetArticle]);

  // Check if target is same as any source
  const isAnyTargetSameAsSource = useMemo(() => {
    if (!targetArticleCode) return false;
    const tgt = targetArticleCode.trim().toLowerCase();
    return selectedSchedules.some((s) => {
      const code = getSourceArticleCode(s).trim().toLowerCase();
      return code && code === tgt;
    });
  }, [selectedSchedules, targetArticleCode]);

  const rowValidation = useMemo(() => {
    let allRowsValid = selectedSchedules.length > 0;
    const payloadSources: { scheduleCode: string; sourceQty: number }[] = [];

    selectedSchedules.forEach((sch, idx) => {
      const id = getScheduleItemId(sch, idx);
      const schCode = excludeScheduleCode
        ? String(sch?.scheduleCode || sch?.code || sch?.xsBillCode || sch?.pk || sch?.id || '')
        : getScheduleCode(sch);
      const effectiveAvailable = rowAvailabilityMap[id] ?? 0;
      const rawQty = sourceQtys[id] !== undefined ? sourceQtys[id] : String(effectiveAvailable);
      const numQty = Math.max(0, Number(rawQty) || 0);
      const isExceeded = effectiveAvailable > 0 && numQty > effectiveAvailable;
      if (numQty <= 0 || isExceeded || !schCode) {
        allRowsValid = false;
      }
      payloadSources.push({
        scheduleCode: schCode,
        sourceQty: numQty,
      });
    });

    return { allRowsValid, payloadSources };
  }, [selectedSchedules, excludeScheduleCode, rowAvailabilityMap, sourceQtys]);

  const isCalculationEnabled = Boolean(
    targetArticleCode &&
      !isAnyTargetSameAsSource &&
      rowValidation.allRowsValid &&
      rowValidation.payloadSources.length > 0
  );

  // Single POST calculation query for all selected schedules
  const {
    data: calculationResponse,
    isLoading: isCalculating,
    isError: isCalculationError,
    error: calculationError,
  } = useQuery({
    queryKey: [
      'calculate_conversion_quantities',
      targetArticleCode,
      rowValidation.payloadSources,
    ],
    queryFn: () =>
      calculateConversionQuantities({
        sources: rowValidation.payloadSources,
        targetArticle: targetArticleCode,
      }),
    enabled: isCalculationEnabled,
    staleTime: 30 * 1000,
  });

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

  const targetQtyCoveredMap = useMemo(() => {
    const map: Record<string, number> = {};
    if (Array.isArray(calcData?.sources)) {
      calcData.sources.forEach((s: any) => {
        if (s?.scheduleCode && s?.targetQtyCovered != null) {
          map[String(s.scheduleCode).trim()] = Number(s.targetQtyCovered);
        }
      });
    }
    return map;
  }, [calcData]);

  const schedulesImpacted = useMemo(() => {
    const list = calcData?.schedulesImpacted;
    return Array.isArray(list) ? list : [];
  }, [calcData]);

  const canConvert = calcData?.canConvert !== false && calcData?.success !== false;
  const allValid =
    rowValidation.allRowsValid &&
    Boolean(targetArticleCode) &&
    !isAnyTargetSameAsSource &&
    !isCalculationError &&
    canConvert &&
    Boolean(calcData);

  // Submit conversion documents via POST /api/schedule/conversion/substitute
  const conversionMutation = useMutation({
    mutationKey: ['submit_schedule_product_conversion'],
    mutationFn: submitScheduleConversion,
    onMutate: () => {
      setSubmissionError(null);
    },
    onSuccess: (data: any) => {
      const resData = data?.data || data;
      const hasError =
        data?.success === false ||
        resData?.success === false ||
        Boolean(data?.error) ||
        Boolean(resData?.error);

      if (hasError) {
        const msg =
          data?.message ||
          resData?.message ||
          data?.error ||
          resData?.error ||
          'Conversion failed.';
        setSubmissionError(msg);
        toast.error(msg);
        return;
      }

      toast.success(
        `Successfully converted ${selectedSchedules.length} schedule item${selectedSchedules.length > 1 ? 's' : ''}!`
      );
      queryClient.invalidateQueries({ queryKey: ['get_schedules'] });
      queryClient.invalidateQueries({ queryKey: ['plant_schedules'] });
      queryClient.invalidateQueries({ queryKey: ['plantScheduleList'] });
      onSuccess?.();
      onClose();
    },
    onError: (error: any) => {
      const msg = error?.message || 'Failed to submit conversion';
      setSubmissionError(msg);
      toast.error(msg);
    },
  });

  const apiErrorMessage = useMemo(() => {
    if (submissionError) return submissionError;
    if (isAvailabilityError) {
      return (availabilityError as any)?.message || 'Failed to load available products for conversion.';
    }
    if (
      availabilityResponse?.success === false ||
      availabilityData?.success === false ||
      availabilityData?.error
    ) {
      return (
        availabilityResponse?.message ||
        availabilityData?.message ||
        availabilityData?.error ||
        'Failed to load available products for conversion.'
      );
    }
    if (isCalculationError) {
      return (calculationError as any)?.message || 'Failed to calculate conversion quantities.';
    }
    if (
      calculationResponse?.success === false ||
      calcData?.success === false ||
      calcData?.error ||
      calcData?.canConvert === false
    ) {
      return (
        calculationResponse?.message ||
        calcData?.message ||
        calcData?.error ||
        'Conversion is not supported for the selected items.'
      );
    }
    return null;
  }, [
    submissionError,
    isAvailabilityError,
    availabilityError,
    availabilityResponse,
    availabilityData,
    isCalculationError,
    calculationError,
    calculationResponse,
    calcData,
  ]);

  const handleConvert = () => {
    if (conversionMutation.isPending) return;

    if (!targetArticleCode) {
      toast.error('Please select a target article.');
      return;
    }

    if (isAnyTargetSameAsSource) {
      toast.error('Target article must be different from source article.');
      return;
    }

    if (!allValid) {
      toast.error('Please verify quantities and ensure conversion calculations are valid for all items.');
      return;
    }

    conversionMutation.mutate({
      sources: rowValidation.payloadSources,
      targetArticle: targetArticleCode,
    });
  };

  const firstScheduleCode = excludeScheduleCode ? '' : getScheduleCode(firstSchedule);

  const content = (
    <>
      <Stack spacing={2} sx={{ p: 1 }}>
        {/* Modal Top Header */}
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1}>
            <PublishedWithChanges color="primary" />
            <Typography variant="h6" fontWeight="bold">
              {selectedSchedules.length > 1
                ? `Convert Schedules (${selectedSchedules.length} Selected)`
                : `Convert Schedule ${firstScheduleCode ? `#${firstScheduleCode}` : firstSchedule?.pk ? `#${firstSchedule.pk}` : ''}`}
            </Typography>
          </Stack>
          <IconButton onClick={onClose} size="small" aria-label="Close modal">
            <Close color="error" />
          </IconButton>
        </Stack>
        <Divider />

        {/* Loading / API Error / Form View */}
        {isLoadingAvailability ? (
          <Stack alignItems="center" justifyContent="center" spacing={1.5} sx={{ py: 6 }}>
            <CircularProgress size={28} />
            <Typography variant="body2" color="text.secondary">
              Loading conversion details...
            </Typography>
          </Stack>
        ) : apiErrorMessage ? (
          <Alert severity="error">{apiErrorMessage}</Alert>
        ) : (
          <>
            {/* SECTION 1: Source Article Details */}
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            bgcolor: '#f8fafc',
            borderColor: '#e2e8f0',
            borderRadius: 1.5,
          }}
        >
          <Stack spacing={1.5}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Stack direction="row" alignItems="center" spacing={1}>
                <Inventory2Outlined fontSize="small" color="primary" />
                <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">
                  1. Source Article Details
                </Typography>
              </Stack>
              {selectedSchedules.length > 1 && (
                <Chip
                  size="small"
                  label={`${selectedSchedules.length} Items Selected`}
                  color="primary"
                  variant="outlined"
                  sx={{ height: 20, fontSize: '0.72rem' }}
                />
              )}
            </Stack>

            {selectedSchedules.length === 1 ? (
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="caption" color="text.secondary">
                    Product Code & Name
                  </Typography>
                  <Typography variant="body2" fontWeight="600">
                    {firstSchedule?.sourceArticle || firstSchedule?.productCode || '—'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {cleanDescription(firstSchedule?.name || firstSchedule?.productName || '—')}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="caption" color="text.secondary">
                    Customer & Site
                  </Typography>
                  <Typography variant="body2" fontWeight="600">
                    {firstSchedule?.customerName || firstSchedule?.customerTradeName || firstSchedule?.customer || '—'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {firstSchedule?.site || 'Main Site'}
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="caption" color="text.secondary">
                    Plant / Machine
                  </Typography>
                  <Typography variant="body2" fontWeight="600">
                    {firstSchedule?.machineName ||
                      (firstSchedule?.machineId ? `Plant ${firstSchedule.machineId}` : '—')}
                  </Typography>
                  <Chip
                    size="small"
                    label={firstSchedule?.status || 'Pending'}
                    color={
                      firstSchedule?.status === 'completed'
                        ? 'success'
                        : firstSchedule?.status === 'in_progress'
                          ? 'warning'
                          : 'info'
                    }
                    sx={{ mt: 0.5, height: 20, fontSize: '0.75rem' }}
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Typography variant="caption" color="text.secondary">
                    Quantities (Total / Produced / Available)
                  </Typography>
                  <Typography variant="body2">
                    Total: <strong>{Number(firstSchedule?.quantity ?? firstSchedule?.qty ?? 0)}</strong> | Produced: <strong>{Number(firstSchedule?.producedQuantity ?? firstSchedule?.qty_now ?? 0)}</strong>
                  </Typography>
                  <Typography variant="body2" color="primary.main" fontWeight="bold">
                    Available: {rowAvailabilityMap[getScheduleItemId(firstSchedule, 0)] ?? Number(firstSchedule?.effectiveAvailableQuantity ?? 0)} m³
                  </Typography>
                </Grid>
              </Grid>
            ) : (
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1, bgcolor: '#ffffff' }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold' }}>Schedule / Item</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Product</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Customer & Site</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }}>Plant / Machine</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }} align="right">Total Qty</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }} align="right">Available Qty</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedSchedules.map((sch, i) => {
                      const itemId = getScheduleItemId(sch, i);
                      const code = excludeScheduleCode ? '' : (sch?.scheduleCode || sch?.code || '');
                      const pk = sch?.pk || sch?.xsBillCode || sch?.id || i + 1;
                      const prodCode = sch?.sourceArticle || sch?.productCode || '—';
                      const prodName = cleanDescription(sch?.name || sch?.productName || '');
                      const cust = sch?.customerName || sch?.customer || '—';
                      const site = sch?.site || 'Main Site';
                      const plant = sch?.machineName || (sch?.machineId ? `Plant ${sch.machineId}` : '—');
                      const tot = Number(sch?.quantity ?? sch?.qty ?? 0);
                      const avail = rowAvailabilityMap[itemId] ?? Number(sch?.effectiveAvailableQuantity ?? 0);

                      return (
                        <TableRow key={pk}>
                          <TableCell sx={{ fontWeight: 600 }}>
                            {code ? `#${code}` : `#${pk}`}
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight="600">{prodCode}</Typography>
                            {prodName && <Typography variant="caption" color="text.secondary">{prodName}</Typography>}
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2">{cust}</Typography>
                            <Typography variant="caption" color="text.secondary">{site}</Typography>
                          </TableCell>
                          <TableCell>{plant}</TableCell>
                          <TableCell align="right">{tot} m³</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600, color: 'primary.main' }}>
                            {avail} m³
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Stack>
        </Paper>

        {/* 50% / 50% SPLIT CONVERSION AREA */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 2,
            width: '100%',
            alignItems: 'start',
            boxSizing: 'border-box',
          }}
        >
          {/* LEFT HALF (50%): Target Article Selection */}
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              borderRadius: 1.5,
              borderColor: '#e2e8f0',
              bgcolor: '#ffffff',
              boxSizing: 'border-box',
            }}
          >
            <Stack spacing={1.5}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <ShuffleOutlined fontSize="small" color="primary" />
                <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">
                  2. Target Article Selection
                </Typography>
              </Stack>

              <Autocomplete
                options={targetArticleOptions}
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
                  const isLuk = isLukCode(code);
                  if (isLuk || !code) {
                    return name || '';
                  }
                  return name && name !== code ? `${code} - ${name}` : code || name || '';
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
                value={targetArticle}
                inputValue={targetInputValue}
                onInputChange={(_, newInputValue) => setTargetInputValue(newInputValue)}
                onChange={(_, newValue) => setTargetArticle(newValue)}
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
                    error={isAnyTargetSameAsSource}
                    helperText={
                      isAnyTargetSameAsSource
                        ? 'Target article must be different from source article'
                        : systemArticles.length === 0 && !isLoadingSystemArticles
                          ? 'No products available for conversion'
                          : undefined
                    }
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {isLoadingSystemArticles ? (
                            <CircularProgress color="inherit" size={18} />
                          ) : null}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
              />

              {/* Selected Target Preview Card */}
              {targetArticle ? (
                <Paper
                  variant="outlined"
                  sx={{
                    p: 1.25,
                    bgcolor: '#f0fdf4',
                    borderColor: '#bbf7d0',
                    borderRadius: 1,
                  }}
                >
                  <Typography variant="caption" color="success.dark" fontWeight="600">
                    Selected Target Product
                  </Typography>
                  <Typography variant="body2" fontWeight="bold" color="success.main">
                    {targetArticleCode} - {cleanDescription(targetArticle?.ArticleName || targetArticle?.name || '')}
                  </Typography>
                  {targetArticle?.Unit && (
                    <Typography variant="caption" color="text.secondary">
                      Unit: {targetArticle.Unit}
                    </Typography>
                  )}
                </Paper>
              ) : null}
            </Stack>
          </Paper>

          {/* RIGHT HALF (50%): Single Shared Conversion Quantities Table */}
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              borderRadius: 1.5,
              borderColor: '#e2e8f0',
              bgcolor: '#ffffff',
              boxSizing: 'border-box',
            }}
          >
            <Stack spacing={1.5}>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Stack direction="row" alignItems="center" spacing={1}>
                  <CalculateOutlined fontSize="small" color="primary" />
                  <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">
                    3. Conversion Quantities
                  </Typography>
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  {selectedSchedules.length} item{selectedSchedules.length > 1 ? 's' : ''}
                </Typography>
              </Stack>

              <TableContainer
                component={Paper}
                variant="outlined"
                sx={{
                  borderRadius: 1,
                  maxHeight: 260,
                  overflowY: 'auto',
                }}
              >
                <Table size="small" stickyHeader>
                  <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold', fontSize: '0.75rem' }}>Schedule</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', fontSize: '0.75rem' }} align="right">Available</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', fontSize: '0.75rem' }}>Source Qty</TableCell>
                      <TableCell sx={{ fontWeight: 'bold', fontSize: '0.75rem' }} align="right">Target (Calc)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedSchedules.map((scheduleItem, idx) => {
                      const itemId = getScheduleItemId(scheduleItem, idx);
                      const schCode = getScheduleCode(scheduleItem);
                      const effectiveAvailable = rowAvailabilityMap[itemId] ?? 0;
                      const currentSourceQty =
                        sourceQtys[itemId] !== undefined
                          ? sourceQtys[itemId]
                          : String(effectiveAvailable);
                      const rowTargetQtyCovered =
                        schCode && targetQtyCoveredMap[schCode] != null
                          ? targetQtyCoveredMap[schCode]
                          : selectedSchedules.length === 1 && calcData?.targetQtyGenerated != null
                            ? Number(calcData.targetQtyGenerated)
                            : null;

                      return (
                        <ConversionTableRowItem
                          key={itemId}
                          scheduleItem={scheduleItem}
                          index={idx}
                          excludeScheduleCode={excludeScheduleCode}
                          effectiveAvailableQuantity={effectiveAvailable}
                          sourceQty={currentSourceQty}
                          onSourceQtyChange={handleSourceQtyChange}
                          targetQtyCovered={rowTargetQtyCovered}
                          isCalculating={isCalculating}
                        />
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Stack>
          </Paper>
        </Box>

        {/* SECTION 4: Calculated Summary */}
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            bgcolor: '#ffffff',
            borderColor: '#e2e8f0',
            borderRadius: 1.5,
          }}
        >
          <Stack spacing={1.5}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Stack direction="row" alignItems="center" spacing={1}>
                <CalculateOutlined fontSize="small" color="primary" />
                <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">
                  4. Calculated Summary
                </Typography>
              </Stack>
              {isCalculating ? (
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <CircularProgress size={14} />
                  <Typography variant="caption" color="text.secondary">
                    Recalculating with API...
                  </Typography>
                </Stack>
              ) : targetArticleCode && allValid ? (
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <CheckCircleOutline fontSize="small" color="success" />
                  <Typography variant="caption" color="success.main" fontWeight="600">
                    Calculation Loaded
                  </Typography>
                </Stack>
              ) : null}
            </Stack>

            {isCalculationError && (
              <Alert severity="error">
                {(calculationError as any)?.message || 'Failed to calculate conversion quantities.'}
              </Alert>
            )}

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Box sx={{ p: 1.5, bgcolor: '#f0fdf4', borderRadius: 1, textAlign: 'center' }}>
                  <Typography variant="caption" color="success.dark">
                    Target Qty Generated
                  </Typography>
                  <Typography variant="h6" fontWeight="bold" color="success.main" sx={{ minHeight: '32px' }}>
                    {calcData?.targetQtyGenerated != null
                      ? `${Number(calcData.targetQtyGenerated).toLocaleString(undefined, {
                          maximumFractionDigits: 4,
                        })} m³`
                      : '—'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {isLukCode(targetArticleCode)
                      ? targetArticle?.ArticleName || targetArticle?.name || '—'
                      : targetArticleCode || '—'}
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box sx={{ p: 1.5, bgcolor: '#f8fafc', borderRadius: 1, textAlign: 'center' }}>
                  <Typography variant="caption" color="text.secondary">
                    Target Value
                  </Typography>
                  <Typography variant="h6" fontWeight="bold" color="text.primary" sx={{ minHeight: '32px' }}>
                    {calcData?.targetValue != null
                      ? Number(calcData.targetValue).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })
                      : '—'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {calcData?.targetArticleName || cleanDescription(targetArticle?.ArticleName || targetArticle?.name || '') || '—'}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Stack>
        </Paper>

        {/* SECTION 5: schedulesImpacted */}
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            bgcolor: '#ffffff',
            borderColor: '#e2e8f0',
            borderRadius: 1.5,
          }}
        >
          <Stack spacing={1.5}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <PlaylistAddCheckOutlined fontSize="small" color="primary" />
              <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">
                5. schedulesImpacted
              </Typography>
              {schedulesImpacted.length > 0 && (
                <Chip
                  size="small"
                  label={`${schedulesImpacted.length} schedule(s) impacted`}
                  color="primary"
                  variant="outlined"
                  sx={{ height: 20, fontSize: '0.72rem' }}
                />
              )}
            </Stack>

            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1 }}>
              <Table size="small" aria-label="Impacted schedules table">
                <TableHead sx={{ bgcolor: '#f1f5f9' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>scheduleCode</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>salesVoucher</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Article</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="right">
                      allocatedDeduction
                    </TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }} align="right">
                      remainingScheduledQty
                    </TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {schedulesImpacted.length > 0 ? (
                    schedulesImpacted.map((item: any, index: number) => {
                      const code =
                        item?.scheduleCode ||
                        item?.code ||
                        item?.id ||
                        '—';
                      const voucher =
                        item?.salesVoucher ||
                        item?.voucher ||
                        item?.voucherCode ||
                        '—';
                      const artCode =
                        item?.articleCode ||
                        item?.productCode ||
                        item?.article ||
                        item?.sourceArticle ||
                        '—';
                      const artName =
                        item?.articleName ||
                        item?.productName ||
                        item?.sourceArticleName ||
                        item?.name ||
                        item?.description ||
                        '';
                      const allocatedDeductionVal =
                        item?.allocatedDeduction ??
                        item?.deduction ??
                        item?.adjustment ??
                        item?.sourceQtyConsumed ??
                        0;
                      const remainingScheduledQtyVal =
                        item?.remainingScheduledQty ??
                        item?.remainingQty ??
                        item?.resultingQty ??
                        0;
                      const status =
                        item?.status ||
                        item?.impactStatus ||
                        item?.state ||
                        (Number(remainingScheduledQtyVal) === 0
                          ? 'Fully Converted'
                          : 'Deducted');

                      const numAllocated = Number(allocatedDeductionVal) || 0;

                      return (
                        <TableRow
                          key={item?.lineItemId || item?.scheduleId || item?.scheduleCode || index}
                          sx={{ bgcolor: index === 0 ? 'inherit' : '#f0fdf4' }}
                        >
                          <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                            {code}
                          </TableCell>
                          <TableCell sx={{ fontFamily: 'monospace' }}>
                            {voucher}
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight="600">
                              {artCode}
                            </Typography>
                            {artName && (
                              <Typography variant="caption" color="text.secondary">
                                {artName}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell
                            align="right"
                            sx={{
                              color: numAllocated > 0 ? 'error.main' : 'text.primary',
                              fontWeight: 'bold',
                            }}
                          >
                            {numAllocated > 0 ? `-${numAllocated}` : allocatedDeductionVal}
                          </TableCell>
                          <TableCell
                            align="right"
                            sx={{
                              fontWeight: 'bold',
                            }}
                          >
                            {remainingScheduledQtyVal}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={status}
                              color={Number(remainingScheduledQtyVal) === 0 ? 'secondary' : 'default'}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                        {isCalculating ? (
                          <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
                            <CircularProgress size={16} />
                            <Typography variant="body2">
                              Calculating impacted schedules from API...
                            </Typography>
                          </Stack>
                        ) : !targetArticleCode ? (
                          <Typography variant="body2">
                            Select a target article and conversion quantities to fetch impacted schedules from API.
                          </Typography>
                        ) : (
                          <Typography variant="body2">
                            No impacted schedules returned for this conversion.
                          </Typography>
                        )}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Stack>
        </Paper>

        <Divider />

        {/* Modal Bottom Action Buttons */}
        <Stack
          direction="row"
          spacing={1.5}
          justifyContent="flex-end"
          sx={{
            position: 'sticky',
            bottom: 0,
            zIndex: 10,
            bgcolor: 'background.paper',
          }}
        >
          <Button
            variant="outlined"
            color="inherit"
            size="small"
            onClick={onClose}
            disabled={conversionMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            size="small"
            startIcon={
              conversionMutation.isPending ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <PublishedWithChanges />
              )
            }
            onClick={handleConvert}
            disabled={
              conversionMutation.isPending ||
              isCalculating ||
              !targetArticleCode ||
              !allValid ||
              isAnyTargetSameAsSource
            }
          >
            {conversionMutation.isPending
              ? 'Converting...'
              : isCalculating
                ? 'Calculating...'
                : 'Convert'}
          </Button>
        </Stack>
          </>
        )}
      </Stack>
      <Toaster />
    </>
  );

  const modalBox = (
    <Box
      sx={{
        position: 'absolute',
        left: { xs: 20, sm: 60, md: 100 },
        width: { xs: 'calc(100% - 40px)', sm: 'calc(100% - 120px)', md: '85%' },
        maxHeight: '92vh',
        overflowY: 'auto',
        bgcolor: 'background.paper',
        p: 2,
        pl: 3,
        pr: { xs: 3, md: 8 },
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        top: 10,
        boxShadow: 24,
        borderRadius: 1,
      }}
    >
      {content}
    </Box>
  );

  if (open !== undefined) {
    return (
      <Modal open={open} onClose={onClose}>
        {modalBox}
      </Modal>
    );
  }

  return content;
}
