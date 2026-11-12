import {
  Box,
  Stack,
  Typography,
  IconButton,
  Divider,
  Paper,
  Grid,
  CircularProgress,
  Alert,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useQuery } from '@tanstack/react-query';
import getMixDesign, { MixDesignData, MixDesignItem, MixDesignConsumption } from '../../../api/voucher/getMixDesign';

interface MixDesignPreviewProps {
  voucherNumber: string;
  close: () => void;
}

const formatNumber = (val: any, decimals = 2) => {
  if (val === null || val === undefined || val === '') return '-';
  const num = Number(val);
  if (isNaN(num)) return String(val);
  return num.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

const formatQty = (val: any) => {
  if (val === null || val === undefined || val === '') return '-';
  const num = Number(val);
  if (isNaN(num)) return String(val);
  return num.toLocaleString(undefined, { maximumFractionDigits: 4 });
};

export default function MixDesignPreview(props: MixDesignPreviewProps) {
  const { voucherNumber, close } = props;

  const {
    data: rawData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['voucher_mix_design', voucherNumber],
    queryFn: () => getMixDesign(voucherNumber),
    enabled: Boolean(voucherNumber),
  });

  const mixData: MixDesignData | undefined = (rawData as any)?.data ?? rawData;
  const rawMixDesign = mixData?.mixDesign;
  const mixDesignList: MixDesignItem[] = Array.isArray(rawMixDesign)
    ? rawMixDesign
    : rawMixDesign && typeof rawMixDesign === 'object'
    ? [rawMixDesign]
    : [];

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        width: { xs: '100vw', sm: 400, md: 440 },
        maxWidth: '100vw',
        p: 1.5,
        boxSizing: 'border-box',
        height: '100%',
        overflowY: 'auto',
      }}
    >
      {/* Drawer Header matching DocumentHistory pattern */}
      <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'space-between'}
      >
        <Typography fontWeight={'bold'}>
          Formulation
        </Typography>
        <IconButton onClick={close}>
          <CloseIcon fontSize="small" color="error" />
        </IconButton>
      </Stack>
      <Divider />

      {/* Content States */}
      {isLoading ? (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            py: 8,
            gap: 1.5,
          }}
        >
          <CircularProgress size={36} />
          <Typography variant="body2" color="text.secondary">
            Loading Formulation...
          </Typography>
        </Box>
      ) : isError ? (
        <Alert
          severity={(error as any)?.status === 404 ? 'info' : 'error'}
          sx={{ my: 2 }}
        >
          {(error as Error)?.message || 'Failed to load Formulation data.'}
        </Alert>
      ) : !voucherNumber ? (
        <Alert severity="warning" sx={{ my: 2 }}>
          No voucher identifier available for this document.
        </Alert>
      ) : (
        <>
          {/* Formulation Entries */}
          {mixDesignList.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <Typography variant="body2" color="text.secondary">
                No Formulation records found for this voucher.
              </Typography>
            </Box>
          ) : (
            mixDesignList.map((mixItem, index) => {
              const rawConsumptions = mixItem.consumptions;
              const consumptions: MixDesignConsumption[] = Array.isArray(rawConsumptions)
                ? rawConsumptions
                : rawConsumptions && typeof rawConsumptions === 'object'
                ? [rawConsumptions]
                : [];

              return (
                <Paper
                  key={index}
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    borderColor: '#e2e8f0',
                    bgcolor: '#fafbfc',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.5,
                  }}
                >
                  {/* Formulation Header Stats */}
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 1.5,
                      bgcolor: '#ffffff',
                      border: '1px solid #edf2f7',
                    }}
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent={mixDesignList.length > 1 ? "space-between" : "flex-end"}
                      sx={{ mb: 1.25 }}
                    >
                      {mixDesignList.length > 1 && (
                        <Typography variant="subtitle2" fontWeight={700} color="primary.main">
                          {`#${index + 1}`}
                        </Typography>
                      )}
                      <Box
                        sx={{
                          px: 1,
                          py: 0.25,
                          borderRadius: 1,
                          bgcolor: '#ecfdf5',
                          color: '#065f46',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                        }}
                      >
                        Total: {formatNumber(mixItem.totalCost)}
                      </Box>
                    </Stack>

                    <Grid container spacing={1} justifyContent="space-between">
                      <Grid item xs={6}>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Article
                        </Typography>
                        <Typography variant="body2" fontWeight={600} color="text.primary">
                          {mixItem.article || '-'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6} sx={{ textAlign: 'right' }}>
                        <Typography variant="caption" color="text.secondary" display="block" align="right">
                          Portion
                        </Typography>
                        <Typography variant="body2" fontWeight={600} color="text.primary" align="right">
                          {mixItem.portion !== undefined && mixItem.portion !== null
                            ? mixItem.portion
                            : '-'}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Box>

                  {/* Raw Materials Cards - Nested Indentation */}
                  <Box
                    sx={{
                      ml: { xs: 1.5, sm: 2.5 },
                      pl: { xs: 1.25, sm: 1.75 },
                      borderLeft: '2px solid #cbd5e1',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1,
                    }}
                  >
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color="text.secondary"
                        sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
                      >
                        Raw Materials
                      </Typography>
                      <Typography variant="caption" color="text.secondary" fontWeight={500}>
                        {consumptions.length} item{consumptions.length === 1 ? '' : 's'}
                      </Typography>
                    </Stack>

                    {consumptions.length > 0 ? (
                      <Stack spacing={1}>
                        {consumptions.map((consumption, cIdx) => (
                          <Paper
                            key={cIdx}
                            variant="outlined"
                            sx={{
                              p: 1.25,
                              borderRadius: 1.5,
                              borderColor: '#e2e8f0',
                              bgcolor: '#ffffff',
                              boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                              transition: 'all 0.15s ease',
                              '&:hover': {
                                borderColor: 'primary.light',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                              },
                            }}
                          >
                            {/* Row 1: Article Name & Total Cost */}
                            <Stack
                              direction="row"
                              alignItems="center"
                              justifyContent="space-between"
                              spacing={1}
                            >
                              <Typography
                                variant="body2"
                                fontWeight={600}
                                color="text.primary"
                                sx={{ lineHeight: 1.3 }}
                              >
                                {consumption.articleName || consumption.article || 'Item'}
                              </Typography>
                              <Typography
                                variant="body2"
                                fontWeight={700}
                                color="text.primary"
                                sx={{ whiteSpace: 'nowrap' }}
                              >
                                {formatNumber(consumption.totalCost)}
                              </Typography>
                            </Stack>

                            {/* Row 2: Quantity with UOM tag & Unit Cost */}
                            <Stack
                              direction="row"
                              alignItems="center"
                              justifyContent="space-between"
                              sx={{ mt: 0.75 }}
                            >
                              <Box
                                sx={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  px: 0.75,
                                  py: 0.2,
                                  borderRadius: 1,
                                  bgcolor: '#f1f5f9',
                                  color: '#334155',
                                  fontSize: '0.75rem',
                                  fontWeight: 500,
                                }}
                              >
                                Qty: {formatQty(consumption.quantity)} {consumption.uomDescription || consumption.uom || ''}
                              </Box>
                              <Typography variant="caption" color="text.secondary">
                                Unit: {formatNumber(consumption.unitCost)}
                              </Typography>
                            </Stack>
                          </Paper>
                        ))}
                      </Stack>
                    ) : (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ fontStyle: 'italic', py: 0.5 }}
                      >
                        No raw materials recorded for this formulation.
                      </Typography>
                    )}
                  </Box>
                </Paper>
              );
            })
          )}
        </>
      )}
    </Box>
  );
}
