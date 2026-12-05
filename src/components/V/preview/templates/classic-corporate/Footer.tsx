import { forwardRef } from 'react'
import { Box, Typography } from '@mui/material'
import { documentPaletteCssVars } from '../../documentBrandColors'
import type { IFooterProps } from '../shared/types'
import { formatActivityStamp, titleCaseActivity, useFooterData } from '../shared/footerHelpers'

const ClassicCorporateFooter = forwardRef((props: IFooterProps, ref) => {
  const { activity_data, documentDef, showStamp } = props
  const { brandingDetails, palette, printedActivities, manualStates } = useFooterData(activity_data, documentDef)

  return (
    <Box
      ref={ref}
      sx={{
        ...documentPaletteCssVars(palette),
        mt: 'auto',
        px: { xs: 1.5, sm: 2.5 },
        pt: 2,
        pb: 2,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--doc-paper)',
        border: '3px double var(--doc-primary)',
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
                p: 1,
                border: '1px solid var(--doc-primary)',
                backgroundColor: 'var(--doc-table-header)',
              }}
            >
              <Typography sx={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--doc-primary-dark)' }}>
                {titleCaseActivity(history?.ActivitiyDefinition_Desc)}
              </Typography>
              <Typography sx={{ fontSize: 11.5, color: 'var(--doc-text)', mt: 0.25 }}>
                {`${history?.user_name || ''} · ${formatActivityStamp(history?.startTimStamp)}`}
              </Typography>
              <Box sx={{ mt: 2, borderBottom: '1px solid var(--doc-primary)' }} />
            </Box>
          ))}
          {manualStates.map((state: any) => (
            <Box
              key={state?.code}
              sx={{
                p: 1,
                border: '1px solid var(--doc-primary)',
                backgroundColor: 'var(--doc-table-header)',
              }}
            >
              <Typography sx={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--doc-primary-dark)' }}>
                {titleCaseActivity(state?.ObjectState)}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mt: 1.5, alignItems: 'flex-end' }}>
                <Typography sx={{ fontSize: 11, color: 'var(--doc-muted)' }}>By:</Typography>
                <Box sx={{ flex: 1, borderBottom: '1px solid var(--doc-primary)', height: 12 }} />
                <Typography sx={{ fontSize: 11, color: 'var(--doc-muted)' }}>Date:</Typography>
                <Box sx={{ width: 70, borderBottom: '1px solid var(--doc-primary)', height: 12 }} />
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
          sx={{ width: 180, height: 180, objectFit: 'contain', opacity: 0.85, alignSelf: 'center' }}
        />
      )}

      {brandingDetails?.footerImageUrl && (
        <Box
          component="img"
          src={brandingDetails.footerImageUrl}
          alt="Footer Banner"
          sx={{ width: '100%', height: 32, maxHeight: 32, objectFit: 'cover', mt: 1.5 }}
        />
      )}
    </Box>
  )
})

export default ClassicCorporateFooter
