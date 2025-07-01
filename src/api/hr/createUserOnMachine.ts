import axios from '../axios'
import BASE_URL from '../apiConfig'
export interface IUserData {
  name: string
  userId: string,
  identification: string,
  startDate: string,
  endDate?:string,
  devices:{
    name:string,
    code:string,
  }[]
}
async function createUserOnMachine(userData:IUserData){
try {
    return await axios.post(
        `${BASE_URL}hr/user`,
        userData
    )
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default createUserOnMachine