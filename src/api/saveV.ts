import axios from 'axios'
// import BASE_URL from './apiConfig'
async function saveV(vData:any){
try {
    return await axios.post('http://127.0.0.1:7000/api/voucher',vData)
} catch (error) {
    console.log(error)
}
}
export default saveV