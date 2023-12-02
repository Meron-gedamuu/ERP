import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import Lightbox from "yet-another-react-lightbox";
import { useTheme } from "@mui/material";
import { useEffect, useState } from "react";
import IconButton  from "@mui/material/IconButton";
export default function ImageGallery(props:{images:any}){
    // const smallScreen = useSmallScreen()
    const {images} = props
    console.log(images)
    const theme = useTheme()
    const [selectedImage,setSelectedImage] = useState(images[0]?.id)
    const selectedImgeDetail = images.find((image:any)=>image.id == selectedImage)
    console.log(selectedImgeDetail)
    const [openLightBox,setOpenLightBox] = useState(false)
    const index = images?.findIndex((i:any)=>i.id === selectedImage)
    useEffect(()=>{
        setSelectedImage(images[0]?.id)
    },[images])
    console.log(images)
    return (
        <>
        <Box sx={{display:'flex',gap:1,alignItems:'flex-start',
        flexDirection:'column-reverse'
        }}>
        <Stack 
             spacing={1}
             direction={'row'}
             
             > 
             {
                 images?.map((image:any)=>(
                 <Box
                 key={image?.id}
                 onClick={()=>setSelectedImage(image.id)}
                  sx={{
                  width:100,
                  height:100,
                  background:`url(${image.path.replace(/ /g,"%20")})`,                
                  backgroundSize:'cover',                   
                  backgroundRepeat:'no-repeat',
                  backgroundPosition: 'center center',
                  border:image.id === selectedImage ?`2px solid ${theme.palette.primary.main}`:'',
                  cursor:'pointer',
                 }}
                 />
             
                 ))
             }
         </Stack>
         {/* <Box
         sx={{
             width:'fit-content%',
             height:'fit-content',
            //  position:'relative',
             background:`url(${selectedImgeDetail?.path})`,
             backgroundSize:'contain',                   
             backgroundRepeat:'no-repeat',
             backgroundPosition: 'center',
             cursor:'pointer',
            }}
         >
          
             <IconButton
             sx={{
                 position:'absolute',
                 bottom:0,
                 right:1,
                 color:'white',
                 fontWeight:'bold'
             }}
             onClick={()=>setOpenLightBox(true)}
             >
                 <FullscreenIcon color="inherit"/>
             </IconButton>
         </Box> */}
         <img width={'80%'} height={'100%'} loading="lazy" src={selectedImgeDetail?.path}/>
        </Box>
        <Lightbox
        index={index}
        open={openLightBox}
        close={()=>setOpenLightBox(false)}
        slides={
         images.map((i:any)=>(
             {
                 src:i.path
             }
         ))
        }
        />
        </>
    )
}