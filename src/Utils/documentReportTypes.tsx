import SummerizedByItem from "../routes/reports/documentReport/reportTypes/summerizedByItem"
import CategorizedAndSummrizedByItem from "../routes/reports/documentReport/reportTypes/categorizedAndSummerizedByItem"
import SummerizedByConsignee from "../routes/reports/documentReport/reportTypes/summerizedByConsignee"
const documentReportTypes = [
    {
      id:1,
      apiPath:'summerizedByArticle',
      name:'Summerized by Item',
      reportComponent:(data:any)=><SummerizedByItem data={data}/>
    },
    {
        id:2,
        apiPath:'summarizedByConsignee',
        name:'Summerized by Consignee',
        reportComponent:(data:any)=><SummerizedByConsignee data={data}/>
      },
      {
        id:3,
        apiPath:'categorizedAndSummarizedByArticle',
        name:'Categorized and Summerized by Item',
        reportComponent:(data:any)=><CategorizedAndSummrizedByItem data={data}/>
      },
      // {
      //   id:4,
      //   name:'Voucher Detail Report',
      //  reportComponent:()=><CategorizedAndSummrizedByItem/>
      // }
]
export default documentReportTypes