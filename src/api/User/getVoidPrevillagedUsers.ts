import axios from 'axios'
import BASE_URL from '../apiConfig'
async function getVoidPrevilagedUsers() {
    try {
        const { data } = await axios.get(
            `${BASE_URL}user/rms/voidprivilage`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getVoidPrevilagedUsers