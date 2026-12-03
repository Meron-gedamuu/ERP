import axios from '../axios'
import BASE_URL from '../apiConfig'

/**
 * Triggers a rent/utility overdue notification for a consignee.
 */
async function triggerTenantRentUtilityNotification(consigneeCode: string) {
    const url = `${BASE_URL}notification/trigger-tenant-rent-utility/${encodeURIComponent(consigneeCode)}`
    try {
        const { data } = await axios.get(url)
        return data
    } catch (error: any) {
        console.error('[triggerTenantRentUtilityNotification] Error:', error)
        throw new Error(error?.response?.data?.message || error?.message || 'Failed to send notification')
    }
}

export default triggerTenantRentUtilityNotification
