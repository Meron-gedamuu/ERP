import SummerizedByItem from "../routes/reports/documentReport/reportTypes/summerizedByItem"
import CategorizedAndSummrizedByItem from "../routes/reports/documentReport/reportTypes/categorizedAndSummerizedByItem"
import SummerizedByConsignee from "../routes/reports/documentReport/reportTypes/summerizedByConsignee"
import CategorizedByItemAndSummerizedByConsignee from "../routes/reports/documentReport/reportTypes/categorizedByItemAndSummerizedByConsignee"
import CategorizedByConsigneeAndSummerizedByItem from "../routes/reports/documentReport/reportTypes/categorizedByConsigneeAndSummerizedByItem"
import RemovedItemsReport from "../routes/reports/documentReport/reportTypes/removedItemsReport"
import SummerizedByPaymentMethod from "../routes/reports/documentReport/reportTypes/summerizedByPaymentMethod"
import CategorizedByDocumentSummerizedByItem from "../routes/reports/documentReport/reportTypes/categorizedByDocumentSummerizedByItem"
import ParentAndSubcategorySummary from "../routes/reports/documentReport/reportTypes/ParentAndSubcategorySummary"
import DailySalesReport from "../routes/reports/documentReport/reportTypes/dailySalesReport"
import StudentPaymentReport from "../routes/reports/paymentReports/StudentPaymentReport"
import SummerizedByUser from "../routes/reports/documentReport/reportTypes/summerizedByUser"
import CategorizedByUserAndSummerizedByItem from "../routes/reports/documentReport/reportTypes/categorizedByUserAndSummerizedByItem"
import SummarizedDailySalesReport from "../routes/reports/documentReport/reportTypes/summarizedDailySalesReport"

const documentReportTypes = [
  {
    id: 1,
    apiPath: 'summerizedByArticle',
    name: 'Summerized by Item',
    key: "summerizedByItem",
    reportComponent: (data: any, tableId: string, additionalInfo: any) => <SummerizedByItem data={data} tableId={tableId} additionalInfo={additionalInfo} />
  },
  {
    id: 2,
    apiPath: 'summarizedByConsignee',
    name: 'Summerized by Consignee',
    key: 'summerizedByConsignee',
    reportComponent: (data: any, tableId: string, additionalInfo: any) => <SummerizedByConsignee data={data} tableId={tableId} additionalInfo={additionalInfo} />
  },
  {
    id: 3,
    apiPath: 'categorizedAndSummarizedByArticle',
    name: 'Categorized and Summerized by Item',
    key: 'categorizedAndSummerizedByItem',
    reportComponent: (data: any, tableId: string, additionalInfo: any) => <CategorizedAndSummrizedByItem data={data} tableId={tableId} additionalInfo={additionalInfo} />
  },
  {
    id: 4,
    apiPath: 'categorizedByArticleAndSummarizedByConsignee',
    name: 'Categorized by Item and summerized by Consignee',
    key: 'categorizedAndSummerizedByConsignee',
    reportComponent: (data: any, tableId: string, additionalInfo: any) => <CategorizedByItemAndSummerizedByConsignee data={data} tableId={tableId} additionalInfo={additionalInfo} />
  },
  {
    id: 5,
    apiPath: 'categorizedByArticleAndSummarizedByConsignee',
    name: 'Categorized by Consignee and summerized by Item',
    key: 'categorizedByConsigneeAndSummerizedByItem',
    reportComponent: (data: any, tableId: string, additionalInfo: any) => <CategorizedByConsigneeAndSummerizedByItem data={data} tableId={tableId} additionalInfo={additionalInfo} />
  },
  {
    id: 6,
    apiPath: 'void',
    name: 'Removed Items',
    key: 'removedItem',
    reportComponent: (data: any, tableId: string) => <RemovedItemsReport data={data} tableId={tableId} />
  },
  {
    id: 7,
    apiPath: 'payment',
    name: 'Summerized By Payment Method',
    key: 'summerizedByPaymentMethod',
    reportComponent: (data: any, tableId: string) => <SummerizedByPaymentMethod data={data} tableId={tableId} />
  },
  {
    id: 8,
    apiPath: 'articleInVoucher',
    name: 'Categorized by Document summerized by Item',
    key: 'categorizedByDocumentSummerizedByItem',
    reportComponent: (data: any, tableId: string) => <CategorizedByDocumentSummerizedByItem data={data} tableId={tableId} />
  },
  {
    id: 9,
    apiPath: 'summeryByCategory',
    name: 'Parent and Subcategory Summary',
    key: 'parentAndSubcategorySummary',
    reportComponent: (data: any, tableId: string, additionalInfo: any) => <ParentAndSubcategorySummary data={data} tableId={tableId} additionalInfo={additionalInfo} />
  },
  {
    id: 10,
    apiPath: 'getDocumentReport',
    name: 'Daily Sales Report',
    key: 'dailySalesReport',
    reportComponent: (data: any, tableId: string, additionalInfo: any) => (
      <DailySalesReport
        data={data}
        tableId={tableId}
        additionalInfo={additionalInfo}
        selectedColumn={additionalInfo?.selectedColumn}
        selectedColumns={additionalInfo?.selectedColumns}
        columnCount={additionalInfo?.columnCount}
        selectedDate={additionalInfo?.selectedDate}
        documentDef={additionalInfo?.documentDef}
      />
    )
  },
  {
    id: 12,
    apiPath: 'summarizedByUser',
    name: 'Summerized by User',
    key: 'summerizedByUser',
    reportComponent: (data: any, tableId: string, additionalInfo: any) => <SummerizedByUser data={data} tableId={tableId} additionalInfo={additionalInfo} />
  },
  {
    id: 13,
    apiPath: 'categorizedByUserAndSummarizedByArticle',
    name: 'Categorized by User and summerized by Item',
    key: 'categorizedByUserAndSummerizedByItem',
    reportComponent: (data: any, tableId: string, additionalInfo: any) => <CategorizedByUserAndSummerizedByItem data={data} tableId={tableId} additionalInfo={additionalInfo} />
  },
  {
    id: 14,
    apiPath: 'summarizedDailyReport',
    name: 'Summarized Daily Sales Report',
    key: 'summarizedDailySalesReport',
    reportComponent: (data: any, tableId: string, additionalInfo: any) => (
      <SummarizedDailySalesReport
        data={data}
        tableId={tableId}
        additionalInfo={additionalInfo}
      />
    )
  },
  {
    id: 11,
    apiPath: 'personPayment',
    name: 'Student Payment Report',
    key: 'studentPaymentReport',
    reportComponent: () => <StudentPaymentReport />
  },
]
export default documentReportTypes
