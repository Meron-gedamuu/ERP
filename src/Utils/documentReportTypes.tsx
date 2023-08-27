import SummerizedByItem from "../routes/reports/documentReport/reportTypes/summerizedByItem"
import CategorizedAndSummrizedByItem from "../routes/reports/documentReport/reportTypes/categorizedAndSummerizedByItem"
const documentReportTypes = [
    {
      id:1,
      name:'Summerized by Item',
      reportComponent:()=><SummerizedByItem/>
    },
    // {
    //     id:2,
    //     name:'Summerized by Consignee',
    //     reportComponent:()=><CategorizedAndSummrizedByItem/>
    //   },
      {
        id:3,
        name:'Categorized and Summerized by Item',
        reportComponent:()=><CategorizedAndSummrizedByItem/>
      },
      // {
      //   id:4,
      //   name:'Voucher Detail Report',
      //  reportComponent:()=><CategorizedAndSummrizedByItem/>
      // }
]
export default documentReportTypes