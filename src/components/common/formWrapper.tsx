import { Box, Button, CircularProgress, Fade, Paper, Stack, Typography, useTheme } from "@mui/material";
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import { drawerStateContext, drawerWidth } from "../../routes/root";
import React from "react";
interface FormWrapperProps {
    onSave:()=>void,
    onCancel:()=>void,
    loading:boolean,
    children?:React.ReactNode
}
export default function FormWrapper(props:FormWrapperProps) {
 const {onSave,onCancel,loading,children} = props
 const theme = useTheme()
 const {open:navDrawerOpened} = React.useContext(drawerStateContext)
   return (
    <Box
     sx={{
    display:'flex',
    flexDirection:'column',
    height:`calc(100vh - 124px)`,
    overflowY:'auto',
    }}
    >
    {children}
    <TrapFocus open disableAutoFocus disableEnforceFocus>
<Fade appear={false} in={true}>
<Paper
    role="dialog"
    aria-modal="false"
    aria-label="Cookie banner"
    square
    variant="outlined"
    tabIndex={-1}
    sx={{
    position: 'fixed',
    bottom: 0,
    left: navDrawerOpened ? drawerWidth:`calc(${theme.spacing(7)} + 1px)`,
    right: 0,
    m: 0,
    p: 2,
    borderWidth: 0,
    borderTopWidth: 1,
    height:60,
    }}
>
    <Stack
    direction={{ xs: 'column', sm: 'row' }}
    justifyContent="space-between"
    gap={2}
    >
    
    <Stack
        gap={2}
        direction={{
        xs: 'row-reverse',
        sm: 'row',
        }}
        sx={{
        flexShrink: 0,
        alignSelf: { xs: 'flex-end', sm: 'center' },
        }}
    >
        <Button 
        size="small"  
        variant="contained"
        type='submit'
        sx={{display:'flex',alignItems:'center',gap:.5}}
        onClick={onSave}
        >
        <Typography variant='body2'>
            {
            loading?'Saving':'Save'
            }
        </Typography>
        {
            loading && (<CircularProgress  size={'1rem'} color='inherit'/>)
        }
        </Button>
        <Button
        sx={{
        color:'black'
        }}
        variant="text" size="small" 
        onClick={onCancel}
        >
        Cancel
        </Button>
    </Stack>
    
    </Stack>
</Paper>
</Fade>
    </TrapFocus>
</Box>
   )
}