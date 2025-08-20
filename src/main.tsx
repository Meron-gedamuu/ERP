import React, { Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import Root from './routes/root'
import { ThemeProvider} from  '@mui/material/styles';
import { theme } from './theme';
import Index from './routes/index';
import DocumentBrowser from './routes/v/documentBrowser'
import {
  createBrowserRouter,
  RouterProvider
} from 'react-router-dom' 
import '@fontsource/poppins';
import { CssBaseline, Table } from '@mui/material';
import './index.css'
import GlobalProvider from './components/context/branchContext';
import {QueryCache, QueryClient,QueryClientProvider} from '@tanstack/react-query'
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import AuthLayout from './components/layout/authLayout';
import Loading from './components/common/loading';
import NonLineItemDocumentForm from './routes/v/nonLIneItemDocumentPrepareForm';
import registerServiceWorker from './registerServiceWorker';
import { MyPrintableComponent } from './routes/test/printTest';
import Signin from './routes/auth/signin';
import  { Toaster } from 'react-hot-toast';
import EmployeeForm from './routes/employee/employeeForm';
import HrSession from './routes/hr/session';
import HrShift from './routes/hr/shift';
import HrShiftForm from './routes/hr/shift/shiftForm';
import AttendanceLog from './routes/hr/attendanceSheet/attendanceLog';
import DeviceManagement from './routes/device/DeviceManagement';
import OrderStationRouting from './routes/device/orderStationRouting';
import ManualConsumption from './components/V/manualConsumption';
import Category from './routes/category';
import AttendanceAnalysis from './routes/hr/attendanceSheet/attendanceAnlaysis';
import HrRules from './routes/hr/rules';
import TableManagement from './routes/restaurant/TableManagement';
import WaiterManagement from './routes/restaurant/WaiterManagement';
import UOM from './routes/uom';
const  Schedule = React.lazy(()=>import('./routes/schedule'));
// const ReportList = React.lazy(()=>import('./routes/reports/stockReport/reportList'))
const ItemList =  React.lazy(()=>import('./routes/item'))
const Store = React.lazy(()=>import('./routes/store'))
const Employees = React.lazy(()=>import('./routes/employee'))
// const DocumentReports = React.lazy(()=>import('./routes/reports/documentReport'))
const Consignees = React.lazy(()=>import('./routes/consignee'))
// import PeriodList from './routes/period';
const InventoryCount = React.lazy(()=>import('./routes/inventoryCount'))
const ItemForm = React.lazy(()=>import('./routes/item/itemForm'))
const Orders = React.lazy(()=>import('./routes/orders')) 
const OrderForm = React.lazy(()=>import('./routes/orders/orderForm'))
const CategoryList =  React.lazy(()=>import('./routes/category/categoryLIst'))
const ReportCenter = React.lazy(()=>import('./routes/reports'))
const SummerizedSalesReport = React.lazy(()=>import('./routes/reports/planASalesReport/summerizedSalesReport'))
const DetailedSalesReport = React.lazy(()=>import('./routes/reports/planASalesReport/detailedSalesReport'))
const SalesReport = React.lazy(()=>import('./routes/reports/planASalesReport'))
const ReportPage = React.lazy(()=>import('./routes/reports/reportPage'))
const SettingIndex = React.lazy(()=>import('./routes/settings'))
const SettingsRoot = React.lazy(()=>import('./routes/settings/settingsRoot'))
const AccountSettings =  React.lazy(()=>import('./routes/accountSettings'))
const MainSettingPage =  React.lazy(()=>import('./routes/settings/mainSettingPage'))
const ItemSettings = React.lazy(()=>import('./routes/settings/item'))
const MainDocumentForm =  React.lazy(()=>import('./routes/v/documentPrepareForm'))
const  OrganaizationProfile =  React.lazy(()=>import('./routes/settings/orgnProfile'))
const Test = React.lazy(()=>import('./routes/test/pdfTest'))
const  ConsigneeForm  = React.lazy(()=>import('./routes/consignee/consigneeForm'))
const queryClient = new QueryClient({
 queryCache: new QueryCache({
  onError:(error)=>{
    
      // toast.error(`Something went Wrong : ${error.message}`,{position:'top-right'})
  }
 }),
})
queryClient.setQueryDefaults([],{
  refetchOnWindowFocus:false,
})
const router = createBrowserRouter(
  [
    {
      path:'/',
      element:<AuthLayout><Root/></AuthLayout>,
      children:[
        {
          index:true,
          element:<Index/>,
        },
       
        {
          path:'document/:title/view',
          element:<AuthLayout><DocumentBrowser/></AuthLayout>
        },
        // {
        //   path:'pdfTest',
        //   element:<AuthLayout><PdfTest/></AuthLayout>
        // },
        {
          path:'document/:title/new',
          element:<AuthLayout><MainDocumentForm mode='CREATE'/></AuthLayout>
        },
        {
          path:'document/:title/newNL',
          element:<AuthLayout><NonLineItemDocumentForm mode='CREATE'/></AuthLayout>
        },
        {
          path:'document/:title/:documentCode?/edit',
          element:<AuthLayout><MainDocumentForm mode='EDIT'/></AuthLayout>
        },
        {
          path:'document/:title/:documentCode?/reference',
          element:<AuthLayout><MainDocumentForm mode='REFERENCE'/></AuthLayout>
        },
        {
          path:'document/:title/:documentCode?/editNL',
          element:<AuthLayout><NonLineItemDocumentForm mode='EDIT'/></AuthLayout>
        },
        {
          path:'document/:title/:documentCode?/referenceNL',
          element:<AuthLayout><NonLineItemDocumentForm mode='REFERENCE'/></AuthLayout>
        },
        
        // {
        //   path:'stockReports',
        //   element:<AuthLayout><ReportList/></AuthLayout>
        // },
        // {
        //   path:'documentReports',
        //   element:<AuthLayout><DocumentReports/></AuthLayout>
        // },
        {
          path:'salesReport',
          element:<AuthLayout><SalesReport/></AuthLayout>,
          children:[
            {
              // path:'summerizedSalesReport',
              index:true,
              element:<AuthLayout><SummerizedSalesReport/></AuthLayout>
            },
            {
              path:'detailedSalesReport',
              element:<AuthLayout><DetailedSalesReport/></AuthLayout>
            },
          ]
        },
        {
          path:'reports',
          element:<AuthLayout><ReportCenter/></AuthLayout>
        },
        {
          path:'reports/:reportType',
          element:<AuthLayout><ReportPage/></AuthLayout>
        },
        {
          path:'employees',
          element:<AuthLayout><Employees/></AuthLayout>
        },
         {
          path:'employees/new',
          element:<AuthLayout><EmployeeForm mode='CREATE' makeUser/></AuthLayout>
        },
         {
          path:'employees/edit/:code',
          element:<AuthLayout><EmployeeForm mode='EDIT' makeUser/></AuthLayout>
        },
        {
          path:'items',
          element:<AuthLayout><ItemList reference={1}/></AuthLayout>
        },
        {
          path:'products',
          element:<AuthLayout><ItemList reference={2}/></AuthLayout>
        },
        {
          path:'items/category',
          element:<AuthLayout><Category reference={1}/></AuthLayout>
        },
        {
          path:'products/category',
          element:<AuthLayout><Category reference={2}/></AuthLayout>
        },
        {
          path:'items/newItem',
          element:<AuthLayout><ItemForm mode="CREATE" reference={1}/></AuthLayout>
        },
        {
          path:'items/editItem/:code',
          element:<AuthLayout><ItemForm mode='EDIT' reference={1}/></AuthLayout>
        },
        {
          path:'products/newProduct',
          element:<AuthLayout><ItemForm mode="CREATE" reference={2}/></AuthLayout>
        },
        {
          path:'products/editProduct/:code',
          element:<AuthLayout><ItemForm mode='EDIT' reference={2}/></AuthLayout>
        },
        {
          path:'schedule',
          element:<AuthLayout><Schedule showHeader/></AuthLayout>
        },
       
        {
          path:'hr/session',
          element:<AuthLayout><HrSession/></AuthLayout>
        },
        {
          path:'/restaurant/tables',
          element:<AuthLayout><TableManagement/></AuthLayout>
        },
        {
          path:'/uom',
          element:<AuthLayout><UOM/></AuthLayout>
        },
        {
          path:'/reswaiters',
          element:<AuthLayout><WaiterManagement/></AuthLayout>
        },
        {
          path:'hr/shift',
          element:<AuthLayout><HrShift/></AuthLayout>
        },
         {
          path:'hr/shift/new',
          element:<AuthLayout><HrShiftForm/></AuthLayout>
        },
        {
          path:'hr/attendance/attendanceLog',
          element:<AuthLayout><AttendanceLog/></AuthLayout>
        },
        {
          path:'hr/attendance/attendanceAnalysis',
          element:<AuthLayout><AttendanceAnalysis/></AuthLayout>
        },
        {
          path:'/hr/hrRules',
          element:<AuthLayout><HrRules/></AuthLayout>
        },
        {
          path:'suppliers',
          element:<AuthLayout><Consignees type={7}/></AuthLayout>
        },
        {
          path:'customers',
          element:<AuthLayout><Consignees type={6}/></AuthLayout>
        },
         {
          path:'customers/new',
          element:<AuthLayout><ConsigneeForm mode='CREATE' type={6}/></AuthLayout>
        },
         {
          path:'suppliers/new',
          element:<AuthLayout><ConsigneeForm mode='CREATE' type={7}/></AuthLayout>
        },
         {
          path:'customers/edit/:code',
          element:<AuthLayout><ConsigneeForm mode='EDIT' type={6}/></AuthLayout>
        },
         {
          path:'suppliers/edit/:code',
          element:<AuthLayout><ConsigneeForm mode='EDIT' type={7}/></AuthLayout>
        },
        {
          path:'stores',
          element:<AuthLayout><Store/></AuthLayout>
        },
        {
          path:'count',
          element:<AuthLayout><InventoryCount/></AuthLayout>
        },
       
        {
          path:'orders',
          element:<AuthLayout><Orders/></AuthLayout>
        },
        {
          path:'createOrder',
          element:<AuthLayout><OrderForm mode='CREATE'/></AuthLayout>
        },
        {
          path:'editOrder/:orderCode',
          element:<AuthLayout><OrderForm mode='EDIT'/></AuthLayout>
        },
        {
          path:'device/:deviceType',
          element:<AuthLayout><DeviceManagement/></AuthLayout>
        },
      
        {
          path:'accountSettings',
          element:<AuthLayout><AccountSettings/></AuthLayout>
        },
      ]
  
    },
    {
      path:'auth/signin',
      element:<Signin/>
    },
    //  {
    //       path:'notificationAttachment/:dId/:documentCode',
    //       element:<AuthLayout><NotificationAttachment/></AuthLayout>
    //     },
    {
      path:'settings',
      element:<AuthLayout><SettingsRoot/></AuthLayout>,
      children:[
        {
          index:true,
          element:<SettingIndex/>
        },
        {
          path:':preference',
          element:<AuthLayout><MainSettingPage/></AuthLayout>,
          children:[
            {
              path:'item',
              element:<AuthLayout><ItemSettings/></AuthLayout>
            },
            {
              path:'profile',
              element:<AuthLayout><OrganaizationProfile/></AuthLayout>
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
       <CssBaseline/>
    <GlobalProvider>
    <Suspense fallback={<Loading/>}>
    <RouterProvider router={router} />
    </Suspense>
    </GlobalProvider>
    </ThemeProvider>
   </LocalizationProvider>
   </QueryClientProvider>
   <Toaster/>
  </React.StrictMode>,
)
registerServiceWorker();
