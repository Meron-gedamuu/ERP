import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function saveCategory(categoryData:any){
try {
    return await axios.post(`${BASE_URL}organization/preference`,categoryData)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default saveCategory