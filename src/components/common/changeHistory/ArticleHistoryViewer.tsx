import { Box, Typography } from '@mui/material';
import { UnifiedArticlePayload } from '../../../api/common/getChangeHistory';
import {
  ChangeDiffRow,
  formatFieldLabel,
  formatHistoryValue,
  hasCollectionChanges,
  hasScalarChanges,
  resolveChangeValue,
  ScalarSection,
  SectionBlock,
  SimpleSetSection,
} from './ChangeHistoryPrimitives';

const ARTICLE_PROFILE_LABELS: Record<string, string> = {
  name: 'Name',
  gslType: 'Type',
  preference: 'Category / Preference',
  uom: 'Base UOM',
  color: 'Color',
  isActive: 'Active',
  remark: 'Remark',
};

const PRICE_FIELD_LABELS: Record<string, string> = {
  priceValue: 'Price',
  isDefault: 'Default',
  description: 'Description',
  valueType: 'Value Type',
  remark: 'Remark',
};

const CONVERSION_LABELS: Record<string, string> = {
  fromQty: 'From Qty',
  toQty: 'To Qty',
  remark: 'Remark',
};

const FORMULATION_LABELS: Record<string, string> = {
  description: 'Description',
  plant: 'Plant',
  mixTime: 'Mix Time',
  totalCost: 'Total Cost',
  portion: 'Portion',
};

const FORMULATION_ITEM_LABELS: Record<string, string> = {
  quantity: 'Quantity',
  uom: 'UOM',
  unitCost: 'Unit Cost',
  totalCost: 'Total Cost',
};

const DIMENSION_LABELS: Record<string, string> = {
  length: 'Length',
  width: 'Width',
  height: 'Height',
  weight: 'Weight',
  area: 'Area',
  areaUnit: 'Area Unit',
  unitPrice: 'Unit Price',
  volume: 'Volume',
  volumeUnit: 'Volume Unit',
};

const STOCK_LEVEL_LABELS: Record<string, string> = {
  minLevel: 'Min Level',
  maxLevel: 'Max Level',
  leadTime: 'Lead Time',
  economicOrderQty: 'Economic Order Qty',
};

const LIFETIME_LABELS: Record<string, string> = {
  description: 'Description',
  factor: 'Factor',
  value: 'Value',
  remark: 'Remark',
};

function formatGslType(val: unknown): unknown {
  if (val === 1) return 'Item';
  if (val === 2) return 'Product';
  if (val === 5) return 'Fixed Asset';
  if (val === 36) return 'Vehicle';
  return val;
}

export default function ArticleHistoryViewer({
  data,
}: {
  data: UnifiedArticlePayload;
}) {
  const {
    profile,
    branches,
    taxes,
    objectStates,
    prices,
    conversions,
    formulations,
    physicalDimensions,
    replacements,
    stockLevels,
    serialDefinitions,
    lifeTime,
    packages,
    properties,
  } = data;

  const hasProfile = hasScalarChanges(profile as Record<string, unknown> | undefined);
  const hasBranches = hasCollectionChanges(branches);
  const hasTaxes = hasCollectionChanges(taxes);
  const hasObjectStates = hasCollectionChanges(objectStates);
  const hasPrices = hasCollectionChanges(prices);
  const hasConversions = hasCollectionChanges(conversions);
  const hasFormulations = hasCollectionChanges(formulations);
  const hasDimensions = hasScalarChanges(physicalDimensions as Record<string, unknown> | undefined);
  const hasReplacements = hasCollectionChanges(replacements);
  const hasStockLevels = hasCollectionChanges(stockLevels);
  const hasSerialDefs = hasCollectionChanges(serialDefinitions);
  const hasLifeTime = hasScalarChanges(lifeTime as Record<string, unknown> | undefined);
  const hasPackages = hasCollectionChanges(packages);
  const hasProperties = hasCollectionChanges(properties);

  if (
    !hasProfile &&
    !hasBranches &&
    !hasTaxes &&
    !hasObjectStates &&
    !hasPrices &&
    !hasConversions &&
    !hasFormulations &&
    !hasDimensions &&
    !hasReplacements &&
    !hasStockLevels &&
    !hasSerialDefs &&
    !hasLifeTime &&
    !hasPackages &&
    !hasProperties
  ) {
    return (
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', py: 0.5 }}>
        No item changes found for this entry.
      </Typography>
    );
  }

  return (
    <Box>
      {hasProfile && profile && (
        <SectionBlock title="Profile">
          {Object.entries(profile).map(([field, change]) => {
            if (!change || typeof change !== 'object') return null;
            const rawOld = resolveChangeValue(change, 'old');
            const rawNew = resolveChangeValue(change, 'new');
            const oldVal =
              field === 'gslType' && rawOld === change.old ? formatGslType(rawOld) : rawOld;
            const newVal =
              field === 'gslType' && rawNew === change.new ? formatGslType(rawNew) : rawNew;
            return (
              <ChangeDiffRow
                key={field}
                label={formatFieldLabel(field, ARTICLE_PROFILE_LABELS)}
                oldVal={oldVal}
                newVal={newVal}
              />
            );
          })}
        </SectionBlock>
      )}

      <SimpleSetSection
        title="Branch Assignments"
        collection={branches}
        renderItem={(b) => (b.name ? `${b.name} (${b.code})` : b.code)}
        getKey={(b, idx, prefix) => `${b.code}-${prefix}-${idx}`}
      />

      <SimpleSetSection
        title="Taxes"
        collection={taxes}
        renderItem={(t) => (t.description ? `${t.description} (${t.tax})` : String(t.tax))}
        getKey={(t, idx, prefix) => `${t.tax}-${prefix}-${idx}`}
      />

      <SimpleSetSection
        title="Object States"
        collection={objectStates}
        renderItem={(s) => (s.name ? `${s.name} (${s.code})` : s.code)}
        getKey={(s, idx, prefix) => `${s.code}-${prefix}-${idx}`}
      />

      {hasPrices && prices && (
        <SectionBlock title="Pricing Rules">
          {prices.added?.map((p, idx) => (
            <Typography
              key={`${p.branch || 'all'}-${p.currency}-add-${idx}`}
              variant="caption"
              color="success.main"
              display="block"
            >
              + {p.branchName || p.branch || 'All Branches'} ({p.currency}):{' '}
              {formatHistoryValue(p.priceValue)}
              {p.isDefault ? ' [Default]' : ''}
              {p.description ? ` — ${p.description}` : ''}
            </Typography>
          ))}
          {prices.removed?.map((p, idx) => (
            <Typography
              key={`${p.branch || 'all'}-${p.currency}-rem-${idx}`}
              variant="caption"
              color="error.main"
              display="block"
            >
              - {p.branchName || p.branch || 'All Branches'} ({p.currency}):{' '}
              {formatHistoryValue(p.priceValue)}
              {p.description ? ` — ${p.description}` : ''}
            </Typography>
          ))}
          {prices.modified?.map((p, idx) => (
            <Box key={`${p.branch || 'all'}-${p.currency}-mod-${idx}`} sx={{ py: 0.25 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                {p.branchName || p.branch || 'All Branches'} ({p.currency})
              </Typography>
              {Object.entries(p.changes || {}).map(([field, change]) => {
                if (!change) return null;
                return (
                  <ChangeDiffRow
                    key={field}
                    label={formatFieldLabel(field, PRICE_FIELD_LABELS)}
                    oldVal={resolveChangeValue(change, 'old')}
                    newVal={resolveChangeValue(change, 'new')}
                    variance={(change as { variance?: number | null }).variance}
                    currency={field === 'priceValue' ? p.currency : undefined}
                  />
                );
              })}
            </Box>
          ))}
        </SectionBlock>
      )}

      {hasConversions && conversions && (
        <SectionBlock title="UOM Conversions">
          {conversions.added?.map((c, idx) => (
            <Typography
              key={`${c.fromUOM}-${c.toUOM}-add-${idx}`}
              variant="caption"
              color="success.main"
              display="block"
            >
              + {c.fromQty} {c.fromUomName || c.fromUOM} = {c.toQty} {c.toUomName || c.toUOM}
              {c.remark ? ` (${c.remark})` : ''}
            </Typography>
          ))}
          {conversions.removed?.map((c, idx) => (
            <Typography
              key={`${c.fromUOM}-${c.toUOM}-rem-${idx}`}
              variant="caption"
              color="error.main"
              display="block"
            >
              - {c.fromQty} {c.fromUomName || c.fromUOM} = {c.toQty} {c.toUomName || c.toUOM}
            </Typography>
          ))}
          {conversions.modified?.map((c, idx) => (
            <Box key={`${c.fromUOM}-${c.toUOM}-mod-${idx}`} sx={{ py: 0.25 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                {c.fromUomName || c.fromUOM} → {c.toUomName || c.toUOM}
              </Typography>
              {Object.entries(c.changes || {}).map(([field, change]) => {
                if (!change) return null;
                return (
                  <ChangeDiffRow
                    key={field}
                    label={formatFieldLabel(field, CONVERSION_LABELS)}
                    oldVal={resolveChangeValue(change, 'old')}
                    newVal={resolveChangeValue(change, 'new')}
                  />
                );
              })}
            </Box>
          ))}
        </SectionBlock>
      )}

      {hasFormulations && formulations && (
        <SectionBlock title="Formulations / Recipes">
          {formulations.added?.map((f, idx) => (
            <Box key={`${f.code}-add-${idx}`} sx={{ py: 0.25 }}>
              <Typography variant="caption" color="success.main" display="block" sx={{ fontWeight: 600 }}>
                + {f.description || f.code} ({f.code})
                {f.plantName || f.plant ? ` • ${f.plantName || f.plant}` : ''}
                {f.totalCost !== undefined && f.totalCost !== null
                  ? ` • Cost: ${formatHistoryValue(f.totalCost)}`
                  : ''}
              </Typography>
              {f.items?.map((item, itemIdx) => (
                <Typography
                  key={`${item.article}-${itemIdx}`}
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  sx={{ pl: 1.5 }}
                >
                  • {item.articleName || item.article}: {formatHistoryValue(item.quantity)}{' '}
                  {item.uomName || item.uom || ''}
                </Typography>
              ))}
            </Box>
          ))}
          {formulations.removed?.map((f, idx) => (
            <Typography
              key={`${f.code}-rem-${idx}`}
              variant="caption"
              color="error.main"
              display="block"
            >
              - {f.description || f.code} ({f.code})
            </Typography>
          ))}
          {formulations.modified?.map((f, idx) => (
            <Box key={`${f.code}-mod-${idx}`} sx={{ py: 0.25 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                {f.description || f.code} ({f.code})
              </Typography>
              {Object.entries(f.changes || {}).map(([field, change]) => {
                if (!change || field === 'items') return null;
                return (
                  <ChangeDiffRow
                    key={field}
                    label={formatFieldLabel(field, FORMULATION_LABELS)}
                    oldVal={resolveChangeValue(change as Record<string, unknown>, 'old')}
                    newVal={resolveChangeValue(change as Record<string, unknown>, 'new')}
                  />
                );
              })}
              {f.changes?.items && (
                <Box sx={{ pl: 1, mt: 0.5 }}>
                  {f.changes.items.added?.map((item, iIdx) => (
                    <Typography
                      key={`${item.article}-add-${iIdx}`}
                      variant="caption"
                      color="success.main"
                      display="block"
                    >
                      + {item.articleName || item.article}: {formatHistoryValue(item.quantity)}{' '}
                      {item.uomName || item.uom || ''}
                    </Typography>
                  ))}
                  {f.changes.items.removed?.map((item, iIdx) => (
                    <Typography
                      key={`${item.article}-rem-${iIdx}`}
                      variant="caption"
                      color="error.main"
                      display="block"
                    >
                      - {item.articleName || item.article}: {formatHistoryValue(item.quantity)}{' '}
                      {item.uomName || item.uom || ''}
                    </Typography>
                  ))}
                  {f.changes.items.modified?.map((item, iIdx) => (
                    <Box key={`${item.article}-mod-${iIdx}`} sx={{ py: 0.25 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                        {item.articleName || item.article}
                      </Typography>
                      {Object.entries(item.changes || {}).map(([field, change]) => {
                        if (!change) return null;
                        return (
                          <ChangeDiffRow
                            key={field}
                            label={formatFieldLabel(field, FORMULATION_ITEM_LABELS)}
                            oldVal={resolveChangeValue(change, 'old')}
                            newVal={resolveChangeValue(change, 'new')}
                          />
                        );
                      })}
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          ))}
        </SectionBlock>
      )}

      {hasDimensions && (
        <ScalarSection
          title="Physical Dimensions"
          record={physicalDimensions as Record<string, any>}
          labelOverrides={DIMENSION_LABELS}
        />
      )}

      <SimpleSetSection
        title="Replacements"
        collection={replacements}
        renderItem={(r) => (r.name ? `${r.name} (${r.code})` : r.code)}
        getKey={(r, idx, prefix) => `${r.code}-${prefix}-${idx}`}
      />

      {hasStockLevels && stockLevels && (
        <SectionBlock title="Stock Levels">
          {stockLevels.added?.map((s, idx) => (
            <Typography
              key={`${s.store}-add-${idx}`}
              variant="caption"
              color="success.main"
              display="block"
            >
              + {s.storeName || s.store}: Min {formatHistoryValue(s.minLevel)}, Max{' '}
              {formatHistoryValue(s.maxLevel)}
            </Typography>
          ))}
          {stockLevels.removed?.map((s, idx) => (
            <Typography
              key={`${s.store}-rem-${idx}`}
              variant="caption"
              color="error.main"
              display="block"
            >
              - {s.storeName || s.store}: Min {formatHistoryValue(s.minLevel)}, Max{' '}
              {formatHistoryValue(s.maxLevel)}
            </Typography>
          ))}
          {stockLevels.modified?.map((s, idx) => (
            <Box key={`${s.store}-mod-${idx}`} sx={{ py: 0.25 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                {s.storeName || s.store}
              </Typography>
              {Object.entries(s.changes || {}).map(([field, change]) => {
                if (!change) return null;
                return (
                  <ChangeDiffRow
                    key={field}
                    label={formatFieldLabel(field, STOCK_LEVEL_LABELS)}
                    oldVal={resolveChangeValue(change, 'old')}
                    newVal={resolveChangeValue(change, 'new')}
                  />
                );
              })}
            </Box>
          ))}
        </SectionBlock>
      )}

      <SimpleSetSection
        title="Serial Definitions"
        collection={serialDefinitions}
        renderItem={(s) =>
          `${s.description || 'Serial'}${s.isMandantory ? ' (Mandatory)' : ''}`
        }
        getKey={(_, idx, prefix) => `serial-${prefix}-${idx}`}
      />

      {hasLifeTime && (
        <ScalarSection
          title="Life Time"
          record={lifeTime as Record<string, any>}
          labelOverrides={LIFETIME_LABELS}
        />
      )}

      {hasPackages && packages && (
        <SectionBlock title="Packages">
          {packages.added?.map((pkg, idx) => (
            <Typography
              key={`${pkg.itemCode}-add-${idx}`}
              variant="caption"
              color="success.main"
              display="block"
            >
              + {pkg.itemName || pkg.itemCode}: {formatHistoryValue(pkg.quantity)}
            </Typography>
          ))}
          {packages.removed?.map((pkg, idx) => (
            <Typography
              key={`${pkg.itemCode}-rem-${idx}`}
              variant="caption"
              color="error.main"
              display="block"
            >
              - {pkg.itemName || pkg.itemCode}: {formatHistoryValue(pkg.quantity)}
            </Typography>
          ))}
          {packages.modified?.map((pkg, idx) => (
            <Box key={`${pkg.itemCode}-mod-${idx}`} sx={{ py: 0.25 }}>
              <ChangeDiffRow
                label={pkg.itemName || pkg.itemCode}
                oldVal={resolveChangeValue(pkg.changes?.quantity, 'old')}
                newVal={resolveChangeValue(pkg.changes?.quantity, 'new')}
              />
            </Box>
          ))}
        </SectionBlock>
      )}

      {hasProperties && properties && (
        <SectionBlock title="Properties">
          {properties.added?.map((prop, idx) => (
            <Typography
              key={`${prop.property}-add-${idx}`}
              variant="caption"
              color="success.main"
              display="block"
            >
              + {prop.propertyName || prop.property}: {prop.value}
            </Typography>
          ))}
          {properties.removed?.map((prop, idx) => (
            <Typography
              key={`${prop.property}-rem-${idx}`}
              variant="caption"
              color="error.main"
              display="block"
            >
              - {prop.propertyName || prop.property}: {prop.value}
            </Typography>
          ))}
          {properties.modified?.map((prop, idx) => (
            <Box key={`${prop.property}-mod-${idx}`} sx={{ py: 0.25 }}>
              <ChangeDiffRow
                label={prop.propertyName || prop.property}
                oldVal={resolveChangeValue(prop.changes?.value, 'old')}
                newVal={resolveChangeValue(prop.changes?.value, 'new')}
              />
            </Box>
          ))}
        </SectionBlock>
      )}
    </Box>
  );
}
