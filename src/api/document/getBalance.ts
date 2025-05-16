import axios from '../axios'
import BASE_URL from '../apiConfig'
import dayjs from 'dayjs'
async function getBalanceOnStore(store?:string,item?:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/stock/?article=${item||''}&store=${store||''}&enquiryDate=${dayjs().format('YYYY-MM-DD')}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getBalanceOnStore