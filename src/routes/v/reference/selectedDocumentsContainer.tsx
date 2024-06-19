import { Divider, IconButton, Typography } from "@mui/material";
import Stack from "@mui/material/Stack";
import CloseIcon from '@mui/icons-material/Close'
export default function SelectedDocumentsContainer(){
return (
    <Stack
    spacing={1}
    sx={{
        p:1,
        width:450
    }}
    >
    <Stack
    direction={'row'}
    alignItems={'center'}
    justifyContent={'space-between'}
    >
      <Typography>
        Selected Documents
        </Typography>  
        <IconButton>
            <CloseIcon/>
        </IconButton>
    </Stack>
    <Divider/>
    </Stack>
)
}