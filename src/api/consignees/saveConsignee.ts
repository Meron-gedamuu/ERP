import axios from '../axios'
import BASE_URL from '../apiConfig'
async function saveConsignee(consigneeData:any){
try {
    return await axios.post(`${BASE_URL}organization`,consigneeData)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default saveConsignee