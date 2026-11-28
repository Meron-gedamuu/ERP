import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getCategories(queryData: { component: string, reference: string, user?: string, voucherDefn?: string, rootOnly?: boolean }) {
    const { component, reference, user, voucherDefn, rootOnly } = queryData
    let url = `${BASE_URL}preference/?component=${component}&reference=${reference}`
    if (user) url = `${url}&user=${user}`
    if (voucherDefn) url = `${url}&voucherDefn=${voucherDefn}`
    if (rootOnly) url = `${url}&rootOnly=${rootOnly}`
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
export default getCategories