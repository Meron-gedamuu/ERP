import axios from 'axios'
import BASE_URL from '../../apiConfig'
async function saveBasicItemInfo(itemData:any){
try {
    return await axios.post(`${BASE_URL}article`,itemData)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default saveBasicItemInfo