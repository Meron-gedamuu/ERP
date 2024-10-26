import axios from 'axios'
import BASE_URL from '../apiConfig'
interface GetBalalnceArgs {
    period:string,
    store:string,
    salesMode:boolean,
    priceType?:string
    wac?:boolean,
}
async function getBalanceInfo(args:GetBalalnceArgs){
    const {period,store,salesMode,priceType,wac} = args
    let url = `${BASE_URL}article/stockbalanceinfo?date=${period}&store=${store}`
    if(priceType){
        url = `${url}&type=${priceType}`
    }
    if(!salesMode){
        url = `${url}&count=${true}`
    }
    if(wac){
        url = `${url}&wac=${wac}`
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