import React from 'react'
import ReactDOM from 'react-dom/client'
import Root from './routes/root.tsx'
import { ThemeProvider } from  '@mui/material/styles';
import { theme } from './theme.tsx';
import Vform from './routes/v/vPrepareForm.tsx'
import Index from './routes/index.tsx';
import VBrowser from './routes/v/vBrowser.tsx'
import {
  createBrowserRouter,
  RouterProvider
} from 'react-router-dom' 
import {QueryClient,QueryClientProvider} from '@tanstack/react-query'
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import ReportList from './routes/reports/reportList.tsx';
import Inventoryitem from './routes/item';
import Suppliers from './routes/supplier'
const queryClient = new QueryClient()
const router = createBrowserRouter(
  [
    {
      path:'/',
      element:<Root/>,
      children:[
        {
          index:true,
          element:<Index/>,
        },
        {
          path:'v/:vId/view',
          element:<VBrowser/>
        },
        {
          path:'v/:vId/create',
          element:<Vform/>
        },
        {
          path:'reports',
          element:<ReportList/>
        },
        {
          path:'items',
          element:<Inventoryitem/>
        },
        {
          path:'suppliers',
          element:<Suppliers/>
        }
      ]
  
    }
  ]
)
ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
   <LocalizationProvider dateAdapter={AdapterDayjs}>
   <QueryClientProvider client={queryClient}>
    <ThemeProvider theme={theme}>
    <RouterProvider router={router} />
    </ThemeProvider>
    </QueryClientProvider>
   </LocalizationProvider>
  </React.StrictMode>,
)
