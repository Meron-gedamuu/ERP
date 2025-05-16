import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface Input {
    itemCodes:string,
    store?:string,
    documentDef:string,
}
async function getItemDetailForDocument(args:Input){
const {itemCodes,store: sourceStore,documentDef} = args
let url = `${BASE_URL}voucher/article/detail?article=${itemCodes}&voucherDefinition=${documentDef}`
if(sourceStore) {
    url = `${url}&store=${sourceStore}`
}
try {
    const {data} = await axios.get(
        url
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getItemDetailForDocument