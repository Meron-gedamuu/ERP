import * as React from 'react'
import { Box, TextField,Autocomplete, Divider, Button,IconButton,Chip,FormControl,InputLabel,OutlinedInput,MenuItem,ListItemText } from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import InputMask from 'react-input-mask';
import CloseIcon from '@mui/icons-material/Close';
import Select, {SelectChangeEvent} from '@mui/material/Select'
import { useQuery } from '@tanstack/react-query';
import getRoles from '../../api/getRoles';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import {useTheme} from '@mui/material/styles'
import {Formik} from 'formik'
type formProps = {
    closeForm:()=>void
}
export default function EmployeeForm(props:formProps){
const {closeForm} = props
const theme = useTheme()
const {data:roles,isLoading} = useQuery({
    queryFn:getRoles,
    queryKey:['roles']
})
const [role,setRole] = React.useState<
{
    description:string;
    code:string;
}|null
>(null)
const [roleInputValue,setRoleInputValue] = React.useState('')
return (
       <Box sx={{padding:1,width:455}}>

                <Box sx={{display:'flex',alignItems:'center'}}>
                <h3 style={{fontWeight:'bold',flexGrow:1}}>Employee</h3>
                <IconButton onClick={()=>closeForm()}>
                <CloseIcon color='primary'/>
                </IconButton>
                </Box>
                <Divider/>
                     <Formik
                     initin
                     >
                     {({
                            values,
                            errors,
                            touched,
                            handleChange,
                            handleBlur,
                            handleSubmit,
                            isSubmitting,
                            
                        }) =>(
                              <form>
                       <Box sx={{display:"flex",flexDirection:'column',gap:2,mt:3}}>
                        <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                        <TextField  sx={{flexGrow:1}} placeholder='Code' inputProps={{readOnly:true}}/>
                        <FormControlLabel control={<Checkbox defaultChecked />} label="Active" />
                        </Box>
                        <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                        <TextField size='medium' placeholder="first name" label="First Name"/>
                        <TextField size='medium' placeholder="last name" label="Last Name"/>
                        </Box>
                        <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                            <TextField size='medium' placeholder="user name " label="User Name"/>
                            <FormControl sx={{width:210}} >
                                <InputLabel id="gender">Gender</InputLabel>
                                <Select
                                    size='medium'
                                    labelId="gender"
                                    id="gender-select"
                                    // value={age}
                                    label="Gender"
                                    // onChange={handleChange}
                                >
                                    <MenuItem value={'LKUP000000379'}>Male</MenuItem>
                                    <MenuItem value={'LKUP000000380'}>Female</MenuItem>
                                    
                                </Select>
                            </FormControl>
                            </Box>
                             <Autocomplete
                        value={role}
                        onChange={(event: any, newValue: any) => {
                            setRole({
                              description:newValue?.description,
                              code:newValue?.code
                            });
                          }}
                        inputValue={roleInputValue}
                        onInputChange={(event, newInputValue) => {
                            setRoleInputValue(newInputValue);
                          }}
                        options={roles?roles:[]}
                        getOptionLabel={(option:any)=>option?.description}
                        renderInput={(params) => <TextField {...params} label="Role" size='medium' />}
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
                                      {part.text.toLowerCase()}
                                    </span>
                                  ))}
                                </div>
                              </li>
                              </Box>
                             
                            );
                          }}
                        />
                        <TextField InputProps={{type:'password'}} size='medium' label="Password"/>
                        <TextField InputProps={{type:'password'}} size='medium' label="Confirm Password"/>
                          <Button  disableElevation sx={{height:'40px'}}>
                            Save
                          </Button>
                        </Box>
                       </form>
                        )
                     </Formik>
                        </Box>
    )
}