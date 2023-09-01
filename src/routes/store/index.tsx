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
import StoreForm from './storeForm';
import { useQuery } from '@tanstack/react-query';
import getStores from '../../api/Warehouse/store/getStores';
  const rows = [
    {
        description:'Main store',
        parent:null,
        Specialization:"Head office",
        abbrevation:"MS",
        responsiblePerson :'Someone',
        remark:'test'
    },
    {
        description:'Main store',
        parent:null,
        Specialization:"Head office",
        abbrevation:"MS",
        responsiblePerson :'Someone',
        remark:'test'
    },
    {
        description:'Main store',
        parent:null,
        Specialization:"Head office",
        abbrevation:"MS",
        responsiblePerson :'Someone',
        remark:'test'
    }
  ];
  
export default function StoreList(){
    const theme = useTheme()
    const {data:stores} = useQuery({
      queryFn:getStores,
      queryKey:['store'],
    })
    const [confirmDelete,setConfirmDelete] = React.useState(false)
    const fullScreen = useMediaQuery(theme.breakpoints.down('md'))
    const [openDrawer,setOpenDrawer] = React.useState(false)
    const handleNewStoreModalOpen = ()=>{
        setOpenDrawer(true)
    }
    const handleNewStoreModalClose = ()=>{
        setOpenDrawer(false)
    }
    const handleClickConfirmOpen = ()=>{
        setConfirmDelete(true)
    }
    const handleClickConfirmClose = ()=>{
        setConfirmDelete(false)
    }
    console.log(stores)
    return (
    <>
    <div style={{paddingLeft:theme.spacing(4),paddingRight:0}}>
            <h2>Store</h2>
            <Box sx={{display:'flex',gap:2}}>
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
            <TableContainer sx={{maxHeight:500}} component={Paper}>
      <Table 
      size='small'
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
            <TableCell>Abbrevation</TableCell>
            <TableCell>Remark</TableCell>
            {/* <TableCell>Remark</TableCell> */}
            <TableCell></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {stores?.map((row:any) => (
            <TableRow
              key={row.id}
            //   sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <TableCell component="th" scope="row">
                {row.description}
              </TableCell>
              <TableCell>{row.parent}</TableCell>
              <TableCell>{row.Specialization}</TableCell>
              <TableCell >{row.abbriviation}</TableCell>
              <TableCell>{row.remark}</TableCell>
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
                <StoreForm closeForm={handleNewStoreModalClose}/>
            </Drawer>
        )
      }
        </div>
        </>
    )
}