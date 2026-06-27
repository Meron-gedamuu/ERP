import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface ILocationData {
    reference: string,
    gslType: number,
    type: string,
    spaceId: string,
}
async function createLocation(locationData: ILocationData) {
    try {
        const { data } = await axios.post(
            `${BASE_URL}article/location`, locationData
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default createLocation