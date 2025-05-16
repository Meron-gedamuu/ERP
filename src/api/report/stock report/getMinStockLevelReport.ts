import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getMinStockLevelReport(queryData:{store:string,date:string}){
const {store,date} = queryData
const url = `${BASE_URL}article/lowbalance/?store=${store}&date=${date}&gslType=1`
try {
    const {data} = await axios.get(url)
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getMinStockLevelReport