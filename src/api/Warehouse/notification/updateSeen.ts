import axios from 'axios'
import BASE_URL from '../../apiConfig'
interface IArgs {
    user:string,
    notification:string,
}
async function updateSeen(args:IArgs){
const {user,notification} = args
try {
    const {data} = await axios.put(
        `${BASE_URL}notification`,
        {
            user,
            notification,
        }
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default updateSeen