import * as React from 'react';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import { Autocomplete,TextField} from '@mui/material';
const uom = [
    {
        label:'KG',
        id:0
    },
    {
        label:'PCs',
        id:1
    },
    {
        label:'Bottle',
        id:2
    }
]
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
  interface newBProps {
    open:boolean;
    handleClose:()=>void
  }
  export default function NewSB(props:newBProps) {
    const {open,handleClose} = props
    return (
      <div>
        <BootstrapDialog
          onClose={()=>handleClose()}
          open={open}
        >
          <BootstrapDialogTitle id="b-title" onClose={()=>handleClose()}>
            Item two
          </BootstrapDialogTitle>
          <DialogContent dividers>
            <Box sx={{display:'flex',flexDirection:'column',gap:1,width:400}}>
            <Autocomplete
                        options={uom}
                        renderInput={(params) => <TextField {...params} label="Label 1" />}
                        />
            <Autocomplete
                        options={uom}
                        renderInput={(params) => <TextField {...params} label="Label 2" />}
                        />
           <TextField placeholder='' label="Name"/>
           <TextField placeholder='' label="Remark"/>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button autoFocus onClick={handleClose}>
              Save
            </Button>
          </DialogActions>
        </BootstrapDialog>
      </div>
    );
  }  