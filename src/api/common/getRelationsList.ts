import axios from '../axios'
import BASE_URL from '../apiConfig'
interface IRelationList {
    relationType: string,
    gslType:number,
}
async function getRelationList(inputs:IRelationList){
const {relationType,gslType} = inputs
try {
    const {data} = await axios.get(
        `${BASE_URL}organization/relation?type=${relationType}&gsl=${gslType}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getRelationList