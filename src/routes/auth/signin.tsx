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
import getUsers from '../../api/User/getUsers';
import loginUser from '../../api/User/loginUser';
import CustomAlert from '../../components/common/alert';
import { useNavigate } from 'react-router-dom';
import { StateContext } from '../../components/common/globalStateProvider';
function Copyright(props: any) {
  return (
    <Typography variant="body2" color="text.secondary" align="center" {...props}>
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
const handleNotificationSnackbarClose = ()=>{
  setNotificationSnackbarOpen(false)
}
  const [password,setPassword] = React.useState('')
  const [user,setUser] = React.useState<any>(null)
  const [userInputValue,setUserInputValue] = React.useState('')
  const {data:forLoopUsers,isLoading} = useQuery({
    queryKey:['4loop_users'],
    queryFn:getUsers,
  })
  const mutation = useMutation({
    mutationFn:loginUser,
    networkMode:'always',
    onSuccess:(response:any)=>{
      localStorage.setItem('token',response?.data?.token)
      localStorage.setItem('code',response?.data?.user?.code)
      localStorage.setItem('userName',response?.data?.user?.userName)
      localStorage.setItem('access',JSON.stringify(response?.data?.user_accessmatrix))
      console.log('logged in ')
      navigate('/')
    },
    onError:()=>{
      setNotificationSnackbarOpen(true)
      setNotficationSeverity('error')
    },
  
  })
  const handleLogin = ()=>{
    const loginData = {
      userId:user?.code,
      password,
    }
    mutation.mutate(loginData)
  }
  
  return (
    // <ThemeProvider theme={defaultTheme}>
      <Grid container component="main" sx={{ height: '100vh' }}>
        <CssBaseline />
        <Grid
          item
          xs={false}
          sm={4}
          md={7}
          sx={{
            backgroundImage: 'url(/img.png)',
            backgroundRepeat: 'no-repeat',
            backgroundColor: (t) =>
              t.palette.mode === 'light' ? t.palette.grey[50] : t.palette.grey[900],
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            borderRadius:"20px"
          }}
        />
        <Grid item xs={12} sm={8} md={5} component={Paper} elevation={6} square sx={{borderRadius:'20px'}}>
          <Box
            sx={{
              my: 8,
              mx: 4,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }}>
              <LockOutlinedIcon />
            </Avatar>
            <Typography component="h1" variant="h5">
              Sign in
            </Typography>
            <Box sx={{ mt: 1 }}>
             <Autocomplete
             value={user}
             onChange={(e:any,newValue:any)=>{
                setUser(newValue)  
             }}
             inputValue={userInputValue}
             onInputChange={(e:any,newValue:any)=>{
              setUserInputValue(newValue)
             }}
             size='medium'
             options={forLoopUsers?forLoopUsers:[]}
             getOptionLabel={(option:any)=>option?.userName}
             renderInput={(params) => <TextField {...params} label="Users" size='medium' />}
             />
              {/* <Autocomplete
             size='medium'
             sx={{mt:2}}
             options={forLoopUsers?forLoopUsers:[]}
             getOptionLabel={(option:any)=>option?.userName}
             renderInput={(params) => <TextField {...params} label="Branch" size='medium' />}
             /> */}
              <TextField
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
              <FormControlLabel
                control={<Checkbox value="remember" color="primary" />}
                label="Remember me"
              />
              <Button
                disabled = {mutation.isLoading}
                onClick={handleLogin}
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
              >
                Sign In
              </Button>
              <Copyright sx={{ mt: 5 }} />
            </Box>
          </Box>
        </Grid>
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
      </Grid>
    // </ThemeProvider>
  );
}