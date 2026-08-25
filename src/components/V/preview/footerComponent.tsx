import { Box, Divider, Grid, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { forwardRef } from "react";
import getDocumentStates from "../../../api/document/getDocumentStateList";
import getBrandingDetails from "../../../api/settings/branding/getBrandingDetails";
interface IFooterProps {
  activity_data: any[];
  documentDef: string;
  totalItems?: number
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
  const { activity_data, documentDef, totalItems } = props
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
        m: 1,
        mt: 0,
        px: 1.5,
        pb: 1.5,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#fbf6ee',
        borderLeft: '8px solid #c45c26',
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      }}
      ref={ref}
    >
      {
        totalItems && totalItems > 0 ? (
          <Typography
            sx={{
              textAlign: 'right',
              fontSize: 12,
              color: '#8c3a14',
              fontWeight: 700,
              letterSpacing: 0.6,
            }}
          >
            {
              `Total items  ${totalItems}`
            }
          </Typography>
        ) : null
      }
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
                      color: '#c45c26',
                    }}
                  >
                    {
                      `${history?.ActivitiyDefinition_Desc}`
                    }
                  </Typography>
                  <Box
                    sx={{
                      borderBottom: '1px solid #c45c26',
                      minHeight: 28,
                      display: 'flex',
                      alignItems: 'flex-end',
                      pb: 0.4,
                    }}
                  >
                    <Typography variant='body2' sx={{ color: '#1c1410', fontWeight: 600 }}>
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
                      color: '#c45c26',
                    }}
                  >
                    {
                      state?.ObjectState
                    }
                  </Typography>
                  <Box
                    sx={{
                      borderBottom: '1px solid #c45c26',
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