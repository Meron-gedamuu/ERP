import { io } from "socket.io-client";
// const URL = 'http://127.0.0.1:5000'
// const URL = 'http://153.92.209.128:5006'
// const URL = 'https://iftun-api.4loop.tech'
// const URL = 'https://test-api.imperialict.com'
// const URL = 'https://app-api.nabusinessventures.com'
const URL = 'http://72.62.2.101:5001'
export const socket = io(URL, { autoConnect: false })