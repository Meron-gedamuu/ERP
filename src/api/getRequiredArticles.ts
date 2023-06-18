import axios from 'axios'
async function getRequiredArticles(){
try {
    const {data} = await axios.get('https://jsonplaceholder.typicode.com/todos')
    return data
} catch (error) {
    console.log(error)
}
}
export default getRequiredArticles