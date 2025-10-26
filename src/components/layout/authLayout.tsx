import { Navigate } from "react-router-dom";
import * as React from 'react'

export default function AuthLayout({children,routeGuard=true}:{children:React.ReactNode,routeGuard?:boolean}){
let isAuthenticated = localStorage.getItem('token') && routeGuard
return  isAuthenticated  ? children : <Navigate to="/auth/signin"/>
}