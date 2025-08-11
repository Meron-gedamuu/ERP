import axios from '../axios';
import BASE_URL from '../apiConfig';

const getTables = async (branch:string)=> {
  try {
    const {data} = await axios.get(
      `${BASE_URL}user/rms/table?branch=${branch}`
  )
    return data;
  } catch (error:any) {
    console.error(error);
    throw new Error(error?.response.data.message)
  }
};

export default getTables;
