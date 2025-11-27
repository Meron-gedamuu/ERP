import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getOrganizationDef(type:string,reference?:string){
let url = `${BASE_URL}organization/company/?type=${type}`
if(reference){
    url = `${BASE_URL}organization/company/?type=${type}&reference=${reference}`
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
export default getOrganizationDef
