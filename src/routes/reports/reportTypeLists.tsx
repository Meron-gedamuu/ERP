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
import SalesChannelReconciliationReport from "./planASalesReport/salesChannelReconciliation"
import ChangeHistoryReport from "./auditReport/changeHistoryReport"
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
    const outputArr: any[] = []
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
    const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
    if (hostname.startsWith('abgk-transport') || hostname.startsWith('abkg-transport')) {
        const paymentIdx = outputArr.findIndex((output: any) => output?.type === 'Payment Report');
        if (paymentIdx > 0) {
            const [paymentGroup] = outputArr.splice(paymentIdx, 1);
            outputArr.unshift(paymentGroup);
        }
    }
    return outputArr
}
interface ReportTypeList {
    id: number,
    name: string,
    type: string,
    module?: string,
    createdBy: string,
    reportPath: string,
    hidden: boolean,
    reportUi: () => ReactNode
}
const access = JSON.parse(localStorage.getItem('access') as string)

// Document Reports
export const hasSummerizedByItemAccess = access?.find((acc: any) => acc.description === 'Summerized by Item')
console.log('hasSummerizedByItemAccess', hasSummerizedByItemAccess)
export const hasSummerizedByConsigneeAccess = access?.find((acc: any) => acc.description === 'Summerized by Consignee')
export const hasCategorizedAndSummerizedByItemAccess = access?.find((acc: any) => acc.description === 'Categorized and Summerized by Item')
export const hasCategorizedByItemAndSummerizedByConsigneeAccess = access?.find((acc: any) => acc.description === 'Categorized by Item and summerized by Consignee')
export const hasCategorizedByConsigneeAndSummerizedByItemAccess = access?.find((acc: any) => acc.description === 'Categorized by Consignee and summerized by Item')
export const hasRemovedItemAccess = access?.find((acc: any) => acc.description === 'Removed Item')
export const hasCategorizedByDocumentSummerizedByItemAccess = access?.find((acc: any) => acc.description === 'Categorized by Document summerized by Item')
export const hasSummerizedByPaymentMethodAccess = access?.find((acc: any) => acc.description === 'Summerized By Payment Method')
export const hasParentAndSubcategorySummaryAccess = access?.find((acc: any) => acc.description === 'Parent and Subcategory Summary')
export const hasDailySalesReportAccess = access?.find((acc: any) => acc.description === 'Daily Sales Report')
export const hasSummerizedDailySalesReportAccess = access?.find((acc: any) => acc.description === 'Summerized Daily Sales Report')

// Stock Reports
export const hasStockBalanceReportAccess = access?.find((acc: any) => acc.description === 'Stock Balance Report')
export const hasUnderOverReportAccess = access?.find((acc: any) => acc.description === 'Under Over Report')
export const hasBinCardReportAccess = access?.find((acc: any) => acc.description === 'Bin Card Report')
export const hasSerialBinCardReportAccess = access?.find((acc: any) => acc.description === 'Serial Bin Card Report')
export const hasExpiredItemsReportAccess = access?.find((acc: any) => acc.description === 'Expired Items Report')
export const hasMinStockLevelReportAccess = access?.find((acc: any) => acc.description === 'Min Stock Level Report')
export const hasBeggningReportAccess = access?.find((acc: any) => acc.description === 'Beggning Report')

// General Reports
export const hasReferenceReportAccess = access?.find((acc: any) => acc.description === 'Reference Report')
export const hasPriceOverrideReportAccess = access?.find((acc: any) => acc.description === 'Price Override Report')

// General Sales Reports
export const hasSummerizedSalesReportAccess = access?.find((acc: any) => acc.description === 'Summerized Sales Report')
export const hasDetailedSalesReportAccess = access?.find((acc: any) => acc.description === 'Detailed Sales Report')

// Payment Reports
export const hasPaymentTrackingAccess = access?.find((acc: any) => acc.description === 'Payment Tracking')
export const hasPaymentStatusAccess = access?.find((acc: any) => acc.description === 'Payment Status')
export const hasStudentPaymentReportAccess = access?.find((acc: any) => acc.description === 'Student Payment Report')
export const hasVehicleCommissionReportAccess = access?.find((acc: any) => acc.description === 'ወተመህ Revenue Report')
export const hasWetemehRevenueReportAccess = hasVehicleCommissionReportAccess

// Receivable Reports
export const hasReceivableAgingSummaryAccess = access?.find((acc: any) => acc.description === 'Receivable Aging Summary')
export const hasEnhancedArAgingAnalysisAccess = access?.find((acc: any) => acc.description === 'Enhanced AR Aging Analysis')
export const hasReceivableDetailAccess = access?.find((acc: any) => acc.description === 'Receivable Detail')

// Payable Reports
export const hasPayableAgingSummaryAccess = access?.find((acc: any) => acc.description === 'Payable Aging Summary')
export const hasPayableDetailAccess = access?.find((acc: any) => acc.description === 'Payable Detail')
export const hasSummerizedByUserAccess = access?.find((acc: any) => acc.description === 'Categorized by User and summerized by Item')
export const hasCategorizedByUserSummerizedByItem = access?.find((acc: any) => acc.description === 'Categorized By User Summerized By Item')
export const reportTypes: ReportTypeList[] = [
    {
        id: 1,
        name: 'Summerized by Item',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/summerizedByItem',
        hidden: !hasSummerizedByItemAccess,
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 2,
        name: 'Summerized by Consignee',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/summerizedByConsignee',
        hidden: !hasSummerizedByConsigneeAccess,
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 3,
        name: 'Categorized and Summerized by Item',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/categorizedAndSummerizedByItem',
        hidden: !hasCategorizedAndSummerizedByItemAccess,
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 4,
        name: 'Categorized by Item and summerized by Consignee',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/categorizedAndSummerizedByConsignee',
        hidden: !hasCategorizedByItemAndSummerizedByConsigneeAccess,
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 5,
        name: 'Categorized by Consignee and summerized by Item',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/categorizedByConsigneeAndSummerizedByItem',
        hidden: !hasCategorizedByConsigneeAndSummerizedByItemAccess,
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 14,
        name: 'Removed Item',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/removedItem',
        hidden: !hasRemovedItemAccess,
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 21,
        name: 'Categorized by Document summerized by Item',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/categorizedByDocumentSummerizedByItem',
        hidden: !hasCategorizedByDocumentSummerizedByItemAccess,
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 15,
        name: 'Summerized By Payment Method',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/summerizedByPaymentMethod',
        hidden: !hasSummerizedByPaymentMethodAccess,
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 25,
        name: 'Parent and Subcategory Summary',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/parentAndSubcategorySummary',
        hidden: !hasParentAndSubcategorySummaryAccess,
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 26,
        name: 'Daily Sales Report',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/dailySalesReport',
        hidden: !hasDailySalesReportAccess,
        reportUi: () => <NewDocumentReport />
    },
    {
        id: 6,
        name: 'Stock Balance Report',
        type: 'Stock Report',
        createdBy: 'System Generated',
        reportPath: '/stockBalance',
        hidden: !hasStockBalanceReportAccess,
        reportUi: () => <StockBalanceReport />
    },
    {
        id: 66,
        name: 'Under Over Report',
        type: 'Stock Report',
        createdBy: 'System Generated',
        reportPath: '/underover',
        hidden: !hasUnderOverReportAccess,
        reportUi: () => <UnderOverReport />
    },
    {
        id: 7,
        name: 'Bin Card Report',
        type: 'Stock Report',
        createdBy: 'System Generated',
        reportPath: '/binCard',
        hidden: !hasBinCardReportAccess,
        reportUi: () => <BinCardReport />
    },
    {
        id: 8,
        name: 'Serial Bin Card Report',
        type: 'Stock Report',
        createdBy: 'System Generated',
        reportPath: '/serialBinCard',
        hidden: !hasSerialBinCardReportAccess,
        reportUi: () => <SerialBinCardReport />
    },
    {
        id: 8,
        name: 'Expired Items Report',
        type: 'Stock Report',
        createdBy: 'System Generated',
        reportPath: '/expiredItems',
        hidden: !hasExpiredItemsReportAccess,
        reportUi: () => <ExpiredItemsReport />
    },
    {
        id: 9,
        name: 'Min Stock Level Report',
        type: 'Stock Report',
        createdBy: 'System Generated',
        reportPath: '/minStockLevel',
        hidden: !hasMinStockLevelReportAccess,
        reportUi: () => <MinStockLevelReport />
    },
    {
        id: 10,
        name: 'Beggning Report',
        type: 'Stock Report',
        createdBy: 'System Generated',
        reportPath: '/beggning',
        hidden: !hasBeggningReportAccess,
        reportUi: () => <BeggningBalanceReport />
    },
    {
        id: 11,
        name: 'Reference Report',
        type: 'General Report',
        createdBy: 'System Generated',
        reportPath: '/reference',
        hidden: !hasReferenceReportAccess,
        reportUi: () => <ReferenceReport />
    },
    {
        id: 12,
        name: 'Summerized Sales Report',
        type: 'Genearl Sales Report',
        createdBy: 'System Generated',
        reportPath: '/summerizedSalesReport',
        hidden: !hasSummerizedSalesReportAccess,
        reportUi: () => <SummerizedSalesReport />
    },
    {
        id: 13,
        name: 'Detailed Sales Report',
        type: 'Genearl Sales Report',
        createdBy: 'System Generated',
        reportPath: '/detailedSalesReport',
        hidden: !hasDetailedSalesReportAccess,
        reportUi: () => <DetailedSalesReport />
    },
    {
        id: 29,
        name: 'Sales Channel Reconciliation',
        type: 'Genearl Sales Report',
        createdBy: 'System Generated',
        reportPath: '/salesChannelReconciliation',
        hidden: false,
        reportUi: () => <SalesChannelReconciliationReport />
    },
    {
        id: 30,
        name: 'Change History Report',
        type: 'Audit Report',
        createdBy: 'System Generated',
        reportPath: '/changeHistoryReport',
        hidden: false,
        reportUi: () => <ChangeHistoryReport />
    },
    {
        id: 20,
        name: 'Payment Tracking',
        type: 'Payment Report',
        createdBy: 'System Generated',
        reportPath: '/paymentReport',
        hidden: !hasPaymentTrackingAccess,
        reportUi: () => <PaymentTrackingReport />
    },
    {
        id: 22,
        name: 'Payment Status',
        type: 'Payment Report',
        createdBy: 'System Generated',
        reportPath: '/paymentStatus',
        hidden: !hasPaymentStatusAccess,
        reportUi: () => <PaymentStatusReport />
    },
    {
        id: 27,
        name: 'Student Payment Report',
        type: 'Payment Report',
        createdBy: 'System Generated',
        reportPath: '/studentPaymentReport',
        hidden: !hasStudentPaymentReportAccess,
        reportUi: () => <StudentPaymentReport />
    },
    {
        id: 28,
        name: 'ወተመህ Revenue Report',
        type: 'Payment Report',
        createdBy: 'System Generated',
        reportPath: '/vehicleCommissionReport',
        hidden: !hasVehicleCommissionReportAccess,
        reportUi: () => <VehicleCommissionReport />
    },
    {
        id: 14,
        name: 'Receivable Aging Summary',
        type: 'Receivable Report',
        createdBy: 'System Generated',
        reportPath: '/receivableSummary',
        hidden: !hasReceivableAgingSummaryAccess,
        reportUi: () => <AgingSummaryReport type="receivable" title="Receivable Aging Summary" />
    },
    {
        id: 18,
        name: 'Enhanced AR Aging Analysis',
        type: 'Receivable Report',
        createdBy: 'System Generated',
        reportPath: '/creditAndCollectionAging',
        hidden: !hasEnhancedArAgingAnalysisAccess,
        reportUi: () => <CreditAndCollectionAgingReport title="Enhanced AR Aging Analysis" />
    },
    {
        id: 15,
        name: 'Receivable Detail',
        type: 'Receivable Report',
        createdBy: 'System Generated',
        reportPath: '/receivableDetail',
        hidden: !hasReceivableDetailAccess,
        reportUi: () => <ReceivableDetailReport type="receivable" title="Receivable Detail" />
    },
    {
        id: 16,
        name: 'Payable Aging Summary',
        type: 'Payable Report',
        createdBy: 'System Generated',
        reportPath: '/payableSummary',
        hidden: !hasPayableAgingSummaryAccess,
        reportUi: () => <AgingSummaryReport type="payable" title="Payable Aging Summary" />
    },
    {
        id: 17,
        name: 'Payable Detail',
        type: 'Payable Report',
        createdBy: 'System Generated',
        reportPath: '/payableDetail',
        hidden: !hasPayableDetailAccess,
        reportUi: () => <ReceivableDetailReport type="payable" title="Payable Detail" />
    },
    {
        id: 19,
        name: 'Price Override Report',
        type: 'General Report',
        createdBy: 'System Generated',
        reportPath: '/priceOverride',
        hidden: !hasPriceOverrideReportAccess,
        reportUi: () => <PriceOverrideReport />
    },
    {
        id: 22,
        name: 'Summerized by User',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/summerizedByUser',
        reportUi: () => <NewDocumentReport />,
        hidden: !hasSummerizedByUserAccess,
    },
    {
        id: 23,
        name: 'Categorized by User and summerized by Item',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/categorizedByUserAndSummerizedByItem',
        reportUi: () => <NewDocumentReport />,
        hidden: !hasCategorizedByUserSummerizedByItem,
    },
    {
        id: 27,
        name: 'Summarized Daily Sales Report',
        type: 'Document Report',
        createdBy: 'System Generated',
        reportPath: '/summarizedDailySalesReport',
        hidden: !hasSummerizedDailySalesReportAccess,
        reportUi: () => <NewDocumentReport />
    },

]
export const groupedReport = groupReport(reportTypes.filter(rep => !rep.hidden))
export default reportTypes.filter(rep => !rep.hidden)