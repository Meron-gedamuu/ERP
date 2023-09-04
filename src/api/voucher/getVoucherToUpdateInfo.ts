import axios from 'axios'
import BASE_URL from '../apiConfig'
async function getDocumentToUpdateInfo(documentCode:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/header/${documentCode}`
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getDocumentToUpdateInfo