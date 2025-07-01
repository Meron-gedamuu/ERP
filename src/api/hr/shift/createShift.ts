import axios from '../../axios'
import BASE_URL from '../../apiConfig'
export interface IShiftData {
  component: string
  reference: string,
  date: string,
  session: string,
  remark?:string
}
async function createShift(shiftData:IShiftData[]){
try {
    return await axios.post(
        `${BASE_URL}organization/shift`,
        shiftData.map((d)=>({...d,index:1,state:'OSD000000001'})), 
    )
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default createShift