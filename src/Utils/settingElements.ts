import { groupedDocuments } from "./sampleDocuments"
const orgnSettngs = [
   {
    description:"Organization",
    children:[
        {
            label:'Profile',
            path:'profile'
          },
          {
            label:'Branches',
            path:'branches',
          },
          {
            label:'Warehouses',
            path:'warehouse'
          },
          {
            label:'Branding',
            path:'branding'
          }
    ]
   },
]
const otherSettings = [
    {
        description:"Item",
        children:[
            {
                label:'Item',
                path:'item'
            }
        ]
       },
       {
        description:'Consignee',
        children:[
            {
                label:"Customer",
                path:'customer'
               },
               {
                label:"Supplier",
                path:'customer'
               }
        ]
       },
       {
        description:'Users & Roles',
        children:[
            {
                label:"Users",
                path:'users'
               },
               {
                label:"Roles",
                path:'roles'
               }
        ]
       }
]
const documentSettings = groupedDocuments?.map((doc:any)=>(
    {
        description:doc?.moduleDescription,
        children:doc?.documents?.map((d:any)=>(
            {
                label:d?.name,
                path:`documents/${d?.name?.toLowerCase()}`
            }
        ))
    }
))
const settingElements = orgnSettngs.concat(documentSettings).concat(otherSettings)
export default settingElements