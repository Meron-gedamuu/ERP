import axios from 'axios'
import BASE_URL from './apiConfig'
async function getConsigneesByType(type:number){
try {
    const {data} = await axios.get(
        `${BASE_URL}organization/?type=${type}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getConsigneesByType