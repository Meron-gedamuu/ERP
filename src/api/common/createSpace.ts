import axios from '../axios'
import BASE_URL from '../apiConfig'
interface ISpaceData {
    description: string,
    organizationUnitDef: string,
    type: string,
    category: string,
}
async function createSpace(spaceData: ISpaceData) {
    try {
        const { data } = await axios.post(
            `${BASE_URL}article/space`, spaceData
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default createSpace