import axios from 'axios'
import BASE_URL from './apiConfig'
async function getVoucherInfo(){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher?voucherDef=125&organizationUnit=OUD000000049`
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getVoucherInfo