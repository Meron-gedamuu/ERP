import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getBalanceBySerialSum(store:string,item:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/articleStockBalanceBySerialSum?store=${store||''}&article=${item}&balanceEnqueryDate=2024-03-06`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getBalanceBySerialSum