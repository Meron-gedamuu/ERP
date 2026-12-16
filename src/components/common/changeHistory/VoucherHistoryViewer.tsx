import React from 'react';
import { Box, Typography } from '@mui/material';
import {
  UnifiedVoucherChangeField,
  UnifiedVoucherLineItemSnapshot,
  UnifiedVoucherPayload,
  VoucherHistoryEntry,
} from '../../../api/document/getVoucherHistory';
import {
  ChangeDiffRow,
  formatFieldLabel,
  formatHistoryValue,
  isHiddenMetadataKey,
  LegacyHistoryFallback,
  resolveChangeValue,
  SectionBlock,
} from './ChangeHistoryPrimitives';

const VOUCHER_HEADER_LABELS: Record<string, string> = {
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
              Qty: {item.quantity !== undefined ? formatHistoryValue(item.quantity) : '—'}
              {item.uom ? ` ${item.uom}` : ''}
              {item.unitPrice !== undefined ? ` | Unit: ${formatHistoryValue(item.unitPrice)}` : ''}
              {item.lineAmount !== undefined ? ` | Amount: ${formatHistoryValue(item.lineAmount)}` : ''}
              {item.remark ? ` | ${item.remark}` : ''}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}

export default function VoucherHistoryViewer({
  data,
  changes,
  summary,
}: {
  data?: UnifiedVoucherPayload | Record<string, any>;
  changes?: VoucherHistoryEntry['changes'] | Record<string, any>;
  summary?: string;
}) {
  const typedData = data as UnifiedVoucherPayload | undefined;
  const typedChanges = changes as VoucherHistoryEntry['changes'] | undefined;

  const header = typedChanges?.headerChanges ?? typedData?.header;
  const metrics = typedData?.metrics;
  const lines = typedChanges?.lineItemChanges ?? typedData?.lines;
  const terms = typedData?.terms;
  const payments = typedData?.payments;
  const taxes = typedData?.taxes;
  const customFields = typedData?.extensions?.customFields;

  const extraChanges =
    typedChanges && typeof typedChanges === 'object'
      ? Object.fromEntries(
          Object.entries(typedChanges).filter(
            ([key, val]) =>
              key !== 'headerChanges' &&
              key !== 'lineItemChanges' &&
              key !== 'data' &&
              !isHiddenMetadataKey(key) &&
              val !== undefined &&
              val !== null &&
              val !== ''
          )
        )
      : undefined;

  const headerEntries =
    header && typeof header === 'object'
      ? Object.entries(header).filter(
          ([key, value]) => !isHiddenMetadataKey(key) && value !== undefined && value !== null
        )
      : [];

  const hasHeaderChanges = headerEntries.length > 0;
  const hasLineChanges = Boolean(
    lines && (lines.added?.length || lines.removed?.length || lines.modified?.length)
  );
  const hasTermChanges = Boolean(
    terms && (terms.added?.length || terms.removed?.length || terms.modified?.length)
  );
  const hasPaymentChanges = Boolean(
    payments && (payments.added?.length || payments.removed?.length || payments.modified?.length)
  );
  const hasTaxChanges = Boolean(
    taxes && (taxes.added?.length || taxes.removed?.length || taxes.modified?.length)
  );
  const hasExtensionChanges = Boolean(
    customFields &&
      (customFields.added?.length || customFields.removed?.length || customFields.modified?.length)
  );
  const hasExtraChanges = Boolean(extraChanges && Object.keys(extraChanges).length > 0);

  const hasAnyChanges = Boolean(
    hasHeaderChanges ||
      metrics ||
      hasLineChanges ||
      hasTermChanges ||
      hasPaymentChanges ||
      hasTaxChanges ||
      hasExtensionChanges ||
      hasExtraChanges
  );

  if (!hasAnyChanges) {
    return (
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', py: 0.5 }}>
        {summary || 'No header or line-item changes found for this entry.'}
      </Typography>
    );
  }

  return (
    <Box>
      {hasHeaderChanges && (
        <SectionBlock title="Header">
          {headerEntries.map(([field, change]) => {
            if (!change || typeof change !== 'object') return null;
            const changeObj = change as Record<string, any>;
            return (
              <React.Fragment key={field}>
                <ChangeDiffRow
                  label={formatFieldLabel(field, VOUCHER_HEADER_LABELS, changeObj)}
                  oldVal={resolveChangeValue(changeObj, 'old')}
                  newVal={resolveChangeValue(changeObj, 'new')}
                  variance={changeObj.variance}
                />
                {field === 'isVoid' && changeObj.reason && (
                  <Typography variant="caption" color="error.main" display="block">
                    Reason: {String(changeObj.reason)}
                  </Typography>
                )}
              </React.Fragment>
            );
          })}
        </SectionBlock>
      )}

      {metrics && (
        <SectionBlock title={`Financial Metrics (${metrics.currency})`}>
          {metrics.subTotal && (
            <ChangeDiffRow
              label="Subtotal"
              oldVal={metrics.subTotal.old}
              newVal={metrics.subTotal.new}
              variance={metrics.subTotal.variance}
              currency={metrics.currency}
            />
          )}
          {metrics.discountAmount && (
            <ChangeDiffRow
              label="Discount"
              oldVal={metrics.discountAmount.old}
              newVal={metrics.discountAmount.new}
              variance={metrics.discountAmount.variance}
              currency={metrics.currency}
            />
          )}
          {metrics.taxTotal && (
            <ChangeDiffRow
              label="Tax Total"
              oldVal={metrics.taxTotal.old}
              newVal={metrics.taxTotal.new}
              variance={metrics.taxTotal.variance}
              currency={metrics.currency}
            />
          )}
          {metrics.grandTotal && (
            <ChangeDiffRow
              label="Grand Total"
              oldVal={metrics.grandTotal.old}
              newVal={metrics.grandTotal.new}
              variance={metrics.grandTotal.variance}
              currency={metrics.currency}
            />
          )}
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
                        label={formatFieldLabel(
                          field,
                          VOUCHER_HEADER_LABELS,
                          change as unknown as Record<string, unknown>
                        )}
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
              + {t.termName} ({t.termCode}): {formatHistoryValue(t.value)}
              {t.remark ? ` (${t.remark})` : ''}
            </Typography>
          ))}
          {terms.removed?.map((t, idx) => (
            <Typography key={t.code || `${t.termCode}-rem-${idx}`} variant="caption" color="error.main" display="block">
              - {t.termName} ({t.termCode}): {formatHistoryValue(t.value)}
              {t.remark ? ` (${t.remark})` : ''}
            </Typography>
          ))}
          {terms.modified?.map((t, idx) => (
            <Box key={t.code || `${t.termCode}-mod-${idx}`} sx={{ py: 0.25 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                {t.termName} ({t.termCode})
              </Typography>
              {t.changes?.value && (
                <ChangeDiffRow
                  label="Value"
                  oldVal={resolveChangeValue(t.changes.value, 'old')}
                  newVal={resolveChangeValue(t.changes.value, 'new')}
                />
              )}
              {t.changes?.remark && (
                <ChangeDiffRow
                  label="Remark"
                  oldVal={resolveChangeValue(t.changes.remark, 'old')}
                  newVal={resolveChangeValue(t.changes.remark, 'new')}
                />
              )}
            </Box>
          ))}
        </SectionBlock>
      )}

      {hasPaymentChanges && payments && (
        <SectionBlock title="Payments">
          {payments.added?.map((p, idx) => (
            <Typography key={p.code || `${p.paymentMethod}-add-${idx}`} variant="caption" color="success.main" display="block">
              + {p.paymentMethodName}: {formatHistoryValue(p.amount)}
              {p.depositRef ? ` (Ref: ${p.depositRef})` : ''}
              {p.remark ? ` — ${p.remark}` : ''}
            </Typography>
          ))}
          {payments.removed?.map((p, idx) => (
            <Typography key={p.code || `${p.paymentMethod}-rem-${idx}`} variant="caption" color="error.main" display="block">
              - {p.paymentMethodName}: {formatHistoryValue(p.amount)}
              {p.depositRef ? ` (Ref: ${p.depositRef})` : ''}
              {p.remark ? ` — ${p.remark}` : ''}
            </Typography>
          ))}
          {payments.modified?.map((p, idx) => (
            <Box key={p.code || `${p.paymentMethod}-mod-${idx}`} sx={{ py: 0.25 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                {p.paymentMethodName}
              </Typography>
              {p.changes?.amount && (
                <ChangeDiffRow
                  label="Amount"
                  oldVal={p.changes.amount.old}
                  newVal={p.changes.amount.new}
                  variance={p.changes.amount.variance}
                />
              )}
              {p.changes?.depositRef && (
                <ChangeDiffRow
                  label="Deposit Ref"
                  oldVal={p.changes.depositRef.old}
                  newVal={p.changes.depositRef.new}
                />
              )}
            </Box>
          ))}
        </SectionBlock>
      )}

      {hasTaxChanges && taxes && (
        <SectionBlock title="Taxes">
          {taxes.added?.map((tx, idx) => (
            <Typography key={`${tx.taxType}-add-${idx}`} variant="caption" color="success.main" display="block">
              + {tx.taxName}: Taxable {formatHistoryValue(tx.taxableAmount)}, Tax {formatHistoryValue(tx.taxAmount)}
            </Typography>
          ))}
          {taxes.removed?.map((tx, idx) => (
            <Typography key={`${tx.taxType}-rem-${idx}`} variant="caption" color="error.main" display="block">
              - {tx.taxName}: Taxable {formatHistoryValue(tx.taxableAmount)}, Tax {formatHistoryValue(tx.taxAmount)}
            </Typography>
          ))}
          {taxes.modified?.map((tx, idx) => (
            <Box key={`${tx.taxType}-mod-${idx}`} sx={{ py: 0.25 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                {tx.taxName}
              </Typography>
              {tx.changes?.taxableAmount && (
                <ChangeDiffRow
                  label="Taxable Amount"
                  oldVal={tx.changes.taxableAmount.old}
                  newVal={tx.changes.taxableAmount.new}
                  variance={tx.changes.taxableAmount.variance}
                />
              )}
              {tx.changes?.taxAmount && (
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
              + {ext.extensionName} ({ext.extensionCode}): {formatHistoryValue(ext.value)}
              {ext.remark ? ` (${ext.remark})` : ''}
            </Typography>
          ))}
          {customFields.removed?.map((ext, idx) => (
            <Typography key={ext.code || `${ext.extensionCode}-rem-${idx}`} variant="caption" color="error.main" display="block">
              - {ext.extensionName} ({ext.extensionCode}): {formatHistoryValue(ext.value)}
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
                  label={formatFieldLabel(field)}
                  oldVal={resolveChangeValue(change, 'old')}
                  newVal={resolveChangeValue(change, 'new')}
                  variance={change?.variance}
                />
              ))}
            </Box>
          ))}
        </SectionBlock>
      )}

      {hasExtraChanges && <LegacyHistoryFallback changes={extraChanges} />}
    </Box>
  );
}
