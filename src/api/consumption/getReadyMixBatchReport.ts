import axios from '../axios'
import BASE_URL from '../apiConfig'
interface IArgs {
   documentCode:string;
}
async function getBranchSalesSummary(args:IArgs){
const {documentCode} = args
try {
    const {data} = await axios.get(
        `${BASE_URL}schedule/material/consimption/?code=${documentCode}`
    )
    return data
} catch (error:any) {   
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getBranchSalesSummary