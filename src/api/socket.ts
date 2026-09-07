import { io } from "socket.io-client";
// const URL = 'http://127.0.0.1:5000'
// const URL = 'http://153.92.209.128:5001'
const URL = 'https://tesfa-hiwot-api.4loop.tech'
// const URL = 'https://test-api.endurancealuminum.cloud'
// const URL = 'https://app-api.nabusinessventures.com'
// const URL = 'http://192.168.1.10:5000'
export const socket = io(URL, { autoConnect: false })