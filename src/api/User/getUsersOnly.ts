import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getUsersOnly() {
    try {
        const { data } = await axios.get(
            `${BASE_URL}user/usersOnly`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getUsersOnly