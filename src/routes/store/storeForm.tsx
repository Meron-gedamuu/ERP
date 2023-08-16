
import React,{ useState } from 'react';
import { Box, TextField,Autocomplete, Divider, Button,IconButton} from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import CloseIcon from '@mui/icons-material/Close';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import getStores from '../../api/getStores';
import CustomAlert from '../../components/common/alert';
import { useQuery,useMutation} from '@tanstack/react-query';
import { useTheme } from '@mui/material/styles';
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
    const theme = useTheme()
    const {data:stores} = useQuery({
        queryFn:getStores,
        queryKey:['store']
      })
      const [store,setStore] = useState<{
        code:string;
        description:string;
      }|null>(null)
      const [storeInputValue,setStoreInputValue] = useState('')
      const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
      const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
      const handleNotificationSnackbarClose = ()=>{
        setNotificationSnackbarOpen(false)
      }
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
                          options={stores}
                          value={store}
                          onChange={(event: any, newValue: any) => {
                            setStore({
                              description:newValue?.description,
                              code:newValue?.code
                            });
                          }}
                          inputValue={storeInputValue}
                          onInputChange={(event, newInputValue) => {
                            setStoreInputValue(newInputValue);
                          }}
                          renderInput={(params) => <TextField {...params} label="Parent" />}
                          getOptionLabel={(option:any)=>option?.description}
                          renderOption={(props, option, { inputValue })=>{
                            const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                            const descriptionParts = parse(option.description, descriptionMatches);
                            return (
                             
                              <Box component='li' sx={{display:"flex"}} {...props} >
                                 <li style={{flexGrow:1}}>
                                <div>
                                  {descriptionParts?.map((part:any, index:number) => (
                                    <span
                                      key={index}
                                      style={{
                                        fontWeight: part.highlight ? 700 : 400,
                                        color: part.highlight ? theme.palette.primary.main : 'inherit',
                                      }}
                                    >
                                      {part.text.toUpperCase()}
                                    </span>
                                  ))}
                                </div>
                              </li>
                              </Box>
                             
                            );
                          }}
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