import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  IconButton,
  Pagination,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineOppositeContent from '@mui/lab/TimelineOppositeContent';
import TaskIcon from '@mui/icons-material/Task';
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import utc from 'dayjs/plugin/utc';
import getVoucherHistory, {
  UnifiedVoucherChangeField,
  UnifiedVoucherLineItemSnapshot,
  VoucherHistoryEntry,
} from "../../../api/document/getVoucherHistory";

dayjs.extend(utc);

const PAGE_SIZE = 20;

interface HistoryProps {
  close: () => void;
  data: any;
  documentCode?: string;
  open?: boolean;
}

type HistoryTab = 'history' | 'changeDetails';

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') return value.toLocaleString();
  return String(value);
}

function formatVariance(variance?: number, currency?: string): string | null {
  if (variance === undefined || variance === null) return null;
  const sign = variance > 0 ? '+' : '';
  const formatted = `${sign}${variance.toLocaleString()}`;
  return currency ? `${formatted} ${currency}` : formatted;
}

function getActionChipColor(action?: string): 'error' | 'warning' | 'info' {
  if (action === 'VOID') return 'error';
  if (action === 'STATUS_CHANGE') return 'warning';
  return 'info';
}

const HEADER_FIELD_LABELS: Record<string, string> = {
  objectState: 'Status',
  lastObjectState: 'Status',
  consignee: 'Consignee',
  sourceStore: 'Source Store',
  destinationStore: 'Destination Store',
  issuedDate: 'Issued Date',
  dueDate: 'Due Date',
  remark: 'Remark',
  documentNote: 'Document Note',
  isVoid: 'Void',
};

function formatFieldLabel(
  field: string,
  change?: Record<string, unknown> | UnifiedVoucherChangeField
): string {
  if (field === 'consignee' && change && 'role' in change && change.role) {
    return `Consignee (${String(change.role)})`;
  }
  if (HEADER_FIELD_LABELS[field]) {
    return HEADER_FIELD_LABELS[field];
  }
  return field
    .replace(/_/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/^./, (char) => char.toUpperCase());
}

function resolveChangeValue(
  change: Record<string, unknown> | UnifiedVoucherChangeField | undefined | null,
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

function ChangeDiffRow({
  label,
  oldVal,
  newVal,
  variance,
  currency,
}: {
  label: string;
  oldVal: unknown;
  newVal: unknown;
  variance?: number;
  currency?: string;
}) {
  const varianceText = formatVariance(variance, currency);
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 1, py: 0.25 }}>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, flexShrink: 0 }}>
        {label}
      </Typography>
      <Typography variant="caption" sx={{ textAlign: 'right', wordBreak: 'break-word' }}>
        <Box component="span" sx={{ color: 'text.secondary', textDecoration: 'line-through', mr: 0.5 }}>
          {formatValue(oldVal)}
        </Box>
        {' -> '}
        <Box component="span" sx={{ fontWeight: 600 }}>
          {formatValue(newVal)}
        </Box>
        {varianceText && (
          <Box
            component="span"
            sx={{
              ml: 0.5,
              color: variance && variance > 0 ? 'success.main' : variance && variance < 0 ? 'error.main' : 'text.secondary',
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

function SectionBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 1, mt: 1 }}>
      <Typography variant="caption" sx={{ fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary', display: 'block', mb: 0.5 }}>
        {title}
      </Typography>
      {children}
    </Box>
  );
}

function LineSnapshotList({
  title,
  items,
  color,
}: {
  title: string;
  items: UnifiedVoucherLineItemSnapshot[];
  color: 'success.main' | 'error.main';
}) {
  if (!items?.length) return null;
  return (
    <Box sx={{ mb: 0.75 }}>
      <Typography variant="caption" sx={{ fontWeight: 600, color }}>
        {title} ({items.length})
      </Typography>
      {items.map((item, idx) => {
        const titleText =
          item.articleName && item.articleCode
            ? `${item.articleName} (${item.articleCode})`
            : item.articleName || item.articleCode || item.lineCode || 'Line Item';
        return (
          <Box key={item.lineCode || `${item.articleCode || 'line'}-${idx}`} sx={{ pl: 1, py: 0.25 }}>
            <Typography variant="caption" display="block" sx={{ fontWeight: 600 }}>
              {titleText}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">
              Qty: {item.quantity !== undefined ? item.quantity : '—'}
              {item.uom ? ` ${item.uom}` : ''}
              {item.unitPrice !== undefined ? ` | Unit: ${formatValue(item.unitPrice)}` : ''}
              {item.lineAmount !== undefined ? ` | Amount: ${formatValue(item.lineAmount)}` : ''}
              {item.remark ? ` | ${item.remark}` : ''}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}

function ChangeEntryCard({ entry }: { entry: VoucherHistoryEntry }) {
  const [expanded, setExpanded] = useState(false);
  const { metadata, data, changes } = entry;
  const header = changes?.headerChanges ?? data?.header;
  const metrics = data?.metrics;
  const lines = changes?.lineItemChanges ?? data?.lines;
  const terms = data?.terms;
  const payments = data?.payments;
  const taxes = data?.taxes;
  const customFields = data?.extensions?.customFields;

  const timestamp = metadata?.timestamp ?? entry.timestamp ?? entry.createdAt ?? entry.startTimStamp;
  const userName = metadata?.userName ?? entry.userName ?? entry.user_name ?? entry.user;
  const branchName = metadata?.branchName ?? entry.branchName ?? entry.organizationUnitDefnDesc;
  const actionLabel = entry.action || 'UPDATE';
  const summaryText = entry.summary || entry.description || entry.remark || '';
  const actorLine = [userName, branchName].filter(Boolean).join(' • ');

  const headerEntries =
    header && typeof header === 'object'
      ? Object.entries(header).filter(([, value]) => value !== undefined && value !== null)
      : [];
  const hasHeaderChanges = headerEntries.length > 0;
  const hasLineChanges = Boolean(lines && (lines.added?.length || lines.removed?.length || lines.modified?.length));
  const hasTermChanges = Boolean(terms && (terms.added?.length || terms.removed?.length || terms.modified?.length));
  const hasPaymentChanges = Boolean(payments && (payments.added?.length || payments.removed?.length || payments.modified?.length));
  const hasTaxChanges = Boolean(taxes && (taxes.added?.length || taxes.removed?.length || taxes.modified?.length));
  const hasExtensionChanges = Boolean(
    customFields && (customFields.added?.length || customFields.removed?.length || customFields.modified?.length)
  );
  const hasAnyChanges = Boolean(
    hasHeaderChanges ||
      metrics ||
      hasLineChanges ||
      hasTermChanges ||
      hasPaymentChanges ||
      hasTaxChanges ||
      hasExtensionChanges
  );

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
        <Box sx={{ mt: 1 }}>
          {!hasAnyChanges && (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', py: 0.5 }}>
              No header or line-item changes found for this entry.
            </Typography>
          )}

          {hasHeaderChanges && (
            <SectionBlock title="Header">
              {headerEntries.map(([field, change]) => {
                if (!change || typeof change !== 'object') return null;
                return (
                  <React.Fragment key={field}>
                    <ChangeDiffRow
                      label={formatFieldLabel(field, change)}
                      oldVal={resolveChangeValue(change, 'old')}
                      newVal={resolveChangeValue(change, 'new')}
                      variance={change.variance}
                    />
                    {field === 'isVoid' && change.reason && (
                      <Typography variant="caption" color="error.main" display="block">
                        Reason: {change.reason}
                      </Typography>
                    )}
                  </React.Fragment>
                );
              })}
            </SectionBlock>
          )}

          {metrics && (
            <SectionBlock title={`Financial Metrics (${metrics.currency})`}>
              <ChangeDiffRow
                label="Subtotal"
                oldVal={metrics.subTotal.old}
                newVal={metrics.subTotal.new}
                variance={metrics.subTotal.variance}
                currency={metrics.currency}
              />
              {metrics.discountAmount && (
                <ChangeDiffRow
                  label="Discount"
                  oldVal={metrics.discountAmount.old}
                  newVal={metrics.discountAmount.new}
                  variance={metrics.discountAmount.variance}
                  currency={metrics.currency}
                />
              )}
              <ChangeDiffRow
                label="Tax Total"
                oldVal={metrics.taxTotal.old}
                newVal={metrics.taxTotal.new}
                variance={metrics.taxTotal.variance}
                currency={metrics.currency}
              />
              <ChangeDiffRow
                label="Grand Total"
                oldVal={metrics.grandTotal.old}
                newVal={metrics.grandTotal.new}
                variance={metrics.grandTotal.variance}
                currency={metrics.currency}
              />
            </SectionBlock>
          )}

          {hasLineChanges && lines && (
            <SectionBlock title="Line Items">
              <LineSnapshotList title="Added" items={lines.added} color="success.main" />
              <LineSnapshotList title="Removed" items={lines.removed} color="error.main" />
              {lines.modified?.length > 0 && (
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: 'warning.main' }}>
                    Modified ({lines.modified.length})
                  </Typography>
                  {lines.modified.map((item, idx) => {
                    const titleText =
                      item.articleName && item.articleCode
                        ? `${item.articleName} (${item.articleCode})`
                        : item.articleName || item.articleCode || item.lineCode || 'Line Item';
                    return (
                      <Box key={item.lineCode || `${item.articleCode || 'line'}-${idx}`} sx={{ pl: 1, py: 0.25 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                          {titleText}
                        </Typography>
                        {Object.entries(item.changes || {}).map(([field, change]: [string, UnifiedVoucherChangeField]) => (
                          <ChangeDiffRow
                            key={field}
                            label={formatFieldLabel(field, change)}
                            oldVal={resolveChangeValue(change, 'old')}
                            newVal={resolveChangeValue(change, 'new')}
                            variance={change?.variance}
                          />
                        ))}
                      </Box>
                    );
                  })}
                </Box>
              )}
            </SectionBlock>
          )}

          {hasTermChanges && terms && (
            <SectionBlock title="Commercial Terms">
              {terms.added?.map((t, idx) => (
                <Typography key={t.code || `${t.termCode}-add-${idx}`} variant="caption" color="success.main" display="block">
                  + {t.termName} ({t.termCode}): {t.value}{t.remark ? ` (${t.remark})` : ''}
                </Typography>
              ))}
              {terms.removed?.map((t, idx) => (
                <Typography key={t.code || `${t.termCode}-rem-${idx}`} variant="caption" color="error.main" display="block">
                  - {t.termName} ({t.termCode}): {t.value}{t.remark ? ` (${t.remark})` : ''}
                </Typography>
              ))}
              {terms.modified?.map((t, idx) => (
                <Box key={t.code || `${t.termCode}-mod-${idx}`} sx={{ py: 0.25 }}>
                  <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                    {t.termName} ({t.termCode})
                  </Typography>
                  {t.changes.value && <ChangeDiffRow label="Value" oldVal={t.changes.value.old} newVal={t.changes.value.new} />}
                  {t.changes.remark && <ChangeDiffRow label="Remark" oldVal={t.changes.remark.old} newVal={t.changes.remark.new} />}
                </Box>
              ))}
            </SectionBlock>
          )}

          {hasPaymentChanges && payments && (
            <SectionBlock title="Payments">
              {payments.added?.map((p, idx) => (
                <Typography key={p.code || `${p.paymentMethod}-add-${idx}`} variant="caption" color="success.main" display="block">
                  + {p.paymentMethodName}: {formatValue(p.amount)}{p.depositRef ? ` (Ref: ${p.depositRef})` : ''}{p.remark ? ` — ${p.remark}` : ''}
                </Typography>
              ))}
              {payments.removed?.map((p, idx) => (
                <Typography key={p.code || `${p.paymentMethod}-rem-${idx}`} variant="caption" color="error.main" display="block">
                  - {p.paymentMethodName}: {formatValue(p.amount)}{p.depositRef ? ` (Ref: ${p.depositRef})` : ''}{p.remark ? ` — ${p.remark}` : ''}
                </Typography>
              ))}
              {payments.modified?.map((p, idx) => (
                <Box key={p.code || `${p.paymentMethod}-mod-${idx}`} sx={{ py: 0.25 }}>
                  <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                    {p.paymentMethodName}
                  </Typography>
                  {p.changes.amount && (
                    <ChangeDiffRow
                      label="Amount"
                      oldVal={p.changes.amount.old}
                      newVal={p.changes.amount.new}
                      variance={p.changes.amount.variance}
                    />
                  )}
                  {p.changes.depositRef && (
                    <ChangeDiffRow label="Deposit Ref" oldVal={p.changes.depositRef.old} newVal={p.changes.depositRef.new} />
                  )}
                </Box>
              ))}
            </SectionBlock>
          )}

          {hasTaxChanges && taxes && (
            <SectionBlock title="Taxes">
              {taxes.added?.map((tx, idx) => (
                <Typography key={`${tx.taxType}-add-${idx}`} variant="caption" color="success.main" display="block">
                  + {tx.taxName}: Taxable {formatValue(tx.taxableAmount)}, Tax {formatValue(tx.taxAmount)}
                </Typography>
              ))}
              {taxes.removed?.map((tx, idx) => (
                <Typography key={`${tx.taxType}-rem-${idx}`} variant="caption" color="error.main" display="block">
                  - {tx.taxName}: Taxable {formatValue(tx.taxableAmount)}, Tax {formatValue(tx.taxAmount)}
                </Typography>
              ))}
              {taxes.modified?.map((tx, idx) => (
                <Box key={`${tx.taxType}-mod-${idx}`} sx={{ py: 0.25 }}>
                  <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                    {tx.taxName}
                  </Typography>
                  {tx.changes.taxableAmount && (
                    <ChangeDiffRow
                      label="Taxable Amount"
                      oldVal={tx.changes.taxableAmount.old}
                      newVal={tx.changes.taxableAmount.new}
                      variance={tx.changes.taxableAmount.variance}
                    />
                  )}
                  {tx.changes.taxAmount && (
                    <ChangeDiffRow
                      label="Tax Amount"
                      oldVal={tx.changes.taxAmount.old}
                      newVal={tx.changes.taxAmount.new}
                      variance={tx.changes.taxAmount.variance}
                    />
                  )}
                </Box>
              ))}
            </SectionBlock>
          )}

          {hasExtensionChanges && customFields && (
            <SectionBlock title="Extensions">
              {customFields.added?.map((ext, idx) => (
                <Typography key={ext.code || `${ext.extensionCode}-add-${idx}`} variant="caption" color="success.main" display="block">
                  + {ext.extensionName} ({ext.extensionCode}): {ext.value}{ext.remark ? ` (${ext.remark})` : ''}
                </Typography>
              ))}
              {customFields.removed?.map((ext, idx) => (
                <Typography key={ext.code || `${ext.extensionCode}-rem-${idx}`} variant="caption" color="error.main" display="block">
                  - {ext.extensionName} ({ext.extensionCode}): {ext.value}
                </Typography>
              ))}
              {customFields.modified?.map((ext, idx) => (
                <Box key={ext.code || `${ext.extensionCode}-mod-${idx}`} sx={{ py: 0.25 }}>
                  <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                    {ext.extensionName} ({ext.extensionCode})
                  </Typography>
                  {Object.entries(ext.changes || {}).map(([field, change]: [string, UnifiedVoucherChangeField]) => (
                    <ChangeDiffRow
                      key={field}
                      label={field}
                      oldVal={change?.old}
                      newVal={change?.new}
                      variance={change?.variance}
                    />
                  ))}
                </Box>
              ))}
            </SectionBlock>
          )}
        </Box>
      </Collapse>
    </Box>
  );
}

export default function DocumentHistory(props: HistoryProps) {
  const { close, data, documentCode, open } = props;
  const [activeTab, setActiveTab] = useState<HistoryTab>('history');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [documentCode]);

  const {
    data: changeHistory,
    isFetching: isLoadingChanges,
    isError: isChangesError,
    error: changesError,
    refetch: refetchChanges,
  } = useQuery({
    queryKey: ['voucher_history', documentCode, page, PAGE_SIZE],
    queryFn: () => getVoucherHistory(documentCode as string, page, PAGE_SIZE),
    enabled: Boolean(documentCode) && Boolean(open) && activeTab === 'changeDetails',
  });

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        width: activeTab === 'changeDetails' ? { xs: '100vw', sm: 460 } : 400,
        p: 1,
      }}
    >
      <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'space-between'}
      >
        <Typography fontWeight={'bold'}>
          Document History
        </Typography>
        <IconButton
          onClick={close}
        >
          <CloseIcon fontSize="small" color="error" />
        </IconButton>
      </Stack>
      <Divider />
      <Tabs
        value={activeTab}
        onChange={(_, nextTab: HistoryTab) => setActiveTab(nextTab)}
        variant="fullWidth"
        sx={{ minHeight: 36, '& .MuiTab-root': { minHeight: 36, py: 0.5, textTransform: 'none', fontWeight: 600 } }}
      >
        <Tab label="History" value="history" />
        <Tab label="Change Details" value="changeDetails" />
      </Tabs>
      <Divider />

      {activeTab === 'history' && (
        <>
          {
            data?.map((history: any, index: number) => (
              <Timeline
                key={history?.code || history?.id || index}
                position="alternate"
              >
                <TimelineItem>
                  <TimelineOppositeContent
                    sx={{ m: 'auto 0' }}
                    align="right"
                    variant="body2"
                    color="text.secondary"
                  >
                    {
                      dayjs.utc(history?.startTimStamp).format('ddd DD MMM YYYY HH:mm:ss')
                    }
                  </TimelineOppositeContent>
                  <TimelineSeparator>
                    <TimelineDot>
                      <TaskIcon />
                    </TimelineDot>
                    {
                      (index !== data?.length - 1) && (<TimelineConnector />)
                    }
                  </TimelineSeparator>
                  <TimelineContent>
                    <Typography fontWeight={'bold'}>
                      {history?.user_name}
                    </Typography>
                    <Stack
                      direction={'row'}
                      spacing={.5}
                    >
                      <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                        {
                          `${history?.ActivitiyDefinition_Desc?.toLowerCase()}`
                        }
                      </Typography>
                      {
                        history?.remark && (
                          <Typography variant="body2" color={'primary'} sx={{ textTransform: 'lowercase' }}>
                            {
                              `${history?.remark || ''}`
                            }
                          </Typography>
                        )
                      }
                    </Stack>
                    <Typography>
                      {
                        `${history?.reference} on ${history?.DeviceName || ''} @ ${history?.organizationUnitDefnDesc}`
                      }
                    </Typography>
                  </TimelineContent>
                </TimelineItem>
              </Timeline>
            ))
          }
        </>
      )}

      {activeTab === 'changeDetails' && (
        <Stack spacing={1.25} sx={{ pt: 0.5 }}>
          {!documentCode ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
              No voucher code selected.
            </Typography>
          ) : isLoadingChanges ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
              <CircularProgress size={24} />
            </Box>
          ) : isChangesError ? (
            <Alert
              severity="error"
              action={
                <Button color="inherit" size="small" onClick={() => refetchChanges()}>
                  Retry
                </Button>
              }
            >
              {(changesError as Error)?.message || 'Failed to load change details.'}
            </Alert>
          ) : !changeHistory?.items?.length ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
              No change details found for this voucher.
            </Typography>
          ) : (
            <>
              <Stack spacing={1}>
                {changeHistory.items.map((entry, idx) => (
                  <ChangeEntryCard
                    key={
                      entry.id ||
                      entry.code ||
                      `${entry.metadata?.timestamp ?? entry.timestamp ?? idx}-${entry.metadata?.userCode ?? entry.userCode ?? idx}-${idx}`
                    }
                    entry={entry}
                  />
                ))}
              </Stack>
              {changeHistory.totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1 }}>
                  <Pagination
                    count={changeHistory.totalPages}
                    page={page}
                    onChange={(_, value) => setPage(value)}
                    size="small"
                  />
                </Box>
              )}
            </>
          )}
        </Stack>
      )}
    </Box>
  );
}
