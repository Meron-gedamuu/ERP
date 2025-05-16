import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getTodaysAdvancePayments(date:string,branch:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/OrderTodaysAdvance?issueDate=${date}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getTodaysAdvancePayments