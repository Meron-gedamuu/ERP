import { FormControl, InputLabel, MenuItem, Select, SelectChangeEvent } from "@mui/material";
import gslTypes from "../../Utils/gslTypes";
interface GslTypeSelectProps {
    type: 1|2|0;
    onChange: (e: SelectChangeEvent<1 | 2 | 0>) => void
    fullWidth?:boolean
}

export default function GslTypeSelect(props:GslTypeSelectProps) {
const {type,onChange,fullWidth=true} = props
return (
    <FormControl fullWidth={fullWidth}>
    <InputLabel id="type-select-label">Type</InputLabel>
    <Select
       labelId="type-select-label"
       id="type-simple-select"
       value={type}
       onChange={onChange}
       label="Type"
       fullWidth={fullWidth}
       placeholder="Select Type"
     >
       {
         gslTypes?.map((type)=>(
           <MenuItem key={type?.code} value={type?.code}>{type?.name}</MenuItem>
         ))
       }
     </Select>
    </FormControl>
    )
}