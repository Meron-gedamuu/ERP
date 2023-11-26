import * as React from 'react'
import { Box, TextField,Autocomplete, Divider, Button,IconButton,Chip,FormControl,InputLabel,OutlinedInput,MenuItem,ListItemText, Typography, InputAdornment } from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import CloseIcon from '@mui/icons-material/Close';
import Select, {SelectChangeEvent} from '@mui/material/Select'
import { useQuery,useMutation } from '@tanstack/react-query';
import getOrganizationDef from '../../api/User/getOrganizationDef';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import {useTheme} from '@mui/material/styles'
import saveUser from '../../api/User/saveUsers';
import CustomAlert from '../../components/common/alert';
import LockResetIcon from '@mui/icons-material/LockReset';
import Tooltip from '@mui/material/Tooltip'
import getUserInfo from '../../api/User/getUserInfo';
import getUsersForDb from '../../api/User/getUsersForDB';
import resetPassword from '../../api/User/resetPassword';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import updateUser from '../../api/User/updateUser';
type formProps = {
    closeForm:()=>void
}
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
export default function EmployeeForm(props:formProps){
const {closeForm} = props
const theme = useTheme()
const {data:roles} = useQuery({
  queryKey:['roles'],
  queryFn:()=>getOrganizationDef('LKUP000000500')
})
const {data:branches} = useQuery({
  queryKey:['branches'],
  queryFn:()=>getOrganizationDef('LKUP000000491')
})

const {data:userInfo} = useQuery({
  queryFn:getUserInfo,
  queryKey:['userInfo']
})
const activeBranch = localStorage.getItem('branch') as string
const {data:userForDb} = useQuery({
  queryFn:()=>getUsersForDb(activeBranch),
  queryKey:['userForDb',activeBranch]
})
const [role,setRole] = React.useState<any>(null)
const [branch,setBranch] = React.useState<any>([])
const [branchInputValue,setBranchInputValue] = React.useState('')
const [employee,setEmployee] = React.useState<any>(null)
const [employeeInputValue,setEmployeeInputValue] = React.useState('')
const [roleInputValue,setRoleInputValue] = React.useState('')
const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
const [isActive,setIsActive] = React.useState<boolean>(true)
const [selectedStates,setSelctedStates] = React.useState<string[]>(["OSD000000041"])
const [firstName,setFirstName] = React.useState('')
const [lastName,setLastName] = React.useState('')
const [userName,setUserName] = React.useState('')
const [gender,setGender] = React.useState('')
const [password,setPassword] = React.useState('')
const [showPassword,setShowPassword] = React.useState(false)
const handleShowPassword = ()=>{
  setShowPassword(!showPassword)
}
const clearFields = ()=>{
  setFirstName('')
  setLastName('')
  setRole(null)
  setRoleInputValue('')
  setBranch([])
  setBranchInputValue('')
  setPassword('')
  setUserName('')
  setEmployee(null)
}
const handleStateChange = (event: SelectChangeEvent<typeof selectedStates>) => {
  const {
    target: { value },
  } = event;
  setSelctedStates(
    // On autofill we get a stringified value.
    typeof value === 'string' ? value.split(',') : value,
  );
};
const handleNotificationSnackbarClose = ()=>{
  setNotificationSnackbarOpen(false)
}
const mutation = useMutation({
  networkMode:'always',
  mutationFn:Boolean(employee)?updateUser:saveUser,
  onSuccess:()=>{
setNotficationSeverity('success')
clearFields()
  },
  onError:()=>{
setNotficationSeverity('error')
  },
  onSettled:()=>{
    setNotificationSnackbarOpen(true)
  }
})
const resetPassMutation = useMutation({
  networkMode:'always',
  mutationFn:resetPassword,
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
const handleEmployeeSave = ()=>{
  const userData:any = {
    firstName,
    lastName,
    isActive,
    username:userName,
    role:role?.code,
    gender:gender,
    objectStateDefinition:selectedStates[0],
    activitiyDefinition:'AD-000000012',
    organizationUnit:localStorage.getItem('branch'),
    branch:branch?.map((b:any)=>(
      b?.code
    )),
    preference:"PREFE000000811",
    password,
    userId:localStorage.getItem('code'),
    type:14,
   }
   if(Boolean(employee)){
    delete employee.password
    userData.empCode = employee?.personcode
    userData.userCode = employee?.usercode
   }
   if(mutation.isLoading){
    return
   }
   mutation.mutate(userData)
  // console.log(userData)
}
console.log(employee)
React.useEffect(()=>{
if(Boolean(employee)){
  const providedRole = roles?.find((role:any)=>role?.code === employee?.role)
  const providedBranch = branches?.filter((branch:any)=>employee?.organizationunitdefinition
                        ?.map((orgDef:any)=>orgDef?.code)?.includes(branch?.code))
  console.log(providedBranch)
  setFirstName(employee?.firstName)
  setLastName(employee?.lastName)
  setUserName(employee?.userName)
  setGender(employee?.gender)
  setRole(providedRole)
  setBranch(providedBranch)
}
if(employee===null){
  setFirstName('')
  setLastName('')
  setUserName('')
}
},[employee,branches])

return (
       <Box sx={{padding:1,width:455}}>

                <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:1}}>
                <Box>
                <Typography style={{fontWeight:'bold',flexGrow:1}}>Employee</Typography>
                </Box>
                <Box sx={{flexGrow:1}}>
                  <Autocomplete
                   options={userForDb?userForDb:[]}
                   fullWidth
                   renderInput={(params) => <TextField {...params}
                   label={`Employee`} />}
                   value={employee}
                   inputValue={employeeInputValue}
                   onInputChange={(event, newInputValue) => {
                     setEmployeeInputValue(newInputValue);
                   }}
                  //  filterOptions = {articleFilterOptions}
                   isOptionEqualToValue={(option,value)=>option?.usercode === value?.usercode}
                   onChange={(e:any,newValue:any)=>{
                    setEmployee(newValue)
                   }}
                   getOptionLabel={(option:any)=> `${option.firstName}`}
                   renderOption={(props, option, { inputValue })=>{
                     const nameMatches = match(option.firstName, inputValue, { insideWords: true });
                     const nameParts = parse(option.firstName, nameMatches);
                    //  const codeMatches = match(option.ArticleCode, inputValue, { insideWords: true });
                    //  const codeParts = parse(option.ArticleCode, codeMatches);
                     return (
                      
                       <Box component='li' sx={{display:"flex"}} {...props} >
                          <li style={{flexGrow:1}}>
                         <div>
                           {nameParts.map((part:any, index:number) => (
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
     
                          <li>
                         {/* <div>
                           {codeParts.map((part:any, index:number) => (
                             <span
                               key={index}
                               style={{
                                 fontWeight: part.highlight ? 700 : 400,
                                 color: part.highlight ? theme.palette.primary.main : 'inherit',
                               }}
                             >
                               {part.text}
                             </span>
                           ))}
                         </div> */}
                       </li>
                         
                       </Box>
                      
                     );
                   }}
                  />
                </Box>
                <Tooltip title="Close">
                <IconButton onClick={()=>closeForm()}>
                <CloseIcon color='primary' fontSize='large'/>
                </IconButton>
                </Tooltip>
                <Tooltip title="Reset Password">  
                  <IconButton
                  onClick={()=>resetPassMutation.mutate(employee?.usercode as string)}
                  disabled={!employee}>
                    <LockResetIcon color='primary' fontSize='large'/>
                  </IconButton>
                </Tooltip>
                </Box>
                <Divider/>
               
        <Box sx={{display:"flex",flexDirection:'column',gap:2,mt:1}}>
         <Box sx={{display:'flex',alignItems:'center',gap:2}}>
         <TextField  sx={{flexGrow:1}} placeholder='Code' inputProps={{readOnly:true}}/>
         <FormControlLabel control={<Checkbox defaultChecked value={isActive} onChange={(e)=>setIsActive(e.target.checked)} />} label="Active" />
         </Box>
         <Box sx={{display:'flex',alignItems:'center',gap:2}}>
         <TextField
         name='firstName' value={firstName} onChange={(e)=>setFirstName(e.target.value)} 
         size='medium' placeholder="first name" label="First Name"
        //  error={(touched.firstName&&errors.firstName) as boolean}
        //  helperText={errors.firstName}
         />
         <TextField 
          name='lastName' value={lastName} onChange={(e)=>setLastName(e.target.value)} 
          size='medium' placeholder="last name" label="Last Name"
          // error={(touched.lastName&&errors.lastName) as boolean}
          // helperText={errors.lastName}
          />
         </Box>
         <Box sx={{display:'flex',alignItems:'center',gap:2}}>
             <TextField
              name='userName' value={userName} onChange={(e)=>setUserName(e.target.value)}
              size='medium' placeholder="user name " label="User Name"
              // error={(touched.userName&&errors.userName) as boolean}
              // helperText={errors.userName}
              />
             <FormControl sx={{width:210}} >
                 <InputLabel id="gender">Gender</InputLabel>
                 <Select
                     size='medium'
                     labelId="gender"
                     id="gender-select"
                     name='gender'
                     value={gender}
                     onChange={(e)=>setGender(e.target.value)}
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
             setRole(newValue);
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
         <Autocomplete
          multiple
           value={branch}
            onChange={(event: any, newValue: any) => {
             setBranch(newValue);
           }}
         inputValue={branchInputValue}
         onInputChange={(event, newInputValue) => {
             setBranchInputValue(newInputValue);
           }}
         options={branches?branches:[]}
         getOptionLabel={(option:any)=>option?.description}
         renderInput={(params) => <TextField {...params} label="Branch" size='medium' />}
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
                                      const selectedOne = userInfo?.object_state_dfn_by_type?.find((os:any)=>os.code===value)
                                          return (
                                              <Chip sx={{color:`${selectedOne?.color}`}} key={selectedOne?.id} label={selectedOne?.description} />
                                          )
                                    }
                                      
                                    )}
                                  </Box>
                                )}
                                 MenuProps={MenuProps}
                                 value={selectedStates}
                          >
                               {userInfo?.object_state_dfn_by_type?.map((state:any) => (
                                  <MenuItem key={state.code} value={state.code}>
                                 <Checkbox checked={selectedStates.indexOf(state.code) > -1} />
                                  <ListItemText sx={{color:`${state.color?.toLowerCase()}`}} primary={state?.description} />
                                  </MenuItem>
                              ))}
                          </Select>
                          </FormControl>
         <TextField 
         InputProps={{
          readOnly:Boolean(employee),
         endAdornment:(
          <InputAdornment position="end">
            <IconButton
              aria-label="toggle password visibility"
              onClick={handleShowPassword}
              
              edge="end"
            >
              {showPassword ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </InputAdornment>
         )
        }}
         name='password' value={password} onChange={(e)=>setPassword(e.target.value)}
         type={showPassword?'text':'password'} size='medium' label="Password"
        
          />
       
           <Button 
           onClick={handleEmployeeSave}
           disabled={mutation.isLoading} type='submit'  disableElevation sx={{height:'40px'}}>
             Save
           </Button>
         </Box>
        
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