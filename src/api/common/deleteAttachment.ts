import axios from '../axios'
import BASE_URL from '../apiConfig'
async function deleteAttachment(attachmentInfo:{code:string,key:string}){
try {
    return await axios.delete(`${BASE_URL}/images/${attachmentInfo.code}?key=${attachmentInfo.key}`)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default deleteAttachment