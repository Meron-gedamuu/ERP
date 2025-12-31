import axios from '../../axios'
import BASE_URL from '../../apiConfig'

async function getItemSubstitutes(article: string) {
  try {
    const { data } = await axios.get(
      `${BASE_URL}article/substitute?article=${article}`,
    )
    return data
  } catch (error: any) {
    console.log(error)
    throw new Error(error?.response?.data?.message || 'Failed to load substitutes')
  }
}

export default getItemSubstitutes

