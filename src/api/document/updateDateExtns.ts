import BASE_URL from "../apiConfig";
import axios from "../axios";

interface IDateExtnData {
    dateExtension: {
        name?: string;
        dateExtensionDefinition: number,
        date: string,
    }[]
    documentCode: string,
}
async function updateDateExtns(extnData: IDateExtnData) {
    try {
        return await axios.put(`${BASE_URL}voucher/${extnData.documentCode}/dateExtension`, { ...extnData })
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default updateDateExtns