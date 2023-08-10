import axios from 'axios'
import BASE_URL from './apiConfig'
async function saveV(vData:any){
try {
    return await axios.post(`${BASE_URL}voucher`,vData)
} catch (error) {
    console.log(error)
}
}
export default saveV