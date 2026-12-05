import { useQuery } from '@tanstack/react-query'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import getDocumentStates from '../../../../../api/document/getDocumentStateList'
import getBrandingDetails from '../../../../../api/settings/branding/getBrandingDetails'
import { getDocumentPalette } from '../../documentBrandColors'

dayjs.extend(utc)

export function titleCaseActivity(value?: string) {
  if (!value) return 'Prepared'
  return String(value).toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())
}

export function formatActivityStamp(stamp?: string) {
  if (!stamp) return ''
  return dayjs.utc(stamp).format('ddd, DD MMM YYYY HH:mm')
}

export function removeDuplicates(activityHistory: any[]) {
  const uniqueCodes: Record<string, boolean> = {}
  const result: any[] = []
  activityHistory?.forEach((obj) => {
    if (!uniqueCodes[obj.activitiyDefinition]) {
      result.push(obj)
      uniqueCodes[obj.activitiyDefinition] = true
    }
  })
  return result
}

export function useFooterData(activity_data: any[], documentDef: string) {
  const userLoggedIn = typeof localStorage !== 'undefined' ? localStorage.getItem('code') : null

  const { data: documentStates } = useQuery({
    queryKey: ['document_states', documentDef],
    queryFn: () => getDocumentStates(String(documentDef)),
    enabled: Boolean(documentDef),
  })

  const { data: brandingDetails } = useQuery({
    queryKey: ['get_branding_detail'],
    queryFn: () => getBrandingDetails(),
    staleTime: Infinity,
    enabled: Boolean(userLoggedIn),
  })

  const palette = getDocumentPalette(brandingDetails)

  const printedActivities = removeDuplicates(activity_data?.filter((ah: any) => ah.isPrint) || [])
  const activityDefs = Array.from(new Set(activity_data?.map((history: any) => history?.activitiyDefinition)))
  const manualStates = documentStates?.filter((state: any) => !activityDefs?.includes(state.code) && state?.isManual) || []

  return {
    brandingDetails,
    palette,
    printedActivities,
    manualStates,
  }
}
