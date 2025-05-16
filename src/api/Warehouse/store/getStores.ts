import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getStores(branch?:string){
let url = `${BASE_URL}organization/company/?type=LKUP000000490`
if(branch){
    url = `${url}&branch=${branch}`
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
export default getStores