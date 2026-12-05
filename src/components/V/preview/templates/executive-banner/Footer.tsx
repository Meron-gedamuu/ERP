import { forwardRef } from 'react'
import { Box, Typography } from '@mui/material'
import { documentPaletteCssVars } from '../../documentBrandColors'
import type { IFooterProps } from '../shared/types'
import { formatActivityStamp, titleCaseActivity, useFooterData } from '../shared/footerHelpers'

const ExecutiveBannerFooter = forwardRef((props: IFooterProps, ref) => {
  const { activity_data, documentDef, showStamp } = props
  const { brandingDetails, palette, printedActivities, manualStates } = useFooterData(activity_data, documentDef)

  return (
    <Box
      ref={ref}
      sx={{
        ...documentPaletteCssVars(palette),
        mt: 'auto',
        px: { xs: 2, sm: 3.5 },
        pt: 2,
        pb: 2,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#f8fafc',
        borderTop: '2px solid var(--doc-secondary)',
        borderBottom: '8px solid var(--doc-primary)',
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      }}
    >
      {(printedActivities.length > 0 || manualStates.length > 0) && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            gap: 1.5,
            mb: 2,
            '@media print': { gridTemplateColumns: 'repeat(2, 1fr)' },
          }}
        >
          {printedActivities.map((history: any) => (
            <Box
              key={history?.code || history?.id}
              sx={{
                p: 1.25,
                borderRadius: 2,
                backgroundColor: '#ffffff',
                border: '1px solid var(--doc-hairline)',
              }}
            >
              <Typography sx={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--doc-primary)' }}>
                {titleCaseActivity(history?.ActivitiyDefinition_Desc)}
              </Typography>
              <Typography sx={{ fontSize: 12, color: 'var(--doc-text)', fontWeight: 600, mt: 0.25 }}>
                {`${history?.user_name || ''} · ${formatActivityStamp(history?.startTimStamp)}`}
              </Typography>
              <Box sx={{ mt: 2, borderBottom: '1px solid var(--doc-secondary)' }} />
            </Box>
          ))}
          {manualStates.map((state: any) => (
            <Box
              key={state?.code}
              sx={{
                p: 1.25,
                borderRadius: 2,
                backgroundColor: '#ffffff',
                border: '1px solid var(--doc-hairline)',
              }}
            >
              <Typography sx={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--doc-secondary)' }}>
                {titleCaseActivity(state?.ObjectState)}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 1.5, alignItems: 'flex-end' }}>
                <Typography sx={{ fontSize: 11, color: 'var(--doc-muted)' }}>By:</Typography>
                <Box sx={{ flex: 1, borderBottom: '1px solid var(--doc-secondary)', height: 12 }} />
                <Typography sx={{ fontSize: 11, color: 'var(--doc-muted)' }}>Date:</Typography>
                <Box sx={{ width: 70, borderBottom: '1px solid var(--doc-secondary)', height: 12 }} />
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {brandingDetails?.stampUrl && showStamp && (
        <Box
          component="img"
          src={brandingDetails.stampUrl}
          alt="Authorized Stamp"
          sx={{ width: 190, height: 190, objectFit: 'contain', transform: 'rotate(-8deg)', opacity: 0.85, alignSelf: 'center' }}
        />
      )}

      {brandingDetails?.footerImageUrl && (
        <Box
          component="img"
          src={brandingDetails.footerImageUrl}
          alt="Footer Banner"
          sx={{ width: '100%', height: 32, maxHeight: 32, objectFit: 'cover', mt: 2, borderRadius: 1 }}
        />
      )}
    </Box>
  )
})

export default ExecutiveBannerFooter
