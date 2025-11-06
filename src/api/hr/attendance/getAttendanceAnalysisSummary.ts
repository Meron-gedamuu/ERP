import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface IAttendanceSummaryFilters {
    startDate?:string;
    endDate?:string;
    employee?:string;
    department?:string;
}
async function getAttendanceAnalysisSummary(filters:IAttendanceSummaryFilters){
const {startDate,endDate,employee,department} = filters
const params = []
if(startDate && endDate){
    params.length > 0 ? params.push(`&startDate=${startDate}&endDate=${endDate}`) : params.push(`?startDate=${startDate}&endDate=${endDate}`)
}
if(employee){
    params.length > 0 ? params.push(`&personCode=${employee}`) : params.push(`?personCode=${employee}`)
}
if(department){
    params.length > 0 ? params.push(`&department=${department}`) : params.push(`?department=${department}`)
}
try {
    const {data} = await axios.get(
        `${BASE_URL}hr/attendance/analysis_summery${params.join('')}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getAttendanceAnalysisSummary

