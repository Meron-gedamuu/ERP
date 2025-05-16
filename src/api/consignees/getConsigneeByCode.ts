import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getConsigneeByCode(consigneeCode:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}organization/header/?GslType=7&OrganizationCode=${consigneeCode}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getConsigneeByCode