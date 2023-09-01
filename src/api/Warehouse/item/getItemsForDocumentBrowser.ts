import axios from 'axios'
import BASE_URL from '../../apiConfig'
interface queryDataType {
    category?:string
    uom?:string,
    state?:string,
    code?:string,

}
async function getItemsForDocumentBrowser(queryData:queryDataType){
const {category,uom,state,code} = queryData
let url = `${BASE_URL}article/header?gslType=1`
if(category) url = `${url}&preferenceCode=${category}`
if(state) url = `${url}&ObjectStateDefnDesc=${state}`
if(uom) url = `${url}&uomCode=${uom}`
if(code) url = `${url}&ArticleCode=${code}`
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
export default getItemsForDocumentBrowser