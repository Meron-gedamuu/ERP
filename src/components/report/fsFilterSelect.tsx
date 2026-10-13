import { FormControl, InputLabel, MenuItem, Select, SelectChangeEvent } from "@mui/material";

export type FsFilterOption = 'nonreciept' | 'reciept' | 'all';

interface FsFilterSelectProps {
  value?: FsFilterOption | '';
  onChange: (e: SelectChangeEvent<any>) => void;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
}

export const fsFilterOptions: { label: string; value: FsFilterOption }[] = [
  { label: 'All', value: 'all' },
  { label: 'Receipt', value: 'reciept' },
  { label: 'Non-Receipt', value: 'nonreciept' },
];

export default function FsFilterSelect(props: FsFilterSelectProps) {
  const { value = 'all', onChange, fullWidth = true, size } = props;
  return (
    <FormControl fullWidth={fullWidth} size={size}>
      <InputLabel id="fs-filter-select-label">FS Filter</InputLabel>
      <Select
        labelId="fs-filter-select-label"
        id="fs-filter-select"
        value={value || 'all'}
        onChange={onChange}
        label="FS Filter"
      >
        {fsFilterOptions.map((opt) => (
          <MenuItem key={opt.value} value={opt.value}>
            {opt.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
