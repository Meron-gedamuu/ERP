import * as React from 'react'
import PriceList from './priceList'
import { randomId } from '@mui/x-data-grid-generator'
import { useQuery } from '@tanstack/react-query'
import getLookups from '../../../api/common/getLookups'
interface ValueProps {
    providedPriceValues:any[],
    providedFormulation:any[],
    providedRelation:any[],
    providedConversionData:any[]
}
export default function Value(props:ValueProps){
    const {providedPriceValues,providedConversionData,providedFormulation,providedRelation} = props
    const [priceData,setPriceData] = React.useState<any>([])
    const {data:priceTypes,isLoading} = useQuery({
        queryKey:['pirce_types'],
        queryFn:()=>getLookups('Price Description','CoMP000000003')
      })
    React.useEffect(()=>{
         if(Array.isArray(providedPriceValues) && providedPriceValues?.length>0){
                const priceData = providedPriceValues?.map((price:any)=>{
                  const priceType = priceTypes?.find((type:any)=>type?.code === price?.description)
                  return {
                    id:price?.id ? price?.id : randomId(),
                    value:price?.priceValue,
                    isDefault:price?.isDefault,
                    currency:price?.currency,
                    priority:price?.priority,
                    priceType
                  }
                })
                setPriceData(priceData)
              }
    },[])
    return (
        <PriceList
            priceData={priceData}
            setPriceData={setPriceData}
            conversionData={providedConversionData}
            relationData={providedRelation}
            formulationData={providedFormulation}
            />
    )
}