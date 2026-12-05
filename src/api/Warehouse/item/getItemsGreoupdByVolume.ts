import axios from '../../axios'
import BASE_URL from '../../apiConfig'

async function getItemsGroupedByVolume({
    category,
    volume,
    parentItem,
}: {
    category: string;
    volume?: number | string;
    parentItem?: string;
}) {
    let url = `${BASE_URL}article/volumeGroupedItem?category=${category}`
    if (volume !== undefined && volume !== null && volume !== '') {
        url = `${url}&volume=${volume}`
    }
    if (parentItem) {
        url = `${url}&parentItem=${parentItem}`
    }
    try {
        const { data } = await axios.get(url)
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response?.data?.message || error?.message)
    }
}

export default getItemsGroupedByVolume
