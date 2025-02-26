import axios from 'axios'
import BASE_URL from '../../apiConfig'
interface IArgs {
    user:string,
}
async function getNotifications(args:IArgs){
const {user} = args
try {
    const {data} = await axios.get(
        `${BASE_URL}notification/${user}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getNotifications