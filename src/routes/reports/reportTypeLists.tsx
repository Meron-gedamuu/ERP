interface ReportTypeList {
    id:number,
    name:string,
    type:string,
    module?:string,
    createdBy:string,
    reportPath:string,
}
const reportTypes:ReportTypeList[] = [
    {
        id:1,
        name:'Summerized by Item',
        type:'Document Report',
        createdBy:'System Generated',
        reportPath:'/hello'
    },
    {
        id:2,
        name:'Summerized by Consignee',
        type:'Document Report',
        createdBy:'System Generated',
        reportPath:'/hello'
    },
    {
        id:3,
        name:'Categorized and Summerized by Item',
        type:'Document Report',
        createdBy:'System Generated',
        reportPath:'/hello'
    },
    {
        id:4,
        name:'Categorized by Item and summerized by Consignee',
        type:'Document Report',
        createdBy:'System Generated',
        reportPath:'/hello'
    },
    {
        id:5,
        name:'Categorized by Consignee and summerized by Item',
        type:'Document Report',
        createdBy:'System Generated',
        reportPath:'/hello'
    },
    {
        id:6,
        name:'Stock Balance Report',
        type:'Stock Report',
        createdBy:'System Generated',
        reportPath:'/hello'
    },
    {
        id:7,
        name:'Bin Card Report',
        type:'Stock Report',
        createdBy:'System Generated',
        reportPath:'/hello'
    },
    {
        id:8,
        name:'Serial Bin Card Report',
        type:'Stock Report',
        createdBy:'System Generated',
        reportPath:'/hello'
    },
    {
        id:9,
        name:'Min Stock Level Report',
        type:'Stock Report',
        createdBy:'System Generated',
        reportPath:'/hello'
    },
    {
        id:10,
        name:'Beggning Report',
        type:'Stock Report',
        createdBy:'System Generated',
        reportPath:'/hello'
    }
]
export default reportTypes