import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface IValueExtnData {
    extnCode:string
}
async function deleteValueExtn(extnData:IValueExtnData){
const {extnCode} = extnData
try {
    return await axios.delete(`${BASE_URL}article/value/extension/${extnCode}`)
} 
catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default deleteValueExtn