import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getObjectStateDefinition(type: string) {
    try {
        const { data } = await axios.get(
            `${BASE_URL}objectStateDefinition?type=${type}`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getObjectStateDefinition
