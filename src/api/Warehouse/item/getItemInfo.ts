import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getArticleInfo(branch:string,reference:number){
try {
    const {data} = await axios.get(
        `${BASE_URL}article/info?organizationUnit=${branch}&reference=${reference}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getArticleInfo