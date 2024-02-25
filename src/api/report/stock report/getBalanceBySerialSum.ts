import axios from 'axios'
import BASE_URL from '../../apiConfig'
async function getBalanceBySerialSum(store:string,item:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/report/articleStockBalanceBySerialSum?store=${store||''}&article=${item}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getBalanceBySerialSum