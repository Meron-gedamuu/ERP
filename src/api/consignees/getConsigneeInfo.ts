import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getConsigneeInfo(consigneeType:number,branch:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}organization/info?reference=${consigneeType}&organizationUnit=${branch}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getConsigneeInfo