import { FormControl, InputLabel, MenuItem, Select, SelectChangeEvent } from "@mui/material";

export type VoidStateOption = 'False' | 'True' | 'All';

interface VoidStateSelectProps {
  value?: VoidStateOption | string;
  onChange?: (e: SelectChangeEvent<any>) => void;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
  disabled?: boolean;
}

export const voidStateOptions: { label: string; value: VoidStateOption }[] = [
  { label: 'False', value: 'False' },
  { label: 'True', value: 'True' },
  { label: 'All', value: 'All' },
];

export default function VoidStateSelect(props: VoidStateSelectProps) {
  const { value = 'False', onChange, fullWidth = true, size, disabled = false } = props;
  return (
    <FormControl fullWidth={fullWidth} size={size} disabled={disabled}>
      <InputLabel id="void-state-select-label">Void State</InputLabel>
      <Select
        labelId="void-state-select-label"
        id="void-state-select"
        value={value ?? 'False'}
        onChange={onChange}
        label="Void State"
      >
        {voidStateOptions.map((opt) => (
          <MenuItem key={opt.value} value={opt.value}>
            {opt.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
