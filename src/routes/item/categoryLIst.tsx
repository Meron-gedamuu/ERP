import * as React from 'react'
import { useTheme } from '@mui/material/styles'
import Box from '@mui/material/Box'
import { IconButton, Paper , Tooltip,Button,Collapse,Typography} from '@mui/material'
import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';
import useMediaQuery from '@mui/material/useMediaQuery';
import Drawer from '@mui/material/Drawer'
import CategoryForm from './categoryForm';
import getCategories from '../../api/Warehouse/category/getCategories';
import { useQuery } from '@tanstack/react-query';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CloseIcon from '@mui/icons-material/Close';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
 
  export default function CategoryList(){
    const theme = useTheme()
    const [confirmDelete,setConfirmDelete] = React.useState(false)
    const fullScreen = useMediaQuery(theme.breakpoints.down('md'))
    const [openDrawer,setOpenDrawer] = React.useState(false)
    const queryData = {component:'CoMP000000060',reference:"1"}
    const {data:categories,refetch} = useQuery({
      queryKey:['category',queryData],
      queryFn:()=>getCategories(queryData),
    })
    const handleNewStoreModalOpen = ()=>{
        setOpenDrawer(true)
    }
    const handleNewCategoryModalClose = ()=>{
        setOpenDrawer(false)
    }

    const handleClickConfirmOpen = ()=>{
        setConfirmDelete(true)
    }
    const handleClickConfirmClose = ()=>{
        setConfirmDelete(false)
    }
    const  getCategoryName = (categoryCode:string)=>{
        const category = categories?.find((cat:any)=>cat.code === categoryCode)
        return category?.description
    }
    const columns:GridColDef[] = [
      {field:'description',headerName:'Description',width:250},
      {field:'parent',headerName:'Parent',width:250,
       renderCell:(params)=>(
        <span>
          {getCategoryName(params.row?.parent)}
        </span>
       )
    },
      {field:'isActive',headerName:'Is Active',width:250,
        renderCell:(params)=>(
          params.row?.isActive?
          <CheckBoxIcon color='primary'/>:
          <CloseIcon color='error'/>
        )
    },
      {field:'remark',headerName:'Remark',width:250},
    ]
    return (
    <>
    <div style={{paddingRight:0}}>
            <Box sx={{display:'flex',gap:2,p:1,border:'1px solid black'}}>
                {/* <IconButton>
                    <PrintIcon fontSize='large'/>
                </IconButton> */}
                <IconButton
                    onClick={handleNewStoreModalOpen}
                >
                    <AddIcon fontSize='large'/>
                </IconButton>
            </Box>
            <Box sx={{mt:2}}>
            <DataGrid
            columns={columns}
            rows={categories?categories:[]}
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
            onClose={()=>setOpenDrawer(false)}
            >
                <CategoryForm closeForm={handleNewCategoryModalClose} refetch = {refetch}/>
            </Drawer>
        )
      }
        </div>
        </>
    )
}