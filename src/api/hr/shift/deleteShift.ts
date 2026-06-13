import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function deleteShift(code: string) {
    try {
        return await axios.delete(
            `${BASE_URL}organization/shift/${code}`,
        )
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default deleteShift