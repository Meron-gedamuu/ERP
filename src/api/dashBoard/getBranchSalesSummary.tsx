import axios from '../axios'
import BASE_URL from '../apiConfig'
interface IArgs {
    startDate:string,
    endDate:string,
    branches:string,
}
async function getBranchSalesSummary(args:IArgs){
const {startDate,endDate,branches} = args
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/dashboard/branch/report?voucherDefinition=106,108&startDate=${startDate}&endDate=${endDate}&branch=${branches}`
    )
    return data
} catch (error:any) {   
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getBranchSalesSummary