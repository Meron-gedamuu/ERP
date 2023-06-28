import axios from 'axios'
// import BASE_URL from './apiConfig'
async function getVoucherInfo(){
try {
    const {data} = await axios.get(
        'http://127.0.0.1:7000/api/voucher?voucherDef=125&organizationUnit=OUD000000049'
    )
    return data
} catch (error) {
    console.log(error)
}
}
export default getVoucherInfo