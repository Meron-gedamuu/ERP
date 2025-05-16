import axios from '../axios'
import BASE_URL from '../apiConfig'
async function savePeriod(periodData:any){
try {
    const {data} = await axios.post(
        `${BASE_URL}organization/period`,
        periodData,
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default savePeriod