import BASE_URL from "../../apiConfig";
import axios from "../../axios";

async function getItemsWithBalance({ store }: { store: string }) {
    try {
        const { data } = await axios.get(
            `${BASE_URL}article/withbalances?store=${store}`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getItemsWithBalance