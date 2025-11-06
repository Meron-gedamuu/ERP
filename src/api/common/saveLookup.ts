import axios from '../axios'
import BASE_URL from '../apiConfig'

async function saveLookup(lookupData:any){
try {
    const {data} = await axios.post(
        `${BASE_URL}lookup`,
        {...lookupData,isDefault:false},
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response?.data?.message || 'Failed to save lookup')
}
}

export default saveLookup


