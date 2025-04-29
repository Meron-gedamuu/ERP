import axios from 'axios'
import BASE_URL from '../apiConfig'
async function getSchedules(){
const url = `${BASE_URL}schedule`
try {
    const {data} = await axios.get(
        url
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getSchedules