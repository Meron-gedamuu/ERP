import * as React from 'react'
import {Grid,Autocomplete,TextField,FormControl,MenuItem,Stack,InputLabel,Typography} from '@mui/material'
import Select ,{SelectChangeEvent} from '@mui/material/Select'
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
export default function BCFilters (){
    const filterData = [
        {label:'F1',id:0},{label:'F2',id:1}
    ]
    const [dateCriteria,setDateCriteria] = React.useState('atdo')
    const handleDateCriterialChange = (e:SelectChangeEvent)=>{
        setDateCriteria(e.target.value)
      }
    return (
       
       
        <Grid container spacing={2}>
        <Grid item xs={12} sm={2.5}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        // sx={{ width: 300 }}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid item xs={12} sm={2.5}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ml:1}}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid item xs={12} sm={2.5}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ml:1}}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid item xs={12} sm={4.5}>
        
      <Stack gap={1}>
      <FormControl fullWidth>
  <InputLabel id="bcdf">Dummy filter</InputLabel>
  <Select
    labelId="bcdf"
    value={dateCriteria}
    label="Date criteria"
    onChange={handleDateCriterialChange}
    // defaultValue={'showAll'}
  >
    <MenuItem value="atdo">Specific Date</MenuItem>
    <MenuItem value="dr">Date Range</MenuItem>
  </Select>
</FormControl>
      <Stack gap={1} direction={'row'}>
      {dateCriteria==='atdo'?<span style={{fontSize:'small',marginTop:'10px'}}>Inquiry Date</span>:<DatePicker label="From"/>}
{dateCriteria!=='atdo'&&(<Typography variant='h6' >-</Typography>)}
<DatePicker  label={dateCriteria==='atdo'?"Date":'To'}/>
      </Stack>
      </Stack>

        
        </Grid>

       </Grid>
       
    )
}