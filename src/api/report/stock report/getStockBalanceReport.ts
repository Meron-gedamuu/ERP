import axios from 'axios'
import BASE_URL from '../../apiConfig'
async function getStockBalanceReport(queryData:{store:string,date:string,article?:string,category?:string}){
const {store,date,article,category} = queryData
let url = `${BASE_URL}article/stockbalance/?store=${store}&date=${date}&gslType=1`
if(article){
    url = `${url}&article=${article}`
}
if(category){
    url = `${url}&category=${category}`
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