import axios from '../axios'
import BASE_URL from '../apiConfig'
// axios.defaults.withCredentials = true
// axios.interceptors.response.use( (response) => {
// 	return response

// }, (error) => {
// 	if ([401].includes(error.response.status)) {
//         localStorage.clear();
// 		window.location.href = '/auth/signin';
// 	}
// 	return Promise.reject(error);
// });

async function loginUser(loginInfo: any) {
    try {
        return await axios.post(`${BASE_URL}user/login`, loginInfo, { withCredentials: true })
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default loginUser