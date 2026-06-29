import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getLookups(type: string, component: string, value?: string) {
    try {
        const { data } = await axios.get(
            `${BASE_URL}organization/lookup?type=${type}&component=${component}&isActive=1${value ? `&value=${value}` : ''}`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getLookups
