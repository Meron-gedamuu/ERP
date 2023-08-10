import axios from 'axios'
import BASE_URL from './apiConfig'
async function saveBasicItemInfo(itemData:any){
try {
    return await axios.post(`${BASE_URL}article`,itemData)
} catch (error) {
    console.log(error)
}
}
export default saveBasicItemInfo