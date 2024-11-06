import React from 'react'
import ReactDOM from 'react-dom/client'
import Root from './routes/root'
import { ThemeProvider} from  '@mui/material/styles';
import { theme } from './theme';
import MainDocumentForm from './routes/v/documentPrepareForm'
import Index from './routes/index';
import DocumentBrowser from './routes/v/documentBrowser'
import {
  createBrowserRouter,
  RouterProvider
} from 'react-router-dom' 
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import ReportList from './routes/reports/stockReport/reportList';
import ItemList from './routes/item';
import Suppliers from './routes/supplier'
import Store from './routes/store'
import Signin from './routes/auth/signin'
import Employees from './routes/employee';
import AuthLayout from './components/layout/authLayout';
import DocumentReports from './routes/reports/documentReport';
import Customers from './routes/customer'
import PeriodList from './routes/period';
import InventoryCount from './routes/inventoryCount';
import GlobalProvider from './components/context/branchContext';
import ItemForm from './routes/item/itemForm';
import './index.css'
import Orders from './routes/orders';
import OrderForm from './routes/orders/orderForm';
import { CssBaseline } from '@mui/material';
import CategoryList from './routes/item/categoryLIst';
import ReportCenter from './routes/reports';
import SummerizedSalesReport from './routes/reports/planASalesReport/summerizedSalesReport';
import DetailedSalesReport from './routes/reports/planASalesReport/detailedSalesReport';
import SalesReport from './routes/reports/planASalesReport';
import '@fontsource/poppins';
import Pdftest from './routes/test/pdfTest';
import ReportPage from './routes/reports/reportPage';
import SettingIndex from './routes/settings';
import SettingsRoot from './routes/settings/settingsRoot';
import AccountSettings from './routes/accountSettings';
import MainSettingPage from './routes/settings/mainSettingPage';
import ItemSettings from './routes/settings/item';
import OrganaizationProfile from './routes/settings/orgnProfile';
import Test from './routes/test/pdfTest';
import Preview4 from './components/V/documentPreview4';
const queryClient = new QueryClient()
queryClient.setQueryDefaults([],{
  refetchOnWindowFocus:false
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
        {
          path:'pdfTest',
          element:<AuthLayout><Test/></AuthLayout>
        },
        {
          path:'document/:title/new',
          element:<AuthLayout><MainDocumentForm mode='CREATE'/></AuthLayout>
        },
        {
          path:'document/:title/:documentCode?/edit',
          element:<AuthLayout><MainDocumentForm mode='EDIT'/></AuthLayout>
        },
        {
          path:'stockReports',
          element:<AuthLayout><ReportList/></AuthLayout>
        },
        {
          path:'documentReports',
          element:<AuthLayout><DocumentReports/></AuthLayout>
        },
        {
          path:'preview4',
          element:<AuthLayout><Preview4/></AuthLayout>
        },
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
          path:'users',
          element:<AuthLayout><Employees/></AuthLayout>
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
          path:'category',
          element:<AuthLayout><CategoryList reference={1}/></AuthLayout>
        },
        {
          path:'products/category',
          element:<AuthLayout><CategoryList reference={2}/></AuthLayout>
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
          path:'period',
          element:<AuthLayout><PeriodList/></AuthLayout>
        },
       
        {
          path:'suppliers',
          element:<AuthLayout><Suppliers/></AuthLayout>
        },
        {
          path:'customers',
          element:<AuthLayout><Customers/></AuthLayout>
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
          path:'accountSettings',
          element:<AuthLayout><AccountSettings/></AuthLayout>
        },
      ]
  
    },
    {
      path:'auth/signin',
      element:<Signin/>
    },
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
    <RouterProvider router={router} />
    </GlobalProvider>
    </ThemeProvider>
    
   </LocalizationProvider>
   </QueryClientProvider>
  </React.StrictMode>,
)
