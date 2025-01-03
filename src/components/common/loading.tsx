import {Box, CircularProgress, Stack, Typography } from "@mui/material";

export default function Loading() {
    return (
     <Box
      sx={{
        display:'flex',
        justifyContent:'center',
        alignItems:'center',
        height:'100vh'
      }}
     >
        <Box>
            <Stack
             alignItems={'center'}
             sx={{
                p:1,
             }}
            >
                <CircularProgress size={'3rem'} />
                <Typography variant="h6">
                    Loading...
                </Typography>
            </Stack>
        </Box>
     </Box>
    )
}