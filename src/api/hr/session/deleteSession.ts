import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function deleteSession(code:string){
try {
    return await axios.delete(
        `${BASE_URL}organization/session/${code}`,
    )
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default deleteSession