import axios from 'axios'
import BASE_URL from '../../apiConfig'
async function getItemInfo(){
try {
    const {data} = await axios.get(
        `${BASE_URL}article/info?organizationUnit=OUD000000049&reference=1`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getItemInfo