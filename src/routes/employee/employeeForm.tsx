import * as React from 'react'
import { Box, TextField,Autocomplete, Divider, Button,IconButton,Chip,FormControl,InputLabel,OutlinedInput,MenuItem,ListItemText } from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import InputMask from 'react-input-mask';
import CloseIcon from '@mui/icons-material/Close';
import Select, {SelectChangeEvent} from '@mui/material/Select'
import { useQuery,useMutation } from '@tanstack/react-query';
import getRoles from '../../api/User/getRoles';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import {useTheme} from '@mui/material/styles'
import {Formik} from 'formik'
import saveUser from '../../api/User/saveUsers';
import CustomAlert from '../../components/common/alert';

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
const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
const handleNotificationSnackbarClose = ()=>{
  setNotificationSnackbarOpen(false)
}
const mutation = useMutation({
  networkMode:'always',
  mutationFn:saveUser,
  onSuccess:()=>{
setNotficationSeverity('success')
  },
  onError:()=>{
setNotficationSeverity('error')
  },
  onSettled:()=>{
    setNotificationSnackbarOpen(true)
  }
})
console.log(mutation.isSuccess)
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
       initialValues={{ 
            firstName: '',
            lastName:'', 
            password: '',
            userName:'',
            confirmPassword:'',
            gender:'',
          
          }}
       validate={values => {
         const errors:any = {};
         if (!values.firstName) {
           errors.firstName = 'Required';
         } 
         else if (!values.lastName) {
           errors.lastName = 'Required';
         }
         else if(!values.gender){
          errors.gender = "Required"
         }
         else if(!values.userName){
          errors.userName = "Required"
         }
         else if(!values.password){
          errors.password = 'Required'
         }
         else if(!values.confirmPassword){
          errors.confirmPassword = 'Required'
         }
         else if(values.password !== values.confirmPassword){
          errors.confirmPassword = 'Passwords do not match'
         }
         return errors;
       }}
       onSubmit={(values, { resetForm }) => {
         const userData = {
          firstName:values.firstName,
          lastName:values.lastName,
          username:values.userName,
          role:role?.code,
          gender:values.gender,
          objectStateDefinition:"OSD000000041",
          organizationUnit:"OUD000000049",
          preference:"PREFE000000811",
          password:values.password,
          confirmPassword:values.confirmPassword,
         }
         mutation.mutate(userData)
         if(mutation.isSuccess){
          resetForm()
         setRole({
           description:'',
           code:''
         })
         setRoleInputValue('')
         return 
         }
       }}
     >
       {({
         values,
         errors,
         touched,
         handleChange,
         handleBlur,
         handleSubmit,
         isSubmitting,
         /* and other goodies */
       }) => (
        <form onSubmit={handleSubmit}>
        <Box sx={{display:"flex",flexDirection:'column',gap:2,mt:3}}>
         <Box sx={{display:'flex',alignItems:'center',gap:2}}>
         <TextField  sx={{flexGrow:1}} placeholder='Code' inputProps={{readOnly:true}}/>
         {/* <FormControlLabel control={<Checkbox defaultChecked />} label="Active" /> */}
         </Box>
         <Box sx={{display:'flex',alignItems:'center',gap:2}}>
         <TextField
         name='firstName' value={values.firstName} onChange={handleChange} 
         size='medium' placeholder="first name" label="First Name"
         error={(touched.firstName&&errors.firstName) as boolean}
         helperText={errors.firstName}
         />
         <TextField 
          name='lastName' value={values.lastName} onChange={handleChange} 
          size='medium' placeholder="last name" label="Last Name"
          error={(touched.lastName&&errors.lastName) as boolean}
          helperText={errors.lastName}
          />
         </Box>
         <Box sx={{display:'flex',alignItems:'center',gap:2}}>
             <TextField
              name='userName' value={values.userName} onChange={handleChange}
              size='medium' placeholder="user name " label="User Name"
              error={(touched.userName&&errors.userName) as boolean}
              helperText={errors.userName}
              />
             <FormControl sx={{width:210}} >
                 <InputLabel id="gender">Gender</InputLabel>
                 <Select
                     size='medium'
                     labelId="gender"
                     id="gender-select"
                     name='gender'
                     value={values.gender}
                     onChange={handleChange}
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
         <TextField name='password' value={values.password} onChange={handleChange}
          InputProps={{type:'password'}} size='medium' label="Password"
          error={(touched.password&&errors.password) as boolean}
          helperText={errors.password}
          />
         <TextField name='confirmPassword' value={values.confirmPassword} onChange={handleChange} 
         InputProps={{type:'password'}} size='medium' label="Confirm Password"
         error={(touched.confirmPassword&&errors.confirmPassword) as boolean}
         helperText={errors.confirmPassword}
         />
           <Button disabled={mutation.isLoading} type='submit'  disableElevation sx={{height:'40px'}}>
             Save
           </Button>
         </Box>
        </form>
       )}
     </Formik>
     {
           notificationSnackbarOpen&&(
            <CustomAlert
            open={notificationSnackbarOpen}
            handleSnackBarClose = {handleNotificationSnackbarClose}
            severity={notificationSeverity}
            errorMessage={mutation.error as string}
            />
           )
          }
        </Box>
    )
}