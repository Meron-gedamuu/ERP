import * as React from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import PrintIcon from '@mui/icons-material/Print';
import CloseIcon from '@mui/icons-material/Close';
import Slide from '@mui/material/Slide';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { TransitionProps } from '@mui/material/transitions';
import Box from '@mui/material/Box';
import CategorizedAndSummrizedByItem from '../../routes/reports/documentReport/reportTypes/categorizedAndSummerizedByItem';
import SummerizedByItem from '../../routes/reports/documentReport/reportTypes/summerizedByItem';
import ReportHeader from '../../routes/reports/documentReport/reportHeader';
import { useReactToPrint } from 'react-to-print';

const Transition = React.forwardRef(function Transition(
    props: TransitionProps & {
      children: React.ReactElement;
    },
    ref: React.Ref<unknown>,
  ) {
    return <Slide direction="up" ref={ref} {...props} />;
  });
export default function VReport(){
    const [open, setOpen] = React.useState(false);
    const printRef = React.useRef(null)
    const handleReportPrint = useReactToPrint({
      content:()=>printRef.current
    })
    const handleClickOpen = () => {
      setOpen(true);
    };
  
    const handleClose = () => {
      setOpen(false);
    };
return (
    <>
    <Button variant="outlined" onClick={handleClickOpen}>
        Open
      </Button>
      <Dialog
       fullScreen
       open={open}
       onClose={handleClose}
       TransitionComponent={Transition}
      >
        <Box sx={{display:'flex',flexDirection:'column',gap:2,m:1}}>
        <Box sx={{border:'1px solid black',display:'flex',alignItems:'center',gap:2,p:1}}>
        <IconButton
              edge="start"
              color="inherit"
              onClick={handleClose}
              aria-label="close"
            >
              <CloseIcon />
            </IconButton>
            <IconButton
              edge="start"
              color="inherit"
              onClick={handleReportPrint}
              aria-label="close"
            >
              <PrintIcon />
            </IconButton>
            <IconButton
              edge="start"
              color="inherit"
              onClick={handleClose}
              aria-label="close"
            >
              <FileDownloadIcon />
            </IconButton>
        </Box>
        <Box ref={printRef} sx={{border:'1px solid black',p:1}}>
        <ReportHeader/>

        <SummerizedByItem/>
        {/* <CategorizedAndSummrizedByItem/> */}
        </Box>
        </Box>
      </Dialog>
    </>
)
}

