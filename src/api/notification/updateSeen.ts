import axios from '../axios'
import BASE_URL from '../apiConfig'
import type { QueryClient } from '@tanstack/react-query'

interface IArgs {
    user: string,
    notification: string | string[],
}

async function updateSeen(args: IArgs) {
    const { user, notification } = args
    try {
        const { data } = await axios.put(
            `${BASE_URL}notification`,
            {
                user,
                notification,
            }
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response?.data?.message || 'Failed to update notification')
    }
}

const inFlightNotificationCodes = new Set<string>()

export async function markDocumentNotificationsAsSeen(
    queryClient: QueryClient,
    documentCode?: string | null,
) {
    const normalizedDoc = String(documentCode ?? '').trim()
    const userCode = localStorage.getItem('code') || ''
    if (!normalizedDoc || !userCode) return

    const unreadNotifications = queryClient.getQueryData<any[]>(['get_notifications'])
    if (!Array.isArray(unreadNotifications) || unreadNotifications.length === 0) return

    const matchedCodes = unreadNotifications
        .filter((n: any) => {
            if (!n?.code || inFlightNotificationCodes.has(String(n.code))) return false
            const docRef = String(n?.document ?? '').trim()
            if (docRef === normalizedDoc) return true
            const content = String(n?.contentEn ?? '')
            return content.includes(`[Doc: ${normalizedDoc}]`)
        })
        .map((n: any) => String(n.code))

    if (matchedCodes.length === 0) return

    matchedCodes.forEach((code) => inFlightNotificationCodes.add(code))
    try {
        await updateSeen({
            user: userCode,
            notification: matchedCodes,
        })
        const matchedSet = new Set(matchedCodes)
        queryClient.setQueryData(['get_notifications'], (prev: any) => {
            if (!Array.isArray(prev)) return prev
            return prev.filter((n: any) => !matchedSet.has(String(n?.code)))
        })
        queryClient.invalidateQueries({ queryKey: ['get_seen_notifications'] })
    } catch (error) {
        console.error('Failed to mark document notifications as seen:', error)
    } finally {
        matchedCodes.forEach((code) => inFlightNotificationCodes.delete(code))
    }
}

export default updateSeen