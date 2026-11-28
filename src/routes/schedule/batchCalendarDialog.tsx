import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  AccessTime as AccessTimeIcon,
  CalendarMonth as CalendarMonthIcon,
  Close as CloseIcon,
  Schedule as ScheduleIcon,
  Science as ScienceIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { useCalendarApp, ScheduleXCalendar } from '@schedule-x/react';
import {
  createViewDay,
  createViewMonthAgenda,
  createViewMonthGrid,
  createViewWeek,
  viewDay,
  viewWeek,
} from '@schedule-x/calendar';
import { createEventsServicePlugin } from '@schedule-x/events-service';
import { createCurrentTimePlugin } from '@schedule-x/current-time';
import '@schedule-x/theme-default/dist/index.css';
import dayjs, { Dayjs } from 'dayjs';
import { getBatchStartEndDates } from './scheduleBatchesDetail';

export interface IBatchCalendarDialogProps {
  open: boolean;
  onClose: () => void;
  schedule: any;
  batches: any[];
  batchTimes: Record<string, { startTime: Dayjs | null; endTime: Dayjs | null }>;
  onPreviewBatch: (batch: any) => void;
  onOpenSetTime?: (batch: any) => void;
  onOpenMixDesign?: (batch: any) => void;
}

const STATUS_COLORS: Record<string, string> = {
  approved: '#2e7d32',
  prepared: '#0288d1',
  void: '#d32f2f',
  other: '#546e7a',
};

const getStatusCalendarId = (statusDesc: string) => {
  if (statusDesc === 'APPROVED') return 'approved';
  if (statusDesc === 'PREPARED') return 'prepared';
  if (statusDesc === 'VOID') return 'void';
  return 'other';
};

const getStatusChipColor = (statusDesc: string): 'success' | 'info' | 'error' | 'default' => {
  if (statusDesc === 'APPROVED') return 'success';
  if (statusDesc === 'PREPARED') return 'info';
  if (statusDesc === 'VOID') return 'error';
  return 'default';
};

const BatchTimeGridEvent = ({ calendarEvent }: { calendarEvent: any }) => {
  const bg = STATUS_COLORS[calendarEvent?.calendarId] || STATUS_COLORS.other;
  const isScheduled = calendarEvent?._isScheduled;

  return (
    <Box
      sx={{
        height: '100%',
        width: '100%',
        backgroundColor: bg,
        color: '#fff',
        borderRadius: '4px',
        px: 0.75,
        py: 0.5,
        overflow: 'hidden',
        cursor: 'pointer',
        borderLeft: isScheduled ? '3px solid rgba(255,255,255,0.85)' : '3px dashed rgba(255,255,255,0.65)',
        opacity: isScheduled ? 1 : 0.85,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        gap: 0.25,
      }}
    >
      <Typography
        sx={{
          fontSize: '0.72rem',
          fontWeight: 700,
          lineHeight: 1.2,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {calendarEvent?.title}
      </Typography>
      {calendarEvent?.start && calendarEvent?.end && (
        <Typography sx={{ fontSize: '0.65rem', opacity: 0.9, lineHeight: 1.1 }}>
          {dayjs(calendarEvent.start).format('HH:mm')} - {dayjs(calendarEvent.end).format('HH:mm')}
          {!isScheduled ? ' (Issued)' : ''}
        </Typography>
      )}
    </Box>
  );
};

const BatchMonthGridEvent = ({ calendarEvent }: { calendarEvent: any }) => {
  const bg = STATUS_COLORS[calendarEvent?.calendarId] || STATUS_COLORS.other;

  return (
    <Box
      sx={{
        backgroundColor: bg,
        color: '#fff',
        borderRadius: '3px',
        px: 0.6,
        py: 0.15,
        fontSize: '0.68rem',
        fontWeight: 600,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        cursor: 'pointer',
      }}
    >
      {calendarEvent?.title}
    </Box>
  );
};

const BatchCalendarInner: React.FC<Omit<IBatchCalendarDialogProps, 'open'>> = ({
  onClose,
  schedule,
  batches,
  batchTimes,
  onPreviewBatch,
  onOpenSetTime,
  onOpenMixDesign,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const eventsService = useState(() => createEventsServicePlugin())[0];
  const [selectedBatchCode, setSelectedBatchCode] = useState<string | null>(
    batches[0]?.voucherCode || null
  );

  const { calendarEvents, unscheduledNoDateBatches, initialSelectedDate } = useMemo(() => {
    const events: any[] = [];
    const noDateBatches: any[] = [];
    let earliestDate: Dayjs | null = null;

    batches.forEach((batch: any, idx: number) => {
      const { startDate, endDate } = getBatchStartEndDates(batch);
      const configuredTime =
        batchTimes[batch?.voucherCode] ||
        (startDate || endDate ? { startTime: startDate, endTime: endDate } : null);

      let start: Dayjs | null = null;
      let end: Dayjs | null = null;
      let isScheduled = false;

      if (configuredTime?.startTime) {
        start = configuredTime.startTime;
        end =
          configuredTime.endTime && configuredTime.endTime.isAfter(start)
            ? configuredTime.endTime
            : start.add(1, 'hour');
        isScheduled = true;
      } else if (configuredTime?.endTime) {
        end = configuredTime.endTime;
        start = end.subtract(1, 'hour');
        isScheduled = true;
      } else if (batch?.issuedDate && dayjs(batch.issuedDate).isValid()) {
        start = dayjs(batch.issuedDate);
        end = start.add(1, 'hour');
        isScheduled = false;
      }

      if (!start || !end) {
        noDateBatches.push(batch);
        return;
      }

      if (!earliestDate || start.isBefore(earliestDate)) {
        earliestDate = start;
      }

      const statusDesc = batch?.objectStateDescription || 'UNKNOWN';
      const qtyLabel = `${batch?.quantity ?? 0}${schedule?.uomDescription ? ` ${schedule.uomDescription}` : ''}`;

      events.push({
        id: batch?.voucherCode || `batch-${idx}`,
        title: `${batch?.voucherCode || 'Batch'} (${qtyLabel})`,
        start: start.format('YYYY-MM-DD HH:mm'),
        end: end.format('YYYY-MM-DD HH:mm'),
        calendarId: getStatusCalendarId(statusDesc),
        _batch: batch,
        _isScheduled: isScheduled,
      });
    });

    return {
      calendarEvents: events,
      unscheduledNoDateBatches: noDateBatches,
      initialSelectedDate: earliestDate
        ? (earliestDate as Dayjs).format('YYYY-MM-DD')
        : dayjs().format('YYYY-MM-DD'),
    };
  }, [batches, batchTimes, schedule?.uomDescription]);

  const calendar = useCalendarApp({
    views: [
      createViewDay(),
      createViewWeek(),
      createViewMonthGrid(),
      createViewMonthAgenda(),
    ],
    events: calendarEvents,
    selectedDate: initialSelectedDate,
    plugins: [eventsService, createCurrentTimePlugin()],
    defaultView: isMobile ? viewDay.name : viewWeek.name,
    calendars: {
      approved: {
        colorName: 'approved',
        lightColors: {
          main: '#2e7d32',
          container: '#2e7d32',
          onContainer: '#ffffff',
        },
      },
      prepared: {
        colorName: 'prepared',
        lightColors: {
          main: '#0288d1',
          container: '#0288d1',
          onContainer: '#ffffff',
        },
      },
      void: {
        colorName: 'void',
        lightColors: {
          main: '#d32f2f',
          container: '#d32f2f',
          onContainer: '#ffffff',
        },
      },
      other: {
        colorName: 'other',
        lightColors: {
          main: '#546e7a',
          container: '#546e7a',
          onContainer: '#ffffff',
        },
      },
    },
    callbacks: {
      onEventClick: (event: any) => {
        if (event?._batch?.voucherCode) {
          setSelectedBatchCode(event._batch.voucherCode);
        }
      },
    },
  });

  useEffect(() => {
    calendar?.events.set(calendarEvents);
  }, [calendarEvents, calendar?.events]);

  const customComponents = useMemo(
    () => ({
      timeGridEvent: BatchTimeGridEvent,
      monthGridEvent: BatchMonthGridEvent,
    }),
    []
  );

  const selectedBatch = useMemo(
    () => batches.find((b) => b?.voucherCode === selectedBatchCode) || batches[0] || null,
    [batches, selectedBatchCode]
  );

  const selectedBatchTime = useMemo(() => {
    if (!selectedBatch) return null;
    const { startDate, endDate } = getBatchStartEndDates(selectedBatch);
    return (
      batchTimes[selectedBatch?.voucherCode] ||
      (startDate || endDate ? { startTime: startDate, endTime: endDate } : null)
    );
  }, [selectedBatch, batchTimes]);

  const selectedHasDateExtensionDefs =
    Array.isArray(selectedBatch?.dateExtensionDefinitions) &&
    selectedBatch.dateExtensionDefinitions.length > 0;

  const selectedHasMixDesign = Boolean(
    selectedBatch?.mixDesign &&
    Array.isArray(selectedBatch?.mixDesign?.consumptions) &&
    selectedBatch.mixDesign.consumptions.length > 0
  );

  const selectedStatus = selectedBatch?.objectStateDescription || 'UNKNOWN';

  return (
    <>
      <DialogTitle
        sx={{
          py: { xs: 1.5, sm: 2 },
          px: { xs: 2, sm: 3 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.12)}`,
          backgroundColor: alpha(theme.palette.primary.main, 0.03),
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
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
            <CalendarMonthIcon sx={{ fontSize: 22 }} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                fontSize: { xs: '0.95rem', sm: '1.05rem' },
                lineHeight: 1.2,
              }}
            >
              Batch Production Calendar
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: 'block',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {schedule?.name || schedule?.productName || schedule?.voucherCode || 'Schedule'} •{' '}
              {batches.length} {batches.length === 1 ? 'batch' : 'batches'}
            </Typography>
          </Box>
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ color: 'text.secondary' }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          p: { xs: 1.5, sm: 2.5 },
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
          overflowY: 'auto',
        }}
      >
        {unscheduledNoDateBatches.length > 0 && (
          <Paper
            elevation={0}
            sx={{
              p: 1.25,
              borderRadius: 1.5,
              backgroundColor: alpha(theme.palette.warning.main, 0.08),
              border: `1px solid ${alpha(theme.palette.warning.main, 0.25)}`,
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 0.75,
            }}
          >
            <Typography variant="caption" sx={{ fontWeight: 700, color: 'warning.dark' }}>
              Batches without date:
            </Typography>
            {unscheduledNoDateBatches.map((b: any, i: number) => (
              <Chip
                key={b?.voucherCode || i}
                size="small"
                label={`${b?.voucherCode} (${b?.quantity ?? 0})`}
                onClick={() => setSelectedBatchCode(b?.voucherCode)}
                sx={{ height: 22, fontSize: '0.72rem', fontWeight: 600 }}
              />
            ))}
          </Paper>
        )}

        {/* {selectedBatch && (
          <Paper
            elevation={0}
            sx={{
              p: { xs: 1.25, sm: 1.5 },
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.action.hover, 0.04),
              border: `1px solid ${alpha(theme.palette.divider, 0.14)}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1.5,
            }}
          >
            <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" useFlexGap>
              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase', display: 'block' }}
                >
                  Selected Batch
                </Typography>
                <Stack direction="row" spacing={0.75} alignItems="center">
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {selectedBatch.voucherCode}
                  </Typography>
                  <Chip
                    size="small"
                    label={selectedStatus}
                    color={getStatusChipColor(selectedStatus)}
                    sx={{ height: 20, fontSize: '0.68rem', fontWeight: 600 }}
                  />
                </Stack>
              </Box>

              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase', display: 'block' }}
                >
                  Quantity
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {selectedBatch.quantity ?? 0} {schedule?.uomDescription || ''}
                </Typography>
              </Box>

              <Box>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase', display: 'block' }}
                >
                  Batch Time
                </Typography>
                {selectedBatchTime?.startTime || selectedBatchTime?.endTime ? (
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <ScheduleIcon sx={{ fontSize: 14, color: 'primary.main' }} />
                    <Typography variant="body2" sx={{ fontSize: '0.78rem', fontWeight: 600 }}>
                      {selectedBatchTime.startTime?.format('YYYY-MM-DD HH:mm') || '—'}
                      {selectedBatchTime.endTime
                        ? ` → ${selectedBatchTime.endTime.format('YYYY-MM-DD HH:mm')}`
                        : ''}
                    </Typography>
                  </Stack>
                ) : (
                  <Typography variant="body2" sx={{ fontSize: '0.78rem', color: 'text.secondary' }}>
                    Not scheduled
                    {selectedBatch?.issuedDate && dayjs(selectedBatch.issuedDate).isValid()
                      ? ` (Issued: ${dayjs(selectedBatch.issuedDate).format('YYYY-MM-DD HH:mm')})`
                      : ''}
                  </Typography>
                )}
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
              <Button
                size="small"
                variant="outlined"
                startIcon={<VisibilityIcon sx={{ fontSize: '15px !important' }} />}
                onClick={() => onPreviewBatch(selectedBatch)}
                sx={{ textTransform: 'none', fontSize: '0.74rem', fontWeight: 600, borderRadius: 1.5 }}
              >
                Preview
              </Button>
              {selectedHasDateExtensionDefs && onOpenSetTime && (
                <Button
                  size="small"
                  variant={
                    selectedBatchTime?.startTime && selectedBatchTime?.endTime
                      ? 'contained'
                      : 'outlined'
                  }
                  color={
                    selectedBatchTime?.startTime && selectedBatchTime?.endTime
                      ? 'success'
                      : 'primary'
                  }
                  disableElevation
                  startIcon={<AccessTimeIcon sx={{ fontSize: '15px !important' }} />}
                  onClick={() => onOpenSetTime(selectedBatch)}
                  sx={{ textTransform: 'none', fontSize: '0.74rem', fontWeight: 600, borderRadius: 1.5 }}
                >
                  {selectedBatchTime?.startTime && selectedBatchTime?.endTime ? 'Time Set' : 'Set Time'}
                </Button>
              )}
              {selectedHasMixDesign && onOpenMixDesign && (
                <Button
                  size="small"
                  variant="outlined"
                  color="info"
                  startIcon={<ScienceIcon sx={{ fontSize: '15px !important' }} />}
                  onClick={() => onOpenMixDesign(selectedBatch)}
                  sx={{ textTransform: 'none', fontSize: '0.74rem', fontWeight: 600, borderRadius: 1.5 }}
                >
                  Mix Design
                </Button>
              )}
            </Stack>
          </Paper>
        )} */}

        <Box
          sx={{
            height: { xs: 440, sm: 540 },
            width: '100%',
            '& .sx-react-calendar-wrapper': {
              width: '100%',
              height: '100%',
            },
          }}
        >
          <ScheduleXCalendar calendarApp={calendar} customComponents={customComponents} />
        </Box>
      </DialogContent>
    </>
  );
};

export default function BatchCalendarDialog({
  open,
  onClose,
  schedule,
  batches,
  batchTimes,
  onPreviewBatch,
  onOpenSetTime,
  onOpenMixDesign,
}: IBatchCalendarDialogProps) {
  const theme = useTheme();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="lg"
      PaperProps={{
        sx: {
          borderRadius: { xs: 2, sm: 3 },
          boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
          overflow: 'hidden',
          m: { xs: 1, sm: 2.5 },
          width: { xs: 'calc(100% - 16px)', sm: '100%' },
          maxHeight: { xs: 'calc(100dvh - 16px)', sm: 'calc(100vh - 48px)' },
          display: 'flex',
          flexDirection: 'column',
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        },
      }}
    >
      {open && (
        <BatchCalendarInner
          onClose={onClose}
          schedule={schedule}
          batches={batches}
          batchTimes={batchTimes}
          onPreviewBatch={onPreviewBatch}
          onOpenSetTime={onOpenSetTime}
          onOpenMixDesign={onOpenMixDesign}
        />
      )}
    </Dialog>
  );
}
