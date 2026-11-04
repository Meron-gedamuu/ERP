import { ReactNode } from "react"
import StockBalanceReport from "./stockReport/reports/stockBalanceReport"
import ReferenceReport from "./generalReports/referenceReport"
import BinCardReport from "./stockReport/reports/binCardReport"
import SerialBinCardReport from "./stockReport/reports/serialBinCardReport"
import MinStockLevelReport from "./stockReport/reports/stockLevelReport"
import BeggningBalanceReport from "./stockReport/reports/beggningBalanceReport"
import ExpiredItemsReport from "./stockReport/reports/expairedItemsReport"
import NewDocumentReport from "./documentReport/documentReportPage"
import DetailedSalesReport from "./planASalesReport/detailedSalesReport"
import SummerizedSalesReport from "./planASalesReport/summerizedSalesReport"
import AgingSummaryReport from "./receivableReports/receivableAgingSummary"
import ReceivableDetailReport from "./receivableReports/receivableDetail"
import CreditAndCollectionAgingReport from "./receivableReports/creditAndCollectionAgingReport"
import PriceOverrideReport from "./generalReports/priceOverrideReport"
import PaymentTrackingReport from "./paymentReports/paymentTrackingReport"
import PaymentStatusReport from "./paymentReports/paymentStatusReport"
import StudentPaymentReport from "./paymentReports/StudentPaymentReport"
import VehicleCommissionReport from "./paymentReports/vehicleCommissionReport"
import UnderOverReport from "./stockReport/reports/underOverReport"
function groupReport(inputData: any) {
    const outputArr: any = []
    inputData?.forEach((data: any) => {
        const reportExists = outputArr?.findIndex((output: any) => output?.type === data?.type);
        const existingReport = outputArr?.find((output: any) => output?.type === data?.type);
        if (reportExists !== -1) {
            existingReport['reports']?.push(data)
            outputArr?.splice(reportExists, 1, existingReport)
        }
        else {
            outputArr.push({
                type: data?.type,
                reportDescription: data?.name,
                reports: [data]
            })
        }
    })
    return outputArr
}
interface ReportTypeList {
    id: number,
    name: string,
    type: string,
    module?: string,
    createdBy: string,
    reportPath: string,
    reportUi: () => ReactNode
}
export const reportTypes: ReportTypeList[] = [
    {
        id: 1,
        name: 'Summerized by Item',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/summerizedByItem',
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 2,
        name: 'Summerized by Consignee',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/summerizedByConsignee',
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 3,
        name: 'Categorized and Summerized by Item',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/categorizedAndSummerizedByItem',
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 4,
        name: 'Categorized by Item and summerized by Consignee',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/categorizedAndSummerizedByConsignee',
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 5,
        name: 'Categorized by Consignee and summerized by Item',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/categorizedByConsigneeAndSummerizedByItem',
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 14,
        name: 'Removed Item',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/removedItem',
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 21,
        name: 'Categorized by Document summerized by Item',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/categorizedByDocumentSummerizedByItem',
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 15,
        name: 'Summerized By Payment Method',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/summerizedByPaymentMethod',
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 25,
        name: 'Parent and Subcategory Summary',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/parentAndSubcategorySummary',
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 26,
        name: 'Daily Sales Report',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/dailySalesReport',
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 6,
        name: 'Stock Balance Report',
        type: 'Stock Report',
        createdBy: 'System Generated',
        reportPath: '/stockBalance',
        reportUi: () => <StockBalanceReport />
    },
    {
        id: 66,
        name: 'Under Over Report',
        type: 'Stock Report',
        createdBy: 'System Generated',
        reportPath: '/underover',
        reportUi: () => <UnderOverReport />
    },
    {
        id: 7,
        name: 'Bin Card Report',
        type: 'Stock Report',
        createdBy: 'System Generated',
        reportPath: '/binCard',
        reportUi: () => <BinCardReport />
    },
    {
        id: 8,
        name: 'Serial Bin Card Report',
        type: 'Stock Report',
        createdBy: 'System Generated',
        reportPath: '/serialBinCard',
        reportUi: () => <SerialBinCardReport />
    },
    {
        id: 8,
        name: 'Expired Items Report',
        type: 'Stock Report',
        createdBy: 'System Generated',
        reportPath: '/expiredItems',
        reportUi: () => <ExpiredItemsReport />
    },
    {
        id: 9,
        name: 'Min Stock Level Report',
        type: 'Stock Report',
        createdBy: 'System Generated',
        reportPath: '/minStockLevel',
        reportUi: () => <MinStockLevelReport />
    },
    {
        id: 10,
        name: 'Beggning Report',
        type: 'Stock Report',
        createdBy: 'System Generated',
        reportPath: '/beggning',
        reportUi: () => <BeggningBalanceReport />
    },
    {
        id: 11,
        name: 'Reference Report',
        type: 'General Report',
        createdBy: 'System Generated',
        reportPath: '/reference',
        reportUi: () => <ReferenceReport />
    },
    {
        id: 12,
        name: 'Summerized Sales Report',
        type: 'Genearl Sales Report',
        createdBy: 'System Generated',
        reportPath: '/summerizedSalesReport',
        reportUi: () => <SummerizedSalesReport />
    },
    {
        id: 13,
        name: 'Detailed Sales Report',
        type: 'Genearl Sales Report',
        createdBy: 'System Generated',
        reportPath: '/detailedSalesReport',
        reportUi: () => <DetailedSalesReport />
    },
    {
        id: 20,
        name: 'Payment Tracking',
        type: 'Payment Report',
        createdBy: 'System Generated',
        reportPath: '/paymentReport',
        reportUi: () => <PaymentTrackingReport />
    },
    {
        id: 22,
        name: 'Payment Status',
        type: 'Payment Report',
        createdBy: 'System Generated',
        reportPath: '/paymentStatus',
        reportUi: () => <PaymentStatusReport />
    },
    {
        id: 27,
        name: 'Student Payment Report',
        type: 'Payment Report',
        createdBy: 'System Generated',
        reportPath: '/studentPaymentReport',
        reportUi: () => <StudentPaymentReport />
    },
    {
        id: 28,
        name: 'Vehicle Commission Report',
        type: 'Payment Report',
        createdBy: 'System Generated',
        reportPath: '/vehicleCommissionReport',
        reportUi: () => <VehicleCommissionReport />
    },
    {
        id: 14,
        name: 'Receivable Aging Summary',
        type: 'Receivable Report',
        createdBy: 'System Generated',
        reportPath: '/receivableSummary',
        reportUi: () => <AgingSummaryReport type="receivable" title="Receivable Aging Summary" />
    },
    {
        id: 18,
        name: 'Enhanced AR Aging Analysis',
        type: 'Receivable Report',
        createdBy: 'System Generated',
        reportPath: '/creditAndCollectionAging',
        reportUi: () => <CreditAndCollectionAgingReport title="Enhanced AR Aging Analysis" />
    },
    {
        id: 15,
        name: 'Receivable Detail',
        type: 'Receivable Report',
        createdBy: 'System Generated',
        reportPath: '/receivableDetail',
        reportUi: () => <ReceivableDetailReport type="receivable" title="Receivable Detail" />
    },
    {
        id: 16,
        name: 'Payable Aging Summary',
        type: 'Payable Report',
        createdBy: 'System Generated',
        reportPath: '/payableSummary',
        reportUi: () => <AgingSummaryReport type="payable" title="Payable Aging Summary" />
    },
    {
        id: 17,
        name: 'Payable Detail',
        type: 'Payable Report',
        createdBy: 'System Generated',
        reportPath: '/payableDetail',
        reportUi: () => <ReceivableDetailReport type="payable" title="Payable Detail" />
    },
    {
        id: 19,
        name: 'Price Override Report',
        type: 'General Report',
        createdBy: 'System Generated',
        reportPath: '/priceOverride',
        reportUi: () => <PriceOverrideReport />
    },
]
export const groupedReport = groupReport(reportTypes)
export default reportTypes