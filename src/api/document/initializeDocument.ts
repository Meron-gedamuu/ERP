import axios from 'axios'
import BASE_URL from '../apiConfig'
async function InitializeDocument({voucherDef,loggedInUserCode,organizationUnit}:{voucherDef:string,loggedInUserCode:string,organizationUnit:string}){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher?voucherDef=${voucherDef}&organizationUnit=${organizationUnit}&userId=${loggedInUserCode}`
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default InitializeDocument