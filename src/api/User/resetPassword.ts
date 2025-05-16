import axios from '../axios'
import BASE_URL from '../apiConfig'
async function resetPassword(userId:string){
try {
    return await axios.post(`${BASE_URL}user/resetPassword`,{userId})
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default resetPassword