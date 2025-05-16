import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface InputArgs {
    store:string,
    date:string,
    expireBeforeDate?:string,
    expireAfterDate?:string,
    prodBeforeDate?:string,
    prodAfterDate?:string
    article?:string
    category?:string
    serialDefinition?:string
    serialNumber?:string
}
async function getExpiredItems(queryData:InputArgs){
const {store,date,expireAfterDate,expireBeforeDate,prodAfterDate,prodBeforeDate,article,category,serialDefinition,serialNumber} = queryData
let url = `${BASE_URL}voucher/report/expiry?store=${store}&enquiryDate=${date}`
if(expireAfterDate){
    url = `${url}&expireAfterDate=${expireAfterDate}`
}
if(expireBeforeDate){
    url = `${url}&expireBeforeDate=${expireBeforeDate}`
}
if(prodBeforeDate){
    url = `${url}&prodBeforeDate=${prodBeforeDate}`
}
if(prodAfterDate){
    url = `${url}&prodAfterDate=${prodAfterDate}`
}
if(article){
    url = `${url}&article=${article}`
}
if(category){
    url = `${url}&category=${category}`
}
if(serialDefinition){
      url = `${url}&serialDefinition=${serialDefinition}`
}
if(serialNumber){
    url = `${url}&serialNumber=${serialNumber}`
}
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
export default getExpiredItems