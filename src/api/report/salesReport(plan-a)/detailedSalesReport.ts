import axios from '../../axios'
import BASE_URL from '../../apiConfig'
type Args = {
    startDate?:string,
    endDate?:string
    consignee?:string,
}
async function detailedSalesReport(args:Args){
    const {startDate,endDate,consignee} = args
    let url = `${BASE_URL}voucher/report/salesByConsigneeDetail?`
    if(startDate && !endDate) {
        url = `${url}startDate=${startDate}&endDate=${startDate}`
    }
    if(startDate && endDate){
        url = `${url}startDate=${startDate}&endDate=${endDate}`
    }
    if(consignee) {
        url = `${url}&consignee=${consignee}`
    }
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
export default detailedSalesReport