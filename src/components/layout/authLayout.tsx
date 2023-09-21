import { Navigate } from "react-router-dom";
import * as React from 'react'
import StateProvider from "../common/globalStateProvider";
export default function AuthLayout({children}:{children:React.ReactNode}){
let isAuthenticated = localStorage.getItem('token')
return isAuthenticated ? <StateProvider>{children}</StateProvider> : <Navigate to="/auth/signin"/>
}