import React from 'react'
import ReactDOM from 'react-dom/client'
import Root from './routes/root'
import { ThemeProvider } from  '@mui/material/styles';
import { theme } from './theme';
import Vform from './routes/v/vPrepareForm'
import Index from './routes/index';
import VBrowser from './routes/v/vBrowser'
import {
  createBrowserRouter,
  RouterProvider
} from 'react-router-dom' 
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import ReportList from './routes/reports/stockReport/reportList';
import Inventoryitem from './routes/item';
import Suppliers from './routes/supplier'
import Store from './routes/store'
import Signin from './routes/auth/signin'
import Employees from './routes/employee';
import AuthLayout from './components/layout/authLayout';
import DocumentReports from './routes/reports/documentReport';
import Customers from './routes/customer'
import Virtualize from './components/common/test';
const queryClient = new QueryClient()
queryClient.setQueryDefaults([],{
  networkMode:'always'
})
queryClient.setMutationDefaults(['add_supplier'],{
  networkMode:'always'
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
          path:'v/:vId/view',
          element:<AuthLayout><VBrowser/></AuthLayout>
        },
        {
          path:'v/:vId/create',
          element:<AuthLayout><Vform mode='CREATE'/></AuthLayout>
        },
        {
          path:'v/:vId/:vCode?/edit',
          element:<AuthLayout><Vform mode='EDIT'/></AuthLayout>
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
          path:'employee',
          element:<AuthLayout><Employees/></AuthLayout>
        },
        {
          path:'items',
          element:<AuthLayout><Inventoryitem/></AuthLayout>
        },
        {
          path:'test',
          element:<AuthLayout><Virtualize/></AuthLayout>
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
        
        
      ]
  
    },
    {
      path:'auth/signin',
      element:<Signin/>
    }

  ]
)
ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient} >
   <LocalizationProvider dateAdapter={AdapterDayjs}>
   
    <ThemeProvider theme={theme}>
    <RouterProvider router={router} />
    </ThemeProvider>
    
   </LocalizationProvider>
   </QueryClientProvider>
  </React.StrictMode>,
)
