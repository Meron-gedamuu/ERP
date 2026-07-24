import { Dayjs } from "dayjs"
import BASE_URL from "../apiConfig"
import axios from "../axios"
interface InvCountData {
    file: File,
    date: Dayjs
    store: string
    countType: string,
    sheet: string,

}
async function uploadInvCountFromExcel(countData: InvCountData) {
    const formData = new FormData();
    formData.append('file', countData.file);
    formData.append('period', countData.date.format('YYYY-MM-DD'));
    formData.append('store', countData.store);
    formData.append('type', countData.countType);
    formData.append('sheet', countData.sheet)
    try {
        return await axios.post(`${BASE_URL}import/sb`, formData, { headers: { "Content-Type": 'multipart/form-data' } })
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default uploadInvCountFromExcel