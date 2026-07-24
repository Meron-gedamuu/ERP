import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface UpdateWorkflowBody {
    code: string,
    description: string,
    component: string,
    reference: string,
    index: number,
    hasIssuingEffect: boolean,
    isManual: boolean,
    timeFactor: string,
    maxRepeat: number,
    sequence: number,
    isPrint: boolean,
    remark?: string,
    branch?: string,
    osd: string,
    requiredTime: number,
}
async function updateWorkflow(payload: UpdateWorkflowBody) {
    let url = `${BASE_URL}activity/workflow/update_act_def`
    try {
        const { data } = await axios.put(url, payload)
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response?.data?.message)
    }
}
export default updateWorkflow