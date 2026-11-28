import React, { useState, useMemo } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  AccessTime as AccessTimeIcon,
  Add as AddIcon,
  Bolt as BoltIcon,
  CalendarMonth as CalendarMonthIcon,
  CheckCircle as CheckCircleIcon,
  Close as CloseIcon,
  DeleteOutline as DeleteOutlineIcon,
  Edit as EditIcon,
  InfoOutlined as InfoIcon,
  Print as PrintIcon,
  Remove as RemoveIcon,
  RestartAlt as RestartAltIcon,
  Schedule as ScheduleIcon,
  Science as ScienceIcon,
  Timer as TimerIcon,
  WarningAmber as WarningIcon,
} from '@mui/icons-material';
import { DateTimePicker } from '@mui/x-date-pickers';
import dayjs, { Dayjs } from 'dayjs';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import updateDateExtns from '../../api/document/updateDateExtns';
import updateVoucherFormulation from '../../api/menu/updateVoucherFormulation';
import FormulationToPrint from '../item/formulationToPrint';
import BatchCalendarDialog from './batchCalendarDialog';

export interface IScheduleBatchesDetailProps {
  schedule: any;
  onPreviewBatch: (batch: any) => void;
  onSaveBatchTime?: (batchCode: string, times: { startTime: Dayjs | null; endTime: Dayjs | null }) => void;
}

export interface IEditableConsumption {
  id?: number | string;
  article: string;
  articleName?: string;
  quantity: number | string;
  unitCost: number | string;
  totalCost: number;
  uom: string;
  uomDescription?: string;
}

export const getStartEndDefinitions = (definitions?: any[]) => {
  if (!Array.isArray(definitions) || definitions.length === 0) {
    return { startDef: null, endDef: null };
  }
  const startDef =
    definitions.find((d: any) => {
      const code = (d.code || '').toLowerCase();
      const name = (d.name || '').toLowerCase();
      const desc = (d.description || '').toLowerCase();
      return code.includes('start') || name.includes('start') || desc.includes('start');
    }) || definitions[0];

  const endDef =
    definitions.find((d: any) => {
      const code = (d.code || '').toLowerCase();
      const name = (d.name || '').toLowerCase();
      const desc = (d.description || '').toLowerCase();
      return code.includes('end') || name.includes('end') || desc.includes('end');
    }) || (definitions.length > 1 ? definitions[1] : null);

  return { startDef, endDef };
};

export const getBatchStartEndDates = (batch: any) => {
  const { startDef, endDef } = getStartEndDefinitions(batch?.dateExtensionDefinitions);
  let startDate: Dayjs | null = null;
  let endDate: Dayjs | null = null;

  if (Array.isArray(batch?.dateExtension) && batch.dateExtension.length > 0) {
    const startExtn = batch.dateExtension.find((ext: any) => {
      if (startDef) {
        if (
          ext.dateExtensionDefinition === startDef.id ||
          ext.dateExtensionDefinition === startDef.dateExtensionDefinition ||
          ext.dateExtensionDefinition === startDef.definition_id
        ) {
          return true;
        }
        if (
          ext.definitionId === startDef.definition_id ||
          ext.definitionId === startDef.id ||
          ext.definitionId === startDef.dateExtensionDefinition
        ) {
          return true;
        }
        if (ext.dateExtensionDefinitionCode && ext.dateExtensionDefinitionCode === startDef.code) {
          return true;
        }
        if (ext.definitionCode && ext.definitionCode === startDef.code) {
          return true;
        }
      }
      const name = (ext.name || '').toLowerCase();
      const desc = (ext.description || '').toLowerCase();
      const code = (ext.definitionCode || ext.dateExtensionDefinitionCode || '').toLowerCase();
      return name.includes('start') || desc.includes('start') || code.includes('start');
    });

    if (startExtn?.date && dayjs(startExtn.date).isValid()) {
      startDate = dayjs(startExtn.date);
    }

    const endExtn = batch.dateExtension.find((ext: any) => {
      if (endDef) {
        if (
          ext.dateExtensionDefinition === endDef.id ||
          ext.dateExtensionDefinition === endDef.dateExtensionDefinition ||
          ext.dateExtensionDefinition === endDef.definition_id
        ) {
          return true;
        }
        if (
          ext.definitionId === endDef.definition_id ||
          ext.definitionId === endDef.id ||
          ext.definitionId === endDef.dateExtensionDefinition
        ) {
          return true;
        }
        if (ext.dateExtensionDefinitionCode && ext.dateExtensionDefinitionCode === endDef.code) {
          return true;
        }
        if (ext.definitionCode && ext.definitionCode === endDef.code) {
          return true;
        }
      }
      const name = (ext.name || '').toLowerCase();
      const desc = (ext.description || '').toLowerCase();
      const code = (ext.definitionCode || ext.dateExtensionDefinitionCode || '').toLowerCase();
      return name.includes('end') || desc.includes('end') || code.includes('end');
    });

    if (endExtn?.date && dayjs(endExtn.date).isValid()) {
      endDate = dayjs(endExtn.date);
    }
  }

  // Fallback to legacy batch.startTime / batch.endTime if available
  if (!startDate && batch?.startTime && dayjs(batch.startTime).isValid()) {
    startDate = dayjs(batch.startTime);
  }
  if (!endDate && batch?.endTime && dayjs(batch.endTime).isValid()) {
    endDate = dayjs(batch.endTime);
  }

  return { startDate, endDate, startDef, endDef };
};

export default function ScheduleBatchesDetail({
  schedule,
  onPreviewBatch,
  onSaveBatchTime,
}: IScheduleBatchesDetailProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const queryClient = useQueryClient();

  const batches: any[] = Array.isArray(schedule?.productionDocuments)
    ? schedule.productionDocuments
    : [];

  // Local state to store times configured for batches
  const [batchTimes, setBatchTimes] = useState<
    Record<string, { startTime: Dayjs | null; endTime: Dayjs | null }>
  >({});

  // Set Time Modal State
  const [selectedBatch, setSelectedBatch] = useState<any | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [startTime, setStartTime] = useState<Dayjs | null>(null);
  const [endTime, setEndTime] = useState<Dayjs | null>(null);
  const [startIsNowSwitch, setStartIsNowSwitch] = useState<boolean>(false);
  const [isSubmittingTime, setIsSubmittingTime] = useState<boolean>(false);

  // Mix Design (View) Modal State
  const [mixDesignModalOpen, setMixDesignModalOpen] = useState(false);
  const [selectedBatchMixDesign, setSelectedBatchMixDesign] = useState<any | null>(null);
  const [mixDesignViewMode, setMixDesignViewMode] = useState<'TABLE' | 'PRINT'>('TABLE');

  // Edit Formula (Mix Design) Modal State
  const [editFormulaModalOpen, setEditFormulaModalOpen] = useState(false);
  const [selectedBatchForEdit, setSelectedBatchForEdit] = useState<any | null>(null);
  const [editPortion, setEditPortion] = useState<number | string>(1);
  const [editMixTime, setEditMixTime] = useState<number | string>(0);
  const [editConsumptions, setEditConsumptions] = useState<IEditableConsumption[]>([]);
  const [isSubmittingFormula, setIsSubmittingFormula] = useState<boolean>(false);

  // Batch Calendar Modal State
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);

  if (batches.length === 0) {
    return null;
  }

  const totalBatchQty = batches.reduce(
    (acc, curr) => acc + (Number(curr?.quantity) || 0),
    0
  );

  const handleOpenSetTimeModal = (batch: any) => {
    setSelectedBatch(batch);
    const existing = batchTimes[batch?.voucherCode];
    if (existing) {
      setStartTime(existing.startTime);
      setEndTime(existing.endTime);
    } else {
      const { startDate, endDate } = getBatchStartEndDates(batch);
      setStartTime(startDate);
      setEndTime(endDate);
    }
    setStartIsNowSwitch(false);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedBatch(null);
  };

  const handleSaveTimes = async () => {
    if (!selectedBatch) return;

    if (startTime && endTime && endTime.isBefore(startTime)) {
      toast.error('Batch end time cannot be before start time');
      return;
    }

    const { startDef, endDef } = getStartEndDefinitions(selectedBatch?.dateExtensionDefinitions);

    if (!startDef && !endDef) {
      toast.error('No date extension definitions found for this batch');
      return;
    }

    setIsSubmittingTime(true);
    const DATE_SAVE_FORMAT = 'YYYY-MM-DD HH:mm:ss.SSS';
    try {
      const dateExtensionPayload: {
        name?: string;
        dateExtensionDefinition: number;
        date: string;
      }[] = [];

      if (startTime && startDef) {
        const defId = startDef.dateExtensionDefinition ?? startDef.id ?? startDef.definition_id;
        dateExtensionPayload.push({
          dateExtensionDefinition: Number(defId),
          date: startTime.format(DATE_SAVE_FORMAT),
          name: startDef.name || 'Start Time',
        });
      }

      if (endTime && endDef) {
        const defId = endDef.dateExtensionDefinition ?? endDef.id ?? endDef.definition_id;
        dateExtensionPayload.push({
          dateExtensionDefinition: Number(defId),
          date: endTime.format(DATE_SAVE_FORMAT),
          name: endDef.name || 'End Time',
        });
      }

      if (dateExtensionPayload.length > 0) {
        await updateDateExtns({
          documentCode: selectedBatch.voucherCode,
          dateExtension: dateExtensionPayload,
        });
      }

      const times = { startTime, endTime };
      setBatchTimes((prev) => ({
        ...prev,
        [selectedBatch.voucherCode]: times,
      }));

      onSaveBatchTime?.(selectedBatch.voucherCode, times);
      queryClient.invalidateQueries({ queryKey: ['get_schedules'] });
      toast.success(`Production time set for ${selectedBatch.voucherCode}`);
      handleCloseModal();
    } catch (error: any) {
      console.error('Failed to update date extensions:', error);
      toast.error(error?.message || 'Failed to update batch production time');
    } finally {
      setIsSubmittingTime(false);
    }
  };

  // Calculate duration between startTime and endTime
  const calculateDuration = () => {
    if (!startTime || !endTime || !startTime.isValid() || !endTime.isValid()) {
      return null;
    }
    const diffMins = endTime.diff(startTime, 'minute');
    if (diffMins < 0) {
      return { isError: true, text: 'End time is before start time' };
    }
    const hours = Math.floor(diffMins / 60);
    const minutes = diffMins % 60;
    const parts = [];
    if (hours > 0) parts.push(`${hours} hr${hours > 1 ? 's' : ''}`);
    if (minutes > 0 || hours === 0) parts.push(`${minutes} min${minutes > 1 ? 's' : ''}`);
    return { isError: false, text: parts.join(' ') };
  };

  const durationInfo = calculateDuration();

  // --- Edit Formula Handlers ---
  const handleOpenEditFormulaModal = (batch: any) => {
    setSelectedBatchForEdit(batch);
    const mix = batch?.mixDesign;
    setEditPortion(mix?.portion ?? 1);
    setEditMixTime(mix?.mixTime ?? 0);

    const initialConsumptions: IEditableConsumption[] = (mix?.consumptions || []).map((c: any) => {
      const qty = c.quantity ?? 0;
      const uCost = Number(c.unitCost ?? 0);
      const tCost = Number(c.totalCost ?? (Number(qty) * uCost));
      return {
        id: c.id || c.code || c.article,
        article: c.article,
        articleName: c.articleName || c.name || c.article,
        quantity: qty,
        unitCost: uCost,
        totalCost: tCost,
        uom: c.uom,
        uomDescription: c.uomDescription || c.uom,
      };
    });
    setEditConsumptions(initialConsumptions);
    setEditFormulaModalOpen(true);
  };

  const handleCloseEditFormulaModal = () => {
    if (isSubmittingFormula) return;
    setEditFormulaModalOpen(false);
    setSelectedBatchForEdit(null);
  };

  const handleEditQtyChange = (index: number, value: string) => {
    setEditConsumptions((prev) => {
      const next = [...prev];
      const item = { ...next[index] };
      item.quantity = value;
      const numQty = parseFloat(value) || 0;
      const numCost = parseFloat(String(item.unitCost)) || 0;
      item.totalCost = parseFloat((numQty * numCost).toFixed(2));
      next[index] = item;
      return next;
    });
  };

  const handleEditStepQty = (index: number, step: number) => {
    setEditConsumptions((prev) => {
      const next = [...prev];
      const item = { ...next[index] };
      const currentVal = parseFloat(String(item.quantity ?? 0)) || 0;
      const nextVal = Math.max(0, parseFloat((currentVal + step).toFixed(4)));
      item.quantity = nextVal;
      const numCost = parseFloat(String(item.unitCost)) || 0;
      item.totalCost = parseFloat((nextVal * numCost).toFixed(2));
      next[index] = item;
      return next;
    });
  };

  const handleEditUnitCostChange = (index: number, value: string) => {
    setEditConsumptions((prev) => {
      const next = [...prev];
      const item = { ...next[index] };
      item.unitCost = value;
      const numCost = parseFloat(value) || 0;
      const numQty = parseFloat(String(item.quantity)) || 0;
      item.totalCost = parseFloat((numQty * numCost).toFixed(2));
      next[index] = item;
      return next;
    });
  };

  const handleRemoveConsumption = (index: number) => {
    setEditConsumptions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleResetEditFormulaDefaults = () => {
    if (!selectedBatchForEdit) return;
    const mix = selectedBatchForEdit.mixDesign;
    setEditPortion(mix?.portion ?? 1);
    setEditMixTime(mix?.mixTime ?? 0);
    const initialConsumptions: IEditableConsumption[] = (mix?.consumptions || []).map((c: any) => {
      const qty = c.quantity ?? 0;
      const uCost = Number(c.unitCost ?? 0);
      const tCost = Number(c.totalCost ?? (Number(qty) * uCost));
      return {
        id: c.id || c.code || c.article,
        article: c.article,
        articleName: c.articleName || c.name || c.article,
        quantity: qty,
        unitCost: uCost,
        totalCost: tCost,
        uom: c.uom,
        uomDescription: c.uomDescription || c.uom,
      };
    });
    setEditConsumptions(initialConsumptions);
  };

  const totalEditFormulationCost = useMemo(() => {
    return editConsumptions.reduce((acc, curr) => acc + (Number(curr.totalCost) || 0), 0);
  }, [editConsumptions]);

  const handleSaveFormula = async () => {
    if (!selectedBatchForEdit) return;

    const numPortion = Number(editPortion);
    if (!numPortion || numPortion <= 0 || isNaN(numPortion)) {
      toast.error('Portion must be greater than 0');
      return;
    }

    if (editConsumptions.length === 0) {
      toast.error('At least one raw material consumption is required');
      return;
    }

    for (const item of editConsumptions) {
      const q = Number(item.quantity);
      if (isNaN(q) || q < 0) {
        toast.error(`Invalid quantity for item ${item.articleName || item.article}`);
        return;
      }
    }

    setIsSubmittingFormula(true);
    try {
      await updateVoucherFormulation({
        voucherCode: selectedBatchForEdit.voucherCode,
        formulationData: {
          portion: numPortion,
          mixTime: Number(editMixTime) || 0,
          totalCost: parseFloat(totalEditFormulationCost.toFixed(2)),
          consumptions: editConsumptions.map((item) => ({
            article: item.article,
            quantity: Number(item.quantity) || 0,
            unitCost: Number(item.unitCost) || 0,
            totalCost: Number(item.totalCost) || 0,
            uom: item.uom,
          })),
        },
      });

      queryClient.invalidateQueries({ queryKey: ['get_schedules'] });
      toast.success(`Formula updated for ${selectedBatchForEdit.voucherCode}`);
      setEditFormulaModalOpen(false);
      setSelectedBatchForEdit(null);
    } catch (err: any) {
      console.error('Failed to update formulation:', err);
      toast.error(err?.message || 'Failed to update formula');
    } finally {
      setIsSubmittingFormula(false);
    }
  };

  return (
    <Box
      sx={{
        py: 1.5,
        px: { xs: 1.5, sm: 3 },
        backgroundColor: alpha(theme.palette.primary.main, 0.02),
        borderLeft: `4px solid ${theme.palette.primary.main}`,
        boxShadow: `inset 0 1px 3px ${alpha(theme.palette.common.black, 0.03)}`,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 1,
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 700,
              fontSize: '0.8rem',
              color: theme.palette.text.primary,
            }}
          >
            Batches ({batches.length})
          </Typography>
          <Chip
            size="small"
            label={`Total Batch Qty: ${totalBatchQty} / Scheduled: ${schedule?.quantity ?? 0}`}
            sx={{
              height: 20,
              fontSize: '0.7rem',
              fontWeight: 600,
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
              color: theme.palette.primary.main,
            }}
          />
        </Box>
        <Tooltip title="View Batches in Calendar">
          <IconButton
            size="small"
            color="primary"
            onClick={() => setCalendarModalOpen(true)}
            aria-label="View batches in calendar"
            sx={{
              border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
              backgroundColor: alpha(theme.palette.primary.main, 0.06),
              borderRadius: 1.5,
              p: 0.6,
              '&:hover': {
                backgroundColor: alpha(theme.palette.primary.main, 0.14),
              },
            }}
          >
            <CalendarMonthIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Tooltip>
      </Box>

      <Table
        size="small"
        sx={{
          backgroundColor: theme.palette.background.paper,
          borderRadius: 1,
          border: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
          overflow: 'hidden',
        }}
      >
        <TableHead>
          <TableRow sx={{ backgroundColor: alpha(theme.palette.action.hover, 0.06) }}>
            <TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', py: 0.75 }}>
              BATCH VOUCHER #
            </TableCell>
            <TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', py: 0.75 }}>
              QUANTITY
            </TableCell>
            <TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', py: 0.75 }}>
              STATUS
            </TableCell>
            <TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', py: 0.75 }}>
              ISSUED DATE
            </TableCell>
            <TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', py: 0.75 }}>
              BATCH TIME
            </TableCell>
            <TableCell
              sx={{
                fontWeight: 800,
                fontSize: '0.72rem',
                py: 0.75,
                width: 300,
                textAlign: 'center',
              }}
            >
              ACTIONS
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {batches.map((batch: any, index: number) => {
            const statusDesc = batch?.objectStateDescription || 'UNKNOWN';
            const statusColor =
              statusDesc === 'APPROVED'
                ? 'success'
                : statusDesc === 'PREPARED'
                  ? 'info'
                  : statusDesc === 'VOID'
                    ? 'error'
                    : 'default';

            const { startDate, endDate } = getBatchStartEndDates(batch);
            const configuredTime =
              batchTimes[batch?.voucherCode] ||
              (startDate || endDate ? { startTime: startDate, endTime: endDate } : null);
            const hasConfiguredTime = Boolean(
              configuredTime?.startTime && configuredTime?.endTime
            );

            const hasDateExtensionDefs =
              Array.isArray(batch?.dateExtensionDefinitions) &&
              batch.dateExtensionDefinitions.length > 0;

            const hasMixDesign = Boolean(
              batch?.mixDesign &&
              Array.isArray(batch?.mixDesign?.consumptions) &&
              batch.mixDesign.consumptions.length > 0
            );

            return (
              <TableRow
                key={batch?.voucherCode || index}
                sx={{
                  '&:last-child td': { borderBottom: 0 },
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.03),
                  },
                }}
              >
                <TableCell sx={{ py: 0.5 }}>
                  <Button
                    size="small"
                    variant="text"
                    sx={{
                      color: 'primary.main',
                      textDecoration: 'underline',
                      p: 0,
                      minWidth: 0,
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      boxShadow: 'none',
                    }}
                    onClick={() => onPreviewBatch(batch)}
                  >
                    {batch?.voucherCode}
                  </Button>
                </TableCell>
                <TableCell
                  sx={{ py: 0.5, fontSize: '0.8rem', fontWeight: 600 }}
                >
                  {batch?.quantity ?? 0}
                </TableCell>
                <TableCell sx={{ py: 0.5 }}>
                  <Chip
                    size="small"
                    label={statusDesc}
                    color={statusColor as any}
                    sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600 }}
                  />
                </TableCell>
                <TableCell
                  sx={{
                    py: 0.5,
                    fontSize: '0.8rem',
                    color: 'text.secondary',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                    {batch?.issuedDate && dayjs(batch.issuedDate).isValid()
                      ? dayjs(batch.issuedDate).format('YYYY-MM-DD HH:mm')
                      : batch?.issuedDate || '-'}
                  </Typography>
                </TableCell>
                <TableCell
                  sx={{
                    py: 0.5,
                    fontSize: '0.8rem',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {configuredTime?.startTime || configuredTime?.endTime ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                      <ScheduleIcon sx={{ fontSize: 15, color: 'primary.main', flexShrink: 0 }} />
                      <Box>
                        {configuredTime.startTime && (
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: '0.76rem',
                              fontWeight: 600,
                              color: 'text.primary',
                              lineHeight: 1.25,
                            }}
                          >
                            {configuredTime.startTime.format('YYYY-MM-DD HH:mm')}
                          </Typography>
                        )}
                        {configuredTime.endTime && (
                          <Typography
                            variant="caption"
                            sx={{
                              fontSize: '0.72rem',
                              color: 'text.secondary',
                              display: 'block',
                              lineHeight: 1.25,
                            }}
                          >
                            {configuredTime.startTime
                              ? `to ${configuredTime.endTime.format('YYYY-MM-DD HH:mm')}`
                              : `End: ${configuredTime.endTime.format('YYYY-MM-DD HH:mm')}`}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  ) : (
                    <Typography variant="body2" sx={{ fontSize: '0.78rem', color: 'text.disabled' }}>
                      —
                    </Typography>
                  )}
                </TableCell>
                <TableCell sx={{ py: 0.5, textAlign: 'center' }}>
                  <Stack
                    direction="row"
                    spacing={0.75}
                    justifyContent="center"
                    alignItems="center"
                    flexWrap="nowrap"
                  >
                    {hasDateExtensionDefs && (
                      <Button
                        size="small"
                        variant={hasConfiguredTime ? 'contained' : 'outlined'}
                        color={hasConfiguredTime ? 'success' : 'primary'}
                        disableElevation
                        startIcon={<AccessTimeIcon sx={{ fontSize: '14px !important' }} />}
                        onClick={() => handleOpenSetTimeModal(batch)}
                        sx={{
                          textTransform: 'none',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          py: 0.25,
                          px: 1,
                          height: 26,
                          borderRadius: 1.5,
                          whiteSpace: 'nowrap',
                          boxShadow: 'none',
                        }}
                      >
                        {hasConfiguredTime ? 'Time Set' : 'Set Time'}
                      </Button>
                    )}

                    {hasMixDesign && (
                      <Tooltip title="View Mix Design / Formulation">
                        <Button
                          size="small"
                          variant="outlined"
                          color="info"
                          disableElevation
                          startIcon={<ScienceIcon sx={{ fontSize: '14px !important' }} />}
                          onClick={() => {
                            setSelectedBatchMixDesign(batch);
                            setMixDesignViewMode('TABLE');
                            setMixDesignModalOpen(true);
                          }}
                          sx={{
                            textTransform: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            py: 0.25,
                            px: 1,
                            height: 26,
                            borderRadius: 1.5,
                            whiteSpace: 'nowrap',
                            boxShadow: 'none',
                          }}
                        >
                          Mix Design
                        </Button>
                      </Tooltip>
                    )}

                    {hasMixDesign && (
                      <Tooltip title="Edit Formula / Mix Design">
                        <Button
                          size="small"
                          variant="outlined"
                          color="warning"
                          disableElevation
                          startIcon={<EditIcon sx={{ fontSize: '14px !important' }} />}
                          onClick={() => handleOpenEditFormulaModal(batch)}
                          sx={{
                            textTransform: 'none',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            py: 0.25,
                            px: 1,
                            height: 26,
                            borderRadius: 1.5,
                            whiteSpace: 'nowrap',
                            boxShadow: 'none',
                          }}
                        >
                          Edit Formula
                        </Button>
                      </Tooltip>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {/* Set Batch Time Modal */}
      <Dialog
        open={modalOpen}
        onClose={handleCloseModal}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: { xs: 2.5, sm: 3 },
            boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
            overflow: 'hidden',
            m: { xs: 1.5, sm: 3 },
            width: { xs: 'calc(100% - 24px)', sm: '100%' },
            maxWidth: { xs: '100%', sm: 540 },
            maxHeight: { xs: 'calc(100dvh - 24px)', sm: 'calc(100vh - 64px)' },
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        {/* Modal Header */}
        <DialogTitle
          sx={{
            py: { xs: 1.5, sm: 2 },
            px: { xs: 2, sm: 3 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            backgroundColor: alpha(theme.palette.primary.main, 0.03),
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                color: theme.palette.primary.main,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ScheduleIcon sx={{ fontSize: 22 }} />
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: '0.95rem', sm: '1.05rem' },
                  lineHeight: 1.2,
                }}
              >
                Set Batch Production Time
              </Typography>
            </Box>
          </Box>
          <IconButton size="small" onClick={handleCloseModal} sx={{ color: 'text.secondary' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent
          sx={{
            p: { xs: 2, sm: 3 },
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            overflowY: 'auto',
          }}
        >
          {/* Batch Summary Header Badge */}
          {selectedBatch && (
            <Paper
              elevation={0}
              sx={{
                p: { xs: 1.25, sm: 1.5 },
                borderRadius: 2,
                backgroundColor: alpha(theme.palette.action.hover, 0.04),
                border: `1px solid ${alpha(theme.palette.divider, 0.12)}`,
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 1,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    display: 'block',
                  }}
                >
                  BATCH VOUCHER
                </Typography>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 700,
                    color: 'primary.main',
                    fontSize: { xs: '0.78rem', sm: '0.85rem' },
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {selectedBatch.voucherCode}
                </Typography>
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    display: 'block',
                  }}
                >
                  BATCH QTY
                </Typography>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 700,
                    fontSize: { xs: '0.78rem', sm: '0.85rem' },
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {selectedBatch.quantity} {schedule?.uomDescription || ''}
                </Typography>
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    display: 'block',
                  }}
                >
                  PRODUCT
                </Typography>
                <Typography
                  variant="subtitle2"
                  title={schedule?.productName || schedule?.name || 'N/A'}
                  sx={{
                    fontWeight: 600,
                    fontSize: { xs: '0.78rem', sm: '0.85rem' },
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {schedule?.productName || schedule?.name || 'N/A'}
                </Typography>
              </Box>
            </Paper>
          )}

          {/* Quick Shortcuts Bar */}
          <Paper
            elevation={0}
            sx={{
              p: { xs: 1.25, sm: 1.5 },
              borderRadius: 2,
              border: `1px dashed ${alpha(theme.palette.primary.main, 0.35)}`,
              backgroundColor: alpha(theme.palette.primary.main, 0.02),
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 1.25,
                gap: 1,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  color: 'primary.main',
                  fontSize: { xs: '0.72rem', sm: '0.75rem' },
                }}
              >
                <BoltIcon sx={{ fontSize: 16 }} /> Quick Timing Presets
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={startIsNowSwitch}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setStartIsNowSwitch(checked);
                      if (checked) {
                        setStartTime(dayjs());
                      }
                    }}
                  />
                }
                label={
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 600, fontSize: { xs: '0.72rem', sm: '0.75rem' } }}
                  >
                    Start is Now
                  </Typography>
                }
                sx={{ m: 0 }}
              />
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
                gap: 1,
              }}
            >
              <Button
                size="small"
                variant="outlined"
                color="primary"
                startIcon={<BoltIcon sx={{ fontSize: 15 }} />}
                onClick={() => {
                  const now = dayjs();
                  setStartTime(now);
                  setEndTime(now.add(45, 'minute'));
                }}
                sx={{
                  fontSize: '0.74rem',
                  textTransform: 'none',
                  borderRadius: 1.5,
                  py: 0.5,
                  px: 1,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  boxShadow: 'none',
                }}
              >
                Now + 45m
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="primary"
                startIcon={<BoltIcon sx={{ fontSize: 15 }} />}
                onClick={() => {
                  const now = dayjs();
                  setStartTime(now);
                  setEndTime(now.add(1, 'hour'));
                }}
                sx={{
                  fontSize: '0.74rem',
                  textTransform: 'none',
                  borderRadius: 1.5,
                  py: 0.5,
                  px: 1,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  boxShadow: 'none',
                }}
              >
                Now + 1h
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="primary"
                startIcon={<BoltIcon sx={{ fontSize: 15 }} />}
                onClick={() => {
                  const now = dayjs();
                  setStartTime(now);
                  setEndTime(now.add(2, 'hour'));
                }}
                sx={{
                  fontSize: '0.74rem',
                  textTransform: 'none',
                  borderRadius: 1.5,
                  py: 0.5,
                  px: 1,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  boxShadow: 'none',
                }}
              >
                Now + 2h
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="primary"
                startIcon={<BoltIcon sx={{ fontSize: 15 }} />}
                onClick={() => {
                  const now = dayjs();
                  setStartTime(now);
                  setEndTime(now.add(4, 'hour'));
                }}
                sx={{
                  fontSize: '0.74rem',
                  textTransform: 'none',
                  borderRadius: 1.5,
                  py: 0.5,
                  px: 1,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  boxShadow: 'none',
                }}
              >
                Now + 4h
              </Button>
            </Box>
          </Paper>

          {/* Date & Time Inputs */}
          <Stack spacing={2}>
            {/* Start Time Section */}
            <Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 0.75,
                  gap: 1,
                  flexWrap: 'wrap',
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: { xs: '0.8rem', sm: '0.85rem' } }}>
                  Batch Start Date & Time
                </Typography>
                <Button
                  size="small"
                  variant="text"
                  startIcon={<BoltIcon sx={{ fontSize: 14 }} />}
                  onClick={() => {
                    setStartTime(dayjs());
                    setStartIsNowSwitch(true);
                  }}
                  sx={{
                    textTransform: 'none',
                    fontSize: '0.75rem',
                    p: 0,
                    minWidth: 0,
                    color: 'primary.main',
                    fontWeight: 600,
                    boxShadow: 'none',
                    '&:hover': { backgroundColor: 'transparent', textDecoration: 'underline' },
                  }}
                >
                  Set to Current Time
                </Button>
              </Box>
              <DateTimePicker
                sx={{ width: '100%' }}
                value={startTime}
                onChange={(newValue) => {
                  setStartTime(newValue);
                  setStartIsNowSwitch(false);
                }}
                slotProps={{
                  textField: {
                    size: 'small',
                    placeholder: 'Select batch start datetime',
                    fullWidth: true,
                    InputProps: {
                      sx: { borderRadius: 2, fontSize: '0.85rem' },
                    },
                  },
                }}
              />
            </Box>

            {/* End Time Section */}
            <Box>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 0.75,
                  gap: 1,
                  flexWrap: 'wrap',
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 600, fontSize: { xs: '0.8rem', sm: '0.85rem' } }}>
                  Batch End Date & Time
                </Typography>
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <Button
                    size="small"
                    variant="text"
                    startIcon={<BoltIcon sx={{ fontSize: 14 }} />}
                    onClick={() => setEndTime(dayjs())}
                    sx={{
                      textTransform: 'none',
                      fontSize: '0.75rem',
                      p: 0,
                      minWidth: 0,
                      color: 'primary.main',
                      fontWeight: 600,
                      boxShadow: 'none',
                      '&:hover': { backgroundColor: 'transparent', textDecoration: 'underline' },
                    }}
                  >
                    Now
                  </Button>
                  <Button
                    size="small"
                    variant="text"
                    startIcon={<BoltIcon sx={{ fontSize: 14 }} />}
                    onClick={() => {
                      const base = startTime && startTime.isValid() ? startTime : dayjs();
                      setEndTime(base.add(1, 'hour'));
                    }}
                    sx={{
                      textTransform: 'none',
                      fontSize: '0.75rem',
                      p: 0,
                      minWidth: 0,
                      color: 'primary.main',
                      fontWeight: 600,
                      boxShadow: 'none',
                      '&:hover': { backgroundColor: 'transparent', textDecoration: 'underline' },
                    }}
                  >
                    +1h
                  </Button>
                </Stack>
              </Box>
              <DateTimePicker
                sx={{ width: '100%' }}
                value={endTime}
                onChange={(newValue) => setEndTime(newValue)}
                slotProps={{
                  textField: {
                    size: 'small',
                    placeholder: 'Select batch end datetime',
                    fullWidth: true,
                    InputProps: {
                      sx: { borderRadius: 2, fontSize: '0.85rem' },
                    },
                  },
                }}
              />
            </Box>
          </Stack>

          {/* Planned Duration / Feedback Panel */}
          {durationInfo ? (
            <Paper
              elevation={0}
              sx={{
                p: 1.25,
                borderRadius: 2,
                backgroundColor: durationInfo.isError
                  ? alpha(theme.palette.error.main, 0.08)
                  : alpha(theme.palette.success.main, 0.08),
                border: `1px solid ${
                  durationInfo.isError
                    ? alpha(theme.palette.error.main, 0.25)
                    : alpha(theme.palette.success.main, 0.25)
                }`,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              {durationInfo.isError ? (
                <WarningIcon color="error" fontSize="small" sx={{ flexShrink: 0 }} />
              ) : (
                <CheckCircleIcon color="success" fontSize="small" sx={{ flexShrink: 0 }} />
              )}
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  fontSize: { xs: '0.78rem', sm: '0.82rem' },
                  color: durationInfo.isError ? 'error.main' : 'success.dark',
                }}
              >
                {durationInfo.isError
                  ? durationInfo.text
                  : `Planned Production Duration: ${durationInfo.text}`}
              </Typography>
            </Paper>
          ) : (
            <Paper
              elevation={0}
              sx={{
                p: 1,
                borderRadius: 2,
                backgroundColor: alpha(theme.palette.action.hover, 0.03),
                border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <InfoIcon sx={{ fontSize: 17, color: 'text.secondary', flexShrink: 0 }} />
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', fontSize: { xs: '0.72rem', sm: '0.75rem' } }}
              >
                Tip: Use presets above or pick exact times to calculate production duration.
              </Typography>
            </Paper>
          )}
        </DialogContent>

        <Divider />

        {/* Modal Actions */}
        <DialogActions
          sx={{
            py: { xs: 1.5, sm: 2 },
            px: { xs: 2, sm: 3 },
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            backgroundColor: alpha(theme.palette.background.paper, 0.98),
          }}
        >
          {/* Main Action Buttons */}
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ width: '100%', alignItems: 'center' }}
          >
            <Button
              variant="outlined"
              color="inherit"
              onClick={handleCloseModal}
              disabled={isSubmittingTime}
              sx={{
                flex: { xs: 1, sm: 'none' },
                minWidth: { sm: 110 },
                height: 42,
                borderRadius: 2,
                borderColor: alpha(theme.palette.divider, 0.5),
                color: 'text.secondary',
                fontWeight: 600,
                fontSize: { xs: '0.82rem', sm: '0.85rem' },
                whiteSpace: 'nowrap',
                textTransform: 'none',
                boxShadow: 'none',
                '&:hover': {
                  borderColor: 'text.primary',
                  backgroundColor: alpha(theme.palette.action.hover, 0.05),
                  boxShadow: 'none',
                },
              }}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              color="primary"
              disableElevation
              onClick={handleSaveTimes}
              disabled={isSubmittingTime}
              startIcon={
                isSubmittingTime ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <CheckCircleIcon sx={{ fontSize: 18 }} />
                )
              }
              sx={{
                flex: { xs: 1.6, sm: 1 },
                height: 42,
                borderRadius: 2,
                fontWeight: 700,
                fontSize: { xs: '0.82rem', sm: '0.85rem' },
                whiteSpace: 'nowrap',
                textTransform: 'none',
                boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.28)}`,
                '&:hover': {
                  boxShadow: `0 6px 18px ${alpha(theme.palette.primary.main, 0.38)}`,
                },
              }}
            >
              {isSubmittingTime ? 'Applying...' : 'Apply Time'}
            </Button>
          </Stack>

          {/* Tertiary Reset / Clear Action */}
          {(startTime || endTime) && (
            <Button
              variant="text"
              size="small"
              disabled={isSubmittingTime}
              onClick={() => {
                setStartTime(null);
                setEndTime(null);
                setStartIsNowSwitch(false);
              }}
              startIcon={<RestartAltIcon sx={{ fontSize: 15 }} />}
              sx={{
                color: 'text.secondary',
                fontSize: '0.74rem',
                fontWeight: 500,
                textTransform: 'none',
                py: 0.25,
                px: 1,
                minHeight: 0,
                height: 'auto',
                boxShadow: 'none',
                backgroundColor: 'transparent',
                alignSelf: 'center',
                '&:hover': {
                  color: 'error.main',
                  backgroundColor: 'transparent',
                  textDecoration: 'underline',
                  boxShadow: 'none',
                },
              }}
            >
              Clear set times
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Mix Design (View) Modal */}
      <Dialog
        open={mixDesignModalOpen}
        onClose={() => setMixDesignModalOpen(false)}
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: {
            borderRadius: { xs: 2, sm: 2.5 },
            boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
            overflow: 'hidden',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        <DialogTitle
          sx={{
            py: 1.5,
            px: { xs: 2, sm: 3 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            backgroundColor: alpha(theme.palette.info.main, 0.04),
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                backgroundColor: alpha(theme.palette.info.main, 0.1),
                color: theme.palette.info.main,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ScienceIcon sx={{ fontSize: 22 }} />
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: '0.95rem', sm: '1.05rem' },
                  lineHeight: 1.2,
                }}
              >
                Mix Design — {selectedBatchMixDesign?.voucherCode}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Product: {schedule?.productName || schedule?.name || 'N/A'}
              </Typography>
            </Box>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              size="small"
              variant={mixDesignViewMode === 'PRINT' ? 'contained' : 'outlined'}
              color="primary"
              startIcon={<PrintIcon sx={{ fontSize: 16 }} />}
              onClick={() =>
                setMixDesignViewMode((prev) => (prev === 'PRINT' ? 'TABLE' : 'PRINT'))
              }
              sx={{
                textTransform: 'none',
                fontSize: '0.75rem',
                borderRadius: 1.5,
                height: 30,
              }}
            >
              {mixDesignViewMode === 'PRINT' ? 'Standard View' : 'Printable View'}
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="warning"
              startIcon={<EditIcon sx={{ fontSize: 16 }} />}
              onClick={() => {
                const batch = selectedBatchMixDesign;
                setMixDesignModalOpen(false);
                handleOpenEditFormulaModal(batch);
              }}
              sx={{
                textTransform: 'none',
                fontSize: '0.75rem',
                borderRadius: 1.5,
                height: 30,
                fontWeight: 600,
              }}
            >
              Edit Formula
            </Button>
            <IconButton size="small" onClick={() => setMixDesignModalOpen(false)}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent sx={{ p: { xs: 1.5, sm: 2.5 }, overflowY: 'auto' }}>
          {mixDesignViewMode === 'PRINT' ? (
            <FormulationToPrint
              items={
                (selectedBatchMixDesign?.mixDesign?.consumptions || []).map((consumption: any) => ({
                  id: consumption?.id || consumption?.code,
                  itemCode: consumption?.article,
                  itemName: consumption?.articleName,
                  qty: consumption?.quantity,
                  unitCost: consumption?.unitCost,
                  totalCost: consumption?.totalCost,
                  uom: consumption?.uom,
                  uomDesc: consumption?.uomDescription,
                }))
              }
              productName={schedule?.productName || schedule?.name || selectedBatchMixDesign?.voucherCode}
              onClose={() => setMixDesignModalOpen(false)}
            />
          ) : (
            <Stack spacing={2}>
              {/* Metric Chips Header */}
              <Paper
                elevation={0}
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  backgroundColor: alpha(theme.palette.action.hover, 0.04),
                  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                  display: 'grid',
                  gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
                  gap: 1.5,
                }}
              >
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    BATCH QUANTITY
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {selectedBatchMixDesign?.quantity} {schedule?.uomDescription || ''}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    PORTION
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {selectedBatchMixDesign?.mixDesign?.portion ?? 1}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    MIX TIME
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    {selectedBatchMixDesign?.mixDesign?.mixTime ?? '-'}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    TOTAL COST
                  </Typography>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {Number(selectedBatchMixDesign?.mixDesign?.totalCost || 0).toLocaleString()}
                  </Typography>
                </Box>
              </Paper>

              {/* Consumptions Table */}
              <Table
                size="small"
                sx={{
                  borderRadius: 1.5,
                  overflow: 'hidden',
                  border: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
                }}
              >
                <TableHead sx={{ backgroundColor: alpha(theme.palette.action.hover, 0.08) }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800, fontSize: '0.75rem', py: 1 }}>#</TableCell>
                    <TableCell sx={{ fontWeight: 800, fontSize: '0.75rem', py: 1 }}>ARTICLE</TableCell>
                    <TableCell sx={{ fontWeight: 800, fontSize: '0.75rem', py: 1 }}>RAW MATERIAL NAME</TableCell>
                    <TableCell sx={{ fontWeight: 800, fontSize: '0.75rem', py: 1, textAlign: 'right' }}>QTY</TableCell>
                    <TableCell sx={{ fontWeight: 800, fontSize: '0.75rem', py: 1 }}>UOM</TableCell>
                    <TableCell sx={{ fontWeight: 800, fontSize: '0.75rem', py: 1, textAlign: 'right' }}>UNIT COST</TableCell>
                    <TableCell sx={{ fontWeight: 800, fontSize: '0.75rem', py: 1, textAlign: 'right' }}>TOTAL COST</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(selectedBatchMixDesign?.mixDesign?.consumptions || []).map((consumption: any, idx: number) => (
                    <TableRow
                      key={consumption?.id || consumption?.code || idx}
                      sx={{
                        backgroundColor: idx % 2 === 0 ? 'transparent' : alpha(theme.palette.action.hover, 0.02),
                        '&:hover': { backgroundColor: alpha(theme.palette.primary.main, 0.04) },
                      }}
                    >
                      <TableCell sx={{ fontSize: '0.78rem', py: 0.75 }}>{idx + 1}</TableCell>
                      <TableCell sx={{ fontSize: '0.78rem', py: 0.75, fontWeight: 600, color: 'text.secondary' }}>
                        {consumption?.article}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.78rem', py: 0.75, fontWeight: 600 }}>
                        {consumption?.articleName}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.78rem', py: 0.75, textAlign: 'right', fontWeight: 700 }}>
                        {consumption?.quantity}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.78rem', py: 0.75 }}>
                        <Chip
                          size="small"
                          label={consumption?.uomDescription || consumption?.uom || '-'}
                          sx={{ height: 20, fontSize: '0.68rem', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.78rem', py: 0.75, textAlign: 'right' }}>
                        {Number(consumption?.unitCost || 0).toLocaleString()}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.78rem', py: 0.75, textAlign: 'right', fontWeight: 700, color: 'primary.main' }}>
                        {Number(consumption?.totalCost || 0).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                  {/* Total Row */}
                  <TableRow sx={{ backgroundColor: alpha(theme.palette.action.hover, 0.06) }}>
                    <TableCell colSpan={6} sx={{ fontWeight: 800, fontSize: '0.8rem', textAlign: 'right' }}>
                      Grand Total Cost:
                    </TableCell>
                    <TableCell sx={{ fontWeight: 800, fontSize: '0.85rem', textAlign: 'right', color: 'primary.main' }}>
                      {Number(selectedBatchMixDesign?.mixDesign?.totalCost || 0).toLocaleString()}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ py: 1.5, px: 3, justifyContent: 'space-between', borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}>
          <Button
            size="small"
            variant="outlined"
            color="warning"
            startIcon={<EditIcon sx={{ fontSize: 16 }} />}
            onClick={() => {
              const batch = selectedBatchMixDesign;
              setMixDesignModalOpen(false);
              handleOpenEditFormulaModal(batch);
            }}
            sx={{ textTransform: 'none', borderRadius: 1.5, fontWeight: 600 }}
          >
            Edit Formula
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={() => setMixDesignModalOpen(false)}
            sx={{ textTransform: 'none', borderRadius: 1.5 }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Formula (Mix Design) Modal */}
      <Dialog
        open={editFormulaModalOpen}
        onClose={handleCloseEditFormulaModal}
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: {
            borderRadius: { xs: 2, sm: 2.5 },
            boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
            overflow: 'hidden',
            maxHeight: '92vh',
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        <DialogTitle
          sx={{
            py: 1.5,
            px: { xs: 2, sm: 3 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            backgroundColor: alpha(theme.palette.warning.main, 0.05),
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                backgroundColor: alpha(theme.palette.warning.main, 0.12),
                color: theme.palette.warning.dark,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <EditIcon sx={{ fontSize: 20 }} />
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  fontSize: { xs: '0.95rem', sm: '1.05rem' },
                  lineHeight: 1.2,
                }}
              >
                Edit Formula (Mix Design)
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Voucher: {selectedBatchForEdit?.voucherCode} • Product: {schedule?.productName || schedule?.name || 'N/A'}
              </Typography>
            </Box>
          </Box>
          <IconButton size="small" onClick={handleCloseEditFormulaModal} disabled={isSubmittingFormula}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: { xs: 1.5, sm: 2.5 }, display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
          {/* Parameters & Cost Bar */}
          <Paper
            elevation={0}
            sx={{
              p: 1.5,
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.action.hover, 0.04),
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
              gap: 2,
              alignItems: 'center',
            }}
          >
            <Box>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
                BATCH QUANTITY
              </Typography>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {selectedBatchForEdit?.quantity} {schedule?.uomDescription || ''}
              </Typography>
            </Box>

            <Box>
              <TextField
                size="small"
                label="Portion"
                type="number"
                value={editPortion}
                onChange={(e) => setEditPortion(e.target.value)}
                inputProps={{ min: 0.01, step: 'any' }}
                fullWidth
              />
            </Box>

            <Box>
              <TextField
                size="small"
                label="Mix Time (mins)"
                type="number"
                value={editMixTime}
                onChange={(e) => setEditMixTime(e.target.value)}
                inputProps={{ min: 0, step: 1 }}
                fullWidth
              />
            </Box>

            <Box sx={{ textAlign: { xs: 'left', sm: 'right' } }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block' }}>
                TOTAL FORMULATION COST
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'primary.main', fontSize: '1.05rem' }}>
                {totalEditFormulationCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Typography>
            </Box>
          </Paper>

          {/* Consumptions Form Table */}
          <TableContainer
            component={Paper}
            variant="outlined"
            sx={{
              borderRadius: 1.5,
              borderColor: alpha(theme.palette.divider, 0.15),
              maxHeight: 420,
              overflow: 'auto',
            }}
          >
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow sx={{ '& th': { bgcolor: alpha(theme.palette.action.hover, 0.08), fontWeight: 800, fontSize: '0.74rem', py: 1 } }}>
                  <TableCell sx={{ width: 40 }}>#</TableCell>
                  <TableCell>ARTICLE</TableCell>
                  <TableCell>RAW MATERIAL NAME</TableCell>
                  <TableCell align="center" sx={{ width: 170 }}>QUANTITY</TableCell>
                  <TableCell>UOM</TableCell>
                  <TableCell align="right" sx={{ width: 120 }}>UNIT COST</TableCell>
                  <TableCell align="right" sx={{ width: 120 }}>TOTAL COST</TableCell>
                  <TableCell align="center" sx={{ width: 50 }}>ACTION</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {editConsumptions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                      No raw material consumptions in this formula
                    </TableCell>
                  </TableRow>
                ) : (
                  editConsumptions.map((item, index) => {
                    const isEven = index % 2 === 0;
                    return (
                      <TableRow
                        key={item.id || item.article || index}
                        hover
                        sx={{
                          bgcolor: isEven ? 'transparent' : alpha(theme.palette.action.hover, 0.02),
                          '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.03) },
                        }}
                      >
                        <TableCell sx={{ fontSize: '0.78rem', py: 0.75 }}>{index + 1}</TableCell>
                        <TableCell sx={{ fontSize: '0.78rem', py: 0.75, fontWeight: 600, color: 'text.secondary' }}>
                          {item.article}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.78rem', py: 0.75, fontWeight: 600 }}>
                          {item.articleName}
                        </TableCell>
                        <TableCell align="center" sx={{ py: 0.75 }}>
                          <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.5}>
                            <IconButton
                              size="small"
                              onClick={() => handleEditStepQty(index, -1)}
                              sx={{
                                p: 0.5,
                                border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                                borderRadius: 1,
                                bgcolor: theme.palette.background.paper,
                                '&:hover': { bgcolor: alpha(theme.palette.action.hover, 0.1) },
                              }}
                            >
                              <RemoveIcon sx={{ fontSize: 13 }} />
                            </IconButton>
                            <TextField
                              size="small"
                              type="number"
                              value={item.quantity}
                              onChange={(e) => handleEditQtyChange(index, e.target.value)}
                              inputProps={{
                                min: 0,
                                step: 'any',
                                style: {
                                  textAlign: 'center',
                                  fontSize: '0.82rem',
                                  padding: '4px 6px',
                                  width: 60,
                                  fontWeight: 600,
                                },
                              }}
                              sx={{
                                width: 72,
                                '& .MuiOutlinedInput-root': {
                                  borderRadius: 1,
                                  bgcolor: theme.palette.background.paper,
                                },
                              }}
                            />
                            <IconButton
                              size="small"
                              onClick={() => handleEditStepQty(index, 1)}
                              sx={{
                                p: 0.5,
                                border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                                borderRadius: 1,
                                bgcolor: theme.palette.background.paper,
                                '&:hover': { bgcolor: alpha(theme.palette.action.hover, 0.1) },
                              }}
                            >
                              <AddIcon sx={{ fontSize: 13 }} />
                            </IconButton>
                          </Stack>
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.78rem', py: 0.75 }}>
                          <Chip
                            size="small"
                            label={item.uomDescription || item.uom || '-'}
                            sx={{ height: 20, fontSize: '0.68rem', fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ py: 0.75 }}>
                          <TextField
                            size="small"
                            type="number"
                            value={item.unitCost}
                            onChange={(e) => handleEditUnitCostChange(index, e.target.value)}
                            inputProps={{
                              min: 0,
                              step: 'any',
                              style: {
                                textAlign: 'right',
                                fontSize: '0.8rem',
                                padding: '4px 6px',
                                width: 75,
                              },
                            }}
                            sx={{
                              width: 85,
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 1,
                              },
                            }}
                          />
                        </TableCell>
                        <TableCell align="right" sx={{ fontSize: '0.8rem', py: 0.75, fontWeight: 700, color: 'primary.main' }}>
                          {Number(item.totalCost || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell align="center" sx={{ py: 0.75 }}>
                          <Tooltip title="Remove Raw Material">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleRemoveConsumption(index)}
                              sx={{ p: 0.5 }}
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>

        <DialogActions
          sx={{
            py: 1.5,
            px: { xs: 2, sm: 3 },
            justifyContent: 'space-between',
            borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          }}
        >
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            onClick={handleResetEditFormulaDefaults}
            disabled={isSubmittingFormula}
            sx={{ textTransform: 'none', borderRadius: 1.5 }}
          >
            Reset to Defaults
          </Button>
          <Stack direction="row" spacing={1.5}>
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              onClick={handleCloseEditFormulaModal}
              disabled={isSubmittingFormula}
              sx={{ textTransform: 'none', borderRadius: 1.5 }}
            >
              Cancel
            </Button>
            <Button
              size="small"
              variant="contained"
              color="primary"
              onClick={handleSaveFormula}
              disabled={isSubmittingFormula}
              startIcon={
                isSubmittingFormula ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <CheckCircleIcon sx={{ fontSize: 18 }} />
                )
              }
              sx={{
                textTransform: 'none',
                borderRadius: 1.5,
                fontWeight: 600,
                px: 2.5,
              }}
            >
              {isSubmittingFormula ? 'Updating...' : 'Update Formula'}
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>

      {/* Batch Calendar Modal */}
      <BatchCalendarDialog
        open={calendarModalOpen}
        onClose={() => setCalendarModalOpen(false)}
        schedule={schedule}
        batches={batches}
        batchTimes={batchTimes}
        onPreviewBatch={onPreviewBatch}
        onOpenSetTime={handleOpenSetTimeModal}
        onOpenMixDesign={(batch) => {
          setSelectedBatchMixDesign(batch);
          setMixDesignViewMode('TABLE');
          setMixDesignModalOpen(true);
        }}
      />
    </Box>
  );
}
