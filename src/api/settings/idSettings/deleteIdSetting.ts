import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function deleteIdSetting(code: string) {
    try {
        return await axios.delete(`${BASE_URL}id/delete_iddef/${code}?forceDelete=true`)
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default deleteIdSetting