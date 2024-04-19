import { Box, Divider, IconButton, TextField, Typography ,Stack,Button} from "@mui/material";
import CloseIcon from '@mui/icons-material/Close'
import SaveIcon from '@mui/icons-material/Save';
interface NonCashFormProps {
    close:()=>void,
    method:string,
    amount:string
}
export default function NonCashPaymentForm(props:NonCashFormProps){
    const {close,method,amount} = props
    return (
        <Box
        sx={{
            display:'flex',
            p:1,
            flexDirection:'column',
            gap:1,
            width:500,
            height:'calc(100vh - 50px)'

        }}
        >
       <Box
       sx={{
        display:'flex',
        justifyContent:'space-between',
        alignItems:'center'
       }}
       >
        <Typography variant="h6">
            Non Cash Payment
        </Typography>
        <IconButton
        onClick={close}
        >
        <CloseIcon/>
        </IconButton>
       </Box>
       <Divider/>
       <Stack
       sx={{p:1}}
       spacing={.5}
       >
        <Typography variant="body2">
            Payment Method
        </Typography>
        <TextField InputProps={{readOnly:true}}   defaultValue={method}/>
       </Stack>
       <Stack
       sx={{p:1}}
       spacing={.5}
       >
        <Typography variant="body2">
            Amount
        </Typography>
        <TextField type="number" InputProps={{readOnly:true}}   defaultValue={amount}/>
       </Stack>
       <Stack
       sx={{p:1}}
       spacing={.5}
       >
        <Typography variant="body2">
            Reference Number
        </Typography>
        <TextField   />
       </Stack>
       <Stack
       sx={{p:1}}
       spacing={.5}
       >
        <Typography variant="body2">
            Remark
        </Typography>
        <TextField />
       </Stack>
       <Button
       sx={{
        position:'absolute',
        bottom:4,
        right:8,
        display:'flex',gap:.5,alignItems:'center'
       }}
       >
        <SaveIcon/>
        <Typography>
            Save
        </Typography>
       </Button>
        </Box>
    )
}