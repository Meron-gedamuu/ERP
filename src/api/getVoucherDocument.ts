import axios from 'axios'
import BASE_URL from './apiConfig'
async function getVoucherDocument(dateCriteria:any){
const {start,end} = dateCriteria
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/documentBrowser?end=${end}&voucherDef=106&start=${start}&tax=1&placeholder=null`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getVoucherDocument