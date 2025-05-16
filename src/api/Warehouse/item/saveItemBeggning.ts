import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function saveItemBeggning(beggningData:any){
try {
    return await axios.post(`${BASE_URL}article/beginning`,beggningData)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default saveItemBeggning