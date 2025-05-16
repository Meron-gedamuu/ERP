import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getToDaysDelivery(date?:string,branch?:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/OrderWillDeliverTodays?maturityDate=${date}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getToDaysDelivery