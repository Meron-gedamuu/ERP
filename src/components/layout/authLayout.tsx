import { Navigate, useLocation } from "react-router-dom";
import * as React from 'react'

export default function AuthLayout({children,routeGuard=true}:{children:React.ReactNode,routeGuard?:boolean}){
  const location = useLocation()
  const isAuthenticated = localStorage.getItem('token')
  if (isAuthenticated) return children
  const redirectTo = encodeURIComponent(location.pathname + location.search + location.hash)
  return <Navigate to={`/auth/signin?redirect=${redirectTo}`} replace />
}