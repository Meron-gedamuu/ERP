import axios from '../axios'
import BASE_URL from '../apiConfig'
interface IArgs {
    startDate: string,
    endDate: string,
    branch?:string,
    voucherDef1:string,
    voucherDef2:string,
}
async function getDocumentComparision(args: IArgs) {
    const { startDate, endDate,branch,voucherDef1,voucherDef2 } = args
    let url =  `${BASE_URL}voucher/dashboard/document/comparison?voucherDef1=${voucherDef1}&voucherDef2=${voucherDef2}&startDate=${startDate}&endDate=${endDate}`
    if(branch){
        url += `&branch=${branch}`
    }
    try {
        const { data } = await axios.get(
           url
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getDocumentComparision