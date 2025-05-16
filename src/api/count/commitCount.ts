import axios from '../axios'
import BASE_URL from '../apiConfig'
async function commitCount(countData:any){
try {
    const {data} = await axios.put(
        `${BASE_URL}article/commitCount`,countData
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default commitCount