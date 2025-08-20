import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getDevicesByType(type:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}user/rms/device?preference=${type}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getDevicesByType