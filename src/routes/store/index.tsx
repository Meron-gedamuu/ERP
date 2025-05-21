import * as React from 'react'
import { useTheme } from '@mui/material/styles'
import Box from '@mui/material/Box'
import { IconButton, Paper , Tooltip,Button} from '@mui/material'
import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';;
import Drawer from '@mui/material/Drawer'
import StoreForm from './storeForm';
import { useQuery } from '@tanstack/react-query';
import getStores from '../../api/Warehouse/store/getStores';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { BranchContext } from '../../components/context/branchContext';

const columns:GridColDef[] = [
  {field:'description',headerName:'Description',width:250},
//   {field:'parentId',headerName:'Parent',width:250},
  {field:'abbriviation',headerName:'Abbriviation',width:250},
  {field:'remark',headerName:'Remark',width:250},
]  
export default function StoreList(){
    const theme = useTheme()
    const {activeBranch} = React.useContext(BranchContext)
    const {data:stores,isLoading} = useQuery({
      queryFn:()=>getStores(),
      queryKey:['store'],
    })
    const [openDrawer,setOpenDrawer] = React.useState(false)
    const handleNewStoreModalOpen = ()=>{
        setOpenDrawer(true)
    }
    const handleNewStoreModalClose = ()=>{
        setOpenDrawer(false)
    }
    React.useEffect(()=>{
      document.title = `Store | Decent Groups | Digital Office`
      },[])
    return (
    <>
    <div style={{paddingLeft:theme.spacing(4),paddingRight:0}}>
            <h2>Stores</h2>
            <Box sx={{display:'flex',gap:2}}>
                {/* <IconButton>
                    <PrintIcon fontSize='large'/>
                </IconButton> */}
               {/* <Tooltip title="New Store">
               <IconButton
                    onClick={handleNewStoreModalOpen}
                >
                    <AddIcon fontSize='large'/>
                </IconButton>
               </Tooltip> */}
            </Box>
            <Box sx={{mt:2}}>
            <DataGrid
                hideFooter={true}   
                columns={columns}
                rows={stores?stores:[]}
                loading={isLoading}
                getRowId={(row)=>row?.id}
                disableRowSelectionOnClick
        />
            </Box>
      {
        // openDrawer&&(
        //     <Drawer
        //     open={openDrawer}
        //     anchor='right'
        //     PaperProps={{
        //         sx:{borderRadius:'12px'}
        //     }}
        //     onClose={handleNewStoreModalClose}
        //     >
        //         <StoreForm closeForm={handleNewStoreModalClose}/>
        //     </Drawer>
        // )
      }
        </div>
        </>
    )
}