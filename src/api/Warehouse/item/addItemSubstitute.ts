import axios from '../../axios'
import BASE_URL from '../../apiConfig'

interface AddItemSubstitutePayload {
  item: string
  replacement: string[]
  remark?: string
  reciprocal?: boolean
}

async function addItemSubstitute(payload: AddItemSubstitutePayload) {
  try {
    const { data } = await axios.post(`${BASE_URL}article/replacement`, { ...payload, reverse: payload.reciprocal })
    return data
  } catch (error: any) {
    console.log(error)
    throw new Error(error?.response?.data?.message || 'Failed to add substitute')
  }
}

export default addItemSubstitute

