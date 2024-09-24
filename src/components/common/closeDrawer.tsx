import { useContext, useEffect } from "react"
import { drawerStateContext } from "../../routes/root"

export default function CloseDrawer(){
    const {setOpen,open} = useContext(drawerStateContext)
    useEffect(()=>{
        if(open){
            setOpen(false)
        }
    },[open])
    return(
        null
    )
}