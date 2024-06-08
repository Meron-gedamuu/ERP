const userDocuments = JSON.parse(localStorage.getItem('userDocuments') as string)
export const  sampleDocuments = userDocuments?.filter((d:any)=>d?.voucherDefinition !== '102')?.map((d:any)=>({
  name:d?.name,
  voucherDef:d?.voucherDefinition
}))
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