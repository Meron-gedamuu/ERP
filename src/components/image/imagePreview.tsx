import { Box, Button, Divider, Typography,IconButton, Stack } from '@mui/material';
import Modal from '@mui/material/Modal';
import {useTheme} from '@mui/material/styles'
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import CloseIcon from '@mui/icons-material/Close'
import { useState } from 'react';
import useSmallScreen from '../../Utils/hooks/useSmallScreen';
type image = {
    src:string
}
interface imagePreviewProps {
    open:boolean;
    itemName:string,
    itemCode:string,
    images:image[]
    onClose:()=>void;

}
const style =  {
    position: 'absolute' as 'absolute',
    mt:2,
    top: '40%',
    left: '50%',
    height:500,
    transform: 'translate(-50%, -50%)',
    bgcolor: 'background.paper',
    border: '2px solid #EFEFEF',
    boxShadow: 24,
    display:'flex',
    flexDirection:'column',
}
export default function ImagePreview(props:imagePreviewProps){
    const smallScreen = useSmallScreen()
    const {open,onClose,itemName,itemCode,images} = props
    console.log(images)
    const theme = useTheme()
    const [imageIndex,setImageIndex] = useState(0)
    const handlePreviousClick = ()=>{
        if(imageIndex===0){
            return
        }
        setImageIndex(imageIndex-1)
    }
    const handleNextClick = ()=>{
        if(imageIndex===images?.length-1){
            setImageIndex(0)
            return
        }
        setImageIndex(imageIndex+1)
    }
    return (
        <Modal
        open={open}
        onClose={onClose}
        >
        <Box
        sx={{...style,width:smallScreen?'100%':800}}
        >
      
        <Box 
        sx={{
            display:'flex',alignItems:'center',
            justifyContent:'space-between',background:theme.palette.primary.main,
            color:'white',
            p:1
        }}
        >
            <Typography variant='h6'>
                Item Pictures
            </Typography>
           <Box sx={{display:'flex',gap:2,alignItems:'center'}}>
           <Typography variant='h6'>
                {
                    `${itemCode}/${itemName}`
                }
            </Typography>
            <IconButton
            onClick={onClose}
            sx={{color:'white'}}>
            <CloseIcon fontSize='small'/>
        </IconButton>
           </Box>
        </Box>
        <Box
        sx={{height:'100%',width:'100%',m:1}}
        >
              <Box
                  sx={{
                  
                  height:'100%',
                  background:`url(${images?.at(imageIndex)?.src?.replace(/ /g,"%20")})`,
                // background:'url(http://127.0.0.1:7000/images/00003-1701410671138-photo1701149477%20(1).jpeg)',
                  backgroundSize:'contain',                   
                  backgroundRepeat:'no-repeat',
                  backgroundPosition: 'center',
                  cursor:'pointer',
                 }}
                 />
            {/* <img
            // width={'60%'} 
            src='/img.png'
            // height={410}
            /> */}
        </Box>
        <Box
        sx={{
            display:'flex',gap:2,
            alignItems:'center',
            alignSelf:'center',
        }}
        >
          <Button 
                color='inherit'
                variant='text'
                size='small'
                disabled={imageIndex===0}
                sx={{display:'flex',alignItems:'center',gap:.5}}
                onClick={handlePreviousClick}
                >
                    <ArrowBackIosIcon fontSize='small'/>
                  <Typography>
                    Previous
                  </Typography>
                </Button>
                <Divider orientation='vertical' flexItem/>
              <Button 
                color='inherit'
                variant='text'
                size='small' 
                disabled={imageIndex===images?.length-1}
                onClick={handleNextClick}
                sx={{display:'flex',alignItems:'center',gap:.5}}>
                <Typography>Next</Typography>
                  <ArrowForwardIosIcon fontSize='small'/>
              </Button>
        </Box>
        </Box>
        </Modal>
    )   
}