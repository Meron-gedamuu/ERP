import  React,{useState} from 'react';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import {TextField,FormControlLabel, useTheme} from '@mui/material';
import Checkbox from '@mui/material/Checkbox';
import { useMutation,useQuery } from '@tanstack/react-query';
import saveItemBeggning from '../../api/Warehouse/item/saveItemBeggning';
import CustomAlert from '../../components/common/alert';
import updateBeggningCost from '../../api/Warehouse/item/updateBeggningCost';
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
    handleClose:()=>void,
    selectedItem:string,
    selectedPeriod:string,
    refetch:any
    isEdit?:boolean
    providedCost?:string
    providedIsProvisional?:boolean,
    code?:string
    providedRemark?:string
  }
  export default function NewBeggningCost(props:newBProps) {
    const {open,handleClose,selectedItem,selectedPeriod,refetch,isEdit,providedCost,providedIsProvisional,code,providedRemark} = props
    const theme = useTheme()
    const [isProvisional,setIsProvisional] = React.useState(providedIsProvisional?providedIsProvisional:false)
    const [cost,setCost] = React.useState(providedCost?providedCost:'')
    const [remark,setRemark] = React.useState(providedRemark?providedRemark:'')
    const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
    const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
    const handleNotificationSnackbarClose = ()=>{
      setNotificationSnackbarOpen(false)
    }
    const mutation = useMutation({
      //networkMode:'always',
      mutationFn:isEdit?updateBeggningCost:saveItemBeggning,
      onSuccess:()=>{
        // alert('saved')
        setNotficationSeverity('success')
        setCost('');
        setRemark('');
        handleClose()
        refetch()
      },
      
      onError:(error)=>{
        setNotficationSeverity('error')
      },
      onSettled:()=>{
        console.log('settled')
        setNotificationSnackbarOpen(true)
      }
    })
    const handleBeggningSave = ()=>{
      const beggningData = {
        reference:selectedItem,
        period:selectedPeriod,
        value:cost,
        isProvisional,
        type:null,
        remark,
      }
      mutation.mutate(isEdit?{...beggningData,code}:beggningData)
    }
    return (
      <div>
        <BootstrapDialog
          onClose={()=>handleClose()}
          open={open}
        >
          <BootstrapDialogTitle id="b-title" onClose={()=>handleClose()}>
            Beggning
          </BootstrapDialogTitle>
          <DialogContent dividers>
            <Box sx={{display:'flex',flexDirection:'column',gap:1,width:400}}>
           <TextField
           value={cost}
           onChange = {e=>setCost(e.target.value)}
           placeholder='' label="Cost"/>
           <FormControlLabel control={<Checkbox defaultChecked = {providedIsProvisional}  value={isProvisional} onChange={(e)=>setIsProvisional(e.target.checked)} />} label="Is Provisional" />
           <TextField 
           value={remark}
           onChange = {e=>setRemark(e.target.value)}
           placeholder='' label="Remark"/>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button
            disabled={mutation.isLoading}
             autoFocus
              onClick={handleBeggningSave}>
              {
                mutation.isLoading?'Saving...':'Save'
              }
            </Button>
          </DialogActions>
        </BootstrapDialog>
        {
          notificationSnackbarOpen&&(
            <CustomAlert
            open = {notificationSnackbarOpen}
            severity={notificationSeverity}
            handleSnackBarClose = {handleNotificationSnackbarClose}
            errorMessage = {mutation.error as string}
            />
          )
        }
      </div>
    );
  }  