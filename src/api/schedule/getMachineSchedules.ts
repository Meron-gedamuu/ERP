import axios from '../axios'
import BASE_URL from '../apiConfig'
interface Filters {
    productCode?: string,
    // scheduledBy?:string,
    customer?: string,
    // machineId?:number,
    // status?:string,
    startDate?: string,
    endDate?: string,
}
async function getPlantSchedules(input: Filters) {
    const { endDate, customer, productCode, startDate } = input
    let url = `${BASE_URL}schedule/plantSchedule?`
    if (productCode) {
        url = `${url}&productCode=${productCode}`
    }
    // if(scheduledBy){
    //  url = `${url}&scheduledBy=${scheduledBy}`
    // }
    if (customer) {
        url = `${url}&customer=${customer}`
    }
    // if(machineId){
    //  url = `${url}&machineId=${machineId}`
    // }
    // if(status){
    //  url = `${url}&status=${status}`
    // }
    if (startDate) {
        url = `${url}&startDate=${startDate}`
    }
    if (endDate) {
        url = `${url}&endDate=${endDate}`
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
export default getPlantSchedules