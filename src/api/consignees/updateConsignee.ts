import axios from '../axios'
import BASE_URL from '../apiConfig'
async function updateConsignee(consigneeData:any){
const {code,...others} = consigneeData
try {
    return await axios.put(`${BASE_URL}organization/${code}`,others)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default updateConsignee