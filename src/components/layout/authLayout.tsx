import { Navigate } from "react-router-dom";
import * as React from 'react'
let isAuthenticated = localStorage.getItem('token')
export default function AuthLayout({children}:{children:React.ReactNode}){
return isAuthenticated ? children : <Navigate to="/auth/signin"/>
}