import { Box, Typography } from '@mui/material';
import { UnifiedOrganizationPayload } from '../../../api/common/getChangeHistory';
import {
  ChangeDiffRow,
  formatFieldLabel,
  hasCollectionChanges,
  hasScalarChanges,
  isHiddenMetadataKey,
  resolveChangeValue,
  ScalarSection,
  SectionBlock,
} from './ChangeHistoryPrimitives';

const ORG_PROFILE_LABELS: Record<string, string> = {
  tradeName: 'Trade Name',
  brandName: 'Brand Name',
  businessType: 'Business Type',
  type: 'Organization Type',
  preference: 'Category / Preference',
  isActive: 'Active',
  remark: 'Remark',
  tin: 'TIN',
  tax: 'Default Tax',
  objectState: 'Status',
};

const CREDIT_LIMIT_LABELS: Record<string, string> = {
  value: 'Credit Limit',
  limitFactor: 'Limit Factor',
  remark: 'Remark',
};

function formatOrgTypeValue(val: unknown): unknown {
  if (val === 6) return 'Customer';
  if (val === 7) return 'Supplier';
  return val;
}

export default function OrganizationHistoryViewer({
  data,
}: {
  data: UnifiedOrganizationPayload;
}) {
  const { profile, creditLimit, addresses, relations } = data;

  const hasProfile = hasScalarChanges(profile as Record<string, unknown> | undefined);
  const hasCreditLimit = hasScalarChanges(creditLimit as Record<string, unknown> | undefined);
  const hasAddresses = hasCollectionChanges(addresses);
  const hasRelations = hasCollectionChanges(relations);

  if (!hasProfile && !hasCreditLimit && !hasAddresses && !hasRelations) {
    return (
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', py: 0.5 }}>
        No organization changes found for this entry.
      </Typography>
    );
  }

  return (
    <Box>
      {hasProfile && profile && (
        <SectionBlock title="Profile">
          {Object.entries(profile).map(([field, change]) => {
            if (isHiddenMetadataKey(field) || !change || typeof change !== 'object') return null;
            const rawOld = resolveChangeValue(change, 'old');
            const rawNew = resolveChangeValue(change, 'new');
            const oldVal =
              field === 'type' && rawOld === change.old ? formatOrgTypeValue(rawOld) : rawOld;
            const newVal =
              field === 'type' && rawNew === change.new ? formatOrgTypeValue(rawNew) : rawNew;
            return (
              <ChangeDiffRow
                key={field}
                label={formatFieldLabel(field, ORG_PROFILE_LABELS)}
                oldVal={oldVal}
                newVal={newVal}
              />
            );
          })}
        </SectionBlock>
      )}

      {hasCreditLimit && (
        <ScalarSection
          title="Credit Limit"
          record={creditLimit as Record<string, any>}
          labelOverrides={CREDIT_LIMIT_LABELS}
        />
      )}

      {hasAddresses && addresses && (
        <SectionBlock title="Addresses & Contacts">
          {addresses.added?.map((addr, idx) => (
            <Typography
              key={`${addr.preference}-${addr.value}-add-${idx}`}
              variant="caption"
              color="success.main"
              display="block"
            >
              + {addr.preferenceName || addr.preference}: {addr.value}
              {addr.remark ? ` (${addr.remark})` : ''}
            </Typography>
          ))}
          {addresses.removed?.map((addr, idx) => (
            <Typography
              key={`${addr.preference}-${addr.value}-rem-${idx}`}
              variant="caption"
              color="error.main"
              display="block"
            >
              - {addr.preferenceName || addr.preference}: {addr.value}
              {addr.remark ? ` (${addr.remark})` : ''}
            </Typography>
          ))}
          {addresses.modified?.map((addr, idx) => (
            <Box key={`${addr.preference}-mod-${idx}`} sx={{ py: 0.25 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                {addr.preferenceName || addr.preference}
              </Typography>
              {addr.changes?.value && (
                <ChangeDiffRow
                  label="Value"
                  oldVal={resolveChangeValue(addr.changes.value, 'old')}
                  newVal={resolveChangeValue(addr.changes.value, 'new')}
                />
              )}
              {addr.changes?.remark && (
                <ChangeDiffRow
                  label="Remark"
                  oldVal={resolveChangeValue(addr.changes.remark, 'old')}
                  newVal={resolveChangeValue(addr.changes.remark, 'new')}
                />
              )}
            </Box>
          ))}
        </SectionBlock>
      )}

      {hasRelations && relations && (
        <SectionBlock title="Related Contacts & Delegates">
          {relations.added?.map((rel, idx) => (
            <Typography
              key={`${rel.targetCode}-${rel.relationType}-add-${idx}`}
              variant="caption"
              color="success.main"
              display="block"
            >
              + {rel.relationTypeName || rel.relationType}: {rel.targetName || rel.targetCode}
              {rel.relationLevel ? ` (${rel.relationLevel})` : ''}
            </Typography>
          ))}
          {relations.removed?.map((rel, idx) => (
            <Typography
              key={`${rel.targetCode}-${rel.relationType}-rem-${idx}`}
              variant="caption"
              color="error.main"
              display="block"
            >
              - {rel.relationTypeName || rel.relationType}: {rel.targetName || rel.targetCode}
              {rel.relationLevel ? ` (${rel.relationLevel})` : ''}
            </Typography>
          ))}
          {relations.modified?.map((rel, idx) => (
            <Box key={`${rel.targetCode}-mod-${idx}`} sx={{ py: 0.25 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                {rel.targetName || rel.targetCode}
              </Typography>
              {rel.changes?.relationType && (
                <ChangeDiffRow
                  label="Relation Type"
                  oldVal={resolveChangeValue(rel.changes.relationType, 'old')}
                  newVal={resolveChangeValue(rel.changes.relationType, 'new')}
                />
              )}
              {rel.changes?.relationLevel && (
                <ChangeDiffRow
                  label="Relation Level"
                  oldVal={resolveChangeValue(rel.changes.relationLevel, 'old')}
                  newVal={resolveChangeValue(rel.changes.relationLevel, 'new')}
                />
              )}
            </Box>
          ))}
        </SectionBlock>
      )}
    </Box>
  );
}
