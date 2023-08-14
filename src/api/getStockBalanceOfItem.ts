import axios from 'axios'
import BASE_URL from './apiConfig'
async function getStockBalanceOfItem(queryData:{store:string,date:string,reference:string}){
const {store,date,reference} = queryData
try {
    const {data} = await axios.get(
        `${BASE_URL}article/stockbalance/article?store=${store}&date=${date}&article=${reference}
        `
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getStockBalanceOfItem