import axios from '../axios'
import BASE_URL from '../apiConfig'
async function uploadAttachment(attachmentData:FormData){
try {
    return await axios.delete(`${BASE_URL}upload/images`)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default uploadAttachment