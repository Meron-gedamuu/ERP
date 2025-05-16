import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function deleteCost(costCode:string){
try {
    return await axios.delete(`${BASE_URL}article/beginning/${costCode}`)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default deleteCost