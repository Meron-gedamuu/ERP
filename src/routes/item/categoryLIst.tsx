import * as React from 'react'
import { useTheme } from '@mui/material/styles'
import Box from '@mui/material/Box'
import { IconButton, Paper , Tooltip,Button} from '@mui/material'
import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import useMediaQuery from '@mui/material/useMediaQuery';
import Drawer from '@mui/material/Drawer'
import Chip from '@mui/material/Chip'
import CategoryForm from './categoryForm';
import getCategories from '../../api/getCategories';
import { useQuery } from '@tanstack/react-query';
 export default function CategoryList(){
    const theme = useTheme()
    const [confirmDelete,setConfirmDelete] = React.useState(false)
    const fullScreen = useMediaQuery(theme.breakpoints.down('md'))
    const [openDrawer,setOpenDrawer] = React.useState(false)
    const queryData = {component:'CoMP000000060',reference:"1"}
    const {data:categories} = useQuery({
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
      stickyHeader
    //   sx={{
    //      "& .MuiTableCell-root": {
    //         border: '1px solid black'
    //       }
    //   }}
      >
        <TableHead>
          <TableRow>
            <TableCell>Description</TableCell>
            <TableCell>Parent</TableCell>
            <TableCell>Is Active</TableCell>
            <TableCell>Remark</TableCell>
            {/* <TableCell>Remark</TableCell> */}
            <TableCell></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {categories?.map((category:any) => (
            <TableRow
              key={category.description}
            //   sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <TableCell component="th" scope="category">
                {category.description}
              </TableCell>
              <TableCell>{
                category.parent?getCategoryName(category.parent):"-"
                }</TableCell>
              <TableCell>
                <Chip label={category.isActive?'Active':"Inactive"} color={category.isActive?'success':'error'}/>
              </TableCell>
              <TableCell >{category.remark}</TableCell>
              {/* <TableCell>{row.remark}</TableCell> */}
              <TableCell>
                <Box sx={{display:'flex',gap:1}}>
                <Tooltip title="Edit">
              <IconButton>
                    <EditIcon/>
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete">
              <IconButton onClick={handleClickConfirmOpen}>
                    <DeleteIcon color='error'/>
                </IconButton>
              </Tooltip>
                    </Box>
              </TableCell>
            </TableRow>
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
                <CategoryForm closeForm={handleNewCategoryModalClose}/>
            </Drawer>
        )
      }
        </div>
        </>
    )
}