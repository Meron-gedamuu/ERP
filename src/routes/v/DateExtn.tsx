import { FormControl, Grid, MenuItem, Select, SelectChangeEvent, Stack, TextField, Typography } from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { Dayjs, ManipulateType } from 'dayjs';

export type DateSelectionType = {
  id: number;
  reference: number;
  description: string;
};

export type DateExtnValue = {
  extnCode: string;
  extnName: string;
  date: string | null;
  selectionType?: DateSelectionType | null;
  factorValue?: string;
};

interface DateExtnProps {
  extnCode: string;
  extnName: string;
  selectionTypes: DateSelectionType[];
  value?: DateExtnValue;
  onChange?: (value: DateExtnValue) => void;
}

const DATE_SAVE_FORMAT = 'YYYY-MM-DD HH:mm:ss.SSS';

function formatDate(value: Dayjs | null) {
  return value?.isValid() ? value.format(DATE_SAVE_FORMAT) : null;
}

function getTimeUnit(description?: string): ManipulateType {
  const factor = description?.toLowerCase() ?? '';
  if (factor.includes('year')) return 'year';
  if (factor.includes('month')) return 'month';
  if (factor.includes('week')) return 'week';
  return 'day';
}

function computeFactorDate(factorValue: string, selectionType?: DateSelectionType | null) {
  if (!factorValue || !selectionType) return null;
  const amount = Number(factorValue);
  if (!Number.isFinite(amount)) return null;
  return dayjs().add(amount, getTimeUnit(selectionType.description));
}

function deriveRemainingTime(target: Dayjs) {
  const days = target.startOf('day').diff(dayjs().startOf('day'), 'day');
  if (days > 0 && days % 365 === 0) return { factor: 'year', value: days / 365 };
  if (days > 0 && days % 30 === 0) return { factor: 'month', value: days / 30 };
  if (days > 0 && days % 7 === 0) return { factor: 'week', value: days / 7 };
  return { factor: 'day', value: Math.max(0, days) };
}

function resolveDefaultDate(defaultValue?: string | number | null) {
  if (defaultValue == null || defaultValue === '') {
    return null;
  }
  if (String(defaultValue).trim().toLowerCase() === 'today') {
    return dayjs();
  }
  const parsed = dayjs(defaultValue);
  return parsed.isValid() ? parsed : null;
}

function matchSelectionType(
  selectionTypes: DateSelectionType[],
  unit?: string | number | null,
): DateSelectionType | null {
  if (!unit && unit !== 0) {
    return selectionTypes[0] ?? null;
  }
  const unitText = String(unit).trim();
  const unitNumber = Number(unit);
  return selectionTypes.find((type) => (
    type.description === unitText
    || type.description?.toLowerCase() === unitText.toLowerCase()
    || String(type.id) === unitText
    || String(type.reference) === unitText
    || (Number.isFinite(unitNumber) && (type.id === unitNumber || type.reference === unitNumber))
  )) ?? selectionTypes[0] ?? null;
}

export function createEmptyDateExtnValue(extn: {
  definition_id?: number | string;
  code?: string;
  name: string;
  selection_types?: DateSelectionType[];
  default_value?: string | number;
  default_value_unit?: string | number;
}): DateExtnValue {
  const selectionTypes = Array.isArray(extn.selection_types) ? extn.selection_types : [];
  if (selectionTypes.length > 0) {
    const factorValue = extn.default_value != null && extn.default_value !== ''
      ? String(extn.default_value)
      : '';
    const selectedType = matchSelectionType(selectionTypes, extn.default_value_unit);
    return {
      extnCode: String(extn.definition_id ?? extn.code ?? ''),
      extnName: extn.name,
      date: formatDate(computeFactorDate(factorValue, selectedType)),
      selectionType: selectedType,
      factorValue,
    };
  }
  return {
    extnCode: String(extn.definition_id ?? extn.code ?? ''),
    extnName: extn.name,
    date: formatDate(resolveDefaultDate(extn.default_value)),
    selectionType: null,
    factorValue: '',
  };
}

export function getEmptyDateExtnValues(definitions?: any[]): Record<string, DateExtnValue> {
  if (!Array.isArray(definitions) || definitions.length === 0) {
    return {};
  }
  return definitions.reduce<Record<string, DateExtnValue>>((acc, extn) => {
    if (!extn?.definition_id) {
      return acc;
    }
    acc[String(extn.definition_id)] = createEmptyDateExtnValue(extn);
    return acc;
  }, {});
}

export function findExistingDateExtension(existingExtns: any[] | undefined, extn: { definition_id?: number | string; name?: string }) {
  if (!Array.isArray(existingExtns) || existingExtns.length === 0 || extn?.definition_id == null) {
    return null;
  }
  const definitionId = Number(extn.definition_id);
  const definitionName = extn.name;
  return existingExtns.find((dExtn: any) => {
    const rawIds = [
      dExtn?.dateExtensionDefinition,
      dExtn?.date_extension_definition,
      dExtn?.definition_id,
      dExtn?.id,
      dExtn?.type,
      dExtn?.code,
    ];
    const matchesId = rawIds.some((value) => {
      const nestedId = value != null && typeof value === 'object'
        ? (value.id ?? value.code ?? value.definition_id)
        : value;
      return nestedId != null && nestedId !== '' && Number(nestedId) === definitionId;
    });
    if (matchesId) {
      return true;
    }
    if (!definitionName) {
      return false;
    }
    return dExtn?.description === definitionName || dExtn?.name === definitionName;
  }) ?? null;
}

export function createDateExtnValue(
  extn: {
    code: string;
    name: string;
    selection_types?: DateSelectionType[];
    default_value?: string | number;
    default_value_unit?: string | number;
  },
  existingDate?: string | null,
  existingSelection?: { selection_value?: string; selection_value_type?: string } | null,
): DateExtnValue {
  const selectionTypes = Array.isArray(extn.selection_types) ? extn.selection_types : [];
  const useFactorEntry = selectionTypes.length > 0;
  const existing = existingDate && dayjs(existingDate).isValid() ? dayjs(existingDate) : null;

  if (useFactorEntry) {
    if (existingSelection?.selection_value && existingSelection?.selection_value_type) {
      const matchedType =
        selectionTypes.find((type) => type.description === existingSelection.selection_value_type)
        ?? selectionTypes[0]
        ?? null;
      return {
        extnCode: extn.code,
        extnName: extn.name,
        date: formatDate(computeFactorDate(existingSelection.selection_value, matchedType) ?? existing),
        selectionType: matchedType,
        factorValue: existingSelection.selection_value,
      };
    }
    if (existing) {
      const remaining = deriveRemainingTime(existing);
      const matchedType =
        selectionTypes.find((type) => type.description?.toLowerCase().includes(remaining.factor))
        ?? selectionTypes[0]
        ?? null;
      return {
        extnCode: extn.code,
        extnName: extn.name,
        date: formatDate(existing),
        selectionType: matchedType,
        factorValue: String(remaining.value),
      };
    }

    const factorValue = extn.default_value != null && extn.default_value !== ''
      ? String(extn.default_value)
      : '';
    const selectedType = matchSelectionType(selectionTypes, extn.default_value_unit);
    return {
      extnCode: extn.code,
      extnName: extn.name,
      date: formatDate(computeFactorDate(factorValue, selectedType)),
      selectionType: selectedType,
      factorValue,
    };
  }

  const dateFromDefault = resolveDefaultDate(extn.default_value);

  return {
    extnCode: extn.code,
    extnName: extn.name,
    date: formatDate(existing ?? dateFromDefault),
  };
}

export default function DateExtn(props: DateExtnProps) {
  const { extnCode, extnName, selectionTypes = [], value, onChange } = props;
  const useFactorEntry = Array.isArray(selectionTypes) && selectionTypes.length > 0;
  const selectedTypeId = value?.selectionType?.id ?? selectionTypes[0]?.id ?? '';
  const selectedType = selectionTypes.find((type) => type.id === selectedTypeId) ?? null;
  const factorValue = value?.factorValue ?? '';
  const dateValue = value?.date && dayjs(value.date).isValid() ? dayjs(value.date) : null;

  const emitChange = (next: DateExtnValue) => {
    onChange?.(next);
  };

  const handleDateChange = (newValue: Dayjs | null) => {
    emitChange({
      extnCode,
      extnName,
      date: formatDate(newValue),
    });
  };

  const handleFactorValueChange = (rawValue: string) => {
    const sanitizedValue = rawValue.replace(/[^0-9.]/g, '');
    emitChange({
      extnCode,
      extnName,
      date: formatDate(computeFactorDate(sanitizedValue, selectedType)),
      selectionType: selectedType,
      factorValue: sanitizedValue,
    });
  };

  const handleSelectionTypeChange = (event: SelectChangeEvent<number | ''>) => {
    const nextType = selectionTypes.find((type) => type.id === event.target.value) ?? null;
    emitChange({
      extnCode,
      extnName,
      date: formatDate(computeFactorDate(factorValue, nextType)),
      selectionType: nextType,
      factorValue,
    });
  };

  return (
    <Stack spacing={0.5}>
      <Typography variant="body2">{extnName}</Typography>
      {useFactorEntry ? (
        <Grid container spacing={1}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              value={factorValue}
              onChange={(e) => handleFactorValueChange(e.target.value)}
              placeholder="Value"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth>
              <Select
                displayEmpty
                value={selectedTypeId}
                onChange={handleSelectionTypeChange}
              >
                {selectionTypes.map((type) => (
                  <MenuItem key={type.id} value={type.id}>
                    {type.description}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      ) : (
        <DateTimePicker
          sx={{ width: '100%' }}
          value={dateValue}
          onChange={handleDateChange}
        />
      )}
    </Stack>
  );
}
