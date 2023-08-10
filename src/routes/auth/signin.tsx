import * as React from 'react'
import Box from '@mui/material/Box'
import { Select, Typography,FormControl,InputLabel,IconButton,OutlinedInput,MenuItem} from '@mui/material'
import PersonIcon from '@mui/icons-material/Person';
import BusinessIcon from '@mui/icons-material/Business';
import Visibility  from '@mui/icons-material/Visibility';
import VisibilityOff  from '@mui/icons-material/VisibilityOff';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button'
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme } from '@mui/material/styles';
const branches = [
    {
        label:'Head Office',id:1
    },
    
        {
            label:'Branch 1',id:2
        }
    
]
export default function Signin(){
const theme = useTheme()
const smallScreen = useMediaQuery(theme.breakpoints.down('sm'))
const [showPassword, setShowPassword] = React.useState(false);
const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };
  const handleClickShowPassword = () => setShowPassword((show) => !show);
    return(
        <>
            <div style={{display:'flex',justifyContent:'center'}}>
            <Box sx={{
                display:'flex',
                flexDirection:'column',gap:2,
                alignSelf:'center',
                height:400,
                width:400,
                p:2
                // position:'absolute',
                // top:'50%',
                // transform: 'translateY(-50%)'
                }}>
                    <Typography variant='h5' sx={{alignSelf:'center'}}>
                        Signin
                    </Typography>
                    <FormControl   variant="outlined">
          <InputLabel htmlFor="username">User Name</InputLabel>
          <OutlinedInput
            id="username"
            startAdornment={
              <InputAdornment position="start">
                <PersonIcon/>
              </InputAdornment>
            }
            label="User Name"
          />
        </FormControl>
                  
                    <FormControl   variant="outlined">
          <InputLabel htmlFor="outlined-adornment-password">Password</InputLabel>
          <OutlinedInput
            id="outlined-adornment-password"
            type={showPassword ? 'text' : 'password'}
            endAdornment={
              <InputAdornment position="end">
                <IconButton
                  aria-label="toggle password visibility"
                  onClick={handleClickShowPassword}
                  onMouseDown={handleMouseDownPassword}
                  edge="end"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            }
            label="Password"
          />
        </FormControl>
        <FormControl fullWidth>
        <InputLabel id="branch">Branch</InputLabel>
        <Select
        size='medium'
          labelId="branch"
          id="branch select"
        //   value={age}
          label="Age"
        //   onChange={handleChange}
        inputProps={{
            
        }}
        >
          {
            branches.map(branch=>(
                <MenuItem value={branch.id}>{branch.label}</MenuItem>
            ))
          }
        </Select>
      </FormControl>
                    <Button>Login</Button>
                </Box>
            </div>
            <div style={{height:'100%',border:'1px solid black'}}>
                    fdfdfd
            </div>
        </>
    )
}