import { io } from "socket.io-client";
//  const URL = 'http://192.168.1.10:5000'
 const URL = 'https://endurance.decentgroups.com'

export const socket = io(URL, { autoConnect: false })