import axios from '../../axios'
import BASE_URL from '../../apiConfig'

interface UpdateItemSubstitutePayload {
  substitute: string
  remark?: string
  article?: string
  reciprocal?: boolean
}

async function updateItemSubstitute(id: string, payload: UpdateItemSubstitutePayload) {
  try {
    const { data } = await axios.put(
      `${BASE_URL}article/substitute/${id}`,
      payload,
    )
    return data
  } catch (error: unknown) {
    console.log(error)
    const err = error as { response?: { data?: { message?: string } } }
    throw new Error(err?.response?.data?.message || 'Failed to update substitute')
  }
}

export default updateItemSubstitute

