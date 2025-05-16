import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getDocumentStates(documentDefination:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/workflow/?reference=${documentDefination}`
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getDocumentStates