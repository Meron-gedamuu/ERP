import Box from '@mui/material/Box'
import { TextField, Typography } from '@mui/material'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme } from '@mui/material/styles';
export default function Signin(){
const theme = useTheme()
const smallScreen = useMediaQuery(theme.breakpoints.down('sm'))
    return(
        <>
            <div style={{display:'flex',justifyContent:'center'}}>
            <Box sx={{
                display:'flex',
                flexDirection:'column',gap:2,
                alignSelf:'center',
                height:400,
                width:400,
                position:'absolute',
                top:'50%',
                transform: 'translateY(-50%)'
                }}>
                    <Typography variant='h5' sx={{alignSelf:'center'}}>
                        Signin
                    </Typography>
                    <TextField label = "User Name"/>
                    <TextField type={'password'} label = "Password"/>
                    <TextField label = "Branch"/>
                    <Button>Login</Button>
                </Box>
            </div>
        </>
    )
}