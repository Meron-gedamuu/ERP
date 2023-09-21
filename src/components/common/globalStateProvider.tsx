import * as React from 'react'
export const StateContext = React.createContext()
export default function StateProvider({children}:{children:React.ReactNode}){
 const [access,setAccess] = React.useState([])
  return (
    <StateContext.Provider value={{
        access,
        setAccess,
    }}>
        {
            children
        }
    </StateContext.Provider>
  )
}