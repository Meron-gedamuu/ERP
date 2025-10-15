import { createContext } from "react";
import * as React from 'react'
interface IPriceData {
   id:string,
   value:number,
   isDefault:boolean,
   currency:string,
   priority:number,
   formulation?:string,
   relation?:string,
   conversion?:string,
   description:string,
   valueExtnCode?:string
   valueCode?:string,
   servingPlace?:string
}
export const PriceContext = createContext({
    priceData:[] as IPriceData[],
    handlePriceDataAddition:(data:IPriceData)=>{},
    handleSetPriceData:(priceData:IPriceData[])=>{},
    handleRemovePriceData:(id:string)=>{},
    updatePriceData:(data:IPriceData)=>{},
})
export default function PriceProvider({children}:{children:React.ReactNode}){
    const [priceData,setPriceData] = React.useState<IPriceData[]>([])
    const handlePriceDataAddition = (data:IPriceData)=>{
        setPriceData([...priceData,data])
    }
    const handleSetPriceData = (data:IPriceData[])=>{
        setPriceData(data)
    }
    const handleRemovePriceData = (id:string)=>{
        setPriceData(priceData.filter((sc:any)=>sc.id !== id))
      }
      const updatePriceData = (data:IPriceData)=>{
        const {id} = data
        // console.log(id)
        const indexToUpdate = priceData?.findIndex((data:any)=>data?.id === id)
        const priceStateCopy = [...priceData]
        if(indexToUpdate !== -1) {
          priceStateCopy?.splice(indexToUpdate,1,data)
        }
        setPriceData(priceStateCopy)
      }
    return (
        <PriceContext.Provider value={{priceData,handlePriceDataAddition,handleSetPriceData,handleRemovePriceData,updatePriceData}}>
            {children}
        </PriceContext.Provider>
    )
}