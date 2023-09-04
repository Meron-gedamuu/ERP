import * as React from 'react'
import { useTheme } from '@mui/material/styles'
import Box from '@mui/material/Box'
import { IconButton, Paper , Tooltip,Button,Collapse,Typography} from '@mui/material'
import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import DeleteIcon from '@mui/icons-material/Delete';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import useMediaQuery from '@mui/material/useMediaQuery';
import Drawer from '@mui/material/Drawer'
import CategoryForm from './categoryForm';
import getCategories from '../../api/Warehouse/category/getCategories';
import { useQuery } from '@tanstack/react-query';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CloseIcon from '@mui/icons-material/Close';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import createCategoryTree from '../../Utils/createCategoryTree';

// category row to display in parent child fashion
function CategoryRow(props:any){
  const {row} = props
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
        <TableCell>
          <IconButton
            aria-label="expand row"
            size="small"
            onClick={() => setOpen(!open)}
          >
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell component="th" scope="row">
          {row?.description}
        </TableCell>
        <TableCell>{
        row?.parent?row.parent:"-"
        }
        </TableCell>
        <TableCell>{
          row?.isActive?
          <CheckBoxIcon color='primary'/>:
          <CloseIcon color='error'/>
          }</TableCell>
        <TableCell>{row?.remark}</TableCell>
      </TableRow>
      
      {
                  row?.subcategories?.length>0&&
                  row?.subcategories?.map((subCat:any)=> (
                    
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Table>
            <TableHead>
          <TableRow>
            <TableCell></TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
            <TableCell></TableCell>
          </TableRow>
        </TableHead>
         <TableBody>
         <CategoryRow rows = {subCat}/>
         </TableBody>
            </Table>
          </Collapse>
        
                    
                  ))
                 
                }
        
      
    </>
  )
}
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
    console.log(createCategoryTree(categories))
    return (
    <>
    <div style={{paddingRight:0}}>
            <Box sx={{display:'flex',gap:2,p:1,border:'1px solid black'}}>
                <IconButton>
                    <PrintIcon fontSize='large'/>
                </IconButton>
                <IconButton
                    onClick={handleNewStoreModalOpen}
                >
                    <AddIcon fontSize='large'/>
                </IconButton>
            </Box>
            <Box sx={{mt:2}}>
            <TableContainer component={Paper} sx={{maxHeight:500}}>
      <Table 
      size='small'
      stickyHeader
      >
        <TableHead>
          <TableRow>
            <TableCell></TableCell>
            <TableCell>Description</TableCell>
            <TableCell>Parent</TableCell>
            <TableCell>Is Active</TableCell>
            <TableCell>Remark</TableCell>
            {/* <TableCell>Remark</TableCell> */}
            <TableCell></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {createCategoryTree(categories)?.map((category:any) => (
            // <TableRow
            //   key={category.description}
            // //   sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            // >
            //   <TableCell component="th" scope="category">
            //     {category.description}
            //   </TableCell>
            //   <TableCell>{
            //     category.parent?getCategoryName(category.parent):"-"
            //     }</TableCell>
            //   <TableCell>
            //     {
            //       category.isActive?
            //       <CheckBoxIcon color='primary'/>:
            //       <CloseIcon color='error'/>
            //     }
            //   </TableCell>
            //   <TableCell >{category.remark}</TableCell>
              
            //   <TableCell>
            //     <Box sx={{display:'flex',gap:1}}>
            //     {/* <Tooltip title="Edit">
            //   <IconButton>
            //         <EditIcon/>
            //     </IconButton>
            //   </Tooltip> */}
            //   <Tooltip title="Delete">
            //   <IconButton onClick={handleClickConfirmOpen}>
            //         <DeleteIcon color='error'/>
            //     </IconButton>
            //   </Tooltip>
            //         </Box>
            //   </TableCell>
            // </TableRow>
            <CategoryRow key={category.id} row={category}/>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
            </Box>
            <Dialog
        fullScreen={fullScreen}
        open={confirmDelete}
        onClose={handleClickConfirmClose}
        aria-labelledby="responsive-dialog-title"
      >
        <DialogTitle id="responsive-dialog-title">
          {"Are you sure ?"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            The Item will permanently be deleted
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button color='error' autoFocus onClick={handleClickConfirmClose}>
                Yes
          </Button>
          <Button color='success' onClick={handleClickConfirmClose} autoFocus>
            No
          </Button>
        </DialogActions>
      </Dialog>
      {
        openDrawer&&(
            <Drawer
            open={openDrawer}
            anchor='right'
            PaperProps={{
                sx:{borderRadius:'12px'}
            }}
            onClose={handleClickConfirmClose}
            >
                <CategoryForm closeForm={handleNewCategoryModalClose} refetch = {refetch}/>
            </Drawer>
        )
      }
        </div>
        </>
    )
}