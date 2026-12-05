import { forwardRef } from 'react'
import { Box, Typography } from '@mui/material'
import { documentPaletteCssVars } from '../../documentBrandColors'
import type { IFooterProps } from '../shared/types'
import { formatActivityStamp, titleCaseActivity, useFooterData } from '../shared/footerHelpers'

const ModernMinimalistFooter = forwardRef((props: IFooterProps, ref) => {
  const { activity_data, documentDef, showStamp } = props
  const { brandingDetails, palette, printedActivities, manualStates } = useFooterData(activity_data, documentDef)

  return (
    <Box
      ref={ref}
      sx={{
        ...documentPaletteCssVars(palette),
        mt: 'auto',
        px: { xs: 2.5, sm: 4 },
        pt: 2,
        pb: 2.5,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--doc-paper)',
        borderTop: '1px solid var(--doc-hairline)',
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
                p: 1.5,
                borderRadius: 2,
                backgroundColor: 'var(--doc-ivory)',
              }}
            >
              <Typography sx={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.2, textTransform: 'uppercase', color: 'var(--doc-primary-dark)' }}>
                {titleCaseActivity(history?.ActivitiyDefinition_Desc)}
              </Typography>
              <Typography sx={{ fontSize: 12, fontWeight: 600, color: 'var(--doc-text)', mt: 0.35 }}>
                {`${history?.user_name || '—'} · ${formatActivityStamp(history?.startTimStamp)}`}
              </Typography>
              <Box sx={{ mt: 2, borderBottom: '1px solid var(--doc-primary)' }} />
            </Box>
          ))}
          {manualStates.map((state: any) => (
            <Box
              key={state?.code}
              sx={{
                p: 1.5,
                borderRadius: 2,
                backgroundColor: 'var(--doc-ivory)',
              }}
            >
              <Typography sx={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.2, textTransform: 'uppercase', color: 'var(--doc-muted)' }}>
                {titleCaseActivity(state?.ObjectState)}
              </Typography>
              <Box sx={{ mt: 3, borderBottom: '1px solid var(--doc-hairline)' }} />
              <Typography sx={{ fontSize: 10, color: 'var(--doc-muted)', mt: 0.4 }}>Signature &amp; Date</Typography>
            </Box>
          ))}
        </Box>
      )}

      {brandingDetails?.stampUrl && showStamp && (
        <Box
          component="img"
          src={brandingDetails.stampUrl}
          alt="Authorized Stamp"
          sx={{ width: 170, height: 170, objectFit: 'contain', opacity: 0.85, alignSelf: 'center' }}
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

export default ModernMinimalistFooter
