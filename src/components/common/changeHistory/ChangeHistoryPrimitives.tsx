import React, { useState } from 'react';
import {
  Box,
  Chip,
  Collapse,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import { FormattedHistoryItem, NumericVarianceChange, ScalarChange } from '../../../api/common/getChangeHistory';

dayjs.extend(utc);

export function formatHistoryValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') return value.toLocaleString();
  return String(value);
}

export function formatHistoryVariance(variance?: number | null, currency?: string): string | null {
  if (variance === undefined || variance === null) return null;
  const sign = variance > 0 ? '+' : '';
  const formatted = `${sign}${variance.toLocaleString()}`;
  return currency ? `${formatted} ${currency}` : formatted;
}

export function getActionChipColor(
  action?: string
): 'success' | 'info' | 'secondary' | 'warning' | 'error' {
  const upper = String(action || '').toUpperCase();
  if (upper === 'CREATE' || upper === 'CREATE_USER') return 'success';
  if (upper === 'VOID' || upper === 'DELETE') return 'error';
  if (upper === 'STATUS_CHANGE') return 'warning';
  if (upper === 'PRICE_UPDATE') return 'secondary';
  return 'info';
}

export function formatFieldLabel(
  field: string,
  labelOverrides?: Record<string, string>,
  change?: Record<string, unknown>
): string {
  if (field === 'consignee' && change && 'role' in change && change.role) {
    return `Consignee (${String(change.role)})`;
  }
  if (labelOverrides && labelOverrides[field]) {
    return labelOverrides[field];
  }
  return field
    .replace(/_/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/^./, (char) => char.toUpperCase());
}

export function resolveChangeValue(
  change: ScalarChange<any> | NumericVarianceChange | Record<string, unknown> | undefined | null,
  side: 'old' | 'new'
): unknown {
  if (!change || typeof change !== 'object') return undefined;
  const record = change as Record<string, unknown>;
  const desc = side === 'old' ? record.oldDescription : record.newDescription;
  if (desc !== undefined && desc !== null && desc !== '') return desc;
  const name = side === 'old' ? record.oldName : record.newName;
  if (name !== undefined && name !== null && name !== '') return name;
  return side === 'old' ? record.old : record.new;
}

export function hasCollectionChanges(collection?: {
  added?: unknown[];
  removed?: unknown[];
  modified?: unknown[];
} | null): boolean {
  if (!collection || typeof collection !== 'object') return false;
  return Boolean(
    collection.added?.length ||
      collection.removed?.length ||
      collection.modified?.length
  );
}

export function hasScalarChanges(obj?: Record<string, unknown> | null): boolean {
  if (!obj || typeof obj !== 'object') return false;
  return Object.values(obj).some((val) => val !== undefined && val !== null);
}

export function ChangeDiffRow({
  label,
  oldVal,
  newVal,
  variance,
  currency,
}: {
  label: string;
  oldVal: unknown;
  newVal: unknown;
  variance?: number | null;
  currency?: string;
}) {
  const varianceText = formatHistoryVariance(variance, currency);
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        gap: 1,
        py: 0.25,
      }}
    >
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, flexShrink: 0 }}>
        {label}
      </Typography>
      <Typography variant="caption" sx={{ textAlign: 'right', wordBreak: 'break-word' }}>
        <Box component="span" sx={{ color: 'text.secondary', textDecoration: 'line-through', mr: 0.5 }}>
          {formatHistoryValue(oldVal)}
        </Box>
        {' -> '}
        <Box component="span" sx={{ fontWeight: 600 }}>
          {formatHistoryValue(newVal)}
        </Box>
        {varianceText && (
          <Box
            component="span"
            sx={{
              ml: 0.5,
              color:
                variance && variance > 0
                  ? 'success.main'
                  : variance && variance < 0
                    ? 'error.main'
                    : 'text.secondary',
              fontWeight: 600,
            }}
          >
            ({varianceText})
          </Box>
        )}
      </Typography>
    </Box>
  );
}

export function SectionBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 1, mt: 1 }}>
      <Typography
        variant="caption"
        sx={{
          fontWeight: 700,
          textTransform: 'uppercase',
          color: 'text.secondary',
          display: 'block',
          mb: 0.5,
        }}
      >
        {title}
      </Typography>
      {children}
    </Box>
  );
}

export function ScalarSection({
  title,
  record,
  labelOverrides,
  skipKeys,
}: {
  title: string;
  record?: Record<string, any> | null;
  labelOverrides?: Record<string, string>;
  skipKeys?: Set<string>;
}) {
  if (!record || typeof record !== 'object') return null;
  const entries = Object.entries(record).filter(
    ([key, val]) =>
      (!skipKeys || !skipKeys.has(key)) &&
      val !== undefined &&
      val !== null &&
      typeof val === 'object' &&
      ('old' in val || 'new' in val)
  );
  if (entries.length === 0) return null;

  return (
    <SectionBlock title={title}>
      {entries.map(([field, change]) => (
        <ChangeDiffRow
          key={field}
          label={formatFieldLabel(field, labelOverrides, change)}
          oldVal={resolveChangeValue(change, 'old')}
          newVal={resolveChangeValue(change, 'new')}
          variance={change?.variance}
        />
      ))}
    </SectionBlock>
  );
}

export function SimpleSetSection<T>({
  title,
  collection,
  renderItem,
  getKey,
}: {
  title: string;
  collection?: { added?: T[]; removed?: T[] } | null;
  renderItem: (item: T) => string;
  getKey: (item: T, idx: number, prefix: string) => string;
}) {
  if (!collection || (!collection.added?.length && !collection.removed?.length)) return null;

  return (
    <SectionBlock title={title}>
      {collection.added?.map((item, idx) => (
        <Typography key={getKey(item, idx, 'add')} variant="caption" color="success.main" display="block">
          + {renderItem(item)}
        </Typography>
      ))}
      {collection.removed?.map((item, idx) => (
        <Typography key={getKey(item, idx, 'rem')} variant="caption" color="error.main" display="block">
          - {renderItem(item)}
        </Typography>
      ))}
    </SectionBlock>
  );
}

export function ChangeEntryShell({
  entry,
  defaultExpanded = false,
  children,
}: {
  entry: FormattedHistoryItem;
  defaultExpanded?: boolean;
  children: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const { metadata } = entry;
  const timestamp = metadata?.timestamp ?? entry.timestamp ?? entry.createdAt ?? entry.startTimStamp;
  const userName =
    metadata?.userName ??
    entry.user?.name ??
    entry.userName ??
    entry.user_name;
  const branchName =
    metadata?.branchName ??
    entry.branchName ??
    entry.organizationUnitDefnDesc;
  const actionLabel = entry.action || 'UPDATE';
  const summaryText = entry.summary || entry.description || entry.remark || '';
  const entityTag = metadata?.entityCode || entry.entityCode;
  const actorLine = [userName, branchName].filter(Boolean).join(' • ');

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        p: 1.25,
        bgcolor: 'background.paper',
      }}
    >
      <Stack
        direction="row"
        alignItems="flex-start"
        justifyContent="space-between"
        spacing={1}
        onClick={() => setExpanded((prev) => !prev)}
        sx={{ cursor: 'pointer' }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap" sx={{ mb: 0.5 }}>
            <Chip
              label={actionLabel}
              size="small"
              color={getActionChipColor(actionLabel)}
              sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
            />
            {entityTag && (
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                {entityTag}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary">
              {timestamp ? dayjs.utc(timestamp).format('ddd DD MMM YYYY HH:mm:ss') : '—'}
            </Typography>
            {entry.relativeTime && (
              <Typography variant="caption" color="text.secondary">
                ({entry.relativeTime})
              </Typography>
            )}
          </Stack>
          {summaryText && (
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {summaryText}
            </Typography>
          )}
          {actorLine && (
            <Typography variant="caption" color="text.secondary" display="block">
              {actorLine}
            </Typography>
          )}
        </Box>
        <IconButton size="small" aria-label={expanded ? 'Collapse change details' : 'Expand change details'}>
          {expanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
        </IconButton>
      </Stack>

      <Collapse in={expanded} unmountOnExit>
        <Box sx={{ mt: 1 }}>{children}</Box>
      </Collapse>
    </Box>
  );
}

export function LegacyHistoryFallback({
  summary,
  changes,
}: {
  summary?: string;
  changes?: Record<string, any>;
}) {
  const entries =
    changes && typeof changes === 'object'
      ? Object.entries(changes).filter(([, value]) => value !== undefined && value !== null)
      : [];

  if (entries.length === 0) {
    return (
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', py: 0.5 }}>
        {summary || 'No structured change details available for this legacy entry.'}
      </Typography>
    );
  }

  return (
    <SectionBlock title="Legacy Details">
      {entries.map(([key, value]) => {
        if (value && typeof value === 'object' && ('old' in value || 'new' in value)) {
          return (
            <ChangeDiffRow
              key={key}
              label={formatFieldLabel(key)}
              oldVal={resolveChangeValue(value, 'old')}
              newVal={resolveChangeValue(value, 'new')}
              variance={value.variance}
            />
          );
        }
        return (
          <Box
            key={key}
            sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, py: 0.25 }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              {formatFieldLabel(key)}
            </Typography>
            <Typography variant="caption" sx={{ textAlign: 'right', wordBreak: 'break-word' }}>
              {typeof value === 'object' ? JSON.stringify(value) : formatHistoryValue(value)}
            </Typography>
          </Box>
        );
      })}
    </SectionBlock>
  );
}
