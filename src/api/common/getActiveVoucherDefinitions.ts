import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getActiveVoucherDefinitions() {
    let url = `${BASE_URL}voucherDefinition`
    try {
        const { data } = await axios.get(url)
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getActiveVoucherDefinitions