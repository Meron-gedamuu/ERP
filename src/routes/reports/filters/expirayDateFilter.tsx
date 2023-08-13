import {Grid,Autocomplete,TextField} from '@mui/material'
export default function EDFilters(){
    const filterData = [
        {label:'F1',id:0},{label:'F2',id:1}
    ]

    return (
       
       
        <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        // sx={{ width: 300 }}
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
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ml:1}}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>


       </Grid>
       
    )
}