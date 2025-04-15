import SummerizedByItem from "../routes/reports/documentReport/reportTypes/summerizedByItem"
import CategorizedAndSummrizedByItem from "../routes/reports/documentReport/reportTypes/categorizedAndSummerizedByItem"
import SummerizedByConsignee from "../routes/reports/documentReport/reportTypes/summerizedByConsignee"
import CategorizedByItemAndSummerizedByConsignee from "../routes/reports/documentReport/reportTypes/categorizedByItemAndSummerizedByConsignee"
import CategorizedByConsigneeAndSummerizedByItem from "../routes/reports/documentReport/reportTypes/categorizedByConsigneeAndSummerizedByItem"
import RemovedItemsReport from "../routes/reports/documentReport/reportTypes/removedItemsReport"
import SummerizedByPaymentMethod from "../routes/reports/documentReport/reportTypes/summerizedByPaymentMethod"
const documentReportTypes = [
    {
      id:1,
      apiPath:'summerizedByArticle',
      name:'Summerized by Item',
      key:"summerizedByItem",
      reportComponent:(data:any,tableId:string)=><SummerizedByItem data={data} tableId={tableId}/>
    },
    {
        id:2,
        apiPath:'summarizedByConsignee',
        name:'Summerized by Consignee',
        key:'summerizedByConsignee',
        reportComponent:(data:any,tableId:string)=><SummerizedByConsignee data={data} tableId={tableId}/>
      },
      {
        id:3,
        apiPath:'categorizedAndSummarizedByArticle',
        name:'Categorized and Summerized by Item',
        key:'categorizedAndSummerizedByItem',
        reportComponent:(data:any,tableId:string)=><CategorizedAndSummrizedByItem data={data} tableId={tableId}/>
      },
      {
        id:4,
        apiPath:'categorizedByArticleAndSummarizedByConsignee',
        name:'Categorized by Item and summerized by Consignee',
        key:'categorizedAndSummerizedByConsignee',
       reportComponent:(data:any,tableId:string)=><CategorizedByItemAndSummerizedByConsignee data={data} tableId={tableId}/>
      },
      {
        id:5,
        apiPath:'categorizedByArticleAndSummarizedByConsignee',
        name:'Categorized by Consignee and summerized by Item',
        key:'categorizedByConsigneeAndSummerizedByItem',
       reportComponent:(data:any,tableId:string)=><CategorizedByConsigneeAndSummerizedByItem data={data} tableId={tableId}/>
      },
      {
        id:6,
        apiPath:'void',
        name:'Removed Items',
        key:'removedItem',
       reportComponent:(data:any,tableId:string)=><RemovedItemsReport data={data} tableId={tableId}/>
      } ,
      {
        id:7,
        apiPath:'payment',
        name:'Summerized By Payment Method',
        key:'summerizedByPaymentMethod',
       reportComponent:(data:any,tableId:string)=><SummerizedByPaymentMethod data={data} tableId={tableId}/>
      },
]
export default documentReportTypes