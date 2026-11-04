import axios from '../axios'
import BASE_URL from '../apiConfig'

async function deleteSchedule(code:string){
const url = `${BASE_URL}schedule/${code}`
try {
    const {data} = await axios.delete(
        url,
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default deleteSchedule