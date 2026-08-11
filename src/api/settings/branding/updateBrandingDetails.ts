import axios from '../../axios'
import BASE_URL from '../../apiConfig'

async function updateBrandingDetails(formData: FormData) {
    let url = `${BASE_URL}branding`
    try {
        const { data } = await axios.post(url, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        })
        return data
    } catch (error: any) {
        console.error(error)
        throw new Error(error?.response?.data?.message || 'Failed to update branding details')
    }
}

export default updateBrandingDetails
