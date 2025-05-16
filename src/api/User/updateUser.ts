import axios from '../axios'
import BASE_URL from '../apiConfig'
async function updateUser(userData:any){
const {empCode} = userData
try {
    return await axios.put(`${BASE_URL}user/${empCode}`,userData)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default updateUser