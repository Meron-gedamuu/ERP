import * as React from 'react'
import {Divider, Button,IconButton, FormControl, InputLabel, OutlinedInput, Stack, Typography } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close';
import { useMutation } from '@tanstack/react-query';
import InputAdornment from '@mui/material/InputAdornment'
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import updatePassword from '../api/User/updatePassword';
import toast from 'react-hot-toast';
type formProps = {
    closeForm:()=>void
}
export default function PasswordChangeForm({closeForm}:formProps){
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
const mutation = useMutation({
    mutationFn:updatePassword,
    //networkMode:'always',
    onSuccess:()=>{
    toast.success('Password updated successfully')
      setNewPassword('')
      setConfirmPassword('')
      setOldPassword('')
    },
    onError:(e)=>{
    toast.error(e.message || 'Failed to update password')
    },
   
  })
  const handlePasswordUpdate = (e:React.FormEvent)=>{
    e.preventDefault()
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
      <Stack
       spacing={1}
       sx={{
        p:1,
       }}
       component={'form'}
       onSubmit={handlePasswordUpdate}
      >
     <Stack
       direction={'row'}
       alignItems={'center'}
       justifyContent={'space-between'}
     >
     <Typography
     >
     Change Password
     </Typography>
     <IconButton
     onClick={closeForm}
     size='small'
     >
     <CloseIcon color='error'/>
     </IconButton>
     </Stack>
     <Divider/>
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
    size='small'
    >
    {showPassword['old'] ? <VisibilityOff fontSize='small'/> : <Visibility fontSize='small'/>}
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
    size='small'
    >
    {showPassword['new'] ? <VisibilityOff fontSize='small'/> : <Visibility fontSize='small'/>}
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
    size='small'
    >
    {showPassword['confirm'] ? <VisibilityOff fontSize='small'/> : <Visibility fontSize='small'/>}
    </IconButton>
    </InputAdornment>
    }
    label="Confirm Password"
    />
    {
    passwordsMatchError&&(<span style={{color:'red'}}>passwords do not match</span>)
    }
    </FormControl>
    <Divider/>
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
          type='submit'
          disableElevation
          size='small'
          >
          Apply
        </Button>
        <Divider orientation='vertical' flexItem/>
        <Button
        variant='outlined'
        size='small'
        onClick={handleClearFields}
          >
          Clear
        </Button>
        <Divider orientation='vertical' flexItem/>
         <Button
        variant='text'
        size='small'
        onClick={closeForm}
        disabled={mutation.isPending}
        color='inherit'
          >
          Cancel
        </Button>
        </Stack>
      </Stack>
  )
}