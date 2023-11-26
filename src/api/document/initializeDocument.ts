import axios from 'axios'
import BASE_URL from '../apiConfig'
async function InitializeDocument({voucherDef,loggedInUserCode}:{voucherDef:string,loggedInUserCode:string}){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher?voucherDef=${voucherDef}&organizationUnit=OUD000000049&userId=${loggedInUserCode}`
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default InitializeDocument