import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function saveItemStockBalance(stockBalanceData:any){
try {
    return await axios.post(`${BASE_URL}article/stockbalance`,stockBalanceData)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default saveItemStockBalance