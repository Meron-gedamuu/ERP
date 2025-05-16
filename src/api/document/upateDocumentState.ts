import axios from '../axios'
import BASE_URL from '../apiConfig'
async function updateDocumentState(stateData:any){
try {
    return await axios.put(`${BASE_URL}voucher/issue`,stateData)
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default updateDocumentState