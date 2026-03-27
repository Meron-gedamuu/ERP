import axios from '../axios'
import BASE_URL from '../apiConfig'
async function InitializeDocument({ voucherDef, loggedInUserCode, branch, stateDesc }: { voucherDef: string, loggedInUserCode: string, branch: string, stateDesc?: string }) {
    try {
        let url = `${BASE_URL}voucher?voucherDef=${voucherDef}&organizationUnit=${branch}&userId=${loggedInUserCode}`
        if (stateDesc) {
            url += `&stateDesc=${stateDesc}`
        }
        const { data } = await axios.get(
            url
        )
        return data
    } catch (error: any) {
        throw new Error(error?.response.data.message)
    }
}
export default InitializeDocument