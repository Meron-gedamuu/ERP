import axios from 'axios'
import BASE_URL from '../apiConfig'
axios.defaults.withCredentials = true
async function loginUser(loginInfo:any){
try {
    return await axios.post(`${BASE_URL}user/login`,loginInfo,{withCredentials:true})
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default loginUser