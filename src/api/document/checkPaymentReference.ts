import axios from '../axios'
import BASE_URL from '../apiConfig'
async function checkPaymentReference(depositRef: string) {
    try {
        const { data } = await axios.get(
            `${BASE_URL}payment/reference?depositRef=${depositRef}`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default checkPaymentReference