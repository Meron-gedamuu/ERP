import axios from '../axios'
import BASE_URL from '../apiConfig'
async function updateDocument(documentData: any) {
    try {
        return await axios.put(`${BASE_URL}voucher/${encodeURIComponent(documentData?.voucher_data?.code)}`, documentData)
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default updateDocument