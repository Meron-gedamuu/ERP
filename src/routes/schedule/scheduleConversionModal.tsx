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
  Tooltip,
  useTheme,
} from '@mui/material';
import {
  Close,
  PublishedWithChanges,
  Inventory2Outlined,
  CalculateOutlined,
  PlaylistAddCheckOutlined,
  ShuffleOutlined,
  CheckCircleOutline,
  DeleteOutline,
  WarningAmber,
  InfoOutlined,
  Add,
} from '@mui/icons-material';
import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import toast, { Toaster } from 'react-hot-toast';
import getAvailableProductsConversion from '../../api/schedule/getAvailableProductsForConversion';
import getScheduleProductConversion from '../../api/schedule/calculateScheduleProductConversion';
import submitScheduleProductConversion from '../../api/schedule/submitScheduleProductConversion';
import getItems from '../../api/Warehouse/item/getItems';
import { BranchContext } from '../../components/context/branchContext';
import match from 'autosuggest-highlight/match';
import parse from 'autosuggest-highlight/parse';

interface IScheduleConversionModalProps {
  schedule: any;
  onClose: () => void;
  excludeScheduleCode?: boolean;
  fallbackProducts?: any[];
}

interface ISelectedTargetProduct {
  id: string;
  code: string;
  name: string;
  grade?: string;
  unitPrice?: number;
  targetQty: string;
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
  fallbackProducts = [],
}: IScheduleConversionModalProps) {
  const queryClient = useQueryClient();
  const { activeBranch } = React.useContext(BranchContext);
  const theme = useTheme();
  const totalQty = Number(schedule?.quantity ?? schedule?.qty ?? 0);
  const producedQty = Number(schedule?.producedQuantity ?? schedule?.qty_now ?? 0);
  const availableRemainingQty = Math.max(0, totalQty - producedQty);

  // Source unit price from actual schedule/recipe data
  const sourceUnitPrice = Number(
    schedule?.price ??
    schedule?.recipeCost ??
    schedule?.rate ??
    schedule?.unitPrice ??
    schedule?.unitAmnt ??
    0
  );

  const currencySymbol = String(schedule?.currency || 'SAR');

  const formatCurrency = (val: number): string => {
    return `${currencySymbol} ${Number(val || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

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

  // 1. Available Products Service (GET schedule/conversion/available)
  const {
    data: availableProductsResponse,
    isLoading: isLoadingAvailableProducts,
    isError: isAvailableProductsError,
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

  // Response mapping for available products: trace GET /api/schedule/conversion/available response, identify the article-list property, and map code and name into dropdown options
  const { data: products, isLoading: productsLoading } = useQuery({
    queryKey: ['get_Products', activeBranch],
    queryFn: () => getItems({ branch: activeBranch, type: 2 }),
  })

  // Multi-target products state: list of target products to convert into
  const [selectedProducts, setSelectedProducts] = useState<ISelectedTargetProduct[]>([]);
  const [targetInputValue, setTargetInputValue] = useState<string>('');

  // Per-product independent calculation queries using TanStack React Query
  const calcQueries = useQueries({
    queries: selectedProducts.map((p) => {
      const numTarget = Math.max(0.0001, Number(p.targetQty) || 0.0001);
      return {
        queryKey: [
          'calculate_schedule_conversion',
          sourceArticleCode,
          p.code,
          numTarget,
          excludeScheduleCode ? '' : scheduleCode,
          siteCode,
          customerCode,
        ],
        queryFn: () =>
          getScheduleProductConversion({
            sourceArticle: sourceArticleCode,
            targetArticle: p.code,
            sourceQty: numTarget,
            site: siteCode || undefined,
            customer: customerCode || undefined,
            scheduleCode: excludeScheduleCode ? undefined : (scheduleCode || undefined),
          }),
        enabled: Boolean(sourceArticleCode && p.code),
        staleTime: 30 * 1000,
      };
    }),
  });

  // Calculate each product independently using existing conversion rules and actual prices
  const enrichedProducts = useMemo(() => {
    return selectedProducts.map((item, index) => {
      const query = calcQueries[index];
      const rawRes = query?.data;
      const calcData =
        rawRes?.data && typeof rawRes.data === 'object' && !Array.isArray(rawRes.data)
          ? rawRes.data
          : rawRes?.result && typeof rawRes.result === 'object' && !Array.isArray(rawRes.result)
            ? rawRes.result
            : rawRes;

      const ratio =
        Number(
          calcData?.ratio ??
          calcData?.conversionRatio ??
          calcData?.conversionFactor ??
          calcData?.factor ??
          1
        ) || 1;

      const targetQty = Math.max(0, Number(item.targetQty) || 0);

      // Conversion rule: targetQty = sourceQty * ratio, so sourceQty = targetQty / ratio
      const sourceQtyConsumed =
        calcData?.sourceQtyConsumed != null
          ? Number(calcData.sourceQtyConsumed)
          : calcData?.sourceQty != null
            ? Number(calcData.sourceQty)
            : calcData?.deductedQty != null
              ? Number(calcData.deductedQty)
              : ratio > 0
                ? targetQty / ratio
                : targetQty;

      const targetQtyGenerated =
        calcData?.targetQtyGenerated != null
          ? Number(calcData.targetQtyGenerated)
          : calcData?.targetQty != null
            ? Number(calcData.targetQty)
            : calcData?.convertedQty != null
              ? Number(calcData.convertedQty)
              : targetQty;

      // Actual price: extract from backend calc response, item master, or ratio-adjusted source price
      const unitPrice = Number(
        calcData?.targetPrice ??
        calcData?.price ??
        calcData?.unitPrice ??
        item.unitPrice ??
        (sourceUnitPrice > 0 && ratio > 0 ? sourceUnitPrice / ratio : 0)
      );

      const targetValue = targetQty * unitPrice;
      const sourceValue = sourceQtyConsumed * sourceUnitPrice;

      const schedulesImpacted = Array.isArray(calcData?.schedulesImpacted)
        ? calcData.schedulesImpacted
        : Array.isArray(calcData?.impactedSchedules)
          ? calcData.impactedSchedules
          : [];

      const errorMessage =
        (query?.error as any)?.message ||
        (calcData?.success === false ? calcData?.message : null) ||
        (calcData?.canConvert === false
          ? calcData?.message || 'Conversion not supported for this product pair.'
          : null);

      return {
        ...item,
        ratio,
        targetQty,
        sourceQtyConsumed,
        targetQtyGenerated,
        unitPrice,
        targetValue,
        sourceValue,
        calcData,
        isLoading: Boolean(query?.isLoading),
        isSuccess: Boolean(query?.isSuccess),
        isError: Boolean(query?.isError),
        errorMessage,
        schedulesImpacted,
      };
    });
  }, [selectedProducts, calcQueries, sourceUnitPrice]);

  // Overall effective available source quantity
  const effectiveAvailableQuantity = useMemo(() => {
    for (const p of enrichedProducts) {
      if (p.calcData?.effectiveAvailableQuantity != null) {
        return Number(p.calcData.effectiveAvailableQuantity);
      }
    }
    return availableRemainingQty > 0 ? availableRemainingQty : totalQty;
  }, [enrichedProducts, availableRemainingQty, totalQty]);

  // Consolidated source consumed across all target products
  const totalSourceConsumed = useMemo(() => {
    return enrichedProducts.reduce((sum, p) => sum + p.sourceQtyConsumed, 0);
  }, [enrichedProducts]);

  // Consolidated target quantity generated across all target products
  const totalTargetGenerated = useMemo(() => {
    return enrichedProducts.reduce((sum, p) => sum + p.targetQty, 0);
  }, [enrichedProducts]);

  // Consolidated actual price values
  const totalSourceValueConsumed = useMemo(() => {
    return totalSourceConsumed * sourceUnitPrice;
  }, [totalSourceConsumed, sourceUnitPrice]);

  const totalTargetValueGenerated = useMemo(() => {
    return enrichedProducts.reduce((sum, p) => sum + p.targetValue, 0);
  }, [enrichedProducts]);

  const totalAvailableSourceValue = useMemo(() => {
    return effectiveAvailableQuantity * sourceUnitPrice;
  }, [effectiveAvailableQuantity, sourceUnitPrice]);

  // Live balance difference
  const sourceBalanceDiff = useMemo(() => {
    return effectiveAvailableQuantity - totalSourceConsumed;
  }, [effectiveAvailableQuantity, totalSourceConsumed]);

  const remainingSourceValue = useMemo(() => {
    return sourceBalanceDiff * sourceUnitPrice;
  }, [sourceBalanceDiff, sourceUnitPrice]);

  // Live balance state
  const balanceState = useMemo<'EMPTY' | 'EXACT' | 'REMAINING' | 'OVER'>(() => {
    if (enrichedProducts.length === 0) return 'EMPTY';
    if (Math.abs(sourceBalanceDiff) < 0.001) return 'EXACT';
    if (sourceBalanceDiff > 0.001) return 'REMAINING';
    return 'OVER';
  }, [enrichedProducts.length, sourceBalanceDiff]);

  // Maximum affordable quantity for each product:
  // For product i: max source it can afford = available - sum(other products' source)
  // Max affordable target quantity = maxSourceForThisProduct * ratio
  const productsWithAffordability = useMemo(() => {
    return enrichedProducts.map((item, index) => {
      const otherItemsConsumed = enrichedProducts.reduce((sum, p, idx) => {
        return idx !== index ? sum + p.sourceQtyConsumed : sum;
      }, 0);

      const sourceAvailableForItem = Math.max(0, effectiveAvailableQuantity - otherItemsConsumed);
      const maxAffordableQty = sourceAvailableForItem * item.ratio;

      return {
        ...item,
        maxAffordableQty,
      };
    });
  }, [enrichedProducts, effectiveAvailableQuantity]);

  // Add a product from the dropdown
  const handleAddProduct = (newProduct: any) => {
    if (!newProduct) return;
    const code = String(newProduct.code || newProduct.productCode || newProduct.articleCode || '').trim();
    if (!code) return;

    const existingIndex = selectedProducts.findIndex(
      (p) => p.code.toLowerCase() === code.toLowerCase()
    );
    if (existingIndex >= 0) {
      toast('Product is already added in the conversion list', { icon: 'ℹ️' });
      return;
    }

    const name = cleanDescription(newProduct.name || newProduct.productName || newProduct.articleName || code);
    const grade = formatGradeDisplay(newProduct.grade || newProduct.uom || '');
    const unitPrice = Number(newProduct.unitPrice || 0);

    // Initial quantity default:
    // If first product: fill availableRemainingQty or totalQty (single-item behavior preserved)
    // If subsequent product: fill remaining source balance
    const defaultQty =
      selectedProducts.length === 0
        ? (availableRemainingQty > 0 ? availableRemainingQty : totalQty)
        : Math.max(0, sourceBalanceDiff);

    setSelectedProducts((prev) => [
      ...prev,
      {
        id: `${code}_${Date.now()}`,
        code,
        name,
        grade,
        unitPrice,
        targetQty: defaultQty > 0 ? String(Number(defaultQty.toFixed(2))) : '0',
      },
    ]);
  };

  // Dedicated quantity change for a product
  const handleQuantityChange = (index: number, val: string) => {
    setSelectedProducts((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], targetQty: val };
      return next;
    });
  };

  // Set maximum affordable quantity for a product
  const handleSetMaxQuantity = (index: number, maxQty: number) => {
    setSelectedProducts((prev) => {
      const next = [...prev];
      const cleanQty = Number(maxQty.toFixed(2));
      next[index] = { ...next[index], targetQty: String(cleanQty) };
      return next;
    });
  };

  // Remove a product from the list
  const handleRemoveProduct = (index: number) => {
    setSelectedProducts((prev) => prev.filter((_, i) => i !== index));
  };

  // Consolidated impacted schedules combining API data
  const consolidatedImpactedSchedules = useMemo(() => {
    const list: any[] = [];
    const seenKeys = new Set<string>();

    if (productsWithAffordability.length === 0) {
      return list;
    }

    // 1. Source schedule deduction row
    list.push({
      scheduleCode: scheduleCode || schedule?.code || schedule?.id || '—',
      salesVoucher: schedule?.salesVoucher || schedule?.voucher || schedule?.voucherCode || '—',
      articleCode: sourceArticleCode,
      articleName: schedule?.name || schedule?.productName || 'Source Product',
      allocatedDeduction: Number(totalSourceConsumed.toFixed(2)),
      remainingScheduledQty: Number(Math.max(0, sourceBalanceDiff).toFixed(2)),
      status: Math.abs(sourceBalanceDiff) < 0.001 ? 'Fully Converted' : 'Deducted',
      isSource: true,
    });

    // 2. Each target product generated row
    for (const item of productsWithAffordability) {
      list.push({
        scheduleCode: scheduleCode ? `${scheduleCode}-NEW` : 'New Schedule',
        salesVoucher: schedule?.salesVoucher || schedule?.voucher || schedule?.voucherCode || '—',
        articleCode: item.code,
        articleName: item.name,
        allocatedDeduction: `+${Number(item.targetQty).toFixed(2)}`,
        remainingScheduledQty: Number(item.targetQty).toFixed(2),
        status: 'Target Converted',
        isTarget: true,
      });
    }

    // 3. Any additional schedules impacted from backend calculation responses
    for (const item of productsWithAffordability) {
      if (Array.isArray(item.schedulesImpacted)) {
        for (const s of item.schedulesImpacted) {
          const key = `${s?.scheduleCode || ''}_${s?.articleCode || ''}_${s?.allocatedDeduction || ''}`;
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            if (s?.articleCode !== sourceArticleCode && s?.articleCode !== item.code) {
              list.push(s);
            }
          }
        }
      }
    }

    return list;
  }, [
    productsWithAffordability,
    scheduleCode,
    schedule,
    sourceArticleCode,
    totalSourceConsumed,
    sourceBalanceDiff,
  ]);

  // Submission handler
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isAnyLoading = productsWithAffordability.some((p) => p.isLoading);
  const isAnyError = productsWithAffordability.some((p) => Boolean(p.errorMessage));

  const handleConvert = async () => {
    if (isSubmitting) return;

    if (productsWithAffordability.length === 0) {
      toast.error('Please select at least one target product.');
      return;
    }

    if (balanceState === 'OVER') {
      toast.error('Total source required exceeds available quantity. Please adjust quantities.');
      return;
    }

    for (const item of productsWithAffordability) {
      if (Number(item.targetQty) <= 0) {
        toast.error(`Please enter a valid target quantity for ${item.name || item.code}.`);
        return;
      }
      if (item.errorMessage) {
        toast.error(`Cannot convert ${item.name || item.code}: ${item.errorMessage}`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      // If single product: exact single submission preserving backwards compatibility
      if (productsWithAffordability.length === 1) {
        const item = productsWithAffordability[0];
        const payload: any = {
          targetArticle: item.code,
          sourceQty: String(item.sourceQtyConsumed),
          customer: customerCode || undefined,
          site: siteCode || undefined,
          sourceArticle: sourceArticleCode,
        };
        if (!excludeScheduleCode && scheduleCode) {
          payload.scheduleCode = scheduleCode;
        }

        const data = await submitScheduleProductConversion(payload);
        const resData = data?.data || data;
        const hasError =
          data?.success === false ||
          resData?.success === false ||
          Boolean(data?.error) ||
          Boolean(resData?.error);

        if (hasError) {
          toast.error(
            data?.message || resData?.message || data?.error || resData?.error || 'Conversion failed.'
          );
          setIsSubmitting(false);
          return;
        }
      } else {
        // Multiple target products: convert each product sequentially
        for (let i = 0; i < productsWithAffordability.length; i++) {
          const item = productsWithAffordability[i];
          const payload: any = {
            targetArticle: item.code,
            sourceQty: String(item.sourceQtyConsumed),
            customer: customerCode || undefined,
            site: siteCode || undefined,
            sourceArticle: sourceArticleCode,
          };
          if (!excludeScheduleCode && scheduleCode) {
            payload.scheduleCode = scheduleCode;
          }

          const data = await submitScheduleProductConversion(payload);
          const resData = data?.data || data;
          const hasError =
            data?.success === false ||
            resData?.success === false ||
            Boolean(data?.error) ||
            Boolean(resData?.error);

          if (hasError) {
            toast.error(
              `Failed on ${item.name || item.code}: ${data?.message || resData?.message || 'Conversion failed.'}`
            );
            setIsSubmitting(false);
            return;
          }
        }
      }

      toast.success('Converted successfully!');
      queryClient.invalidateQueries({ queryKey: ['get_schedules'] });
      queryClient.invalidateQueries({ queryKey: ['plant_schedules'] });
      onClose();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to submit conversion');
    } finally {
      setIsSubmitting(false);
    }
  };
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
                {sourceUnitPrice > 0 && (
                  <Typography variant="caption" color="primary.main" fontWeight="600" display="block">
                    Unit Price: {formatCurrency(sourceUnitPrice)}
                  </Typography>
                )}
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
                  Quantities & Value
                </Typography>
                <Typography variant="body2">
                  Total: <strong>{totalQty}</strong> | Produced: <strong>{producedQty}</strong>
                </Typography>
                <Typography variant="body2" color="primary.main" fontWeight="bold">
                  Effective Available: {effectiveAvailableQuantity}
                </Typography>
                {sourceUnitPrice > 0 && (
                  <Typography variant="caption" display="block" color="text.secondary">
                    Total Value: <strong>{formatCurrency(totalAvailableSourceValue)}</strong>
                  </Typography>
                )}
              </Grid>
            </Grid>
          </Stack>
        </Paper>

        {/* SECTION 2 & 3: Multi-Target Product Selection & Dedicated Quantities */}
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            borderRadius: 1.5,
            borderColor: '#e2e8f0',
          }}
        >
          <Stack spacing={2}>
            {/* Header & Product Dropdown */}
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'stretch', md: 'center' }}
              justifyContent="space-between"
              spacing={1.5}
            >
              <Stack direction="row" alignItems="center" spacing={1}>
                <ShuffleOutlined fontSize="small" color="primary" />
                <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">
                  2. Target Products Selection ({productsWithAffordability.length} selected)
                </Typography>
              </Stack>

              <Box sx={{ minWidth: { xs: '100%', md: 360 } }}>
                <Autocomplete
                  options={
                    products || []
                  }
                  renderInput={(params) => <TextField {...params}
                    label={`Target Product`}
                  />}
                  sx={{
                    width: '100%',
                  }}
                  value={null}
                  inputValue={targetInputValue}
                  onInputChange={(_, newInputValue) => setTargetInputValue(newInputValue)}
                  onChange={(_, newValue) => {
                    if (newValue) {
                      handleAddProduct(newValue);
                      setTargetInputValue('');
                    }
                  }}
                  getOptionLabel={(option: any) => `${option.ArticleName}`}
                  renderOption={(props, option, { inputValue }) => {
                    const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
                    const nameParts = parse(option.ArticleName, nameMatches);
                    const codeMatches = match(option.ArticleCode, inputValue, { insideWords: true });
                    const codeParts = parse(option.ArticleCode, codeMatches);
                    return (

                      <Box component='li' sx={{ display: "flex" }} {...props} >
                        <li style={{ flexGrow: 1 }}>
                          <div>
                            {nameParts.map((part: any, index: number) => (
                              <span
                                key={index}
                                style={{
                                  fontWeight: part.highlight ? 700 : 400,
                                  color: part.highlight ? theme.palette.primary.main : 'inherit',
                                }}
                              >
                                {part.text.toLowerCase()}
                              </span>
                            ))}
                          </div>
                        </li>

                        <li>
                          <div>
                            {codeParts.map((part: any, index: number) => (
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
                          </div>
                        </li>

                      </Box>

                    );
                  }}
                />
              </Box>
            </Stack>

            {/* Selected Target Products Dedicated Table */}
            {productsWithAffordability.length > 0 ? (
              <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 1 }}>
                <Table size="small" aria-label="Selected target products table">
                  <TableHead sx={{ bgcolor: '#f8fafc' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 'bold' }}>Target Product</TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }} width={240}>
                        Target Qty to Convert
                      </TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }} align="center" width={110}>
                        Ratio (1:R)
                      </TableCell>
                      <TableCell sx={{ fontWeight: 'bold' }} align="right" width={140}>
                        Source Consumed
                      </TableCell>
                      {sourceUnitPrice > 0 && (
                        <TableCell sx={{ fontWeight: 'bold' }} align="right" width={140}>
                          Target Value
                        </TableCell>
                      )}
                      <TableCell sx={{ fontWeight: 'bold' }} align="center" width={70}>
                        Action
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {productsWithAffordability.map((item, index) => {
                      const maxAffordable = item.maxAffordableQty;
                      const isOver = item.sourceQtyConsumed > effectiveAvailableQuantity;

                      return (
                        <TableRow key={item.id || item.code} sx={{ bgcolor: isOver ? '#fff5f5' : 'inherit' }}>
                          <TableCell>
                            <Stack spacing={0.25}>
                              <Typography variant="body2" fontWeight="600">
                                {item.code}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {item.name} {item.grade ? `(${item.grade})` : ''}
                              </Typography>
                              {item.unitPrice > 0 && (
                                <Typography variant="caption" color="text.secondary">
                                  Price: {formatCurrency(item.unitPrice)}
                                </Typography>
                              )}
                              {item.errorMessage && (
                                <Typography variant="caption" color="error.main" fontWeight="600">
                                  {item.errorMessage}
                                </Typography>
                              )}
                            </Stack>
                          </TableCell>

                          <TableCell>
                            <Stack spacing={0.75}>
                              <Stack direction="row" spacing={1} alignItems="center">
                                <TextField
                                  size="small"
                                  type="number"
                                  value={item.targetQty}
                                  onChange={(e) => handleQuantityChange(index, e.target.value)}
                                  inputProps={{ min: 0.01, step: 'any' }}
                                  fullWidth
                                  sx={{
                                    '& .MuiInputBase-input': {
                                      py: 0.75,
                                      fontSize: '0.875rem',
                                      fontWeight: '600',
                                    },
                                  }}
                                />
                                {maxAffordable > 0 && (
                                  <Tooltip title={`Set to maximum affordable quantity: ${maxAffordable.toFixed(2)}`}>
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      onClick={() => handleSetMaxQuantity(index, maxAffordable)}
                                      sx={{
                                        whiteSpace: 'nowrap',
                                        py: 0.5,
                                        px: 1,
                                        fontSize: '0.72rem',
                                        minWidth: 'auto',
                                        height: 32,
                                      }}
                                    >
                                      Max
                                    </Button>
                                  </Tooltip>
                                )}
                              </Stack>
                              <Typography variant="caption" color="text.secondary">
                                Max Affordable: <strong>{maxAffordable > 0 ? maxAffordable.toFixed(2) : '0.00'}</strong>
                              </Typography>
                            </Stack>
                          </TableCell>

                          <TableCell align="center">
                            {item.isLoading ? (
                              <CircularProgress size={14} />
                            ) : (
                              <Chip
                                size="small"
                                label={`1 : ${item.ratio}`}
                                variant="outlined"
                                color="primary"
                                sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }}
                              />
                            )}
                          </TableCell>

                          <TableCell align="right">
                            <Stack spacing={0.25} alignItems="flex-end">
                              <Typography
                                variant="body2"
                                fontWeight="bold"
                                color={isOver ? 'error.main' : 'text.primary'}
                              >
                                -{item.sourceQtyConsumed.toFixed(2)}
                              </Typography>
                              {sourceUnitPrice > 0 && (
                                <Typography variant="caption" color="text.secondary">
                                  -{formatCurrency(item.sourceValue)}
                                </Typography>
                              )}
                            </Stack>
                          </TableCell>

                          {sourceUnitPrice > 0 && (
                            <TableCell align="right">
                              <Stack spacing={0.25} alignItems="flex-end">
                                <Typography variant="body2" fontWeight="600" color="success.main">
                                  {formatCurrency(item.targetValue)}
                                </Typography>
                              </Stack>
                            </TableCell>
                          )}

                          <TableCell align="center">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleRemoveProduct(index)}
                              aria-label="Remove product"
                            >
                              <DeleteOutline fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box
                sx={{
                  py: 4,
                  textAlign: 'center',
                  bgcolor: '#f8fafc',
                  border: '1px dashed #cbd5e1',
                  borderRadius: 1,
                }}
              >
                <ShuffleOutlined sx={{ fontSize: 36, color: 'text.secondary', mb: 1 }} />
                <Typography variant="body2" fontWeight="600" color="text.secondary">
                  No target products selected yet
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Search and add one or more target products from the dropdown above to start conversion.
                </Typography>
              </Box>
            )}

            {/* LIVE BALANCE INDICATOR BAR */}
            {productsWithAffordability.length > 0 && (
              <Paper
                variant="outlined"
                sx={{
                  p: 1.5,
                  borderRadius: 1,
                  bgcolor:
                    balanceState === 'EXACT'
                      ? '#f0fdf4'
                      : balanceState === 'REMAINING'
                        ? '#eff6ff'
                        : '#fef2f2',
                  borderColor:
                    balanceState === 'EXACT'
                      ? '#86efac'
                      : balanceState === 'REMAINING'
                        ? '#93c5fd'
                        : '#fca5a5',
                }}
              >
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={6} md={4}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      {balanceState === 'EXACT' ? (
                        <CheckCircleOutline color="success" />
                      ) : balanceState === 'REMAINING' ? (
                        <InfoOutlined color="primary" />
                      ) : (
                        <WarningAmber color="error" />
                      )}
                      <Box>
                        <Typography
                          variant="subtitle2"
                          fontWeight="bold"
                          color={
                            balanceState === 'EXACT'
                              ? 'success.dark'
                              : balanceState === 'REMAINING'
                                ? 'primary.dark'
                                : 'error.dark'
                          }
                        >
                          {balanceState === 'EXACT'
                            ? 'Exact Balance (100% Allocated)'
                            : balanceState === 'REMAINING'
                              ? 'Remaining Source Available'
                              : 'Exceeds Available Source'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {balanceState === 'EXACT'
                            ? 'Source scheduled quantity is fully allocated.'
                            : balanceState === 'REMAINING'
                              ? `${sourceBalanceDiff.toFixed(2)} units available to convert.`
                              : `Additional ${Math.abs(sourceBalanceDiff).toFixed(2)} units required.`}
                        </Typography>
                      </Box>
                    </Stack>
                  </Grid>

                  <Grid item xs={6} sm={3} md={4} textAlign={{ xs: 'left', sm: 'center' }}>
                    <Typography variant="caption" color="text.secondary" display="block">
                      Source Balance
                    </Typography>
                    <Typography
                      variant="body1"
                      fontWeight="bold"
                      color={
                        balanceState === 'EXACT'
                          ? 'success.main'
                          : balanceState === 'REMAINING'
                            ? 'primary.main'
                            : 'error.main'
                      }
                    >
                      {balanceState === 'EXACT'
                        ? '0.00'
                        : balanceState === 'REMAINING'
                          ? `+${sourceBalanceDiff.toFixed(2)}`
                          : `-${Math.abs(sourceBalanceDiff).toFixed(2)}`}
                    </Typography>
                  </Grid>

                  <Grid item xs={6} sm={3} md={4} textAlign="right">
                    <Typography variant="caption" color="text.secondary" display="block">
                      Live Value Balance
                    </Typography>
                    <Typography
                      variant="body2"
                      fontWeight="bold"
                      color={
                        balanceState === 'EXACT'
                          ? 'success.main'
                          : balanceState === 'REMAINING'
                            ? 'primary.main'
                            : 'error.main'
                      }
                    >
                      {sourceUnitPrice > 0
                        ? balanceState === 'EXACT'
                          ? formatCurrency(0)
                          : balanceState === 'REMAINING'
                            ? `+${formatCurrency(remainingSourceValue)}`
                            : `-${formatCurrency(Math.abs(remainingSourceValue))}`
                        : '—'}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            )}
          </Stack>
        </Paper>

        {/* SECTION 4: Consolidated Summary */}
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
                  3. Consolidated Conversion Summary
                </Typography>
              </Stack>
              {isAnyLoading ? (
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <CircularProgress size={14} />
                  <Typography variant="caption" color="text.secondary">
                    Calculating with API...
                  </Typography>
                </Stack>
              ) : productsWithAffordability.length > 0 ? (
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <CheckCircleOutline fontSize="small" color="success" />
                  <Typography variant="caption" color="success.main" fontWeight="600">
                    Calculations Synchronized
                  </Typography>
                </Stack>
              ) : null}
            </Stack>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <Box sx={{ p: 1.5, bgcolor: '#fef2f2', borderRadius: 1, textAlign: 'center' }}>
                  <Typography variant="caption" color="error.dark">
                    Total Source Consumed
                  </Typography>
                  <Typography variant="h6" fontWeight="bold" color="error.main">
                    {totalSourceConsumed.toFixed(2)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {sourceArticleCode} ({effectiveAvailableQuantity} available)
                  </Typography>
                  {sourceUnitPrice > 0 && (
                    <Typography variant="caption" display="block" color="error.dark" fontWeight="600">
                      Value: {formatCurrency(totalSourceValueConsumed)}
                    </Typography>
                  )}
                </Box>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Box sx={{ p: 1.5, bgcolor: '#f0fdf4', borderRadius: 1, textAlign: 'center' }}>
                  <Typography variant="caption" color="success.dark">
                    Total Target Generated
                  </Typography>
                  <Typography variant="h6" fontWeight="bold" color="success.main">
                    {totalTargetGenerated.toFixed(2)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Across {productsWithAffordability.length} selected product(s)
                  </Typography>
                  {totalTargetValueGenerated > 0 && (
                    <Typography variant="caption" display="block" color="success.dark" fontWeight="600">
                      Value: {formatCurrency(totalTargetValueGenerated)}
                    </Typography>
                  )}
                </Box>
              </Grid>

              <Grid item xs={12} sm={4}>
                <Box
                  sx={{
                    p: 1.5,
                    bgcolor:
                      balanceState === 'EXACT'
                        ? '#f0fdf4'
                        : balanceState === 'REMAINING'
                          ? '#eff6ff'
                          : '#fef2f2',
                    borderRadius: 1,
                    textAlign: 'center',
                  }}
                >
                  <Typography
                    variant="caption"
                    color={
                      balanceState === 'EXACT'
                        ? 'success.dark'
                        : balanceState === 'REMAINING'
                          ? 'primary.dark'
                          : 'error.dark'
                    }
                  >
                    Remaining Source Balance
                  </Typography>
                  <Typography
                    variant="h6"
                    fontWeight="bold"
                    color={
                      balanceState === 'EXACT'
                        ? 'success.main'
                        : balanceState === 'REMAINING'
                          ? 'primary.main'
                          : 'error.main'
                    }
                  >
                    {balanceState === 'EXACT'
                      ? '0.00'
                      : balanceState === 'REMAINING'
                        ? `+${sourceBalanceDiff.toFixed(2)}`
                        : `-${Math.abs(sourceBalanceDiff).toFixed(2)}`}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {balanceState === 'EXACT'
                      ? 'Exact Balance'
                      : balanceState === 'REMAINING'
                        ? 'Available for allocation'
                        : 'Over-allocated'}
                  </Typography>
                  {sourceUnitPrice > 0 && (
                    <Typography
                      variant="caption"
                      display="block"
                      fontWeight="600"
                      color={
                        balanceState === 'EXACT'
                          ? 'success.dark'
                          : balanceState === 'REMAINING'
                            ? 'primary.dark'
                            : 'error.dark'
                      }
                    >
                      Value: {formatCurrency(remainingSourceValue)}
                    </Typography>
                  )}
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
                4. Impacted Schedules
              </Typography>
              {consolidatedImpactedSchedules.length > 0 && (
                <Chip
                  size="small"
                  label={`${consolidatedImpactedSchedules.length} row(s)`}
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
                  {consolidatedImpactedSchedules.length > 0 ? (
                    consolidatedImpactedSchedules.map((item: any, index: number) => {
                      const code = item?.scheduleCode || '—';
                      const voucher = item?.salesVoucher || '—';
                      const artCode = item?.articleCode || '—';
                      const artName = item?.articleName || '';
                      const allocatedDeductionVal = item?.allocatedDeduction ?? 0;
                      const remainingScheduledQtyVal = item?.remainingScheduledQty ?? 0;
                      const status = item?.status || 'Converted';
                      const isSourceRow = item?.isSource === true;

                      return (
                        <TableRow
                          key={index}
                          sx={{ bgcolor: isSourceRow ? 'inherit' : '#f0fdf4' }}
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
                              color: isSourceRow ? 'error.main' : 'success.main',
                              fontWeight: 'bold',
                            }}
                          >
                            {isSourceRow ? `-${allocatedDeductionVal}` : allocatedDeductionVal}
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
                              color={isSourceRow ? 'secondary' : 'success'}
                              variant={isSourceRow ? 'filled' : 'outlined'}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                        {isAnyLoading ? (
                          <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
                            <CircularProgress size={16} />
                            <Typography variant="body2">
                              Calculating impacted schedules from API...
                            </Typography>
                          </Stack>
                        ) : (
                          <Typography variant="body2">
                            Add target products to display impacted schedules.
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
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            size="small"
            startIcon={
              isSubmitting ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <PublishedWithChanges />
              )
            }
            onClick={handleConvert}
            disabled={
              isSubmitting ||
              isAnyLoading ||
              isAnyError ||
              productsWithAffordability.length === 0 ||
              totalSourceConsumed <= 0 ||
              balanceState === 'OVER'
            }
          >
            {isSubmitting
              ? 'Converting...'
              : isAnyLoading
                ? 'Calculating...'
                : 'Convert'}
          </Button>
        </Stack>
      </Stack>
      <Toaster />
    </>
  );
}
