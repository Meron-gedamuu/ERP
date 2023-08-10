
import { Box, TextField,Autocomplete, Divider, Button,IconButton} from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import CloseIcon from '@mui/icons-material/Close';

type formProps = {
    closeForm:()=>void
}
const category = [
    {
        label:'Main Store',
        id:0
    },
    {
        label:'22 Store',
        id:1
    },
]
export default function StoreForm(props:formProps){
    const {closeForm} = props
    return (
        <Box sx={{padding:1,width:455}}>

                <Box sx={{display:'flex',alignItems:'center'}}>
                <h3 style={{fontWeight:'lighter',flexGrow:1}}>Create New Store</h3>
                <IconButton onClick={()=>closeForm()}>
                <CloseIcon color='primary'/>
                </IconButton>
                </Box>
                <Divider/>
                        <Box sx={{display:"flex",flexDirection:'column',gap:2,mt:3}}>
                        <TextField placeholder="Description" label="Description"/>
                       
                        <Autocomplete
                        options={category}
                        renderInput={(params) => <TextField {...params} label="Parent" />}
                        />
                        <Autocomplete
                        options={category}
                        renderInput={(params) => <TextField {...params} label="Specialization" />}
                        />
                        
                            <TextField label="Abbrevation"/>
                            <Autocomplete
                        options={category}
                        renderInput={(params) => <TextField {...params} label="Responsible Person" />}
                        />
                        <FormControlLabel  control={<Checkbox defaultChecked />} label="Is Active" />
                          <Button  disableElevation sx={{height:'40px'}}>
                            Save
                          </Button>
                        </Box>
                        </Box>
    )
}