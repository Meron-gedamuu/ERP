import  React from 'react';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import { serialDefValues } from '../../Utils/itemConstants';
import {
    GridRowModesModel,
    DataGrid,
    GridColDef,
    GridRowModel,
    GridValidRowModel,
  } from '@mui/x-data-grid';

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialogContent-root': {
      padding: theme.spacing(2),
    },
    '& .MuiDialogActions-root': {
      padding: theme.spacing(1),
    },
  }));
  
  export interface DialogTitleProps {
    id: string;
    children?: React.ReactNode;
    onClose: () => void;
  }
  function BootstrapDialogTitle(props: DialogTitleProps) {
    const { children, onClose, ...other } = props;
  
    return (
      <DialogTitle sx={{ m: 0, p: 2 }} {...other}>
        {children}
        {onClose ? (
          <IconButton
            aria-label="close"
            onClick={onClose}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        ) : null}
      </DialogTitle>
    );
  }

interface serialDefModalProps {
    open:boolean,
    handleClose:()=>void,
    rows: readonly GridValidRowModel[];
    setRows:React.Dispatch<React.SetStateAction<readonly GridValidRowModel[]>>;
}
export default function SerialDefModal(props:serialDefModalProps){
const {open,handleClose,rows,setRows} = props
const [rowModesModel, setRowModesModel] = React.useState<GridRowModesModel>({});
console.log(rows)
const columns: GridColDef[] = [
    { 
        field: 'serialDef', 
        headerName: 'Serial Definition',
        width:180,
        renderCell:(params)=>{
          const {value} = params
          const serialDescription = serialDefValues.find((sv)=>sv.value === value)?.label
          return (
            <span>
              {serialDescription}
            </span>
          )
        },
       
        filterable:false,
        sortable:false
    },
    { 
        field: 'serialNumber',
        headerName: 'Serial Number',
        editable:true,
        width:180,
        filterable:false,
        sortable:false

    },
    { 
        field: 'remark',
        headerName: 'Remark',
        editable:true,
        width:180,
        filterable:false,
        sortable:false

    },
   
  ];
;
 
const handleRowModesModelChange = (newRowModesModel: GridRowModesModel) => {
  setRowModesModel(newRowModesModel);
};
const processRowUpdate = (newRow: GridRowModel) => {
    console.log(newRow)
    const updatedRow = { ...newRow, isNew: false };
    setRows(rows.map((row) => (row.id === newRow.id ? updatedRow : row)));
    return updatedRow;
  };
  
    return(
        <BootstrapDialog
        onClose={()=>handleClose()}
        open={open}
      >
        <BootstrapDialogTitle id="b-title" onClose={()=>handleClose()}>
          Batch Control
        </BootstrapDialogTitle>
        <DialogContent dividers>
        <DataGrid
          getRowId={(row)=>row.code}
          hideFooter
          disableColumnMenu
          rows={rows}
          
          columns={columns}
          editMode="row"
          rowModesModel={rowModesModel}
          onRowModesModelChange={handleRowModesModelChange}
        //   onRowEditStop={handleRowEditStop}
          processRowUpdate={processRowUpdate}
        //   slots={{
        //     toolbar: EditToolbar,
        //   }}
        //   slotProps={{
        //     toolbar: { setRows, setRowModesModel },
        //   }}
        />
        </DialogContent>
        <DialogActions>
          {/* <Button
          onClick={handleClose}
        >
           Save
          </Button> */}
        </DialogActions>
      </BootstrapDialog>
    )
}