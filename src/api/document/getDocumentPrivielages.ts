import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getDocumentPrivelages({voucherDef,loggedInUserCode}:{voucherDef:string,loggedInUserCode:string}){
try {
    const {data} = await axios.get(
        `${BASE_URL}activity/rolePrivilage?reference=${voucherDef}&userId=${loggedInUserCode}`
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getDocumentPrivelages