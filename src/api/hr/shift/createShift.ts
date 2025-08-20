import axios from '../../axios'
import BASE_URL from '../../apiConfig'
import { MonthlySessions, WeeklySessions } from '../../../routes/hr/shift/shiftForm';
export interface IShiftData {
//   component: string
//   reference: string,
//   date: string,
//   session: string,
//   remark?:string
selectedReferences: { component: string; reference: string }[],
type: 'weekly' | 'monthly'
from:string
to:string,
selectedMonthlySessions:MonthlySessions
selectedWeeklySessions:WeeklySessions
}
async function createShift(shiftData:IShiftData){
try {
    return await axios.post(
        `${BASE_URL}organization/shift`,
        // shiftData.map((d)=>({...d,index:1,state:'OSD000000001'})), 
        shiftData
    )
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default createShift