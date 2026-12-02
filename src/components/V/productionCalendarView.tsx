import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import CloseFullscreenIcon from '@mui/icons-material/CloseFullscreen';
import { useQuery } from '@tanstack/react-query';
import { useCalendarApp, ScheduleXCalendar } from '@schedule-x/react';
import {
  createViewDay,
  createViewMonthAgenda,
  createViewMonthGrid,
  createViewWeek,
  viewWeek,
} from '@schedule-x/calendar';
import { createEventsServicePlugin } from '@schedule-x/events-service';
import { createCurrentTimePlugin } from '@schedule-x/current-time';
import '@schedule-x/theme-default/dist/index.css';
import dayjs, { Dayjs } from 'dayjs';
import getProductionCalendar, {
  ProductionCalendarDateExtension,
  ProductionCalendarVoucher,
} from '../../api/schedule/getProductionCalendar';

const DEF_PRODUCTION_START_TIME = 'DEF_PRODUCTION_START_TIME';
const DEF_PRODUCTION_END_TIME = 'DEF_PRODUCTION_END_TIME';

const isValidColor = (color: unknown): boolean => {
  if (!color || typeof color !== 'string') return false;
  const trimmed = color.trim();
  if (
    !trimmed ||
    trimmed.toLowerCase() === 'inherit' ||
    trimmed.toLowerCase() === 'initial' ||
    trimmed.toLowerCase() === 'unset'
  ) {
    return false;
  }
  if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('color', trimmed)) {
    return true;
  }
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(trimmed);
};

/**
 * Parses an API date/time string as local date/time by stripping any trailing
 * UTC 'Z' or numeric timezone offset so no timezone shift occurs.
 */
function parseLocalDateTime(value?: string | null): Dayjs | null {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const localString = trimmed.replace(/(Z|[+-]\d{2}:?\d{2})$/i, '').replace('T', ' ');
  const parsed = dayjs(localString);
  return parsed.isValid() ? parsed : null;
}

function findDateExtensionByDefCode(
  dateExtensions: ProductionCalendarDateExtension[] | null | undefined,
  defCode: string
): ProductionCalendarDateExtension | undefined {
  if (!Array.isArray(dateExtensions)) return undefined;
  return dateExtensions.find(
    (ext) =>
      ext?.dateExtensionDefinitionCode === defCode ||
      ext?.definitionCode === defCode ||
      ext?.code === defCode ||
      ext?.type === defCode
  );
}

function getInitialWeekRange(): { startDate: string; endDate: string } {
  const now = dayjs();
  const dayOfWeek = now.day();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  return {
    startDate: now.add(diffToMonday, 'day').format('YYYY-MM-DD'),
    endDate: now.add(diffToMonday + 6, 'day').format('YYYY-MM-DD'),
  };
}

interface MappedCalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  color?: string | null;
  quantity?: number | null;
  uomDescription?: string | null;
  voucherCode?: string | null;
  objectStateDescription?: string | null;
}

function formatQtyText(quantity?: number | null, uomDescription?: string | null): string {
  if (quantity == null) return uomDescription ? String(uomDescription) : '';
  return uomDescription ? `${quantity} ${uomDescription}` : `${quantity}`;
}

const CustomTimeGridEvent = ({ calendarEvent }: { calendarEvent: any }) => {
  const validColor = isValidColor(calendarEvent?.color) ? calendarEvent.color : undefined;
  const backgroundColor = validColor || '#0288d1';
  const qtyText = formatQtyText(calendarEvent?.quantity, calendarEvent?.uomDescription);
  const metaParts = [calendarEvent?.voucherCode, calendarEvent?.objectStateDescription].filter(Boolean);

  return (
    <div
      style={{
        backgroundColor,
        color: '#fff',
        height: '100%',
        width: '100%',
        padding: '4px 6px',
        borderRadius: '4px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        fontSize: '12px',
        lineHeight: 1.3,
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
      }}
      title={[calendarEvent.title, qtyText && `Qty: ${qtyText}`, ...metaParts].filter(Boolean).join(' | ')}
    >
      <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {calendarEvent.title}
      </div>
      {calendarEvent.start && calendarEvent.end && (
        <div style={{ fontSize: '11px', opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {dayjs(calendarEvent.start).format('HH:mm')} - {dayjs(calendarEvent.end).format('HH:mm')}
        </div>
      )}
      {qtyText && (
        <div style={{ fontSize: '11px', opacity: 0.95, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          Qty: {qtyText}
        </div>
      )}
      {metaParts.length > 0 && (
        <div style={{ fontSize: '11px', opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {metaParts.join(' • ')}
        </div>
      )}
    </div>
  );
};

const CustomDateGridEvent = ({ calendarEvent }: { calendarEvent: any }) => {
  const validColor = isValidColor(calendarEvent?.color) ? calendarEvent.color : undefined;
  const backgroundColor = validColor || '#0288d1';
  const qtyText = formatQtyText(calendarEvent?.quantity, calendarEvent?.uomDescription);
  const label = qtyText ? `${calendarEvent.title} (${qtyText})` : calendarEvent.title;

  return (
    <div
      style={{
        backgroundColor,
        color: '#fff',
        height: '100%',
        width: '100%',
        padding: '2px 6px',
        borderRadius: '4px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        fontSize: '12px',
        fontWeight: 600,
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
      }}
      title={[label, calendarEvent?.voucherCode, calendarEvent?.objectStateDescription].filter(Boolean).join(' | ')}
    >
      {label}
    </div>
  );
};

const CustomMonthGridEvent = ({ calendarEvent }: { calendarEvent: any }) => {
  const validColor = isValidColor(calendarEvent?.color) ? calendarEvent.color : undefined;
  const backgroundColor = validColor || '#0288d1';
  const qtyText = formatQtyText(calendarEvent?.quantity, calendarEvent?.uomDescription);
  const label = qtyText ? `${calendarEvent.title} (${qtyText})` : calendarEvent.title;

  return (
    <div
      style={{
        backgroundColor,
        color: '#fff',
        width: '100%',
        padding: '2px 6px',
        borderRadius: '4px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        fontSize: '11px',
        fontWeight: 600,
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
      }}
      title={[label, calendarEvent?.voucherCode, calendarEvent?.objectStateDescription].filter(Boolean).join(' | ')}
    >
      {label}
    </div>
  );
};

const CustomMonthAgendaEvent = ({ calendarEvent }: { calendarEvent: any }) => {
  const validColor = isValidColor(calendarEvent?.color) ? calendarEvent.color : undefined;
  const backgroundColor = validColor || '#0288d1';
  const qtyText = formatQtyText(calendarEvent?.quantity, calendarEvent?.uomDescription);
  const metaParts = [calendarEvent?.voucherCode, calendarEvent?.objectStateDescription].filter(Boolean);

  return (
    <div
      style={{
        backgroundColor,
        color: '#fff',
        width: '100%',
        padding: '4px 6px',
        borderRadius: '4px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        fontSize: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
      }}
    >
      <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {calendarEvent.title}
      </div>
      {calendarEvent.start && calendarEvent.end && (
        <div style={{ fontSize: '11px', opacity: 0.9 }}>
          {dayjs(calendarEvent.start).format('HH:mm')} - {dayjs(calendarEvent.end).format('HH:mm')}
        </div>
      )}
      {qtyText && (
        <div style={{ fontSize: '11px', opacity: 0.95 }}>
          Qty: {qtyText}
        </div>
      )}
      {metaParts.length > 0 && (
        <div style={{ fontSize: '11px', opacity: 0.9 }}>
          {metaParts.join(' • ')}
        </div>
      )}
    </div>
  );
};

const customComponents = {
  timeGridEvent: CustomTimeGridEvent,
  dateGridEvent: CustomDateGridEvent,
  monthGridEvent: CustomMonthGridEvent,
  monthAgendaEvent: CustomMonthAgendaEvent,
};

interface ProductionCalendarViewProps {
  branch?: string | null;
  onClose?: () => void;
  title?: string;
}

export default function ProductionCalendarView({
  branch,
  onClose,
  title = 'Production Calendar',
}: ProductionCalendarViewProps) {
  const [eventsService] = useState(() => createEventsServicePlugin());
  const [dateRange, setDateRange] = useState<{ startDate: string; endDate: string }>(getInitialWeekRange);

  const {
    data: vouchers,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery<ProductionCalendarVoucher[]>({
    queryKey: ['production_calendar', branch, dateRange.startDate, dateRange.endDate],
    queryFn: () =>
      getProductionCalendar({
        branch: branch as string,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      }),
    enabled: Boolean(branch && dateRange.startDate && dateRange.endDate),
    retry: false,
  });

  const mappedEvents = useMemo<MappedCalendarEvent[]>(() => {
    if (!Array.isArray(vouchers)) return [];

    const events: MappedCalendarEvent[] = [];

    vouchers.forEach((voucher) => {
      const startExtn = findDateExtensionByDefCode(voucher.dateExtension, DEF_PRODUCTION_START_TIME);
      const endExtn = findDateExtensionByDefCode(voucher.dateExtension, DEF_PRODUCTION_END_TIME);

      const startParsed = parseLocalDateTime(startExtn?.date);
      if (!startParsed) return;

      const endParsedRaw = parseLocalDateTime(endExtn?.date);
      const endParsed =
        endParsedRaw && !endParsedRaw.isBefore(startParsed)
          ? endParsedRaw
          : startParsed.add(1, 'hour');

      const lineItems = Array.isArray(voucher.lineItems) ? voucher.lineItems : [];
      lineItems.forEach((item, index) => {
        const voucherPart = voucher.voucherCode ?? 'voucher';
        const itemPart = item.code ?? String(index);
        events.push({
          id: `${voucherPart}-${itemPart}`,
          title: item.articleName || voucher.voucherCode || 'Production',
          start: startParsed.format('YYYY-MM-DD HH:mm'),
          end: endParsed.format('YYYY-MM-DD HH:mm'),
          color: item.color,
          quantity: item.quantity,
          uomDescription: item.uomDescription,
          voucherCode: voucher.voucherCode,
          objectStateDescription: voucher.objectStateDescription,
        });
      });
    });

    return events;
  }, [vouchers]);

  const calendar = useCalendarApp({
    views: [
      createViewDay(),
      createViewWeek(),
      createViewMonthGrid(),
      createViewMonthAgenda(),
    ],
    events: [],
    plugins: [eventsService, createCurrentTimePlugin()],
    defaultView: viewWeek.name,
    callbacks: {
      onRangeUpdate: (range) => {
        const start = parseLocalDateTime(range.start);
        const end = parseLocalDateTime(range.end);
        if (start && end) {
          const nextStart = start.format('YYYY-MM-DD');
          const nextEnd = end.format('YYYY-MM-DD');
          setDateRange((prev) =>
            prev.startDate === nextStart && prev.endDate === nextEnd
              ? prev
              : { startDate: nextStart, endDate: nextEnd }
          );
        }
      },
    },
  });

  useEffect(() => {
    calendar?.events.set(mappedEvents);
  }, [mappedEvents, calendar?.events]);

  useEffect(() => {
    eventsService.getAll();
  }, [eventsService]);

  const dynamicEventStyles = useMemo(() => {
    return mappedEvents.reduce((acc: Record<string, any>, ev) => {
      if (isValidColor(ev.color)) {
        acc[`& [data-event-id="${ev.id}"]`] = {
          backgroundColor: `${ev.color} !important`,
        };
        acc[`& [data-event-id="${ev.id}"] .sx__time-grid-event-inner`] = {
          backgroundColor: `${ev.color} !important`,
        };
      }
      return acc;
    }, {});
  }, [mappedEvents]);

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 1.5,
        borderRadius: 2,
        bgcolor: 'background.paper',
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {title}
          </Typography>
          {(isLoading || isFetching) && (
            <Stack direction="row" alignItems="center" spacing={0.5}>
              <CircularProgress size={16} />
              <Typography variant="caption" color="text.secondary">
                Loading...
              </Typography>
            </Stack>
          )}
        </Stack>
        {onClose && (
          <Tooltip title="Collapse Calendar View">
            <IconButton size="small" onClick={onClose}>
              <CloseFullscreenIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Stack>

      {(isLoading || isFetching) && <LinearProgress sx={{ mb: 1, borderRadius: 1 }} />}

      {!branch && (
        <Alert severity="warning" sx={{ mb: 1 }}>
          Please select a branch to load the production calendar.
        </Alert>
      )}

      {isError && (
        <Alert
          severity="error"
          sx={{ mb: 1 }}
          action={
            <Button color="inherit" size="small" onClick={() => refetch()}>
              Retry
            </Button>
          }
        >
          {(error as Error)?.message || 'Failed to load production calendar.'}
        </Alert>
      )}

      {Boolean(branch) && !isLoading && !isFetching && !isError && mappedEvents.length === 0 && (
        <Alert severity="info" sx={{ mb: 1 }}>
          No production schedule events found for {dateRange.startDate} to {dateRange.endDate}.
        </Alert>
      )}

      <Box
        sx={{
          width: '100%',
          ...dynamicEventStyles,
        }}
      >
        <ScheduleXCalendar calendarApp={calendar} customComponents={customComponents} />
      </Box>
    </Paper>
  );
}
