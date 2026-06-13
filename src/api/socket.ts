import { io } from "socket.io-client";
const URL = 'http://127.0.0.1:5000'
// const URL = 'http://192.168.1.10:5000'
// const URL = 'https://endurance-api.4loop.tech'
// const URL = 'http://72.62.2.101:5001'
export const socket = io(URL, { autoConnect: false })