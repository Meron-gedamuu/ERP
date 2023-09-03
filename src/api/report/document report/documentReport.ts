import axios from 'axios'
import BASE_URL from '../../apiConfig'
interface queryDataType {
path:string,
voucherDefinition:string;
}
async function getDocumentReports(queryData:queryDataType){
const {voucherDefinition,path} = queryData
let url = `${BASE_URL}voucher/report/${path}/?voucherDefinition=${voucherDefinition}`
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
export default getDocumentReports