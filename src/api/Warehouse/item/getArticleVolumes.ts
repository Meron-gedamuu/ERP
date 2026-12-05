import axios from '../../axios'
import BASE_URL from '../../apiConfig'

async function getArticleVolumes() {
    try {
        const { data } = await axios.get(
            `${BASE_URL}article/volumes`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response?.data?.message || error?.message)
    }
}

export default getArticleVolumes
