import axios from 'axios'
import BASE_URL from '../apiConfig'
interface GetBalalnceArgs {
    period:string,
    store:string,
    salesMode:boolean,
    priceType?:string
}
async function getBalanceInfo(args:GetBalalnceArgs){
    const {period,store,salesMode,priceType} = args
    let url = `${BASE_URL}article/stockbalanceinfo?date=${period}&store=${store}`
    if(priceType){
        url = `${url}&type=${priceType}`
    }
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