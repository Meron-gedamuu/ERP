import axios from '../../axios'
import BASE_URL from '../../apiConfig'
type Args = {
    date:string,
    consignee?:string,
    type:'payable'|'receivable'
}
async function getARPDetailReport(args:Args){
    const {date,type,consignee} = args
    let url = `${BASE_URL}voucher/report/journal/detail?type=${type}`
    if(consignee){
        url = `${url}&consignee=${consignee}`
    }
    if(date) {
        url = `${url}&date=${date}`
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
export default getARPDetailReport