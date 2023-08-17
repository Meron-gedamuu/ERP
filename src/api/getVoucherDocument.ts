import axios from 'axios'
import BASE_URL from './apiConfig'
async function getVoucherDocument(dateCriteria:any,voucherDef:string){
const {start,end} = dateCriteria
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/documentBrowser?end=${end}&voucherDef=${voucherDef}&start=${start}&tax=1&placeholder=null`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getVoucherDocument