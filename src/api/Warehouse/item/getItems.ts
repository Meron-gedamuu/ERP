import axios from 'axios'
import BASE_URL from '../../apiConfig'
async function getItems({branch}:{branch?:string}){
try {
    const {data} = await axios.get(
        `${BASE_URL}article/?gslType=1&branch=${branch}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getItems