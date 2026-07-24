import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function deleteWorkflow(code: string) {
    try {
        return await axios.delete(`${BASE_URL}activity/workflow/delete_act_def/${code}`)
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default deleteWorkflow