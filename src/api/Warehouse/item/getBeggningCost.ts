import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getBegnningCost(item:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}article/beginningbyrefernce/?reference=${item}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getBegnningCost