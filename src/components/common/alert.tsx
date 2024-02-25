import * as React from 'react'
import MuiAlert, { AlertProps } from '@mui/material/Alert';
import { Snackbar } from '@mui/material';
const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
    props,
    ref,
  ) {
    return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
  });
  interface alertProps {
    handleSnackBarClose:()=>void,
    open:boolean;
    severity:'error'|'success'|undefined;
    errorMessage?:string;
    successMessage?:string;
    position?:{
      veritcal:'top'|'bottom',
      horizontal:"center" | "left" | "right",
    },
    hideDuration?:number,
  }
  export default function CustomAlert(props:alertProps){
    const {
      open,severity,handleSnackBarClose,
      errorMessage="Something went wrong",
      successMessage="Saved Successfully",
      hideDuration=2000,
      position,
        } = props
  return (
   <>

   <Snackbar 
       anchorOrigin={{
        vertical:position?.veritcal ? position?.veritcal : 'top',
        horizontal:position?.horizontal ? position?.horizontal : 'center',
       }}
       open={open} 
       autoHideDuration={hideDuration} 
       onClose={handleSnackBarClose}>
      <Alert onClose={handleSnackBarClose} severity={severity} sx={{ width: '100%' }}>
        {
         severity==="error" ?errorMessage?.toString()||'Something Went Wrong':successMessage
        }
      </Alert>
    </Snackbar>
   </>
  )
  }