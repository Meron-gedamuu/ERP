import axios from '../axios'
import BASE_URL from '../apiConfig'
interface FormulationQuery {
    productCode: string
    plant?: number
}
async function getFormulation(query: FormulationQuery) {
    let url = `${BASE_URL}article/formulationdef/?product=${query.productCode}`
    if (query.plant) {
        url += `&plant=${query.plant}`
    }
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
export default getFormulation