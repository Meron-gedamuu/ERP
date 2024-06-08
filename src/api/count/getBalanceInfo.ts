import axios from 'axios'
import BASE_URL from '../apiConfig'
async function getBalanceInfo(period:string,store:string,salesMode:boolean){
    let url = `${BASE_URL}article/stockbalanceinfo?period=${period}&store=${store}`
    if(!salesMode){
        url = `${url}&count=${true}`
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
export default getBalanceInfo