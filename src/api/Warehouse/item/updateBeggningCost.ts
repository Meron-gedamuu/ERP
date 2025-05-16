import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function updateBeggningCost(data:any){
const {code,...others} = data
try {
    return await axios.put(`${BASE_URL}article/beginning/${code}`,others)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default updateBeggningCost