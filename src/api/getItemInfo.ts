import axios from 'axios'
import BASE_URL from './apiConfig'
async function getItemInfo(){
try {
    const {data} = await axios.get(
        `${BASE_URL}article/info?category=LKUP000000823&component=CoMP000000060&reference=1&lookup_type=Unit of Measurement&object_state_type=1`
    )
    return data
} catch (error) {
    console.log(error)
}
}
export default getItemInfo