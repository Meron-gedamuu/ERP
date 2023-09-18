import axios from 'axios'
import BASE_URL from '../apiConfig'
async function getLifoAndBalance(store?:string,item?:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/stock/?article=${item||''}&storeCode=${store||''}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getLifoAndBalance