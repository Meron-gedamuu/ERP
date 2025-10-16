import * as React from 'react'
import {Grid,Autocomplete,TextField,FormControl,MenuItem,Stack,InputLabel} from '@mui/material'
import Select ,{SelectChangeEvent} from '@mui/material/Select'
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
export default function BCSFilters(){
    const filterData = [
        {label:'F1',id:0},{label:'F2',id:1}
    ]
    const [dateCriteria,setDateCriteria] = React.useState('atdo')
    const handleDateCriterialChange = (e:SelectChangeEvent)=>{
        setDateCriteria(e.target.value)
      }
    return (
       
       
        <Grid container spacing={2}>
        {/* <Grid item xs={12} sm={3}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        // sx={{ width: 300 }}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid> */}
        <Grid item xs={12} sm={4}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ml:1}}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid item xs={12} sm={4}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ml:1}}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid item xs={12} sm={4}>
          <Stack gap={1}>
          <FormControl fullWidth>
  <InputLabel id="bcdf">Dummy filter</InputLabel>
  <Select
    labelId="bcdf"
    value={dateCriteria}
    label="Date criteria"
    onChange={handleDateCriterialChange}
    // defaultValue={'showall'}
  >
    <MenuItem value="atdo">Specific Date</MenuItem>
    <MenuItem value="dr">Date Range</MenuItem>
  </Select>
</FormControl>
        <Stack gap={1} direction={'row'}>
          {dateCriteria==='atdo'?<span style={{fontSize:'small'}}>Inquiry Date</span>:<DatePicker label="From"/>}
        <DatePicker  label={dateCriteria==='atdo'?"Date":'To'}/>
          </Stack>
          </Stack>
         
        </Grid>
       </Grid>
       
    )
}