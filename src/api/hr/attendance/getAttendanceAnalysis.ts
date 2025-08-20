import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface IAttendanceLogFilters {
    personCode?:string;
    deviceCode?:string;
    startDate?:string;
    endDate?:string;
}
async function getAttendaceAnalysis(filters:IAttendanceLogFilters){
const {personCode,deviceCode,startDate,endDate} = filters
const params = []
if(personCode){
    params.length > 0 ? params.push(`&personCode=${personCode}`) : params.push(`?personCode=${personCode}`)
}
if(deviceCode){
    params.length > 0 ? params.push(`&deviceCode=${deviceCode}`) : params.push(`?deviceCode=${deviceCode}`)
}
if(startDate && !endDate){
params.length > 0 ? params.push(`&startDate=${startDate}&endDate=${startDate}`) : params.push(`?startDate=${startDate}&endDate=${startDate}`)
}
if(startDate && endDate){
    params.length > 0 ? params.push(`&startDate=${startDate}&endDate=${endDate}`) : params.push(`?startDate=${startDate}&endDate=${endDate}`)
}
try {
    const {data} = await axios.get(
        `${BASE_URL}hr/attendance/analysis${params.join('')}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getAttendaceAnalysis