import axios from '../axios'
import BASE_URL from '../../apiConfig'
async function getStockLevels({article}:{article:string}){
try {
    const {data} = await axios.get(
        `${BASE_URL}article/stocklevelview/?article=${article}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getStockLevels