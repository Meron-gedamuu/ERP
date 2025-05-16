import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getUserDetail({userCode}:{userCode:string}){
try {
    const {data} = await axios.get(
        `${BASE_URL}user/detail/${userCode}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getUserDetail