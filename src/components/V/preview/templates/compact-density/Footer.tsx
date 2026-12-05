import { forwardRef } from 'react'
import { Box, Typography } from '@mui/material'
import { documentPaletteCssVars } from '../../documentBrandColors'
import type { IFooterProps } from '../shared/types'
import { formatActivityStamp, titleCaseActivity, useFooterData } from '../shared/footerHelpers'

const CompactDensityFooter = forwardRef((props: IFooterProps, ref) => {
  const { activity_data, documentDef, showStamp } = props
  const { brandingDetails, palette, printedActivities, manualStates } = useFooterData(activity_data, documentDef)

  const totalCols = Math.max(1, printedActivities.length + manualStates.length)

  return (
    <Box
      ref={ref}
      sx={{
        ...documentPaletteCssVars(palette),
        mt: 'auto',
        px: { xs: 1, sm: 1.5 },
        pt: 1,
        pb: 1.25,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--doc-paper)',
        border: '2px solid var(--doc-text)',
        borderTop: '1px solid var(--doc-text)',
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      }}
    >
      {(printedActivities.length > 0 || manualStates.length > 0) && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: `repeat(${Math.min(3, totalCols)}, 1fr)` },
            border: '1px solid var(--doc-text)',
            mb: 1,
            '@media print': { gridTemplateColumns: `repeat(${Math.min(3, totalCols)}, 1fr)` },
          }}
        >
          {printedActivities.map((history: any, idx: number) => (
            <Box
              key={history?.code || history?.id}
              sx={{
                p: 0.75,
                borderRight: idx < totalCols - 1 ? { sm: '1px solid var(--doc-text)' } : 'none',
                borderBottom: '1px solid var(--doc-hairline)',
              }}
            >
              <Typography sx={{ fontSize: 9, fontWeight: 800, textTransform: 'uppercase', color: 'var(--doc-primary-dark)' }}>
                {titleCaseActivity(history?.ActivitiyDefinition_Desc)}
              </Typography>
              <Typography sx={{ fontSize: 10.5, fontWeight: 600, color: 'var(--doc-text)' }}>
                {`${history?.user_name || '—'} · ${formatActivityStamp(history?.startTimStamp)}`}
              </Typography>
              <Box sx={{ mt: 1.25, borderBottom: '1px solid var(--doc-text)' }} />
            </Box>
          ))}
          {manualStates.map((state: any, idx: number) => (
            <Box
              key={state?.code}
              sx={{
                p: 0.75,
                borderRight: printedActivities.length + idx < totalCols - 1 ? { sm: '1px solid var(--doc-text)' } : 'none',
                borderBottom: '1px solid var(--doc-hairline)',
              }}
            >
              <Typography sx={{ fontSize: 9, fontWeight: 800, textTransform: 'uppercase', color: 'var(--doc-muted)' }}>
                {titleCaseActivity(state?.ObjectState)}
              </Typography>
              <Box sx={{ mt: 2, borderBottom: '1px solid var(--doc-text)' }} />
            </Box>
          ))}
        </Box>
      )}

      {brandingDetails?.stampUrl && showStamp && (
        <Box
          component="img"
          src={brandingDetails.stampUrl}
          alt="Authorized Stamp"
          sx={{ width: 130, height: 130, objectFit: 'contain', opacity: 0.85, alignSelf: 'center' }}
        />
      )}

      {brandingDetails?.footerImageUrl && (
        <Box
          component="img"
          src={brandingDetails.footerImageUrl}
          alt="Footer Banner"
          sx={{ width: '100%', height: 24, maxHeight: 24, objectFit: 'cover', mt: 1 }}
        />
      )}
    </Box>
  )
})

export default CompactDensityFooter
