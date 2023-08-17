import axios from 'axios'
import BASE_URL from './apiConfig'
async function updateVoucherState(stateData:any){
try {
    return await axios.put(`${BASE_URL}voucher/issue`,stateData)
} catch (error) {
    console.log(error)
}
}
export default updateVoucherState