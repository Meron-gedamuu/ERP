import axios from '../axios'
import BASE_URL from '../apiConfig'
async function saveDocument(vData:any){
try {
    return await axios.post(`${BASE_URL}voucher`,vData)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default saveDocument