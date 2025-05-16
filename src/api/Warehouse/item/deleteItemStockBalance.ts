import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function deleteStockBalance(balanceCode:string){
try {
    return await axios.delete(`${BASE_URL}article/stockBalance/${balanceCode}`)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default deleteStockBalance