import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getBeggningBalance(queryData:{item:string,period:string}){
const {item,period} = queryData

try {
    const {data} = await axios.get(
        `${BASE_URL}article/stockbalance/period?type=LKUP000000783&article=${item}&period=${period}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getBeggningBalance