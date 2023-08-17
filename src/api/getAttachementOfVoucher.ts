import axios from 'axios'
import BASE_URL from './apiConfig'
async function getAttachmentOfVoucher(voucherCode:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}article/voucher/attachment/${voucherCode}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getAttachmentOfVoucher
