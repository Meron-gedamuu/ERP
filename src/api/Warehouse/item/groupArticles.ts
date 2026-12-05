import axios from '../../axios'
import BASE_URL from '../../apiConfig'

export interface GroupArticlesPayload {
  articleCodes: string[]
  description: string
  groupType: string
  remark?: string
}

async function groupArticles(payload: GroupArticlesPayload) {
  try {
    return await axios.post(`${BASE_URL}article/group`, payload)
  } catch (error: any) {
    console.log(error)
    throw new Error(error?.response?.data?.message || 'Failed to group items')
  }
}

export default groupArticles
