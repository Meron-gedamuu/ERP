import axios from 'axios'
import BASE_URL from './apiConfig'
interface queryDataType {
    id?:string
    code?:string,
    state?:string
}
async function getConsigneesForDocumentBrowser(queryData:queryDataType){
const {id,code,state} = queryData
let url = `${BASE_URL}organization/header/?type=6`
if(id) url = `${url}&id=${id}`
if(state) url = `${url}&ObjectStateDefnDesc=${state}`
if(code) url = `${url}&code=${code}`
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
export default getConsigneesForDocumentBrowser