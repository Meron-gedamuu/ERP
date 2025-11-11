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
// export const sampleDocuments = [
//   {
//     name:'Purchase Request',
//     voucherDef:115
//   },
//   {
//     name:'Purchase Order',
//     voucherDef:125
//   },
//     {
//       name:'Goods Recieving',
//       voucherDef:126,
//     },
//     {
//       name:'Credit Goods Recieving',
//       voucherDef:126,
//     },
//     {
//       name:'Store issue',
//       voucherDef:118
//     },
//     {
//       name:'Stock Adjustment',
//       voucherDef:121
//     },
//     {
//       name:'Store Request',
//       voucherDef:116
//     },
//     {
//       name:'Store Return ',
//       voucherDef:120
//     },
//     {
//       name:'Get Pass',
//       voucherDef:133,
//     },
//     {
//       name:'Damaged store transfer',
//       voucherDef:310,
//     },
//     {
//       name:'Disposal',
//       voucherDef:191,
//     },
//     {
//       name:'Count Document',
//       voucherDef:109
//     },
//     {
//       name:'Proforma invoice',
//       voucherDef:103
//     },
//   ]