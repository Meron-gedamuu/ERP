import BASE_URL from "../apiConfig"
import axios from "../axios"

async function importSalesPlanA(salesData: FormData) {
    try {
        return await axios.post(`${BASE_URL}voucher/sales/peachtree`, salesData, { headers: { "Content-Type": 'multipart/form-data' } })
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default importSalesPlanA   