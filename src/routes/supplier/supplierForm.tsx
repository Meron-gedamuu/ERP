import * as React from 'react'
import { Box, TextField,Autocomplete, Divider, Button,IconButton,Chip,FormControl,InputLabel,OutlinedInput,MenuItem,ListItemText } from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import InputMask from 'react-input-mask';
import CloseIcon from '@mui/icons-material/Close';
import Select, {SelectChangeEvent} from '@mui/material/Select'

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
        id:'0'
    },
    {
        label:'Fast',
        id:'1'
    },
    {
        label:'Custom',
        id:'2'
    }
]
type formProps = {
    closeForm:()=>void
}
export default function SupplierForm(props:formProps){
const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
}
const {closeForm} = props
const [selectedStates,setSelctedStates] = React.useState<string[]>(['0'])
const handleStateChange = (event: SelectChangeEvent<typeof selectedStates>) => {
    const {
      target: { value },
    } = event;
    setSelctedStates(
      // On autofill we get a stringified value.
      typeof value === 'string' ? value.split(',') : value,
    );
  };
    return (
       <Box sx={{padding:1,width:455}}>

                <Box sx={{display:'flex',alignItems:'center'}}>
                <h3 style={{fontWeight:'lighter',flexGrow:1}}>Create New Actor</h3>
                <IconButton onClick={()=>closeForm()}>
                <CloseIcon color='primary'/>
                </IconButton>
                </Box>
                <Divider/>
                        <Box sx={{display:"flex",flexDirection:'column',gap:2,mt:3}}>
                        <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                        <TextField sx={{flexGrow:1}} placeholder='Code' inputProps={{readOnly:true}}/>
                        <FormControlLabel control={<Checkbox defaultChecked />} label="Active" />
                        </Box>
                        <TextField placeholder="supplier's name" label="Trade Name"/>
                        {/* <Autocomplete
                        options={uom}
                        renderInput={(params) => <TextField {...params} label="UOM" />}
                        /> */}
                        <Autocomplete
                        options={category}
                        renderInput={(params) => <TextField {...params} label="Category" />}
                        />
                             <Autocomplete
                        options={tax}
                        renderInput={(params) => <TextField {...params} label="Tax" />}
                        />
                        <InputMask mask="9999999999">
                            <TextField label="Tin Number"/>
                        </InputMask>
                        <InputMask mask="(+251) 999999999">
                            <TextField label="Phone Number"/>
                        </InputMask>
                        <FormControl fullWidth>
                            <InputLabel id="statelabel">State</InputLabel>
                            <Select
                              labelId='statelabel'
                              multiple
                              onChange={handleStateChange}
                              input={<OutlinedInput label="State" />}
                              renderValue={(selected) => (
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                  {selected.map((value) => {
                                    const selectedOne = oState.find(os=>os.id===value)
                                        return (
                                            <Chip key={selectedOne?.id} label={selectedOne?.label} />
                                        )
                                  }
                                    
                                  )}
                                </Box>
                              )}
                               MenuProps={MenuProps}
                               value={selectedStates}
                        >
                             {oState.map((state) => (
                                <MenuItem key={state.id} value={state.id}>
                                <Checkbox checked={selectedStates.indexOf(state.id) > -1} />
                                <ListItemText primary={state.label} />
                                </MenuItem>
                            ))}
                        </Select>
                        </FormControl>
                          <Button  disableElevation sx={{height:'40px'}}>
                            Save
                          </Button>
                        </Box>
                        </Box>
    )
}