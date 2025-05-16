import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getSerialBinCardReport(queryData:{store:string,date:string,article?:string,category?:string,serialDef?:string}){
const {store,date,article,serialDef} = queryData
const url = `${BASE_URL}voucher/report/articleStockBalanceBySerial?store=${store}&article=${article}&balanceEnqueryDate=${date}&serialDef=${serialDef||''}`
// if(category){
//     url = `${url}&category=${category}`
// }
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
export default getSerialBinCardReport