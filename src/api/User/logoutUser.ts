import axios from "axios"
import BASE_URL from "../apiConfig"
async function logout(){
    try {
        return await axios.post(`${BASE_URL}user/logout`)
    } catch (error:any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
    }
    export default logout