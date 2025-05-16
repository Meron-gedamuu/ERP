import axios from '../axios'
import BASE_URL from '../apiConfig'
async function updatePeriod(periodData:any){
const {code} = periodData
try {
    const {data} = await axios.put(
        `${BASE_URL}organization/period/${code}`,
        periodData,
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default updatePeriod