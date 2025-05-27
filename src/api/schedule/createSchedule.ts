import axios from '../axios'
import BASE_URL from '../apiConfig'
interface ScheduleData {
    machineId:number,
    lineitemId:string,
    quantity:number,
    startTime:string,
    endTime:string,
    scheduledBy:string,
    formulation:string,
}
async function createSchedule(inputData:ScheduleData[]){
const url = `${BASE_URL}schedule`
try {
    const {data} = await axios.post(
        url,
        {inputData},
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default createSchedule