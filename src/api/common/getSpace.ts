import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getSpace(organizationUnit: string) {
    try {
        const { data } = await axios.get(
            `${BASE_URL}article/space?organizationUnit=${organizationUnit}`,
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getSpace