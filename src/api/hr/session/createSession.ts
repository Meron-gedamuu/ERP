import axios from '../../axios'
import BASE_URL from '../../apiConfig'
export interface ISessionData {
  description: string
//   type: LKUP000000001,
//   state: OSD000000001,
  inTime: string,
  inMandatory: boolean,
  outTime: string,
  outMandatory: boolean,
  duration: number,
  dayPortion: number
  isCrossDay: boolean,
  remark?:string
  code?:string,
}
async function createSession(sessionData:ISessionData){
try {
    return await axios.post(
        `${BASE_URL}organization/session`,
        {...sessionData,type:'LKUP000000001',state:'OSD000000001',overtime:0}
    )
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default createSession