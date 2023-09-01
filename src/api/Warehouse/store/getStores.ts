import axios from 'axios'
import BASE_URL from '../../apiConfig'
async function getStores(){
try {
    const {data} = await axios.get(
        `${BASE_URL}organization/company/?type=LKUP000000490`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getStores