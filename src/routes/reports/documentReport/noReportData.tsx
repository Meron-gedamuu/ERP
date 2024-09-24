import { Box, Stack, Typography } from "@mui/material";

export default function NoReportDataFound(){
    return (
        <Box sx={{display:'flex',justifyContent:'center',mt:9}}>
       <Stack>
        <img
        src="/empty-folder.svg"
        alt="no report found"
        width={100}
        style={{
            alignSelf:'center'
        }}
        />
       <Typography 
       
       >
         There is No Report Data  found by the selected Criteria
        </Typography> 
       </Stack>
      </Box>
    )
}