import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface queryData {
 startDate:string,
 apiPath:'createdAtDateInfo'|'advanceAtDate'|'willDeliverAtDate'|'deliveredAtDate',
 branch:string,

}
async function getOrderDetailByState(query:queryData){
const {apiPath,startDate,branch} = query
const url = `${BASE_URL}voucher/order/${apiPath}?issueDate=${startDate}&branch=${branch}`
try {
    const {data} = await axios.get(
        url
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getOrderDetailByState