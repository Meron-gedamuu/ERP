import axios from '../axios'
import BASE_URL from '../apiConfig'
async function updatePassword(data:any){
try {
    return await axios.post(`${BASE_URL}user/changePassword`,data)
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default updatePassword