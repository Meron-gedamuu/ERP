import { Box, Typography } from '@mui/material';
import { UnifiedPersonPayload } from '../../../api/common/getChangeHistory';
import {
  ChangeDiffRow,
  formatFieldLabel,
  hasCollectionChanges,
  hasScalarChanges,
  resolveChangeValue,
  ScalarSection,
  SectionBlock,
  SimpleSetSection,
} from './ChangeHistoryPrimitives';

const PERSON_PROFILE_LABELS: Record<string, string> = {
  firstName: 'First Name',
  middleName: 'Middle Name',
  lastName: 'Last Name',
  title: 'Title',
  gender: 'Gender',
  maritalStatus: 'Marital Status',
  DOB: 'Date of Birth',
  nationality: 'Nationality',
  religion: 'Religion',
  preference: 'Category / Preference',
  type: 'Person Type',
  isActive: 'Active',
  department: 'Department',
};

const USER_ACCOUNT_LABELS: Record<string, string> = {
  username: 'Username',
  role: 'Role',
  isActive: 'Account Active',
};

const BANK_ACCOUNT_LABELS: Record<string, string> = {
  bankCode: 'Bank',
  type: 'Account Type',
  description: 'Description',
  remark: 'Remark',
};

const IDENTIFICATION_LABELS: Record<string, string> = {
  idNumber: 'ID Number',
  expiryDate: 'Expiry Date',
};

const RELATION_LABELS: Record<string, string> = {
  relationLevel: 'Relation Level',
  remark: 'Remark',
};

function maskPasswordOld(val: unknown): string {
  if (val === null || val === undefined || val === '') return '—';
  return '******';
}

function maskPasswordNew(val: unknown): string {
  if (val === 'Set' || val === 'Updated') return val;
  if (val === null || val === undefined || val === '') return '—';
  return 'Updated';
}

export default function PersonHistoryViewer({
  data,
}: {
  data: UnifiedPersonPayload;
}) {
  const {
    profile,
    userAccount,
    branches,
    objectStates,
    taxes,
    bankAccounts,
    identifications,
    relations,
    properties,
  } = data;

  const hasProfile = hasScalarChanges(profile as Record<string, unknown> | undefined);
  const hasUserAccount = Boolean(
    userAccount &&
      (userAccount.username ||
        userAccount.role ||
        userAccount.isActive ||
        userAccount.password)
  );
  const hasBranches = hasCollectionChanges(branches);
  const hasObjectStates = hasCollectionChanges(objectStates);
  const hasTaxes = hasCollectionChanges(taxes);
  const hasBankAccounts = hasCollectionChanges(bankAccounts);
  const hasIdentifications = hasCollectionChanges(identifications);
  const hasRelations = hasCollectionChanges(relations);
  const hasProperties = hasCollectionChanges(properties);

  if (
    !hasProfile &&
    !hasUserAccount &&
    !hasBranches &&
    !hasObjectStates &&
    !hasTaxes &&
    !hasBankAccounts &&
    !hasIdentifications &&
    !hasRelations &&
    !hasProperties
  ) {
    return (
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', py: 0.5 }}>
        No employee changes found for this entry.
      </Typography>
    );
  }

  return (
    <Box>
      {hasProfile && (
        <ScalarSection
          title="Employee Profile"
          record={profile as Record<string, any>}
          labelOverrides={PERSON_PROFILE_LABELS}
        />
      )}

      {hasUserAccount && userAccount && (
        <SectionBlock
          title={
            userAccount.userCode
              ? `Login Account (${userAccount.userCode})`
              : 'Login Account'
          }
        >
          {userAccount.username && (
            <ChangeDiffRow
              label={USER_ACCOUNT_LABELS.username}
              oldVal={resolveChangeValue(userAccount.username, 'old')}
              newVal={resolveChangeValue(userAccount.username, 'new')}
            />
          )}
          {userAccount.role && (
            <ChangeDiffRow
              label={USER_ACCOUNT_LABELS.role}
              oldVal={resolveChangeValue(userAccount.role, 'old')}
              newVal={resolveChangeValue(userAccount.role, 'new')}
            />
          )}
          {userAccount.isActive && (
            <ChangeDiffRow
              label={USER_ACCOUNT_LABELS.isActive}
              oldVal={resolveChangeValue(userAccount.isActive, 'old')}
              newVal={resolveChangeValue(userAccount.isActive, 'new')}
            />
          )}
          {userAccount.password && (
            <ChangeDiffRow
              label="Password"
              oldVal={maskPasswordOld(userAccount.password.old)}
              newVal={maskPasswordNew(userAccount.password.new)}
            />
          )}
        </SectionBlock>
      )}

      <SimpleSetSection
        title="Assigned Branches"
        collection={branches}
        renderItem={(b) => (b.name ? `${b.name} (${b.code})` : b.code)}
        getKey={(b, idx, prefix) => `${b.code}-${prefix}-${idx}`}
      />

      <SimpleSetSection
        title="Object States"
        collection={objectStates}
        renderItem={(s) => (s.name ? `${s.name} (${s.code})` : s.code)}
        getKey={(s, idx, prefix) => `${s.code}-${prefix}-${idx}`}
      />

      <SimpleSetSection
        title="Taxes"
        collection={taxes}
        renderItem={(t) => (t.description ? `${t.description} (${t.tax})` : String(t.tax))}
        getKey={(t, idx, prefix) => `${t.tax}-${prefix}-${idx}`}
      />

      {hasBankAccounts && bankAccounts && (
        <SectionBlock title="Bank Accounts">
          {bankAccounts.added?.map((b, idx) => (
            <Typography
              key={`${b.accountNo}-add-${idx}`}
              variant="caption"
              color="success.main"
              display="block"
            >
              + {b.bankName || b.bankCode || 'Bank'}: {b.accountNo}
              {b.typeName || b.type ? ` (${b.typeName || b.type})` : ''}
              {b.description ? ` — ${b.description}` : ''}
            </Typography>
          ))}
          {bankAccounts.removed?.map((b, idx) => (
            <Typography
              key={`${b.accountNo}-rem-${idx}`}
              variant="caption"
              color="error.main"
              display="block"
            >
              - {b.bankName || b.bankCode || 'Bank'}: {b.accountNo}
              {b.typeName || b.type ? ` (${b.typeName || b.type})` : ''}
            </Typography>
          ))}
          {bankAccounts.modified?.map((b, idx) => (
            <Box key={`${b.accountNo}-mod-${idx}`} sx={{ py: 0.25 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                Account {b.accountNo}
              </Typography>
              {Object.entries(b.changes || {}).map(([field, change]) => {
                if (!change) return null;
                return (
                  <ChangeDiffRow
                    key={field}
                    label={formatFieldLabel(field, BANK_ACCOUNT_LABELS)}
                    oldVal={resolveChangeValue(change, 'old')}
                    newVal={resolveChangeValue(change, 'new')}
                  />
                );
              })}
            </Box>
          ))}
        </SectionBlock>
      )}

      {hasIdentifications && identifications && (
        <SectionBlock title="Identifications">
          {identifications.added?.map((idItem, idx) => (
            <Typography
              key={`${idItem.type}-${idItem.idNumber}-add-${idx}`}
              variant="caption"
              color="success.main"
              display="block"
            >
              + {idItem.typeName || idItem.type}: {idItem.idNumber}
              {idItem.expiryDate ? ` (Exp: ${idItem.expiryDate})` : ''}
            </Typography>
          ))}
          {identifications.removed?.map((idItem, idx) => (
            <Typography
              key={`${idItem.type}-${idItem.idNumber}-rem-${idx}`}
              variant="caption"
              color="error.main"
              display="block"
            >
              - {idItem.typeName || idItem.type}: {idItem.idNumber}
            </Typography>
          ))}
          {identifications.modified?.map((idItem, idx) => (
            <Box key={`${idItem.type}-mod-${idx}`} sx={{ py: 0.25 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                {idItem.typeName || idItem.type}
              </Typography>
              {Object.entries(idItem.changes || {}).map(([field, change]) => {
                if (!change) return null;
                return (
                  <ChangeDiffRow
                    key={field}
                    label={formatFieldLabel(field, IDENTIFICATION_LABELS)}
                    oldVal={resolveChangeValue(change, 'old')}
                    newVal={resolveChangeValue(change, 'new')}
                  />
                );
              })}
            </Box>
          ))}
        </SectionBlock>
      )}

      {hasRelations && relations && (
        <SectionBlock title="Relations">
          {relations.added?.map((rel, idx) => (
            <Typography
              key={`${rel.relationType}-${rel.targetCode}-add-${idx}`}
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
              key={`${rel.relationType}-${rel.targetCode}-rem-${idx}`}
              variant="caption"
              color="error.main"
              display="block"
            >
              - {rel.relationTypeName || rel.relationType}: {rel.targetName || rel.targetCode}
              {rel.relationLevel ? ` (${rel.relationLevel})` : ''}
            </Typography>
          ))}
          {relations.modified?.map((rel, idx) => (
            <Box key={`${rel.relationType}-${rel.targetCode}-mod-${idx}`} sx={{ py: 0.25 }}>
              <Typography variant="caption" sx={{ fontWeight: 600 }} display="block">
                {rel.relationType} • {rel.targetCode}
              </Typography>
              {Object.entries(rel.changes || {}).map(([field, change]) => {
                if (!change) return null;
                return (
                  <ChangeDiffRow
                    key={field}
                    label={formatFieldLabel(field, RELATION_LABELS)}
                    oldVal={resolveChangeValue(change, 'old')}
                    newVal={resolveChangeValue(change, 'new')}
                  />
                );
              })}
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
