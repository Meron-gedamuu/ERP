export interface IConversionData {
    uomCode: string,
    uom: string,
    balance: number,
    defaultUom: string,
    defaultUomDescription:string
    remaining: number
}
export default function MergeConversionData(inputData:IConversionData[]){
    const outPutArr:IConversionData[] = []
    inputData.forEach((data)=>{
        // check if data is already in outPutArr
        const existingDataIndex = outPutArr?.findIndex((output)=>output?.uomCode === data?.uomCode)
        const existingData = outPutArr?.find((output)=>output?.uomCode === data?.uomCode)
        // if it exists merge balance and remaining 
        if(existingDataIndex !== -1 && existingData){
             outPutArr.splice(existingDataIndex,1,{...existingData,balance:existingData?.balance + data?.balance,remaining:existingData?.remaining + data?.remaining})
             return;
        }

        outPutArr.push(data)
    })
    return outPutArr
}