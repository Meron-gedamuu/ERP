import axios from '../axios'
import BASE_URL from '../../apiConfig'
async function addStockLevel(data:any){
try {
    return await axios.post(`${BASE_URL}article/stocklevel`,data)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default addStockLevel