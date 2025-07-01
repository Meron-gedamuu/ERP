import axios from '../../axios'
import BASE_URL from '../../apiConfig'
import { ISessionData } from './createSession'
async function updateSession(sessionData:ISessionData){
try {
    return await axios.put(
        `${BASE_URL}organization/session/${sessionData?.code}`,
        {...sessionData,type:'LKUP000000001',state:'OSD000000001',overtime:0}
    )
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default updateSession