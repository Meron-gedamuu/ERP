import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function addItemImage(imageData:any){
try {
    return await axios.put(`${BASE_URL}article/upload`,imageData)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default addItemImage