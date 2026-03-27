import axios from 'axios'
import BASE_URL from '../apiConfig'
async function voidProduct(voidData: any) {
    try {
        return await axios.put(`${BASE_URL}voucher/rms/void`, voidData)
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default voidProduct