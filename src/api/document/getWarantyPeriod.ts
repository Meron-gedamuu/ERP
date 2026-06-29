import axios from '../axios'
import BASE_URL from '../apiConfig'
async function checkWarantyPeriod(serialNumber: string) {
    try {
        const { data } = await axios.get(
            `${BASE_URL}article/report/serialWarranty?serial=${serialNumber}`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default checkWarantyPeriod