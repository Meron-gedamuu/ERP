import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface WorkflowFilters {
    reference: string,
}
async function getWorkflows(filters: WorkflowFilters) {
    let url = `${BASE_URL}activity/workflow/get_act_def_by_query?reference=${filters.reference}`
    try {
        const { data } = await axios.get(
            url
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getWorkflows