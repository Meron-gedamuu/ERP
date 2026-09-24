import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getDocumentReferenceInfo(documentCode?: string) {
    const userCode = localStorage.getItem('code')
    try {
        const { data } = await axios.get(
            `${BASE_URL}voucher/referenceInfo?code=${encodeURIComponent(documentCode || "")}&user=${userCode}`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getDocumentReferenceInfo