import * as React from 'react'
import PriceList from './priceList'
import { randomId } from '@mui/x-data-grid-generator'
import { useQuery } from '@tanstack/react-query'
import getLookups from '../../../api/common/getLookups'
import { PriceContext } from './priceContext'
interface ValueProps {
    providedPriceValues:any[],
    providedFormulation:any[],
    providedRelation:any[],
    providedConversionData:any[]
}

export default function Value(props:ValueProps){
    const {providedPriceValues,providedConversionData,providedFormulation,providedRelation} = props
    const {handleSetPriceData} = React.useContext(PriceContext)
    const {data:priceTypes,isLoading} = useQuery({
        queryKey:['pirce_types'],
        queryFn:()=>getLookups('Price Description','CoMP000000003')
      })
    React.useEffect(()=>{
         if(Array.isArray(providedPriceValues) && providedPriceValues?.length>0){
                const priceData = providedPriceValues?.map((price:any)=>{
                  const priceType = priceTypes?.find((type:any)=>type?.code === price?.description)
                  return {
                    id:price?.id ? price?.id as string : randomId() , 
                    value:price?.priceValue as number,
                    isDefault:price?.isDefault as boolean,
                    currency:price?.currency as string,
                    priority:price?.priority as number,
                    description:price?.extension_description as string,
                    formulation:price?.extension_type?.Formulation as string | undefined, 
                    relation:price?.extension_type?.Relation as string | undefined,
                    conversion:price?.extension_type?.UOM as string | undefined,

                  } 
                })
                handleSetPriceData(priceData)
              }
    },[])
    return (
        <PriceList
            conversionData={providedConversionData}
            relationData={providedRelation}
            formulationData={providedFormulation}
            />
    )
}