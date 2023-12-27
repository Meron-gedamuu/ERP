import { Box, Stack, Typography } from "@mui/material";

export default function NoDataFound(){
    return (
        <Box sx={{display:'flex',justifyContent:'center',mt:9}}>
       <Stack>
       <Typography variant="h6" sx={{alignSelf:'center'}}>Sorry!</Typography>
        <Typography variant="body1" sx={{textTransform:'capitalize'}}>
         There is No Report Data  found by the selected Criteria
        </Typography>
       </Stack>
      </Box>
    )
}