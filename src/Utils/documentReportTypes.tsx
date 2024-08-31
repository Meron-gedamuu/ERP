import SummerizedByItem from "../routes/reports/documentReport/reportTypes/summerizedByItem"
import CategorizedAndSummrizedByItem from "../routes/reports/documentReport/reportTypes/categorizedAndSummerizedByItem"
import SummerizedByConsignee from "../routes/reports/documentReport/reportTypes/summerizedByConsignee"
import CategorizedByItemAndSummerizedByConsignee from "../routes/reports/documentReport/reportTypes/categorizedByItemAndSummerizedByConsignee"
import CategorizedByConsigneeAndSummerizedByItem from "../routes/reports/documentReport/reportTypes/categorizedByConsigneeAndSummerizedByItem"
const documentReportTypes = [
    {
      id:1,
      apiPath:'summerizedByArticle',
      name:'Summerized by Item',
      key:"summerizedByItem",
      reportComponent:(data:any)=><SummerizedByItem data={data}/>
    },
    {
        id:2,
        apiPath:'summarizedByConsignee',
        name:'Summerized by Consignee',
        key:'summerizedByConsignee',
        reportComponent:(data:any)=><SummerizedByConsignee data={data}/>
      },
      {
        id:3,
        apiPath:'categorizedAndSummarizedByArticle',
        name:'Categorized and Summerized by Item',
        key:'categorizedAndSummerizedByItem',
        reportComponent:(data:any)=><CategorizedAndSummrizedByItem data={data}/>
      },
      {
        id:4,
        apiPath:'categorizedByArticleAndSummarizedByConsignee',
        name:'Categorized by Item and summerized by Consignee',
        key:'categorizedAndSummerizedByConsignee',
       reportComponent:(data:any)=><CategorizedByItemAndSummerizedByConsignee data={data}/>
      },
      {
        id:5,
        apiPath:'categorizedByArticleAndSummarizedByConsignee',
        name:'Categorized by Consignee and summerized by Item',
        key:'categorizedByConsigneeAndSummerizedByItem',
       reportComponent:(data:any)=><CategorizedByConsigneeAndSummerizedByItem data={data}/>
      }
]
export default documentReportTypes