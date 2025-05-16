import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface IQueryData {
    store:string,
    date:string,
    article?:string,
    category?:string,
    includeValue:boolean,
    gslType?:number
}
async function getStockBalanceReport(queryData:IQueryData){
const {store,date,article,category,includeValue,gslType} = queryData
let url = `${BASE_URL}article/stockbalance/?store=${store}&date=${date}&gslType=${gslType||1}`
if(article){
    url = `${url}&article=${article}`
}
if(category){
    url = `${url}&category=${category}`
}
if(includeValue){
    url = `${url}&wac=true`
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
export default getStockBalanceReport