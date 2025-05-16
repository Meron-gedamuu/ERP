import axios from '../../axios'
import BASE_URL from '../../apiConfig'
type queryData = {
    voucherDefinition:string,
    startDateTime:string,
    endDateTime:string,   
    articleCode:string,
}
async function getArticleInDocumentReport(input:queryData){
const {voucherDefinition,startDateTime,endDateTime,articleCode} = input
const url = `${BASE_URL}voucher/report/articleInVoucher/?voucherDefinition=${voucherDefinition}&startDateTime=${startDateTime}&endDateTime=${endDateTime}&articleCode=${articleCode}`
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
export default getArticleInDocumentReport