import { io } from "socket.io-client";
//  const URL = 'http://192.168.1.10:7000'
const URL = 'https://decent-ready-mix-api.4loopes.com'
// const URL = 'https://test.4loopes.com'
export const socket = io(URL,{autoConnect:false})