import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface IValueExtnData {
    description:string;
    value:number,
    valueType:string,
    code:string,
    currency:string,
    priority:number,
    branch:string,
}
async function addValueExtn(extnData:IValueExtnData){
try {
    return await axios.post(`${BASE_URL}article/value/extension`,extnData)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default addValueExtn