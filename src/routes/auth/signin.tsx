import * as React from 'react';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useMutation, useQuery } from '@tanstack/react-query';
import loginUser from '../../api/User/loginUser';
import getBrandingDetails from '../../api/settings/branding/getBrandingDetails';
import CustomAlert from '../../components/common/alert';
import { FadingBalls } from "react-cssfx-loading";
import { useTheme } from '@mui/material/styles';
import Stack from '@mui/material/Stack';
import { useLocation } from 'react-router-dom';
import { getConfiguredLandingPage } from '../../Utils/landingPage';
function Copyright(props: any) {
  return (
    <Typography variant="body2" sx={{ color: 'white' }} align="center" {...props}>
      {'Copyright © '}
      <Link
        color="inherit"
        href="https://www.4loopes.com"
        target="_blank"
        rel="noopener noreferrer"
        component={'a'}
      >
        for loop ict solutions
      </Link>{' '}
      {new Date().getFullYear()}
      {'.'}
    </Typography>
  );
}

export default function Signin() {
  const location = useLocation();
  const { data: brandingDetails } = useQuery({
    queryKey: ['get_branding_detail'],
    queryFn: () => getBrandingDetails(),
    staleTime: Infinity,
    enabled: false,
  });

  const dontShowCopyright = (typeof window !== 'undefined') && [
    '72.62.21.78', '153.92.209.128', 'app.endurancealuminum.cloud',
    'endurance.technotrendset.net',
    "app.decentgroups.com",
    "nabusinessventures.com",
    "endurance.4loop.tech",
    "imperial.4loop.tech",
    'app.nabusinessventures.com',
  ].includes(window.location.hostname);
  const [notificationSnackbarOpen, setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity, setNotficationSeverity] = React.useState<'error' | 'success' | undefined>()
  const loginButtonRef = React.useRef(null)
  const theme = useTheme()
  const handleNotificationSnackbarClose = () => {
    setNotificationSnackbarOpen(false)
  }
  const [password, setPassword] = React.useState('')
  const [userName, setUserName] = React.useState('')
  const mutation = useMutation({
    mutationFn: loginUser,
    //networkMode:'always',
    onSuccess: async (response: any) => {
      localStorage.setItem('token', response?.data?.token)
      localStorage.setItem('code', response?.data?.user?.code)
      localStorage.setItem('userName', response?.data?.user?.userName)
      localStorage.setItem('personCode', response?.data?.user?.person)
      localStorage.setItem('access', JSON.stringify(response?.data?.user_accessmatrix))
      localStorage.setItem('userDocuments', JSON.stringify(response?.data?.user_privilage))
      const params = new URLSearchParams(location.search)
      const redirect = params.get('redirect')
      if (redirect && redirect !== '/' && redirect.startsWith('/') && !redirect.startsWith('//')) {
        window.location.href = redirect
        return
      }
      const userRole = response?.data?.user?.role
      const roleCode = typeof userRole === 'string' ? userRole : userRole?.code
      const landingPage = await getConfiguredLandingPage({
        userCode: response?.data?.user?.code,
        roleCode: roleCode ?? null,
      })
      window.location.href = landingPage || '/'
    },
    onError: () => {
      setNotificationSnackbarOpen(true)
      setNotficationSeverity('error')
    },

  })
  const handleLogin = () => {
    const loginData = {
      userName,
      password,
    }
    if (mutation.isPending) {
      return
    }
    mutation.mutate(loginData)
  }
  return (
    <Stack
      alignItems={'center'}
      justifyContent={'center'}
      sx={{
        background: '#ebedef',
        height: '100vh',
      }}
    >
      <Paper
        sx={{
          p: 2,
          py: 4,
          // width:500,
          maxHeight: 'fit-content',
          borderRadius: '8px'
        }}
        component={'form'}
        onSubmit={(e) => {
          e.preventDefault()
          handleLogin()
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Avatar
            src={brandingDetails?.mainLogoUrl}
            variant={brandingDetails?.mainLogoUrl ? 'square' : 'circular'}
            sx={{
              width: brandingDetails?.mainLogoUrl ? 'auto' : 100,
              height: 100,
              maxWidth: 240,
              mb: 1.5,
              '& img': {
                objectFit: 'contain'
              }
            }}
          />
          <Typography
            component="h1"
            variant="h5"
            sx={{
              color: theme.palette.primary.main
            }}
          >
            Hi, Welcome Back
          </Typography>
          <Typography>
            Enter your credentials to continue
          </Typography>
          <Box sx={{ mt: 1, width: '100%' }}>

            <TextField

              margin="normal"
              required
              fullWidth
              name="userName"
              label="User Name"
              type="text"
              id="userName"
              size='medium'
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
            />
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
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button
              ref={loginButtonRef}
              type="submit"
              fullWidth
              variant="contained"
              sx={{
                '&:hover': {
                  background: theme.palette.primary.main
                },
                mt: 3, mb: 2,
                // color:'#0174ad',background:'white'
              }}
              size='large'
            >
              {
                mutation.isPending ?
                  <FadingBalls
                    color="white"
                    duration="1s"
                    width={'40px'}
                    height={'10px'}
                  /> :
                  ` Sign In`
              }
            </Button>
            {
              !dontShowCopyright && false && (
                <Copyright sx={{ mt: 5 }} />
              )
            }
          </Box>
        </Box>
      </Paper>
      {
        notificationSnackbarOpen && (
          <CustomAlert
            open={notificationSnackbarOpen}
            handleSnackBarClose={handleNotificationSnackbarClose}
            severity={notificationSeverity}
            errorMessage={mutation.error?.message}
          />
        )
      }
    </Stack>
  );
}