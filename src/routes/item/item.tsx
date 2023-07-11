import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import { useTheme } from '@mui/material/styles'
import { Box, TextField,Autocomplete,Select, MenuItem, FormControl, InputLabel} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers'
const uom = [
    {
        label:'KG',
        id:0
    },
    {
        label:'PCs',
        id:1
    },
    {
        label:'Bottle',
        id:2
    }
]
const category = [
    {
        label:'Food',
        id:0
    },
    {
        label:'Stationay',
        id:1
    },
    {
        label:'Machinery',
        id:2
    }
]
const tax = [
    {
        label:'VAT',
        id:0
    },
    {
        label:'TOT 1',
        id:1
    },
    {
        label:'TOT2',
        id:2
    }
]
const oState = [
    {
        label:'Active',
        id:0
    },
    {
        label:'Fast',
        id:1
    },
    {
        label:'Custom',
        id:2
    }
]

export default function Inventoryitem(){
const theme = useTheme()
    return(
        <>
        <h1>Items</h1>
        <Grid container spacing = {2} >
            <Grid item xs = {12} sm={6}>
                <Paper sx={{padding:theme.spacing(1)}}>
                <Box sx={{display:"flex",flexDirection:'column',gap:2}}>
                <TextField placeholder='Code' inputProps={{readOnly:true}}/>
                <TextField placeholder='item name' label="Name"/>
                <Autocomplete
                options={uom}
                renderInput={(params) => <TextField {...params} label="UOM" />}
                />
                <Autocomplete
                options={category}
                renderInput={(params) => <TextField {...params} label="Category" />}
                />
                     <Autocomplete
                options={tax}
                renderInput={(params) => <TextField {...params} label="Tax" />}
                />
                <DatePicker label="Expiration Date"/>
                <Autocomplete
                options={oState}
                renderInput={(params) => <TextField {...params} label="State" />}
                />
                </Box>
                </Paper>
            </Grid>
            <Grid item xs = {12} sm={6}>
            <Paper sx={{padding:theme.spacing(1)}}>
                    grid 2
                </Paper>
            </Grid>
        </Grid>
        </>
    )
}