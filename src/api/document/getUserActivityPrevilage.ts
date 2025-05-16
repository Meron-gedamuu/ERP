import axios from '../axios'
import BASE_URL from '../apiConfig'
interface IUserActivityPrevilageInput {
    documentCode:string,
    documentDef:string,
}
const user = localStorage.getItem('code')
async function getUserActivityPrevilage(input:IUserActivityPrevilageInput){
    const {documentCode,documentDef} = input
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/activity/${documentCode}?user=${user}&voucherDefinition=${documentDef}`
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getUserActivityPrevilage