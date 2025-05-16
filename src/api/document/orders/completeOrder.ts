import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function completeOrder(orderInfo:any){
try {
    return await axios.put(`${BASE_URL}voucher/order`,orderInfo)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default completeOrder