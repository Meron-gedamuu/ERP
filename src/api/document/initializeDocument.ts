import axios from '../axios'
import BASE_URL from '../apiConfig'
async function InitializeDocument({voucherDef,loggedInUserCode,branch}:{voucherDef:string,loggedInUserCode:string,branch:string}){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher?voucherDef=${voucherDef}&organizationUnit=${branch}&userId=${loggedInUserCode}`
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default InitializeDocument