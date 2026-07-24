import axios from '../axios'
import BASE_URL from '../apiConfig'
export interface EmployeeBulkUpdateData {
    employee: string[],
    department?: string[],
    onlyUser?: boolean,
    isActive?: boolean
}
async function employeeBulkUpdate(bulkData: EmployeeBulkUpdateData) {
    try {
        return await axios.post(
            `${BASE_URL}user/person/bulkAction`,
            bulkData
        )
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default employeeBulkUpdate