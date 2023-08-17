import axios from 'axios'
import BASE_URL from './apiConfig'
async function getVoucherInfo({voucherDef}:{voucherDef:string}){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher?voucherDef=${voucherDef}&organizationUnit=OUD000000049`
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getVoucherInfo