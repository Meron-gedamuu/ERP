import axios from 'axios'
import BASE_URL from '../../apiConfig'
async function getExpiredItems(queryData:{store:string,date:string}){
const {store,date} = queryData
let url = `${BASE_URL}voucher/report/expiry?store=${store}&enquiryDate=${date}`
try {
    const {data} = await axios.get(
        url
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getExpiredItems