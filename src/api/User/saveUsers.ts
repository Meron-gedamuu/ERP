import axios from '../axios'
import BASE_URL from '../apiConfig'
async function saveUser(userData:any){
try {
    return await axios.post(`${BASE_URL}user`,userData)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default saveUser