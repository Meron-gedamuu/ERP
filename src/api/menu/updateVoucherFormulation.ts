import axios from '../axios'
import BASE_URL from '../apiConfig'
interface FormulationToUpdate {
    voucherCode: string,
    formulationData: {
        portion: number
        mixTime: number,
        totalCost: number,
        consumptions: {
            article: string,
            quantity: number,
            unitCost: number,
            totalCost: number,
            uom: string
        }[]
    }
}
async function updateVoucherFormulation(formulationData: FormulationToUpdate) {
    try {
        const { data } = await axios.put(
            `${BASE_URL}voucher/${formulationData.voucherCode}/mixDesign`,
            formulationData.formulationData,
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default updateVoucherFormulation