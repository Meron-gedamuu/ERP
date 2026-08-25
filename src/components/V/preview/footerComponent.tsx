import { Box, Divider, Grid, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { forwardRef } from "react";
import getDocumentStates from "../../../api/document/getDocumentStateList";
import getBrandingDetails from "../../../api/settings/branding/getBrandingDetails";
import { documentPaletteCssVars, getDocumentPalette } from "./documentBrandColors";
interface IFooterProps {
  activity_data: any[];
  documentDef: string;
}
function removeDuplicates(activityHistory: any[]) {
  const uniqueCodes: any = {};
  const result: any = [];
  activityHistory?.forEach(obj => {
    if (!uniqueCodes[obj.activitiyDefinition]) {
      result.push(obj);
      uniqueCodes[obj.activitiyDefinition] = true;
    }
  });
  return result;
}
const PreviewFooterComponent = forwardRef((props: IFooterProps, ref) => {
  const { activity_data, documentDef } = props
  const userLoggedIn = localStorage.getItem('code')
  const dontShow4loopInfo = (typeof window !== 'undefined') && [
    '72.62.21.78', '153.92.209.128','app.endurancealuminum.cloud',
    'endurance.technotrendset.net',
    "app.decentgroups.com",
    "nabusinessventures.com",
    "endurance.4loop.tech",
    "imperial.4loop.tech",
    'app.nabusinessventures.com',
  ].includes(window.location.hostname);
  const { data: documetnSates } = useQuery({
    queryKey: ['document_states', documentDef],
    queryFn: () => getDocumentStates(String(documentDef)),
    enabled: Boolean(documentDef)
  })
  const { data: brandingDetails } = useQuery({
    queryKey: ['get_branding_detail'],
    queryFn: () => getBrandingDetails(),
    staleTime: Infinity,
    enabled: Boolean(userLoggedIn)
  })
  const palette = getDocumentPalette(brandingDetails)

  const getIsManualStates = () => {
    const activityDefs = Array.from(new Set(activity_data?.map((history: any) => history?.activitiyDefinition)))
    return {
      manualStates: documetnSates?.filter((state: any) => !activityDefs?.includes(state.code) && state?.isManual),
      manualStatesHistoryIncluded: documetnSates?.filter((state: any) => state?.isManual)
    }
  }

  return (
    <Box
      sx={{
        ...documentPaletteCssVars(palette),
        mt: 'auto',
        px: 2.5,
        pt: 2.5,
        pb: 1.5,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--doc-ivory)',
        borderLeft: '8px solid var(--doc-primary)',
        borderTop: '1px dashed var(--doc-primary)',
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      }}
      ref={ref}
    >
      <Box sx={{ display: 'flex', gap: 4, mb: 2, mt: 1.5 }}>
        <Grid
          container
          spacing={2}
        >
          {
            removeDuplicates(activity_data?.filter((ah: any) => ah.isPrint))?.map((history: any) => (
              <Grid
                item
                xs={12}
                sm={6}
                md={4}
                key={history?.code}
              >
                <Box key={history?.id} sx={{ display: 'flex', flexDirection: 'column', gap: 0.6 }}>
                  <Typography
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: 1.4,
                      textTransform: 'uppercase',
                      color: 'var(--doc-primary)',
                    }}
                  >
                    {
                      `${history?.ActivitiyDefinition_Desc}`
                    }
                  </Typography>
                  <Box
                    sx={{
                      borderBottom: '1px solid var(--doc-primary)',
                      minHeight: 28,
                      display: 'flex',
                      alignItems: 'flex-end',
                      pb: 0.4,
                    }}
                  >
                    <Typography variant='body2' sx={{ color: 'var(--doc-text)', fontWeight: 600 }}>
                      {history?.user_name}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            ))
          }
          {
            getIsManualStates()?.manualStates?.map((state: any) => (
              <Grid
                item
                xs={12}
                sm={6}
                md={4}
                key={state?.code}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.6,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: 1.4,
                      textTransform: 'uppercase',
                      color: 'var(--doc-primary)',
                    }}
                  >
                    {
                      state?.ObjectState
                    }
                  </Typography>
                  <Box
                    sx={{
                      borderBottom: '1px solid var(--doc-primary)',
                      minHeight: 28,
                    }}
                  />
                </Box>
              </Grid>
            ))
          }
        </Grid>
      </Box>
      {
        !dontShow4loopInfo && false && (
          <>
            <Divider
              sx={{
                marginBottom: "20px",
                "&::before, &::after": {
                  border: "solid #0A2A49",
                  borderWidth: 'thin'
                },
              }}
            />
            <Typography variant='body2' textAlign={'right'}>
              powered by <span style={{ fontWeight: 'bold' }}>4loop</span> : <a href="https://www.4loopes.com/" target="_blank" rel="noopener noreferrer">https://www.4loopes.com/</a>
            </Typography>
          </>
        )
      }
      {brandingDetails?.stampUrl && (
        <Box
          component="img"
          src={brandingDetails.stampUrl}
          alt="Authorized Stamp"
          sx={{
            width: 200,
            height: 200,
            objectFit: 'contain',
            transform: 'rotate(-10deg)',
            opacity: 0.85,
            pointerEvents: 'none',
            alignSelf: 'center'
          }}
        />
      )}
      {brandingDetails?.footerImageUrl && (
        <Box
          component="img"
          src={brandingDetails.footerImageUrl}
          alt="Footer Banner"
          sx={{
            width: '100%',
            height: 'auto',
            maxHeight: 80,
            objectFit: 'cover',
            mt: 4
          }}
        />
      )}
    </Box>
  )
})
export default PreviewFooterComponent