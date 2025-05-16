import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface IValueExtnData {
    description:string;
    value:number,
    valueType:string,
    code:string,
    currency:string,
    priority:number
}
async function updateValueExtn(extnData:IValueExtnData){
try {
    return await axios.put(`${BASE_URL}article/value/extension`,{...extnData})
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default updateValueExtn