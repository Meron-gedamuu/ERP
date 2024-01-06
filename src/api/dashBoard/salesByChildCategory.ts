import axios from 'axios'
import BASE_URL from '../apiConfig'
async function salesByChildCategory(startDate?:string,endDate?:string,documentDef?:string,store?:string,branch?:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}article/dashboard/articleSummarizedByChildCategory?voucherDefinition=${documentDef}&startDate=${startDate}&endDate=${endDate}&store=${store}&branch=${branch}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default salesByChildCategory