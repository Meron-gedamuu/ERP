import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function updateItem(itemData:FormData){
const code = itemData.get('code')
try {
    return await axios.put(`${BASE_URL}article/${code}`,itemData,{headers:{"Content-Type":'multipart/form-data'}})
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default updateItem