import axios from 'axios'
import BASE_URL from '../apiConfig'
async function getRoles(){
try {
    const {data} = await axios.get(
        `${BASE_URL}organization/company/?type=LKUP000000500`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getRoles