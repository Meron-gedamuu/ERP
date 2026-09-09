function groupByModule(inputData:any){
const outputArr:any = []
inputData?.forEach((data:any)=>{
const moduleExists = outputArr?.findIndex((output:any)=>output?.module === data?.module);
const existingModule = outputArr?.find((output:any)=>output?.module === data?.module);
if(moduleExists !== -1){
  existingModule['documents']?.push(data)
  outputArr?.splice(moduleExists,1,existingModule)
}
else {
  outputArr.push({
    module:data?.module,
    moduleDescription:data?.moduleDescription,
    documents:[data]
  })
}
})
return outputArr
}
export const userDocuments = JSON.parse(localStorage.getItem('userDocuments') as string)
 const  sampleDocuments = userDocuments?.filter((d:any)=>d?.voucherDefinition !== '102')?.map((d:any)=>({
  name:d?.name,
  voucherDef:d?.voucherDefinition,
  isLineitem:d?.isLineitem,
  documentFilterCriteria:d?.documentFilterCriteria
}))
const groupedDocuments = groupByModule(userDocuments?.filter((d:any)=>d?.voucherDefinition !== '102'));
export  {
  sampleDocuments,
  groupedDocuments
}