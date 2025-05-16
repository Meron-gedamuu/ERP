import axios from '../axios'
import BASE_URL from '../apiConfig'
async function deleteCount(countData:any){
try {
    const {data} = await axios.delete(
        `${BASE_URL}article/count`,{
            data:countData
        }
    )
    return data
} catch (error:any) {
    // console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default deleteCount