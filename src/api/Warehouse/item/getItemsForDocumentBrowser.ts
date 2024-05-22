import axios from 'axios'
import BASE_URL from '../../apiConfig'
interface queryDataType {
    category?:string
    uom?:string,
    state?:string,
    code?:string,
    startDate?:string;
    endDate?:string;
    branch?:string
    // dateCriteria?:'daily'|undefined

}
async function getItemsForDocumentBrowser(queryData:queryDataType){
const {category,uom,state,code,startDate,endDate,branch} = queryData
let url = `${BASE_URL}article/header?gslType=1`
if(category) url = `${url}&preferenceCode=${category}`
if(state) url = `${url}&ObjectStateDefnDesc=${state}`
if(uom) url = `${url}&uomCode=${uom}`
if(code) url = `${url}&ArticleCode=${code}`
if(startDate&&!endDate) url =  `${url}&startTimStamp=${startDate}&endTimStamp=${startDate}`
if(startDate && endDate) url = `${url}&startTimStamp=${startDate}&endTimStamp=${endDate}`
if(branch){
    url = `${url}&branch=${branch}`
}
// if(dateCriteria) url =  `${url}&startTimStamp=${startDate}&endTimStamp=${startDate}`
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