import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getCategories(queryData:{component:string,reference:string}){
const {component,reference} = queryData
try {
    const {data} = await axios.get(
        `${BASE_URL}preference/?component=${component}&reference=${reference}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getCategories