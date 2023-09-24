import { Navigate } from "react-router-dom";
import * as React from 'react'

export default function AuthLayout({children}:{children:React.ReactNode}){
let isAuthenticated = localStorage.getItem('token')
return  isAuthenticated ? children : <Navigate to="/auth/signin"/>
}