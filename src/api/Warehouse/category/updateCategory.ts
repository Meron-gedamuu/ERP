import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function updateCategory(categoryData:any){
const {code,...others} = categoryData
try {
    return await axios.put(`${BASE_URL}organization/preference/${code}`,others)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default updateCategory