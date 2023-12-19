import axios from 'axios'
import BASE_URL from '../apiConfig'
async function getBalanceInfo(period:string,store:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}article/stockbalanceinfo?period=${period}&store=${store}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getBalanceInfo