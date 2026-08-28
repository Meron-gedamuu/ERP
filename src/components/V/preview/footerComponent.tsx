import { Box, Divider, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { forwardRef } from "react";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import getDocumentStates from "../../../api/document/getDocumentStateList";
import getBrandingDetails from "../../../api/settings/branding/getBrandingDetails";
import { documentPaletteCssVars, getDocumentPalette } from "./documentBrandColors";
dayjs.extend(utc)

function titleCaseActivity(value?: string) {
  if (!value) return 'Prepared'
  return String(value).toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())
}

function formatActivityStamp(stamp?: string) {
  if (!stamp) return ''
  return dayjs.utc(stamp).format('ddd, DD MMM YYYY HH:mm')
}
interface IFooterProps {
  activity_data: any[];
  documentDef: string;
  showStamp?: boolean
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
  const { activity_data, documentDef, showStamp } = props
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
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, mb: 2, mt: 1.5 }}>
          {
            removeDuplicates(activity_data?.filter((ah: any) => ah.isPrint))?.map((history: any) => (
                <Box
                  key={history?.code || history?.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: 1,
                    width: '100%',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 12,
                      color: 'var(--doc-text)',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {`${titleCaseActivity(history?.ActivitiyDefinition_Desc)} by ${history?.user_name || ''} on ${formatActivityStamp(history?.startTimStamp)} and`}
                  </Typography>
                  <Box
                    sx={{
                      flex: 1,
                      minWidth: 88,
                      borderBottom: '1px solid var(--doc-primary)',
                      height: 14,
                    }}
                  />
                </Box>
            ))
          }
          {
            getIsManualStates()?.manualStates?.map((state: any) => (
                <Box
                  key={state?.code}
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: 1,
                    width: '100%',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 12,
                      color: 'var(--doc-text)',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {`${titleCaseActivity(state?.ObjectState)} by`}
                  </Typography>
                  <Box sx={{ width: 88, borderBottom: '1px solid var(--doc-primary)', height: 14 }} />
                  <Typography sx={{ fontSize: 12, color: 'var(--doc-text)', fontWeight: 600 }}>on</Typography>
                  <Box sx={{ width: 120, borderBottom: '1px solid var(--doc-primary)', height: 14 }} />
                  <Typography sx={{ fontSize: 12, color: 'var(--doc-text)', fontWeight: 600 }}>and</Typography>
                  <Box sx={{ flex: 1, minWidth: 88, borderBottom: '1px solid var(--doc-primary)', height: 14 }} />
                </Box>
            ))
          }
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
      {brandingDetails?.stampUrl && showStamp && (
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