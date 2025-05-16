import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getBinCardReport(queryData:{store:string,date:string,article?:string,category?:string,startDate?:string}){
const {store,date,article,category,startDate} = queryData
let url = `${BASE_URL}voucher/stockAndBeginning/?store=${store}&balanceEnqueryDate=${date}&stockBalanceType=LKUP000000783&article=${article||''}`
if(category){
    url = `${url}&category=${category}`
}
if(startDate){
    url = `${url}&startDate=${startDate}`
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
export default getBinCardReport