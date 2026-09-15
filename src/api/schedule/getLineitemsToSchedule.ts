import axios from '../axios'
import BASE_URL from '../apiConfig'
interface getLineitemsToScheduleParams {
    selectedDocument: string,
    plant?: number
}
async function getLineitemsToSchedule(params: getLineitemsToScheduleParams) {
    const { selectedDocument, plant } = params;
    let url = `${BASE_URL}schedule/createInfo?voucher=${selectedDocument}`
    if (plant) {
        url += `&plant=${plant}`
    }
    try {
        const { data } = await axios.get(
            url
        )
        return data
    } catch (error: any) {
        throw new Error(error?.response.data.message)
    }
}
export default getLineitemsToSchedule