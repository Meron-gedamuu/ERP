import axios from '../axios'
import BASE_URL from '../apiConfig'
interface IVerifyPaymentData {
    paymentType:string
    reference:string
}
async function verifyPaymentAmount(verifyPaymentData:IVerifyPaymentData){
try {
    return await axios.post(`${BASE_URL}verify_payment`,verifyPaymentData)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default verifyPaymentAmount