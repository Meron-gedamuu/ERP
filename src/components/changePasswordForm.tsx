import * as React from 'react'
import { Box, TextField,Divider, Button,IconButton, FormControl, InputLabel, OutlinedInput, Stack } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close';
import { useQuery,useMutation,QueryClient } from '@tanstack/react-query';
import {useTheme} from '@mui/material'
import CustomAlert from './common/alert';
import InputAdornment from '@mui/material/InputAdornment'
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import updatePassword from '../api/User/updatePassword';
import { DrawerHeader } from '../routes/root';
const queryClient = new QueryClient()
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
type formProps = {
    closeForm:()=>void
}
export default function PasswordChangeForm(){
const theme = useTheme()
const [showPassword,setShowPassword] = React.useState<{[key:string]:any}>({
  old:false,
  new:false,
  confirm:false
})
const handleClickShowPassword = (passwordType:string) => {
 setShowPassword(()=>({...showPassword,[passwordType]:!showPassword[passwordType]}))
}
const [passwordsMatchError,setPasswordsMatchError] = React.useState(false)
const [oldPassword,setOldPassword] = React.useState('')
const [newPassword,setNewPassword] = React.useState('')
const [confirmPassword,setConfirmPassword] = React.useState('')
const handleClearFields = ()=>{
  setOldPassword('')
  setNewPassword('')
  setConfirmPassword('')
}
const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
  const handleNotificationSnackbarClose = ()=>{
    setNotificationSnackbarOpen(false)
  }
  const mutation = useMutation({
    mutationFn:updatePassword,
    //networkMode:'always',
    onSuccess:()=>{
      setNotficationSeverity('success')
      setNewPassword('')
      setConfirmPassword('')
      setOldPassword('')
    },
    onError:()=>{
      setNotficationSeverity('error')
    },
    onSettled:()=>{
        setNotificationSnackbarOpen(true)
    }
  })
  const handlePasswordUpdate = ()=>{
    const data = {
       userId:localStorage.getItem('code') as string,
       old_password:oldPassword,
       new_password:confirmPassword
    }
    if(newPassword!==confirmPassword){
      setPasswordsMatchError(true)
      return
    }
    mutation.mutate(data)
  }
  React.useEffect(()=>{
    if(newPassword === confirmPassword){
      setPasswordsMatchError(false)
    }
  },[newPassword,confirmPassword])
    return (
       <>
    <Box sx={{display:"flex",flexDirection:'column',gap:2,p:2}}>
    
<FormControl fullWidth  variant="outlined">
<InputLabel htmlFor="old-password">Old Password</InputLabel>
<OutlinedInput
required
value={oldPassword}
onChange={(e)=>setOldPassword(e.target.value)}
id="old-password"
type={showPassword['old'] ? 'text' : 'password'}
endAdornment={
<InputAdornment position="end">
<IconButton
aria-label="toggle password visibility"
onClick={()=>handleClickShowPassword('old')}

edge="end"
>
{showPassword['old'] ? <VisibilityOff /> : <Visibility />}
</IconButton>
</InputAdornment>
}
label="Old Password"
/>
</FormControl>
    
    
<FormControl fullWidth variant="outlined">
<InputLabel htmlFor="new-password">New Password</InputLabel>
<OutlinedInput
required
id="new-password"
value={newPassword}
onChange={(e)=>setNewPassword(e.target.value)}
type={showPassword['new'] ? 'text' : 'password'}
endAdornment={
<InputAdornment position="end">
<IconButton
aria-label="toggle password visibility"
onClick={()=>handleClickShowPassword('new')}

edge="end"
>
{showPassword['new'] ? <VisibilityOff /> : <Visibility />}
</IconButton>
</InputAdornment>
}
label="New Password"
/>

</FormControl>
    
<FormControl error={passwordsMatchError} fullWidth variant="outlined">
<InputLabel htmlFor="confirm-password">Confirm Password</InputLabel>
<OutlinedInput
required
value={confirmPassword}
onChange={(e)=>setConfirmPassword(e.target.value)}
id="confirm-password"
type={showPassword['confirm'] ? 'text' : 'password'}
endAdornment={
<InputAdornment position="end">
<IconButton
aria-label="toggle password visibility"
onClick={()=>handleClickShowPassword('confirm')}

edge="end"
>
{showPassword['confirm'] ? <VisibilityOff /> : <Visibility />}
</IconButton>
</InputAdornment>
}
label="Confirm Password"
/>
{
passwordsMatchError&&(<span style={{color:'red'}}>passwords do not match</span>)
}
</FormControl>
      <Stack
      direction="row"
      alignItems={'center'}
      spacing={1}
      sx={{
        alignSelf:'flex-end'
      }}
      >
         <Button
        disabled={mutation.isPending}
        onClick={handlePasswordUpdate}
        disableElevation
        // size='small'
        >
        Change Password
      </Button>
      <Button
      variant='outlined'
      size='small'
      onClick={handleClearFields}
       >
        Clear
      </Button>
      </Stack>
    </Box>
    
          {
            notificationSnackbarOpen&&(
              <CustomAlert
              open={notificationSnackbarOpen}
              handleSnackBarClose = {handleNotificationSnackbarClose}
              severity={notificationSeverity}
              errorMessage={mutation.error?.message as string}
              />
            )
            }
       </>
    )
}