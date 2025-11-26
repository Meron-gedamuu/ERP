import axios from '../axios'
import BASE_URL from '../apiConfig'
interface GetBalalnceArgs {
    period:string,
    store:string,
    salesMode:boolean,
    priceType?:string
    wac?:boolean,
    gslType?:number,
    category?:string
}
async function getBalanceInfo(args:GetBalalnceArgs){
    const {period,store,salesMode,priceType,wac,gslType,category} = args
    let url = `${BASE_URL}article/stockbalanceinfo?date=${period}&store=${store}`
    if(gslType){
        url = `${url}&gslType=${gslType}`
    }
    if(priceType){
        url = `${url}&type=${priceType}`
    }
    if(!salesMode){
        url = `${url}&count=${true}`
    }
    if(wac){
        url = `${url}&wac=${wac}`
    }
    if(category){
        url = `${url}&category=${category}`
    }
try {
    const {data} = await axios.get(
        url
    )
    return [...new Map((data?.map((d:any)=>[d?.article,d]))).values()]
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getBalanceInfo