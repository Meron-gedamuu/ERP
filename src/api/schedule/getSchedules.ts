import axios from '../axios'
import BASE_URL from '../apiConfig'
interface Filters {
    article?: string,
    scheduledBy?: string,
    customer?: string,
    machineId?: number,
    status?: string,
    startTime?: string,
    endTime?: string,
    approved?: boolean
}
async function getSchedules(input: Filters) {
    const { article, scheduledBy, customer, machineId, status, startTime, endTime, approved } = input
    let url = `${BASE_URL}schedule?`
    if (article) {
        url = `${url}&article=${article}`
    }
    if (scheduledBy) {
        url = `${url}&scheduledBy=${scheduledBy}`
    }
    if (customer) {
        url = `${url}&customer=${customer}`
    }
    if (machineId) {
        url = `${url}&machineId=${machineId}`
    }
    if (status) {
        url = `${url}&status=${status}`
    }
    if (startTime) {
        url = `${url}&startTime=${startTime}`
    }
    if (endTime) {
        url = `${url}&endTime=${endTime}`
    }
    if (approved) {
        url = `${url}&approved=${approved}`
    }
    try {
        const { data } = await axios.get(
            url
        )
        return data
    } catch (error: any) {
        throw new Error(error?.response.data.message)
    }
}
export default getSchedules