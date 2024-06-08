import * as React from 'react';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Typography from '@mui/material/Typography';
import Autocomplete from '@mui/material/Autocomplete/';
import { useQuery,useMutation } from '@tanstack/react-query';
import getUsers from '../../api/User/getUsersForLogin';
import loginUser from '../../api/User/loginUser';
import CustomAlert from '../../components/common/alert';
import { useNavigate } from 'react-router-dom';
import { BarWave } from "react-cssfx-loading";
import {useTheme } from '@mui/material/styles';
function Copyright(props: any) {
  return (
    <Typography variant="body2" sx={{color:'white'}} align="center" {...props}>
      {'Copyright © '}
      <Link color="inherit" href="#">
        for loop ict solutions
      </Link>{' '}
      {new Date().getFullYear()}
      {'.'}
    </Typography>
  );
}

export default function Signin() {
const navigate = useNavigate()
const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
const loginButtonRef = React.useRef(null)
const theme = useTheme()
const handleNotificationSnackbarClose = ()=>{
  setNotificationSnackbarOpen(false)
}
  const [password,setPassword] = React.useState('')
  const [user,setUser] = React.useState<any>(null)
  const [userInputValue,setUserInputValue] = React.useState('')
  const handleEnterKeyPress = (e:any)=>{
    if (e.key === 'Enter') {
      // loginButtonRef?.current?.click();
    }
  }
  const {data:forLoopUsers,isLoading} = useQuery({
    queryKey:['4loop_users'],
    queryFn:getUsers,
  })
 
  const mutation = useMutation({
    mutationFn:loginUser,
    //networkMode:'always',
    onSuccess:(response:any)=>{
      localStorage.setItem('token',response?.data?.token)
      localStorage.setItem('code',response?.data?.user?.code)
      localStorage.setItem('userName',response?.data?.user?.userName)
      localStorage.setItem('personCode',response?.data?.user?.person)
      localStorage.setItem('access',JSON.stringify(response?.data?.user_accessmatrix))
      localStorage.setItem('userDocuments',JSON.stringify(response?.data?.user_privilage))
      navigate('/')
      window.location.reload()
    },
    onError:()=>{
      setNotificationSnackbarOpen(true)
      setNotficationSeverity('error')
    },
  
  })
  const handleLogin = ()=>{
    const loginData = {
      userId:user?.usercode,
      password,
    }
    if(mutation.isPending){
      return
    }
    mutation.mutate(loginData)
  }
  
  return (
    // <ThemeProvider theme={defaultTheme}>
      <Grid
       container component="form" 
       sx={{ height: '100vh' }}
       onSubmit={(e)=>{
        e.preventDefault()
        handleLogin()
       }}
       >
        <CssBaseline />
        <Grid
          item
          xs={false}
          sm={4}
          md={7}
          sx={{
            backgroundImage: 'url(/img.png)',
            // backgroundImage: 'url(/awach_logo.png)',
            backgroundRepeat: 'no-repeat',
            backgroundColor: (t) =>
              t.palette.mode === 'light' ? t.palette.grey[50] : t.palette.grey[900],
            backgroundSize: 'contain',
            backgroundPosition: 'center',
            
            // borderRadius:"20px"
          }}
        />
        <Grid 
        item 
        xs={12} sm={8} md={5} 
        // elevation={6}  
        sx={{
          // background:'#3955a5', //awach background
          background:'rgb(1, 116, 173)',
          color:'white',
        }} 
        >
          <Box
            sx={{
              my: 8,
              mx: 4,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <Avatar sx={{ m: 1, bgcolor: 'white',color:'#3955a5' }}>
              <LockOutlinedIcon />
            </Avatar>
            <Typography component="h1" variant="h5">
              Sign in
            </Typography>
            <Box sx={{ mt: 1, width:'100%'}}>
             <Autocomplete
             sx={{background:'white'}}
             value={user}
             onChange={(e:any,newValue:any)=>{
                setUser(newValue)  
             }}
             loading={isLoading}
             inputValue={userInputValue}
             onInputChange={(e:any,newValue:any)=>{
              setUserInputValue(newValue)
             }}
             size='medium'
             options={forLoopUsers?forLoopUsers:[]}
             getOptionLabel={(option:any)=>option?.userName}
             renderInput={(params) =>
               <TextField
                {...params} label="Users"
                 size='medium' 
                 sx={{
                  background:'white',
                  '& label.Mui-focused': {
                    color: 'black',
                  },
                
                  '& .MuiOutlinedInput-root': {
                   
                    '&:hover fieldset': {
                      borderColor: 'white',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: 'white',
                    },
                  },  
                }}
                 />
              }
             />
            
              <TextField
                sx={{
                  background:'white',
                  '& label.Mui-focused': {
                    color: 'black',
                  },
                
                  '& .MuiOutlinedInput-root': {
                   
                    '&:hover fieldset': {
                      borderColor: 'white',
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: 'white',
                    },
                  },  
                }}
                margin="normal"
                required
                fullWidth
                name="password"
                label="Password"
                type="password"
                id="password"
                autoComplete="current-password"
                size='medium'
                value={password}
                onChange={(e)=>setPassword(e.target.value)}
              />
            
              {/* <FormControlLabel
                
                control={<Checkbox value="remember" sx={{
                  color:'white',
                  '&.Mui-checked': {
                    color: 'white',
                  },
                }} />}
                label="Remember me"
              /> */}
              <Button
               ref={loginButtonRef}
                type="submit"
                fullWidth
                variant="contained"
                sx={{
                  '&:hover':{
                    background:'white'
                  },
                   mt: 3, mb: 2,height:38,
                  color:'#0174ad',background:'white'
                }}
              >
               {
                mutation.isPending?
                <BarWave color="#3955a5" width="30px" height="10px" duration="1s"/>:
                ` Sign In`
               }
              </Button>
              <Copyright sx={{ mt: 5 }} />
            </Box>
          </Box>
          <input style={{display:'none'}} onKeyDown={handleEnterKeyPress}/>
        </Grid>
        {
           notificationSnackbarOpen&&(
            <CustomAlert
            open={notificationSnackbarOpen}
            handleSnackBarClose = {handleNotificationSnackbarClose}
            severity={notificationSeverity}
            errorMessage={mutation.error?.message}
            />
           )
          }
      </Grid>
    // </ThemeProvider>
  );
}