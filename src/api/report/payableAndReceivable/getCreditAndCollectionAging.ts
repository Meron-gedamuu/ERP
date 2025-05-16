import axios from '../../axios'
import BASE_URL from '../../apiConfig'
type Args = {
    date:string,
    consignee?:string,
}
async function getcreditAndCollectionAgingReport(args:Args){
    const {date,consignee} = args
    let url = `${BASE_URL}voucher/report/journal/receivable?date=${date}`
    if(consignee){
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
export default getcreditAndCollectionAgingReport