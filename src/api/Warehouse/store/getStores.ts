import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getStores(branch?: string) {
    const personCode = localStorage.getItem('personCode')
    const access = JSON.parse(localStorage.getItem('access') as string)
    const yourStoreOnly = access?.find((acc: any) => acc.description === 'YOUR STORE ONLY')
    let url = `${BASE_URL}organization/company/?type=LKUP000000490`
    if (branch) {
        url = `${url}&branch=${branch}`
    }
    if (yourStoreOnly) {
        url = `${url}&personCode=${personCode}`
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
export default getStores