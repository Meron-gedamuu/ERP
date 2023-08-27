import axios from 'axios'
import BASE_URL from './apiConfig'
const loggedinUser = localStorage.getItem('code')
async function getVoucherInfo({voucherDef}:{voucherDef:string}){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher?voucherDef=${voucherDef}&organizationUnit=OUD000000049&userId=${loggedinUser}`
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getVoucherInfo