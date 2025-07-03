import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getAttendace(){
try {
    const {data} = await axios.get(
        `${BASE_URL}hr/attendance`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getAttendace