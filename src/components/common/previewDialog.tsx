import * as React from 'react'
import Slide from '@mui/material/Slide';
import { TransitionProps } from '@mui/material/transitions';
import Dialog from '@mui/material/Dialog';

const Transition = React.forwardRef(function Transition(
    props: TransitionProps & {
      children: React.ReactElement;
    },
    ref: React.Ref<unknown>,
  ) {
    return <Slide direction="up" ref={ref} {...props} />;
  });
interface previewDialogProps {
    children:React.ReactNode,
    previewOpen:boolean,
    handlePreviewClose:()=>void
}
export default function PreviewDialog(props:previewDialogProps){
    const {children,previewOpen,handlePreviewClose} = props
    return (
       <Dialog
       fullScreen
       open={previewOpen}
       onClose={handlePreviewClose}
       TransitionComponent={Transition}
       >
        {children}
       </Dialog>
    )
}