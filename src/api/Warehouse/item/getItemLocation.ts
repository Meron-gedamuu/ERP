import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getItemLocation(itemCode: string) {
    try {
        const { data } = await axios.get(
            `${BASE_URL}article/location?reference=${itemCode}`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getItemLocation