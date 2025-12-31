import { Box, Paper, Typography } from "@mui/material";
import { ReactNode } from "react";
interface KpiCardContainerProps {
  title: string,
  children: ReactNode,
  cardActionButton?: ReactNode,
  considerSmallScreen?: boolean,
}
export default function KpiCardContainer(props: KpiCardContainerProps) {
  const { title, children, cardActionButton, considerSmallScreen } = props
  return (
    <Box
      sx={{
        p: 1,
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <Paper
        sx={{
          p: 1,
          borderRadius: 0,
          borderBottom: '1px solid #e5e5e4',
          borderTopLeftRadius: '12px',
          borderTopRightRadius: '8px',
          display: 'flex',
          flexDirection: considerSmallScreen ? { xs: 'column', sm: 'row' } : 'row',
          alignItems: considerSmallScreen ? { xs: 'flex-start', sm: 'center' } : 'center',
          justifyContent: 'space-between',
          gap: considerSmallScreen ? { xs: 1, sm: 0 } : 0
        }}>
        <Typography
          fontWeight={'bold'}
        >
          {
            title
          }
        </Typography>
        {
          cardActionButton && (
            cardActionButton
          )
        }
      </Paper>
      <Paper sx={{ p: 1, borderRadius: 0, }}>
        {
          children
        }
      </Paper>
    </Box>
  )
}