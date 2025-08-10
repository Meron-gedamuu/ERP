import axios from '../axios'
import BASE_URL from '../apiConfig'
interface IDeviceFilters {
    branch:string,
    preference:string
}
async function getDeviceList(filters:IDeviceFilters){
const {branch,preference} = filters
try {
    const {data} = await axios.get(
        `${BASE_URL}article/device?branch=${branch}&preference=${preference}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getDeviceList