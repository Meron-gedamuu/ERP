import { Box, Stack } from "@mui/material";
import { Outlet } from "react-router-dom";
export default function MainSettingPage() {
  return (
    <Stack
      spacing={2}
      sx={{
        mt: 3,
        height: 'calc(100vh - 73px)',
      }}
    >
      <Box
        sx={{
          background: 'white',
          p: 1,
          height: '100%'
        }}
      >
        <Outlet />
      </Box>
    </Stack>
  )
}