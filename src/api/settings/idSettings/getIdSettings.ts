import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface IdSettingsFilters {
    component: string,
    reference: string,
    organizationUnit: string,
}
async function getIdSettings(filters: IdSettingsFilters) {
    let url = `${BASE_URL}id/setting?reference=${filters.reference}&component=${filters.component}&organizationUnit=${filters.organizationUnit}`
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
export default getIdSettings