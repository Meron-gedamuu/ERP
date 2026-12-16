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

const ISO_DATE_PATTERN =
  /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

const HIDDEN_METADATA_KEYS = new Set([
  'customercode',
  'branch',
  'branchcode',
  'branchname',
  'usercode',
  'vouchercode',
  'entitycode',
  'entitytype',
  'voucherdefinition',
  'voucherdefinitioncode',
  'voucherdefinitionname',
  'voucherdefn',
  'schemaversion',
  'organizationcode',
  'personcode',
  'articlecode',
  'metadata',
  'category',
  'organizationunit',
  'organizationunitdefn',
  'organizationunitdefndesc',
]);

export function isHiddenMetadataKey(key: string): boolean {
  return HIDDEN_METADATA_KEYS.has(key.replace(/[\s_-]/g, '').toLowerCase());
}

const COMMON_FIELD_LABELS: Record<string, string> = {
  objectState: 'Status',
  lastObjectState: 'Status',
  isVoid: 'Void',
  isActive: 'Active',
  issuedDate: 'Issued Date',
  dueDate: 'Due Date',
  createdAt: 'Created At',
  updatedAt: 'Updated At',
  startTimStamp: 'Timestamp',
  documentNote: 'Document Note',
  sourceStore: 'Source Store',
  destinationStore: 'Destination Store',
};

function formatDateString(value: string): string {
  if (!ISO_DATE_PATTERN.test(value.trim())) return value;
  const parsed = dayjs.utc(value);
  if (!parsed.isValid()) return value;
  const hasTime =
    /[T ]\d{2}:\d{2}/.test(value) &&
    !/[T ]00:00(?::00(?:\.0+)?)?(?:Z|[+-]00:?00)?$/.test(value);
  return hasTime
    ? parsed.format('DD MMM YYYY HH:mm:ss')
    : parsed.format('DD MMM YYYY');
}

export function formatHistoryValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') return value.toLocaleString();
  if (typeof value === 'string') return formatDateString(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return '—';
    return value.map((item) => formatHistoryValue(item)).join(', ');
  }
  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const preferred =
      record.description ?? record.name ?? record.label ?? record.title ?? record.code;
    if (preferred !== undefined && preferred !== null && preferred !== '') {
      return formatHistoryValue(preferred);
    }
    const entries = Object.entries(record).filter(
      ([k, v]) => !isHiddenMetadataKey(k) && v !== undefined && v !== null && v !== ''
    );
    if (entries.length === 0) return '—';
    return entries
      .map(([k, v]) => `${formatFieldLabel(k)}: ${formatHistoryValue(v)}`)
      .join(' • ');
  }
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
  if (COMMON_FIELD_LABELS[field]) {
    return COMMON_FIELD_LABELS[field];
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
      !isHiddenMetadataKey(key) &&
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
  const actionLabel = entry.action || 'UPDATE';
  const summaryText = entry.summary || entry.description || entry.remark || '';
  const actorLine = userName || '';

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

function isDiffRecord(value: unknown): value is Record<string, any> {
  return Boolean(
    value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      ('old' in value || 'new' in value)
  );
}

function isCollectionRecord(
  value: unknown
): value is { added?: unknown[]; removed?: unknown[]; modified?: unknown[] } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return (
    Array.isArray(record.added) ||
    Array.isArray(record.removed) ||
    Array.isArray(record.modified)
  );
}

function formatCollectionItemSummary(item: unknown): string {
  if (item === null || item === undefined || item === '') return '—';
  if (typeof item !== 'object') return formatHistoryValue(item);
  const record = item as Record<string, unknown>;
  const entries = Object.entries(record).filter(
    ([key, val]) => !isHiddenMetadataKey(key) && val !== undefined && val !== null && val !== ''
  );
  if (entries.length === 0) return '—';
  return entries
    .map(([key, val]) => `${formatFieldLabel(key)}: ${formatHistoryValue(val)}`)
    .join(' • ');
}

function renderStructuredEntries(
  entries: Array<[string, unknown]>,
  depth = 0
): React.ReactNode {
  return entries.map(([key, value]) => {
    if (isHiddenMetadataKey(key)) return null;
    if (value === undefined || value === null || value === '') return null;

    if (isDiffRecord(value)) {
      return (
        <React.Fragment key={key}>
          <ChangeDiffRow
            label={formatFieldLabel(key, undefined, value)}
            oldVal={resolveChangeValue(value, 'old')}
            newVal={resolveChangeValue(value, 'new')}
            variance={typeof value.variance === 'number' ? value.variance : undefined}
          />
          {key === 'isVoid' && value.reason && (
            <Typography variant="caption" color="error.main" display="block">
              Reason: {String(value.reason)}
            </Typography>
          )}
        </React.Fragment>
      );
    }

    if (isCollectionRecord(value)) {
      const added = Array.isArray(value.added) ? value.added : [];
      const removed = Array.isArray(value.removed) ? value.removed : [];
      const modified = Array.isArray(value.modified) ? value.modified : [];
      if (!added.length && !removed.length && !modified.length) return null;

      return (
        <SectionBlock key={key} title={formatFieldLabel(key)}>
          {added.map((item, idx) => (
            <Typography
              key={`${key}-add-${idx}`}
              variant="caption"
              color="success.main"
              display="block"
            >
              + {formatCollectionItemSummary(item)}
            </Typography>
          ))}
          {removed.map((item, idx) => (
            <Typography
              key={`${key}-rem-${idx}`}
              variant="caption"
              color="error.main"
              display="block"
            >
              - {formatCollectionItemSummary(item)}
            </Typography>
          ))}
          {modified.map((item, idx) => {
            if (!item || typeof item !== 'object') {
              return (
                <Typography key={`${key}-mod-${idx}`} variant="caption" display="block">
                  {formatHistoryValue(item)}
                </Typography>
              );
            }
            const modRecord = item as Record<string, unknown>;
            const nestedChanges =
              modRecord.changes && typeof modRecord.changes === 'object'
                ? (modRecord.changes as Record<string, unknown>)
                : modRecord;
            const title =
              modRecord.articleName ||
              modRecord.name ||
              modRecord.description ||
              modRecord.code ||
              modRecord.articleCode ||
              `Item ${idx + 1}`;
            const childEntries = Object.entries(nestedChanges).filter(
              ([childKey, childVal]) =>
                childKey !== 'changes' &&
                !isHiddenMetadataKey(childKey) &&
                childVal !== undefined &&
                childVal !== null
            );
            return (
              <Box key={`${key}-mod-${idx}`} sx={{ pl: 1, py: 0.25 }}>
                <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                  {String(title)}
                </Typography>
                {renderStructuredEntries(childEntries, depth + 1)}
              </Box>
            );
          })}
        </SectionBlock>
      );
    }

    if (Array.isArray(value)) {
      if (value.length === 0) return null;
      const allPrimitives = value.every(
        (item) => item === null || item === undefined || typeof item !== 'object'
      );
      if (allPrimitives) {
        return (
          <Box
            key={key}
            sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, py: 0.25 }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, flexShrink: 0 }}>
              {formatFieldLabel(key)}
            </Typography>
            <Typography variant="caption" sx={{ textAlign: 'right', wordBreak: 'break-word' }}>
              {formatHistoryValue(value)}
            </Typography>
          </Box>
        );
      }

      return (
        <SectionBlock key={key} title={formatFieldLabel(key)}>
          {value.map((item, idx) => {
            if (!item || typeof item !== 'object') {
              return (
                <Typography key={`${key}-arr-${idx}`} variant="caption" display="block">
                  • {formatHistoryValue(item)}
                </Typography>
              );
            }
            const itemEntries = Object.entries(item as Record<string, unknown>).filter(
              ([k, v]) => !isHiddenMetadataKey(k) && v !== undefined && v !== null && v !== ''
            );
            return (
              <Box
                key={`${key}-arr-${idx}`}
                sx={{ pl: 1, py: 0.25, borderLeft: '2px solid', borderColor: 'divider', mb: 0.5 }}
              >
                {renderStructuredEntries(itemEntries, depth + 1)}
              </Box>
            );
          })}
        </SectionBlock>
      );
    }

    if (typeof value === 'object') {
      const childEntries = Object.entries(value as Record<string, unknown>).filter(
        ([k, v]) => !isHiddenMetadataKey(k) && v !== undefined && v !== null && v !== ''
      );
      if (childEntries.length === 0) return null;
      if (depth === 0) {
        return (
          <SectionBlock key={key} title={formatFieldLabel(key)}>
            {renderStructuredEntries(childEntries, depth + 1)}
          </SectionBlock>
        );
      }
      return (
        <Box key={key} sx={{ pl: 1, py: 0.25 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }} display="block">
            {formatFieldLabel(key)}
          </Typography>
          {renderStructuredEntries(childEntries, depth + 1)}
        </Box>
      );
    }

    return (
      <Box
        key={key}
        sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 1, py: 0.25 }}
      >
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, flexShrink: 0 }}>
          {formatFieldLabel(key)}
        </Typography>
        <Typography variant="caption" sx={{ textAlign: 'right', wordBreak: 'break-word' }}>
          {formatHistoryValue(value)}
        </Typography>
      </Box>
    );
  });
}

export function LegacyHistoryFallback({
  summary,
  changes,
  data,
}: {
  summary?: string;
  changes?: Record<string, any>;
  data?: Record<string, any>;
}) {
  const source =
    changes && typeof changes === 'object' && Object.keys(changes).length > 0
      ? changes
      : data && typeof data === 'object' && Object.keys(data).length > 0
        ? data
        : undefined;

  const entries =
    source && typeof source === 'object'
      ? Object.entries(source).filter(
          ([key, value]) =>
            !isHiddenMetadataKey(key) && value !== undefined && value !== null && value !== ''
        )
      : [];

  if (entries.length === 0) {
    return (
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', py: 0.5 }}>
        {summary || 'No structured change details available for this entry.'}
      </Typography>
    );
  }

  const hasOnlyFlatFields = entries.every(
    ([, val]) =>
      isDiffRecord(val) ||
      typeof val !== 'object' ||
      Array.isArray(val) && val.every((item) => typeof item !== 'object')
  );

  if (hasOnlyFlatFields) {
    return <SectionBlock title="Details">{renderStructuredEntries(entries, 1)}</SectionBlock>;
  }

  return <Box>{renderStructuredEntries(entries, 0)}</Box>;
}
