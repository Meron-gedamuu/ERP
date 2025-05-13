import { io } from "socket.io-client";
 const URL = 'https://app-api.decentgroups.com'
// const URL = 'https://decent-ready-mix-api.4loopes.com'
export const socket = io(URL,{autoConnect:false})