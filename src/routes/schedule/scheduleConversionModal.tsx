import React, { useMemo, useState } from 'react';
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
} from '@mui/material';
import {
  Close,
  PublishedWithChanges,
  ArrowForward,
  Inventory2Outlined,
  CalculateOutlined,
  PlaylistAddCheckOutlined,
  ShuffleOutlined,
  CheckCircleOutline,
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast, { Toaster } from 'react-hot-toast';
import getAvailableProductsConversion from '../../api/schedule/getAvailableProductsForConversion';
import getScheduleProductConversion from '../../api/schedule/calculateScheduleProductConversion';
import submitScheduleProductConversion from '../../api/schedule/submitScheduleProductConversion';
import getItems from '../../api/Warehouse/item/getItems';
import { BranchContext } from '../../components/context/branchContext';

interface IScheduleConversionModalProps {
  schedule: any;
  onClose: () => void;
  excludeScheduleCode?: boolean;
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

const formatGradeDisplay = (grade?: string): string => {
  if (!grade) return '';
  if (isLukCode(grade)) return '';
  return cleanDescription(grade);
};

export default function ScheduleConversionModal({
  schedule,
  onClose,
  excludeScheduleCode = false,
}: IScheduleConversionModalProps) {
  const queryClient = useQueryClient();

  const totalQty = Number(schedule?.quantity ?? schedule?.qty ?? 0);
  const producedQty = Number(schedule?.producedQuantity ?? schedule?.qty_now ?? 0);
  const availableRemainingQty = Math.max(0, totalQty - producedQty);

  const [sourceQty, setSourceQty] = useState<string>(
    availableRemainingQty > 0 ? String(availableRemainingQty) : String(totalQty)
  );
  const [targetArticle, setTargetArticle] = useState<any>(null);
  const [targetInputValue, setTargetInputValue] = useState<string>('');
  const { activeBranch } = React.useContext(BranchContext)
  // 1. customer: Extract customer code safely
  const customerCode = useMemo(() => {
    const raw =
      schedule?.customer ||
      schedule?.consignee ||
      schedule?.customerCode ||
      schedule?.consigneeCode ||
      schedule?.pk_Customer;
    if (raw && typeof raw === 'object') {
      return String(raw.code || raw.OrganizationCode || raw.id || '');
    }
    if (typeof raw === 'string' || typeof raw === 'number') {
      const s = String(raw).trim();
      if (s && s !== 'null' && s !== 'undefined' && s !== '—') {
        return s;
      }
    }
    return '';
  }, [schedule]);

  // 2. site: Extract site code/name safely
  const siteCode = useMemo(() => {
    const raw =
      schedule?.site ||
      schedule?.siteName ||
      schedule?.site_name ||
      schedule?.lqprojectname1 ||
      schedule?.project ||
      schedule?.projectName ||
      schedule?.customerSite ||
      schedule?.customer?.site ||
      schedule?.consigneeDetails?.site;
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
  }, [schedule]);

  // 3. scheduleCode: Extract schedule code safely
  const scheduleCode = useMemo(() => {
    if (excludeScheduleCode) return '';
    return String(schedule?.scheduleCode || schedule?.code || schedule?.id || '');
  }, [schedule, excludeScheduleCode]);

  // 4. sourceArticle: Extract source article code safely
  const sourceArticleCode = useMemo(() => {
    const raw =
      schedule?.sourceArticle ||
      schedule?.productCode ||
      schedule?.article ||
      schedule?.articleCode;
    if (raw && typeof raw === 'object') {
      return String(raw.code || raw.articleCode || raw.productCode || '');
    }
    if (typeof raw === 'string' || typeof raw === 'number') {
      const s = String(raw).trim();
      if (s && s !== 'null' && s !== 'undefined' && s !== '—') {
        return s;
      }
    }
    return '';
  }, [schedule]);

  const numSourceQty = Math.max(0, Number(sourceQty) || 0);

  // 1. Available Products Service (GET schedule/conversion/available)
  const {
    data: availableProductsResponse,
    isLoading: isLoadingAvailableProducts,
    isError: isAvailableProductsError,
    error: availableProductsError,
  } = useQuery({
    queryKey: [
      'available_products_conversion',
      customerCode,
      sourceArticleCode,
      siteCode,
      excludeScheduleCode ? '' : scheduleCode,
    ],
    queryFn: () =>
      getAvailableProductsConversion({
        customer: customerCode || undefined,
        sourceArticle: sourceArticleCode || undefined,
        site: siteCode || undefined,
        scheduleCode: excludeScheduleCode ? undefined : (scheduleCode || undefined),
      }),
    enabled: Boolean(sourceArticleCode || (!excludeScheduleCode && scheduleCode)),
  });

  // Query system articles for target article options (standard concrete products)
  const {
    data: systemArticlesResponse,
    isLoading: isLoadingSystemArticles,
  } = useQuery({
    queryKey: ['system_conversion_articles'],
    queryFn: () => getItems({ type: 2, branch: activeBranch }),
    staleTime: 5 * 60 * 1000,
  });

  // Response mapping for available products: trace GET /api/schedule/conversion/available response, identify the article-list property, and map code and name into dropdown options
  const availableProducts = useMemo(() => {
    let rawList: any[] = [];

    // Helper to find any array of articles/products in the response
    const extractList = (res: any): any[] => {
      if (!res) return [];
      if (Array.isArray(res)) return res;

      // Check direct candidate properties
      const candidates = [
        res.articles,
        res.availableArticles,
        res.targetArticles,
        res.convertibleArticles,
        res.articleList,
        res.products,
        res.availableProducts,
        res.targetProducts,
        res.convertibleProducts,
        res.productList,
        res.items,
        res.targetItems,
        res.availableItems,
        res.itemList,
        res.options,
        res.targetOptions,
        res.data,
        res.result,
        res.results,
        res.rows,
      ];

      for (const cand of candidates) {
        if (Array.isArray(cand) && cand.length > 0) {
          return cand;
        }
      }

      // Check nested under res.data or res.result
      if (res.data && typeof res.data === 'object' && !Array.isArray(res.data)) {
        const nestedData = extractList(res.data);
        if (nestedData.length > 0) return nestedData;
      }
      if (res.result && typeof res.result === 'object' && !Array.isArray(res.result)) {
        const nestedResult = extractList(res.result);
        if (nestedResult.length > 0) return nestedResult;
      }

      // Check any other key on res that is an array
      for (const key of Object.keys(res)) {
        if (Array.isArray(res[key]) && res[key].length > 0) {
          return res[key];
        }
      }

      return [];
    };

    rawList = extractList(availableProductsResponse);

    // Fallback if availableProductsResponse returns no array in current environment
    if (rawList.length === 0) {
      if (Array.isArray(systemArticlesResponse)) {
        rawList = systemArticlesResponse;
      } else if (Array.isArray(systemArticlesResponse?.data)) {
        rawList = systemArticlesResponse.data;
      }
    }

    if (rawList.length === 0) {
      const cachedSchedules = queryClient.getQueryData<any>(['get_schedules']);
      const scheduleItems = Array.isArray(cachedSchedules)
        ? cachedSchedules
        : Array.isArray(cachedSchedules?.data)
          ? cachedSchedules.data
          : Array.isArray(cachedSchedules?.result)
            ? cachedSchedules.result
            : [];
      if (scheduleItems.length > 0) {
        const seen = new Set<string>();
        for (const s of scheduleItems) {
          const code = s?.productCode || s?.article;
          if (code && !seen.has(code)) {
            seen.add(code);
            rawList.push({
              code,
              name: s?.name || s?.productName || code,
              grade: s?.uom || '',
            });
          }
        }
      }
    }

    return rawList
      .map((item: any) => {
        if (typeof item === 'string') {
          return { code: item, name: item, grade: '' };
        }
        const code = String(
          item?.code ||
          item?.articleCode ||
          item?.ArticleCode ||
          item?.productCode ||
          item?.ProductCode ||
          item?.targetArticle ||
          item?.article ||
          item?.Article ||
          item?.itemCode ||
          item?.ItemCode ||
          item?.id ||
          item?.value ||
          ''
        ).trim();
        let name = String(
          item?.name ||
          item?.articleName ||
          item?.ArticleName ||
          item?.productName ||
          item?.ProductName ||
          item?.targetArticleName ||
          item?.description ||
          item?.Description ||
          item?.label ||
          item?.itemName ||
          item?.ItemName ||
          code
        ).trim();
        const grade = String(
          item?.grade ||
          item?.uom ||
          item?.unit ||
          item?.uomDescription ||
          item?.Unit ||
          ''
        ).trim();

        if (name && /^LUK(\s*[-–—:_]|\s+)/i.test(name)) {
          const stripped = name.replace(/^LUK(\s*[-–—:_]|\s+)\s*/i, '').trim();
          if (stripped) {
            name = stripped;
          }
        }
        name = cleanDescription(name);

        return { ...item, code, name, grade };
      })
      .filter((item) => {
        if (!item.code && !item.name) return false;

        // Exclude dummy lookup rows that have no real article name
        const isLuk = isLukCode(item.code);
        const nameIsLuk = isLukCode(item.name);
        if (isLuk && (!item.name || nameIsLuk)) {
          return false;
        }

        if (
          sourceArticleCode &&
          item.code &&
          item.code.trim().toLowerCase() === sourceArticleCode.trim().toLowerCase()
        ) {
          return false;
        }
        return true;
      });
  }, [availableProductsResponse, systemArticlesResponse, queryClient, sourceArticleCode]);

  // Strictly derive targetArticleCode from a valid selected API result (no arbitrary typed values)
  const targetArticleCode =
    targetArticle?.code ||
    targetArticle?.productCode ||
    targetArticle?.ProductCode ||
    targetArticle?.articleCode ||
    targetArticle?.ArticleCode ||
    targetArticle?.targetArticle ||
    targetArticle?.article ||
    targetArticle?.itemCode ||
    targetArticle?.ItemCode ||
    '';

  // 2. GET Calculate Service (GET schedule/conversion/calculate)
  // Recalculates dynamically when targetArticleCode or numSourceQty changes; only triggered after selecting a valid target article
  const {
    data: calculationResponse,
    isLoading: isCalculating,
    isSuccess: isCalculationSuccess,
    isError: isCalculationError,
    error: calculationError,
  } = useQuery({
    queryKey: [
      'calculate_schedule_conversion',
      sourceArticleCode,
      targetArticleCode,
      numSourceQty,
      excludeScheduleCode ? '' : scheduleCode,
      siteCode,
      customerCode,
    ],
    queryFn: () =>
      getScheduleProductConversion({
        sourceArticle: sourceArticleCode,
        targetArticle: targetArticleCode,
        sourceQty: numSourceQty,
        site: siteCode || undefined,
        customer: customerCode || undefined,
        scheduleCode: excludeScheduleCode ? undefined : (scheduleCode || undefined),
      }),
    enabled: Boolean(sourceArticleCode && targetArticleCode && numSourceQty > 0),
  });

  // Response mapping for calculation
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

  // Prioritize exact backend fields
  const sourceQtyConsumed =
    calcData?.sourceQtyConsumed != null
      ? Number(calcData.sourceQtyConsumed)
      : calcData?.sourceQty != null
        ? Number(calcData.sourceQty)
        : calcData?.deductedQty != null
          ? Number(calcData.deductedQty)
          : numSourceQty;

  const conversionRatio =
    Number(
      calcData?.ratio ??
      calcData?.conversionRatio ??
      calcData?.conversionFactor ??
      calcData?.factor ??
      1
    ) || 1;

  const targetQtyGenerated =
    calcData?.targetQtyGenerated != null
      ? Number(calcData.targetQtyGenerated)
      : calcData?.targetQty != null
        ? Number(calcData.targetQty)
        : calcData?.convertedQty != null
          ? Number(calcData.convertedQty)
          : null;

  const quantityLeftByDispatch =
    calcData?.quantityLeftByDispatch != null
      ? Number(calcData.quantityLeftByDispatch)
      : schedule?.dispatchRemaining != null
        ? Number(schedule.dispatchRemaining)
        : null;

  const quantityLeftByDelivery =
    calcData?.quantityLeftByDelivery != null
      ? Number(calcData.quantityLeftByDelivery)
      : null;

  const effectiveAvailableQuantity =
    calcData?.effectiveAvailableQuantity != null
      ? Number(calcData.effectiveAvailableQuantity)
      : availableRemainingQty;

  const remainingSourceBalance =
    calcData?.remainingSourceBalance != null
      ? Number(calcData.remainingSourceBalance)
      : calcData?.remainingScheduledQty != null
        ? Number(calcData.remainingScheduledQty)
        : calcData?.remainingQty != null
          ? Number(calcData.remainingQty)
          : Math.max(0, effectiveAvailableQuantity - sourceQtyConsumed);

  // Prioritize exact backend impacted schedules array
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

  // Confirmation flag: GET calculate has succeeded and not explicitly rejected by API, with distinct target article selected
  const isConversionConfirmed =
    Boolean(targetArticleCode) &&
    targetArticleCode !== sourceArticleCode &&
    numSourceQty > 0 &&
    isCalculationSuccess &&
    !isCalculating &&
    !isCalculationError &&
    calcData?.canConvert !== false &&
    calcData?.success !== false;

  const calculationErrorMessage =
    (calculationError as any)?.message ||
    (calcData?.success === false ? calcData?.message : null) ||
    (calcData?.canConvert === false ? calcData?.message || 'Conversion not supported for this product pair.' : null);

  // 3. POST Submit Service (POST schedule/conversion/calculate via submitScheduleProductConversion)
  const conversionMutation = useMutation({
    mutationKey: ['submit_schedule_product_conversion'],
    mutationFn: submitScheduleProductConversion,
    onSuccess: (data: any) => {
      const resData = data?.data || data;
      const hasError =
        data?.success === false ||
        resData?.success === false ||
        Boolean(data?.error) ||
        Boolean(resData?.error);

      if (hasError) {
        toast.error(data?.message || resData?.message || data?.error || resData?.error || 'Conversion failed.');
        return;
      }

      // Check if backend confirmed the conversion
      const isConfirmed = Boolean(
        data?.converted === true ||
        resData?.converted === true ||
        data?.isConverted === true ||
        resData?.isConverted === true ||
        data?.permanent === true ||
        resData?.permanent === true ||
        data?.status === 'converted' ||
        resData?.status === 'converted' ||
        data?.status === 'completed' ||
        resData?.status === 'completed' ||
        data?.conversionId ||
        resData?.conversionId ||
        data?.convertedScheduleId ||
        resData?.convertedScheduleId ||
        data?.transactionId ||
        resData?.transactionId ||
        data?.id ||
        resData?.id ||
        (Array.isArray(resData?.schedulesImpacted) && resData.schedulesImpacted.length > 0) ||
        (Array.isArray(data?.schedulesImpacted) && data.schedulesImpacted.length > 0) ||
        resData?.scheduleCode ||
        data?.scheduleCode ||
        (data?.message &&
          !String(data.message).toLowerCase().includes('fail') &&
          !String(data.message).toLowerCase().includes('error'))
      );

      if (!isConfirmed) {
        toast.error(data?.message || 'Conversion could not be confirmed by the server.');
        return;
      }

      toast.success('Converted successfully!');
      queryClient.invalidateQueries({ queryKey: ['get_schedules'] });
      queryClient.invalidateQueries({ queryKey: ['plant_schedules'] });
      onClose();
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to submit conversion');
    },
  });

  const handleConvert = () => {
    if (conversionMutation.isPending) return;

    if (!isConversionConfirmed) {
      toast.error('Please wait until the conversion calculation is confirmed');
      return;
    }

    const payload: any = {
      targetArticle: targetArticleCode,
      sourceQty: String(numSourceQty),
      customer: customerCode || undefined,
      site: siteCode || undefined,
      sourceArticle: sourceArticleCode,
    };
    if (!excludeScheduleCode && scheduleCode) {
      payload.scheduleCode = scheduleCode;
    }

    conversionMutation.mutate(payload);
  };

  const isQtyInvalid =
    numSourceQty <= 0 ||
    (effectiveAvailableQuantity > 0 && numSourceQty > effectiveAvailableQuantity);

  const isProductsLoading = isLoadingAvailableProducts || isLoadingSystemArticles;

  return (
    <>
      <Stack spacing={2} sx={{ p: 1 }}>
        {/* Modal Top Header */}
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1}>
            <PublishedWithChanges color="primary" />
            <Typography variant="h6" fontWeight="bold">
              Convert Schedule {scheduleCode ? `#${scheduleCode}` : schedule?.pk ? `#${schedule.pk}` : ''}
            </Typography>
          </Stack>
          <IconButton onClick={onClose} size="small" aria-label="Close modal">
            <Close color="error" />
          </IconButton>
        </Stack>
        <Divider />

        {/* Mutation Error Alert */}
        {conversionMutation.isError && (
          <Alert severity="error">
            {conversionMutation.error?.message || 'Error occurred during conversion'}
          </Alert>
        )}

        {/* Available Products Error Alert */}
        {isAvailableProductsError && (
          <Alert severity="warning">
            {(availableProductsError as any)?.message ||
              'Unable to load available conversion products from server.'}
          </Alert>
        )}

        {/* Calculation Error Alert */}
        {calculationErrorMessage && (
          <Alert severity="warning">
            {calculationErrorMessage}
          </Alert>
        )}

        {/* SECTION 1: Source Article */}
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
            <Stack direction="row" alignItems="center" spacing={1}>
              <Inventory2Outlined fontSize="small" color="primary" />
              <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">
                1. Source Article Details
              </Typography>
            </Stack>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="caption" color="text.secondary">
                  Product Code & Name
                </Typography>
                <Typography variant="body2" fontWeight="600">
                  {sourceArticleCode || '—'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {schedule?.name || schedule?.productName || '—'}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="caption" color="text.secondary">
                  Customer & Site
                </Typography>
                <Typography variant="body2" fontWeight="600">
                  {schedule?.customerName || customerCode || '—'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {siteCode || 'Main Site'}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="caption" color="text.secondary">
                  Plant / Machine
                </Typography>
                <Typography variant="body2" fontWeight="600">
                  {schedule?.machineName ||
                    (schedule?.machineId ? `Plant ${schedule.machineId}` : '—')}
                </Typography>
                <Chip
                  size="small"
                  label={schedule?.status || 'Pending'}
                  color={
                    schedule?.status === 'completed'
                      ? 'success'
                      : schedule?.status === 'in_progress'
                        ? 'warning'
                        : 'info'
                  }
                  sx={{ mt: 0.5, height: 20, fontSize: '0.75rem' }}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Typography variant="caption" color="text.secondary">
                  Quantities (Total / Effective Available)
                </Typography>
                <Typography variant="body2">
                  Total: <strong>{totalQty}</strong> | Produced: <strong>{producedQty}</strong>
                </Typography>
                <Typography variant="body2" color="primary.main" fontWeight="bold">
                  Effective Available: {effectiveAvailableQuantity}
                </Typography>
                {quantityLeftByDispatch != null && (
                  <Typography variant="caption" display="block" color="text.secondary">
                    Left by Dispatch: <strong>{quantityLeftByDispatch}</strong>
                    {quantityLeftByDelivery != null ? ` | Delivery: ${quantityLeftByDelivery}` : ''}
                  </Typography>
                )}
              </Grid>
            </Grid>
          </Stack>
        </Paper>

        {/* SECTION 2 & 3: Target Article & Conversion Quantities */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 2,
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          {/* SECTION 2: Target Article */}
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              height: '100%',
              borderRadius: 1.5,
              borderColor: '#e2e8f0',
              boxSizing: 'border-box',
              minWidth: 0,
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
                options={
                  Array.isArray(systemArticlesResponse)
                    ? systemArticlesResponse
                    : (systemArticlesResponse?.data || [])
                }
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
                renderInput={(params) => {
                  const systemArticles = Array.isArray(systemArticlesResponse)
                    ? systemArticlesResponse
                    : (systemArticlesResponse?.data || []);
                  return (
                    <TextField
                      {...params}
                      label="Target Product / Article"
                      placeholder="Search by article name or code..."
                      required
                      helperText={
                        systemArticles.length === 0 && !isLoadingSystemArticles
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
                  );
                }}
              />
            </Stack>
          </Paper>

          {/* SECTION 3: Conversion Quantities */}
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              height: '100%',
              borderRadius: 1.5,
              borderColor: '#e2e8f0',
              boxSizing: 'border-box',
              minWidth: 0,
            }}
          >
            <Stack spacing={1.5}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <CalculateOutlined fontSize="small" color="primary" />
                <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">
                  3. Conversion Quantities
                </Typography>
              </Stack>

              <Stack direction="row" spacing={1} alignItems="center">
                <TextField
                  label="Source Qty to Convert"
                  type="number"
                  fullWidth
                  value={sourceQty}
                  onChange={(e) => setSourceQty(e.target.value)}
                  error={isQtyInvalid}
                  helperText={
                    effectiveAvailableQuantity > 0
                      ? `Effective available: ${effectiveAvailableQuantity}`
                      : 'Total scheduled qty: ' + totalQty
                  }
                  inputProps={{ min: 0.01, step: 'any' }}
                />

                {effectiveAvailableQuantity > 0 && (
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => setSourceQty(String(effectiveAvailableQuantity))}
                    sx={{ whiteSpace: 'nowrap', height: 40 }}
                  >
                    Fill Max
                  </Button>
                )}
              </Stack>

              {/* Conversion Flow Indicator */}
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-around"
                sx={{
                  p: 1,
                  bgcolor: '#f8fafc',
                  border: '1px dashed #cbd5e1',
                  borderRadius: 1,
                }}
              >
                <Box textAlign="center">
                  <Typography variant="caption" color="text.secondary">
                    Source Consumed
                  </Typography>
                  <Typography variant="body1" fontWeight="bold" color="error.main">
                    -{sourceQtyConsumed}
                  </Typography>
                </Box>

                <ArrowForward color="action" fontSize="small" />

                <Box textAlign="center">
                  <Typography variant="caption" color="text.secondary">
                    Ratio
                  </Typography>
                  <Typography variant="body2" fontWeight="600">
                    1 : {conversionRatio}
                  </Typography>
                </Box>

                <ArrowForward color="action" fontSize="small" />

                <Box textAlign="center">
                  <Typography variant="caption" color="text.secondary">
                    Target Generated
                  </Typography>
                  <Typography variant="body1" fontWeight="bold" color="success.main" sx={{ minHeight: '24px' }}>
                    {isCalculationSuccess && targetQtyGenerated != null ? `+${targetQtyGenerated}` : ''}
                  </Typography>
                </Box>
              </Stack>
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
              ) : isCalculationSuccess ? (
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <CheckCircleOutline fontSize="small" color="success" />
                  <Typography variant="caption" color="success.main" fontWeight="600">
                    Calculation Loaded
                  </Typography>
                </Stack>
              ) : null}
            </Stack>

            <Grid container spacing={2}>
              <Grid item xs={6} sm={6}>
                <Box sx={{ p: 1.5, bgcolor: '#fef2f2', borderRadius: 1, textAlign: 'center' }}>
                  <Typography variant="caption" color="error.dark">
                    Source Quantity Consumed
                  </Typography>
                  <Typography variant="h6" fontWeight="bold" color="error.main">
                    {sourceQtyConsumed}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {sourceArticleCode}
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={6} sm={6}>
                <Box sx={{ p: 1.5, bgcolor: '#f0fdf4', borderRadius: 1, textAlign: 'center' }}>
                  <Typography variant="caption" color="success.dark">
                    Target Quantity Generated
                  </Typography>
                  <Typography variant="h6" fontWeight="bold" color="success.main" sx={{ minHeight: '32px' }}>
                    {isCalculationSuccess && targetQtyGenerated != null ? targetQtyGenerated : ''}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {isLukCode(targetArticleCode)
                      ? targetArticle?.ArticleName || targetArticle?.name || '—'
                      : targetArticleCode || '—'}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Stack>
        </Paper>

        {/* SECTION 5: Impacted Schedules */}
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
                    // Actual API data exclusively - projected/mock rows removed
                    schedulesImpacted.map((item: any, index: number) => {
                      const code =
                        item?.scheduleCode ||
                        item?.code ||
                        item?.id ||
                        scheduleCode ||
                        '—';
                      const voucher =
                        item?.salesVoucher ||
                        item?.voucher ||
                        item?.voucherCode ||
                        schedule?.voucher ||
                        '—';
                      const artCode =
                        item?.articleCode ||
                        item?.productCode ||
                        item?.article ||
                        item?.sourceArticle ||
                        calcData?.sourceArticle ||
                        (index === 0 ? sourceArticleCode : targetArticleCode);
                      const artName =
                        item?.articleName ||
                        item?.productName ||
                        item?.sourceArticleName ||
                        item?.name ||
                        item?.description ||
                        calcData?.sourceArticleName ||
                        (index === 0
                          ? schedule?.name || schedule?.productName
                          : targetArticle?.ArticleName || targetArticle?.name || 'Target Product');
                      const allocatedDeductionVal =
                        item?.allocatedDeduction ??
                        item?.deduction ??
                        item?.adjustment ??
                        item?.sourceQtyConsumed ??
                        (index === 0 ? sourceQtyConsumed : 0);
                      const remainingScheduledQtyVal =
                        item?.remainingScheduledQty ??
                        item?.remainingQty ??
                        item?.resultingQty ??
                        (index === 0
                          ? remainingSourceBalance
                          : targetQtyGenerated ?? numSourceQty * conversionRatio);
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
                    // When actual API data is not yet available, show status guidance instead of mock rows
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
                            Select a target article and conversion quantity to fetch impacted schedules from API.
                          </Typography>
                        ) : isCalculationError || calculationErrorMessage ? (
                          <Typography variant="body2" color="error.main">
                            {calculationErrorMessage ||
                              'Calculation service error. Unable to load impacted schedules.'}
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

        <Divider sx={{ my: 1 }} />

        {/* Modal Bottom Action Buttons */}
        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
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
              !isConversionConfirmed ||
              isQtyInvalid
            }
          >
            {conversionMutation.isPending
              ? 'Converting...'
              : isCalculating
                ? 'Calculating...'
                : 'Convert'}
          </Button>
        </Stack>
      </Stack>
      <Toaster />
    </>
  );
}
