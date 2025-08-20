import axios from '../axios'
import BASE_URL from '../apiConfig'

async function updateLookup(lookupData:any){
const {code} = lookupData
try {
    const {data} = await axios.put(
        `${BASE_URL}organization/lookup/${code}`,
        lookupData,
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response?.data?.message || 'Failed to update lookup')
}
}

export default updateLookup


