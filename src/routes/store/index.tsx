import * as React from 'react'
import { useTheme } from '@mui/material/styles'
import Box from '@mui/material/Box'
import { IconButton, Paper , Tooltip,Button} from '@mui/material'
import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import useMediaQuery from '@mui/material/useMediaQuery';
import Drawer from '@mui/material/Drawer'
import StoreForm from './storeForm';
import { useQuery } from '@tanstack/react-query';
import getStores from '../../api/Warehouse/store/getStores';
import { DataGrid, GridColDef } from '@mui/x-data-grid';

const columns:GridColDef[] = [
  {field:'description',headerName:'Description',width:250},
  {field:'parentId',headerName:'Parent',width:250},
  {field:'abbriviation',headerName:'Abbriviation',width:250},
  {field:'remark',headerName:'Remark',width:250},
]  
export default function StoreList(){
    const theme = useTheme()
    const {data:stores,isLoading} = useQuery({
      queryFn:getStores,
      queryKey:['store'],
    })
    const [openDrawer,setOpenDrawer] = React.useState(false)
    const handleNewStoreModalOpen = ()=>{
        setOpenDrawer(true)
    }
    const handleNewStoreModalClose = ()=>{
        setOpenDrawer(false)
    }
    
   
    console.log(stores)
    return (
    <>
    <div style={{paddingLeft:theme.spacing(4),paddingRight:0}}>
            <h2>Stores</h2>
            <Box sx={{display:'flex',gap:2}}>
                {/* <IconButton>
                    <PrintIcon fontSize='large'/>
                </IconButton> */}
               <Tooltip title="New Store">
               <IconButton
                    onClick={handleNewStoreModalOpen}
                >
                    <AddIcon fontSize='large'/>
                </IconButton>
               </Tooltip>
            </Box>
            <Box sx={{mt:2}}>
            <DataGrid
        columns={columns}
        rows={stores?stores:[]}
        loading={isLoading}
        getRowId={(row)=>row?.id}
        disableRowSelectionOnClick
        />
            </Box>
      {
        openDrawer&&(
            <Drawer
            open={openDrawer}
            anchor='right'
            PaperProps={{
                sx:{borderRadius:'12px'}
            }}
            onClose={handleNewStoreModalClose}
            >
                <StoreForm closeForm={handleNewStoreModalClose}/>
            </Drawer>
        )
      }
        </div>
        </>
    )
}