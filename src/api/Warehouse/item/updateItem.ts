import axios from 'axios'
import BASE_URL from '../../apiConfig'
async function updateItem(itemData:any){
const {code,...others} = itemData
try {
    return await axios.put(`${BASE_URL}article/${code}`,others)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default updateItem