import axios from 'axios'
import BASE_URL from '../apiConfig'
async function loginUser(loginInfo:any){
try {
    return await axios.post(`${BASE_URL}user/login`,loginInfo)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default loginUser