import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getDocumentReference(documentDef:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/relationalState/?reference=${documentDef}`
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getDocumentReference