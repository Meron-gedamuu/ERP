import * as React from 'react'
export const BranchContext = React.createContext<{
    activeBranch:any,
    setActiveBranch:any
}>({
    activeBranch:'',
    setActiveBranch:null
})
function BranchProvider({children}:{children:React.ReactNode}){
const [activeBranch,setActiveBranch] = React.useState('')
return (
    <BranchContext.Provider
    value={{
        activeBranch,
        setActiveBranch
    }} 
    >
        {children}
    </BranchContext.Provider>
)
}
export default BranchProvider