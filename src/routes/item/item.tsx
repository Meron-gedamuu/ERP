import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import { useTheme } from '@mui/material/styles'
import { Box, TextField,Autocomplete,Select, MenuItem, Divider, Button,Typography} from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import { DatePicker } from '@mui/x-date-pickers'
import SaveIcon from '@mui/icons-material/Save'
import AppRegistrationIcon from '@mui/icons-material/AppRegistration';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import { useState } from 'react';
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
const [activeTab,setActiveTab] = useState(1)
    return(
        <>
        <h2 style={{paddingLeft:theme.spacing(4)}}>Movies</h2>
                <Box sx={{display:'flex',gap:2,paddingLeft:theme.spacing(4)}}>
                    <Box 
                    onClick={()=>setActiveTab(1)}
                    sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab===1?theme.palette.primary.main:'',color:activeTab===1?'white':'',p:1}}>
                    <AppRegistrationIcon/>
                        <Typography>General Information</Typography>
                        
                        </Box>
                        <Divider orientation='vertical' flexItem />
                        <Box
                        onClick={()=>setActiveTab(2)}
                        sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab===2?theme.palette.primary.main:'',color:activeTab===2?'white':'',p:1}}>
                    <WarehouseIcon/>
                        <Typography>Inventory</Typography>
                        
                        </Box>
                </Box>
                {
                    activeTab===1&&(
                        <Box sx = {{paddingLeft:theme.spacing(4),paddingRight:theme.spacing(4),mt:4,ml:'15%',mr:'15%'}}>
                        <Box sx={{display:"flex",flexDirection:'column',gap:2}}>
                        <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                        <TextField sx={{flexGrow:1}} placeholder='Code' inputProps={{readOnly:true}}/>
                        <FormControlLabel control={<Checkbox defaultChecked />} label="Active" />
                        </Box>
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
                          <Button sx={{alignSelf:'flex-end',borderRadius:"20px"}} disableElevation startIcon={<SaveIcon/>}>
                            Save
                          </Button>
                        </Box>
                        </Box>
                    )
                }
                {
                    activeTab===2&&(
                        <Box>
                            <h3>Not implemented yet</h3>
                        </Box>
                    )
                }
        </>
    )
}