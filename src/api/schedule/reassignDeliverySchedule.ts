import axios from '../axios'
import BASE_URL from '../apiConfig'

export interface ReassignAssignmentItem {
    newScheduleId: string | number
    quantity: number
}

export interface ReassignDeliveryScheduleInput {
    deliveryVoucherCode: string
    assignments: ReassignAssignmentItem[]
    user: string,
    reason: string
}

async function reassignDeliverySchedule(input: ReassignDeliveryScheduleInput) {
    const { deliveryVoucherCode, assignments, user, reason } = input
    const url = `${BASE_URL}schedule/plant/prdbill/reassign/${encodeURIComponent(deliveryVoucherCode)}`
    try {
        const { data } = await axios.put(url, { assignments, user, reason })
        return data
    } catch (error: any) {
        throw new Error(error?.response?.data?.message || error?.message || 'Failed to reassign delivery schedule')
    }
}

export default reassignDeliverySchedule
