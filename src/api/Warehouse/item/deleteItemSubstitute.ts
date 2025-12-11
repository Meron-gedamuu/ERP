import axios from '../../axios'
import BASE_URL from '../../apiConfig'

async function deleteItemSubstitute(id: string) {
  try {
    const { data } = await axios.delete(`${BASE_URL}article/substitute/${id}`)
    return data
  } catch (error: any) {
    console.log(error)
    throw new Error(error?.response?.data?.message || 'Failed to delete substitute')
  }
}

export default deleteItemSubstitute

