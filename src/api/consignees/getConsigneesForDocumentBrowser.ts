import axios from '../axios'
import BASE_URL from '../apiConfig'
interface queryDataType {
    id?:string
    code?:string,
    state?:string,
    gslType:number,
    startDate?:string,
    endDate?:string,
    taxType?:string
    PhoneNumber?:string
}
async function getConsigneesForDocumentBrowser(queryData:queryDataType){
const {id,code,state,gslType,startDate,endDate,taxType,PhoneNumber} = queryData
let url = `${BASE_URL}organization/header/?GslType=${gslType}`
if(id) url = `${url}&TIN=${id}`
if(state) url = `${url}&objectStateDefnDesc=${state}`
if(code) url = `${url}&OrganizationCode=${code}`
if(startDate&&!endDate) url =  `${url}&startDate=${startDate}&endDate=${startDate}`
if(startDate && endDate) url = `${url}&startDate=${startDate}&endDate=${endDate}`
if(taxType) url = `${url}&taxType=${taxType}`
if(PhoneNumber) url = `${url}&PhoneNumber=${PhoneNumber}`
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