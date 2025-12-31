import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface Input {
  item: string,
  replacement: string
}
async function deleteItemSubstitute(payload: Input) {
  try {
    const { data } = await axios.delete(`${BASE_URL}article/replacement?item=${payload.item}&replacement=${payload.replacement}`)
    return data
  } catch (error: any) {
    console.log(error)
    throw new Error(error?.response?.data?.message || 'Failed to delete substitute')
  }
}

export default deleteItemSubstitute

