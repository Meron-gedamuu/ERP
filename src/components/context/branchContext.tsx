import * as React from 'react'
export const BranchContext = React.createContext<{
    activeBranch:string,
    setActiveBranch:React.Dispatch<React.SetStateAction<string>> | undefined,
    userDetail:any,
    companyDetail:any,
    setUserDetail:React.Dispatch<React.SetStateAction<null>> | undefined
    setCompanyDetail:React.Dispatch<React.SetStateAction<null>> | undefined
}>({
    activeBranch:'',
    setActiveBranch:undefined,
    userDetail:null,
    companyDetail:null,
    setUserDetail:undefined,
    setCompanyDetail:undefined,
})
function GlobalProvider({children}:{children:React.ReactNode}){
const [activeBranch,setActiveBranch] = React.useState('')
const [userDetail,setUserDetail] = React.useState(null)
const [companyDetail,setCompanyDetail] = React.useState(null)
return (
    <BranchContext.Provider
    value={{
        activeBranch,
        setActiveBranch,
        userDetail,
        companyDetail,
        setUserDetail,
        setCompanyDetail
    }} 
    >
        {children}
    </BranchContext.Provider>
)
}
export default GlobalProvider