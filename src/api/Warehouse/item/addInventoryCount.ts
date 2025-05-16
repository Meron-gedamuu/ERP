import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function addInventoryCount(countData:any){
try {
    return await axios.post(`${BASE_URL}article/inventoryCount`,countData)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default addInventoryCount