import {Box,Autocomplete,TextField} from '@mui/material'
export default function BgFilters(){
    const filterData = [
        {label:'F1',id:0},{label:'F2',id:1}
    ]

    return (
        <Box sx={{display:'flex',justifyContent:'end'}}>
            
        <Box>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ width: 300 }}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Box>
     
        </Box>
    )
} 