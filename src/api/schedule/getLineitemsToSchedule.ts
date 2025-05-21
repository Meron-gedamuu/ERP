import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getLineitemsToSchedule(selectedDocument:string){
const url = `${BASE_URL}schedule/createInfo?voucher=${selectedDocument}`
try {
    const {data} = await axios.get(
        url
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getLineitemsToSchedule