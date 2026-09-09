import React, { Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import Root from './routes/root'
import { ThemeContextProvider } from './contexts/ThemeContext';
import Index from './routes/index';
import DocumentBrowser from './routes/v/documentBrowser'
import {
  createBrowserRouter,
  RouterProvider
} from 'react-router-dom'
import '@fontsource/poppins';
import { CssBaseline, Table, ThemeProvider } from '@mui/material';
import './index.css'
import GlobalProvider from './components/context/branchContext';
import { QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import AuthLayout from './components/layout/authLayout';
import Loading from './components/common/loading';
import NonLineItemDocumentForm from './routes/v/nonLIneItemDocumentPrepareForm';
import registerServiceWorker from './registerServiceWorker';
import Signin from './routes/auth/signin';
import { Toaster } from 'react-hot-toast';
import EmployeeForm from './routes/employee/employeeForm';
import HrSession from './routes/hr/session';
import HrShift from './routes/hr/shift';
import HrShiftForm from './routes/hr/shift/shiftForm';
import AttendanceLog from './routes/hr/attendanceSheet/attendanceLog';
import DeviceManagement from './routes/device/DeviceManagement';
import Category from './routes/warehouse/category';
import AttendanceAnalysis from './routes/hr/attendanceSheet/attendanceAnlaysis';
import HrRules from './routes/hr/rules';
import TableManagement from './routes/restaurant/TableManagement';
import WaiterManagement from './routes/restaurant/WaiterManagement';
import UOM from './routes/uom';
const Schedule = React.lazy(() => import('./routes/schedule'));
import WeightBridge from './routes/weightBridge';
import { userAcceses } from './Utils/sideNavigations'
import Error from './components/common/error';
import BatchReport from './components/common/readyMixBatchReport';
import { theme } from './theme';
import OrderMgmt from './routes/schedule/orderMgmt';
import EInvoiceSample from './components/V/preview/einvoiceSample';
import SalesReceiptEinvoiceSample from './components/V/preview/salesReceiptEinvoiceSample';
import DatagridTestPage from './routes/test/datagridTest';
import SettingProvider from './routes/settings/settingContext';
import PdfTest from './routes/test/pdfTest';
// const ReportList = React.lazy(()=>import('./routes/reports/stockReport/reportList'))
const ItemList = React.lazy(() => import('./routes/item'))
const SetList = React.lazy(() => import('./routes/warehouse/sets'))
const Store = React.lazy(() => import('./routes/store'))
const Employees = React.lazy(() => import('./routes/employee'))
// const DocumentReports = React.lazy(()=>import('./routes/reports/documentReport'))
const Consignees = React.lazy(() => import('./routes/consignee'))
// import PeriodList from './routes/period';
const InventoryCount = React.lazy(() => import('./routes/inventoryCount'))
const ItemForm = React.lazy(() => import('./routes/item/itemForm'))
const SetForm = React.lazy(() => import('./routes/warehouse/sets/setForm'))
const Orders = React.lazy(() => import('./routes/orders'))
const OrderForm = React.lazy(() => import('./routes/orders/orderForm'))
const ReportCenter = React.lazy(() => import('./routes/reports'))
const SummerizedSalesReport = React.lazy(() => import('./routes/reports/planASalesReport/summerizedSalesReport'))
const DetailedSalesReport = React.lazy(() => import('./routes/reports/planASalesReport/detailedSalesReport'))
const SalesReport = React.lazy(() => import('./routes/reports/planASalesReport'))
const ReportPage = React.lazy(() => import('./routes/reports/reportPage'))
const SettingIndex = React.lazy(() => import('./routes/settings'))
const SettingsRoot = React.lazy(() => import('./routes/settings/settingsRoot'))
const AccountSettings = React.lazy(() => import('./routes/accountSettings'))
const MainSettingPage = React.lazy(() => import('./routes/settings/mainSettingPage'))
const ItemSettings = React.lazy(() => import('./routes/settings/item'))
const DocumentSetting = React.lazy(() => import('./routes/settings/documents'))
const Users = React.lazy(() => import('./routes/settings/users'))
const Roles = React.lazy(() => import('./routes/settings/roles'))
const Branding = React.lazy(() => import('./routes/settings/branding'))
const MainDocumentForm = React.lazy(() => import('./routes/v/documentPrepareForm'))
const OrganaizationProfile = React.lazy(() => import('./routes/settings/orgnProfile'))
const ConsigneeForm = React.lazy(() => import('./routes/consignee/consigneeForm'))
const AttendanceAnalysisSummary = React.lazy(() => import('./routes/hr/attendanceSheet/attendanceAnlaysisSummary'))
const OT = React.lazy(() => import('./routes/hr/attendanceSheet/ot'))
const OvertTimeReport = React.lazy(() => import('./routes/hr/attendanceSheet/ot/otReport'))
const OTApproval = React.lazy(() => import('./routes/hr/attendanceSheet/ot/otApproval'))
const LeaveDefinitionForm = React.lazy(() => import('./routes/hr/attendanceSheet/leave/leaveDefinitionForm'))
const HrItemsList = React.lazy(() => import('./routes/hr/hrItems'))
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
    }
  },
  queryCache: new QueryCache({
    onError: (error) => {
    }
  }),
})
queryClient.setQueryDefaults([], {
  refetchOnWindowFocus: false,
})
const {
  hasItemGeneralTab,
  hasProductGeneralTab,
  hasProductCategoryAccess,
  hasCategoryAccess,
  hasStockReportAccess,
  hasDocumentReportAccess,
  hasCountPrevilage,
  hasAttendanceAnalysisAccess,
  hasAttendanceLogAccess,
  hasEmployeeGeneralAccess,
  hasCustomerGeneralAccess,
  hasSupplierGeneralAccess,
  hasHrSessionAccess,
  hasRestaurantTableMgmtAccess,
  hasHrShiftAccess,
  hasHrRulesAccess,
} = userAcceses
const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <AuthLayout><Root /></AuthLayout>,
      errorElement: <Error />,
      children: [
        {
          index: true,
          element: <Index />,
        },

        {
          path: 'document/:title/view',
          element: <AuthLayout><DocumentBrowser /></AuthLayout>
        },
        {
          path: 'pdfTest',
          element: <AuthLayout><PdfTest /></AuthLayout>
        },
        {
          path: 'datagridTest',
          element: <AuthLayout><DatagridTestPage /></AuthLayout>
        },
        {
          path: 'document/:docTitle/new',
          element: <AuthLayout><MainDocumentForm mode='CREATE' /></AuthLayout>
        },
        {
          path: 'document/:docTitle/newNL',
          element: <AuthLayout><NonLineItemDocumentForm mode='CREATE' /></AuthLayout>
        },
        {
          path: 'document/:docTitle/:code?/edit',
          element: <AuthLayout><MainDocumentForm mode='EDIT' /></AuthLayout>
        },
        {
          path: 'document/:docTitle/:code?/reference',
          element: <AuthLayout><MainDocumentForm mode='REFERENCE' /></AuthLayout>
        },
        {
          path: 'document/:docTitle/:code?/editNL',
          element: <AuthLayout><NonLineItemDocumentForm mode='EDIT' /></AuthLayout>
        },
        {
          path: 'document/:docTitle/:code?/referenceNL',
          element: <AuthLayout><NonLineItemDocumentForm mode='REFERENCE' /></AuthLayout>
        },
        {
          path: 'salesReport',
          element: <AuthLayout><SalesReport /></AuthLayout>,
          children: [
            {
              index: true,
              element: <AuthLayout><SummerizedSalesReport /></AuthLayout>
            },
            {
              path: 'detailedSalesReport',
              element: <AuthLayout><DetailedSalesReport /></AuthLayout>
            },
          ]
        },
        {
          path: 'reports',
          element: <AuthLayout routeGuard={Boolean(hasDocumentReportAccess) || Boolean(hasStockReportAccess)}><ReportCenter /></AuthLayout>
        },
        {
          path: 'reports/:reportType',
          element: <AuthLayout><ReportPage /></AuthLayout>
        },
        {
          path: 'employees',
          element: <AuthLayout><Employees /></AuthLayout>
        },
        {
          path: 'employees/new',
          element: <AuthLayout routeGuard={Boolean(hasEmployeeGeneralAccess)}><EmployeeForm mode='CREATE' makeUser /></AuthLayout>
        },
        {
          path: 'employees/edit/:code',
          element: <AuthLayout routeGuard={Boolean(hasEmployeeGeneralAccess)}><EmployeeForm mode='EDIT' makeUser /></AuthLayout>
        },
        {
          path: 'items',
          element: <AuthLayout routeGuard={Boolean(hasItemGeneralTab)}><ItemList reference={1} description='Items' /></AuthLayout>
        },
        {
          path: 'products',
          element: <AuthLayout routeGuard={Boolean(hasProductGeneralTab)}><ItemList reference={2} description='Products' /></AuthLayout>
        },
        {
          path: 'properties',
          element: <AuthLayout routeGuard={true}><ItemList reference={4} description='Properties' /></AuthLayout>
        },
        {
          path: 'sets',
          element: <AuthLayout routeGuard={true}><SetList /></AuthLayout>
        },
        {
          path: 'items/category',
          element: <AuthLayout routeGuard={Boolean(hasCategoryAccess)}><Category reference={1} description={'Item Category'} /></AuthLayout>
        },
        {
          path: 'products/category',
          element: <AuthLayout routeGuard={Boolean(hasProductCategoryAccess)}><Category reference={2} description={'Product Category'} /></AuthLayout>
        },
        {
          path: 'items/newItem',
          element: <AuthLayout routeGuard={Boolean(hasItemGeneralTab)}><ItemForm mode="CREATE" reference={1} description={'Item'} /></AuthLayout>
        },
        {
          path: 'items/editItem/:code',
          element: <AuthLayout routeGuard={Boolean(hasItemGeneralTab)}><ItemForm mode='EDIT' reference={1} description={'Item'} /></AuthLayout>
        },
        {
          path: 'sets/newSet',
          element: <AuthLayout routeGuard={true}><SetForm mode="CREATE" /></AuthLayout>
        },
        {
          path: 'sets/editSet/:code',
          element: <AuthLayout routeGuard={true}><SetForm mode='EDIT' /></AuthLayout>
        },
        {
          path: 'properties/newProperty',
          element: <AuthLayout routeGuard={true}><ItemForm reference={4} mode="CREATE" description={'Property'} /></AuthLayout>
        },
        {
          path: 'properties/editProperty/:code',
          element: <AuthLayout routeGuard={true}><ItemForm mode='EDIT' reference={4} description={'Property'} /></AuthLayout>
        },
        {
          path: 'properties/category',
          element: <AuthLayout routeGuard={true}><Category reference={4} description={'Property Category'} /></AuthLayout>
        },
        {
          path: 'products/newProduct',
          element: <AuthLayout routeGuard={Boolean(hasProductGeneralTab)}><ItemForm mode="CREATE" reference={2} description={'Product'} /></AuthLayout>
        },
        {
          path: 'products/editProduct/:code',
          element: <AuthLayout routeGuard={Boolean(hasProductGeneralTab)}><ItemForm mode='EDIT' reference={2} description={'Product'} /></AuthLayout>
        },
        {
          path: 'hr/hrItems',
          element: <AuthLayout routeGuard={false}><HrItemsList /></AuthLayout>
        },
        {
          path: 'schedule',
          element: <AuthLayout><Schedule showHeader /></AuthLayout>
        },
        {
          path: 'schedule/orderMgmt',
          element: <AuthLayout><OrderMgmt /></AuthLayout>
        },

        {
          path: 'hr/session',
          element: <AuthLayout routeGuard={Boolean(hasHrSessionAccess)}><HrSession /></AuthLayout>
        },
        {
          path: '/restaurant/tables',
          element: <AuthLayout routeGuard={Boolean(hasRestaurantTableMgmtAccess)}><TableManagement /></AuthLayout>
        },
        {
          path: '/uom',
          element: <AuthLayout><UOM /></AuthLayout>
        },
        {
          path: '/reswaiters',
          element: <AuthLayout><WaiterManagement /></AuthLayout>
        },
        {
          path: 'hr/shift',
          element: <AuthLayout routeGuard={Boolean(hasHrShiftAccess)}><HrShift /></AuthLayout>
        },
        {
          path: 'hr/shift/new',
          element: <AuthLayout routeGuard={Boolean(hasHrShiftAccess)}><HrShiftForm /></AuthLayout>
        },
        {
          path: 'hr/attendance/attendanceLog',
          element: <AuthLayout routeGuard={Boolean(hasAttendanceLogAccess)}><AttendanceLog /></AuthLayout>
        },
        {
          path: 'hr/attendance/attendanceAnalysis',
          element: <AuthLayout routeGuard={Boolean(hasAttendanceAnalysisAccess)}><AttendanceAnalysis /></AuthLayout>
        },
        {
          path: 'hr/attendance/attendanceAnalysisSummary',
          element: <AuthLayout ><AttendanceAnalysisSummary /></AuthLayout>
        },
        {
          path: 'hr/attendance/ot/mgmt',
          element: <AuthLayout ><OT /></AuthLayout>
        },
        {
          path: 'hr/attendance/ot/approval',
          element: <AuthLayout ><OTApproval /></AuthLayout>
        },
        {
          path: 'hr/attendance/ot/report',
          element: <AuthLayout ><OvertTimeReport /></AuthLayout>
        },
        {
          path: 'hr/attendance/leave/leaveDefinition',
          element: <AuthLayout ><LeaveDefinitionForm mode='CREATE' /></AuthLayout>
        },
        {
          path: '/hr/hrRules',
          element: <AuthLayout routeGuard={Boolean(hasHrRulesAccess)}><HrRules /></AuthLayout>
        },
        {
          path: 'suppliers',
          element: <AuthLayout routeGuard={Boolean(hasSupplierGeneralAccess)}><Consignees type={7} /></AuthLayout>
        },
        {
          path: 'customers',
          element: <AuthLayout routeGuard={Boolean(hasCustomerGeneralAccess)}><Consignees type={6} /></AuthLayout>
        },
        {
          path: 'customers/new',
          element: <AuthLayout routeGuard={Boolean(hasCustomerGeneralAccess)}><ConsigneeForm mode='CREATE' type={6} /></AuthLayout>
        },
        {
          path: 'suppliers/new',
          element: <AuthLayout routeGuard={Boolean(hasSupplierGeneralAccess)}><ConsigneeForm mode='CREATE' type={7} /></AuthLayout>
        },
        {
          path: 'customers/edit/:code',
          element: <AuthLayout routeGuard={Boolean(hasCustomerGeneralAccess)}><ConsigneeForm mode='EDIT' type={6} /></AuthLayout>
        },
        {
          path: 'suppliers/edit/:code',
          element: <AuthLayout routeGuard={Boolean(hasSupplierGeneralAccess)}><ConsigneeForm mode='EDIT' type={7} /></AuthLayout>
        },
        {
          path: 'tenants/new',
          element: <AuthLayout routeGuard={true}><ConsigneeForm mode='CREATE' type={9} /></AuthLayout>
        },
        {
          path: 'tenants/edit/:code',
          element: <AuthLayout routeGuard={true}><ConsigneeForm mode='EDIT' type={9} /></AuthLayout>
        },
        {
          path: 'tenants',
          element: <AuthLayout routeGuard={true}><Consignees type={9} /></AuthLayout>
        },
        {
          path: 'stores',
          element: <AuthLayout ><Store /></AuthLayout>
        },
        {
          path: 'count',
          element: <AuthLayout routeGuard={Boolean(hasCountPrevilage)}><InventoryCount /></AuthLayout>
        },

        {
          path: 'orders',
          element: <AuthLayout><Orders /></AuthLayout>
        },
        {
          path: 'createOrder',
          element: <AuthLayout><OrderForm mode='CREATE' /></AuthLayout>
        },
        {
          path: 'editOrder/:orderCode',
          element: <AuthLayout><OrderForm mode='EDIT' /></AuthLayout>
        },
        {
          path: 'device/:deviceType',
          element: <AuthLayout><DeviceManagement /></AuthLayout>
        },

        {
          path: 'accountSettings',
          element: <AuthLayout><AccountSettings /></AuthLayout>
        },
        {
          path: 'weightBridge',
          element: <AuthLayout><WeightBridge /></AuthLayout>
        },

        {
          path: 'einvoiceSample',
          element: <AuthLayout><EInvoiceSample /></AuthLayout>
        },
        {
          path: 'einvoiceReceiptSample',
          element: <AuthLayout><SalesReceiptEinvoiceSample /></AuthLayout>
        },
      ]

    },
    {
      path: 'auth/signin',
      element: <Signin />
    },
    //  {
    //       path:'notificationAttachment/:dId/:documentCode',
    //       element:<AuthLayout><NotificationAttachment/></AuthLayout>
    //     },
    {
      path: 'settings',
      element: <AuthLayout><SettingProvider><SettingsRoot /></SettingProvider></AuthLayout>,
      children: [
        {
          index: true,
          element: <SettingIndex />
        },
        {
          path: ':preference',
          element: <AuthLayout><MainSettingPage /></AuthLayout>,
          children: [
            {
              path: 'item',
              element: <AuthLayout><ItemSettings type={1} description='Item Settings' /></AuthLayout>
            },
            {
              path: 'product',
              element: <AuthLayout><ItemSettings type={2} description='Product Settings' /></AuthLayout>
            },
            {
              path: 'profile',
              element: <AuthLayout><OrganaizationProfile /></AuthLayout>
            },
            {
              path: 'documents/:docDef',
              element: <AuthLayout><DocumentSetting /></AuthLayout>
            },
            {
              path: 'users',
              element: <AuthLayout><Users /></AuthLayout>
            },
            {
              path: 'roles',
              element: <AuthLayout><Roles /></AuthLayout>
            },
            {
              path: 'branding',
              element: <AuthLayout><Branding /></AuthLayout>
            }
          ]
        }
      ]
    }

  ]
)
ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient} >
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <GlobalProvider>
            <Suspense fallback={<Loading />}>
              <RouterProvider router={router} />
            </Suspense>
          </GlobalProvider>
        </ThemeProvider>
      </LocalizationProvider>
      <Toaster />
    </QueryClientProvider>
  </React.StrictMode>,
)
registerServiceWorker();
