import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function saveStore(storeData:any){
try {
    return await axios.post(`${BASE_URL}organization/unitdef`,storeData)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default saveStore