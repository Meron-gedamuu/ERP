import axios from '../axios'
import BASE_URL from '../apiConfig'
interface queryDataType {
    branch:string;
    startDate?:string;
    endDate?:string;
}
async function getItemProfit(queryData:queryDataType){
const {branch,startDate,endDate} = queryData
const url = `${BASE_URL}article/itemprofit?branch=${branch}&startDate=${startDate||''}&endDate=${endDate||''}&voucherDef=108,106`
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
export default getItemProfit