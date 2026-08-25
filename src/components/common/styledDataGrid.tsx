import { alpha, styled } from '@mui/material/styles';
import { DataGrid } from '@mui/x-data-grid';
export const StyledDataGrid = styled(DataGrid)(({ theme }) => ({
  border: 0,
  color: theme.palette.mode === 'light' ? 'rgba(0,0,0,.85)' : 'rgba(255,255,255,0.85)',
  fontFamily: [
    '-apple-system',
    'BlinkMacSystemFont',
    '"Segoe UI"',
    'Roboto',
    '"Helvetica Neue"',
    'Arial',
    'sans-serif',
    '"Apple Color Emoji"',
    '"Segoe UI Emoji"',
    '"Segoe UI Symbol"',
  ].join(','),
  WebkitFontSmoothing: 'auto',
  letterSpacing: 'normal',
  '& .MuiDataGrid-columnsContainer': {
    backgroundColor: theme.palette.mode === 'light' ? '#fafafa' : '#1d1d1d',
  },

  '& .MuiDataGrid-columnHeader, .MuiDataGrid-cell': {
    borderRight: `1px solid ${theme.palette.mode === 'light' ? '#cbcbca' : '#303030'
      }`,
    borderLeft: `1px solid ${theme.palette.mode === 'light' ? '#cbcbca' : '#303030'
      }`,
    borderTop: `1px solid ${theme.palette.mode === 'light' ? '#cbcbca' : '#303030'
      }`,
  },
  '& .MuiDataGrid-columnsContainer, .MuiDataGrid-cell': {
    borderBottom: `1px solid ${theme.palette.mode === 'light' ? '#cbcbca' : '#303030'
      }`,
    borderTop: `1px solid ${theme.palette.mode === 'light' ? '#cbcbca' : '#303030'
      }`,
  },
  '& .MuiDataGrid-row:hover': {
    backgroundColor: theme.palette.mode === 'light' ? '#eeeae5' : '#333333',
  },
  '& .MuiDataGrid-row:nth-of-type(even)': {
    backgroundColor: theme.palette.mode === 'light' ? '#f7f7f7' : '#1e1e1e',
    '&:hover': {
      backgroundColor: theme.palette.mode === 'light' ? '#eeeae5' : '#333333',
    },
  },

  '& .row-style--PREPARED': {
    color: 'blue',
  },
  '& .row-style--APPROVED': {
    color: 'green',
  },
  '& .row-style--VOID': {
    color: 'red',
    textDecoration: 'line-through'
  },
  '& .row-style--PRINTED': {
    color: '#D69006',
  },
  '& .row-style--QuickEdit': {
    color: '#F54927',
  },
  '& .row-style--FullyPaid': {
    color: '#84fa16e6',
  },
  '& .row-style--PartiallyPaid': {
    color: '#16FAE3',
  },
  '& .MuiPaginationItem-root': {
    borderRadius: 0,
  },
  '& .column-header--editing': {
    backgroundColor: alpha(theme.palette.primary.main, 0.12),
    color: theme.palette.primary.main,
    fontWeight: 600,
  },
  '& .row-style--wbStatus-Open': {
    color: 'green',
  },
  '& .row-style--wbStatus-Close': {
    color: '#D69006',
  },
}));