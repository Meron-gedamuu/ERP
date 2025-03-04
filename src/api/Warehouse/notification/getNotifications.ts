import axios from 'axios'
import BASE_URL from '../../apiConfig'
interface IArgs {
    user:string,
    seen?:boolean,
}
async function getNotifications(args:IArgs){
const {user,seen} = args
let url = `${BASE_URL}notification/${user}`
if(seen){
    url = `${url}?seen=true`
}
try {
    const {data} = await axios.get(
        url
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getNotifications