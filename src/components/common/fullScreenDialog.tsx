import Dialog from "@mui/material/Dialog";

interface DialogProps {
    open:boolean;
    onClose:()=>void;
    children:React.ReactElement
}
export default function FullScreenDialog(props:DialogProps){
    const {open,onClose,children} = props
    return (
        <Dialog
        // anchor='right'
        fullScreen
        open={open}
        onClose={onClose}
        // PaperProps={{
        //     sx:{borderRadius:'12px'}
        // }}
        >
        {children}
        </Dialog>
    )
}