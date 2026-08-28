import axios from '../axios'
import BASE_URL from '../apiConfig'
const user = localStorage.getItem('code')
async function getDocumentInfoByCode(documentCode:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/header/${encodeURIComponent(documentCode)}?user=${user}`
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getDocumentInfoByCode