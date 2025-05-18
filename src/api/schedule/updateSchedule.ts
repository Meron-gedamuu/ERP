import axios from '../axios'
import BASE_URL from '../apiConfig'
interface ScheduleData {
    machineId:number,
    quantity:number,
    startTime:string,
    endTime:string,
    scheduledBy:string,
    code:string,
    formulation:string,
}
async function updateSchedule(inputData:ScheduleData){
const url = `${BASE_URL}schedule`
try {
    const {data} = await axios.put(
        url,
        inputData,
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default updateSchedule