import axios from '../axios'
import BASE_URL from '../apiConfig'
interface IUserData {
    username: string,
    password: string,
    role: string,
    person: string,
}
async function createUser(userData: IUserData) {
    try {
        const { data } = await axios.post(
            `${BASE_URL}user/createUser`, userData
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default createUser