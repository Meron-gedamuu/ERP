import { Box, IconButton, Stack, Typography,useTheme } from "@mui/material";
import React from "react";
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import { useDropzone } from "react-dropzone";
interface ImageUploaderPops {
selectedImages:any;
activeImage:number;
primaryImage:number;
openImages:(acceptedImages:any)=>void;
removeImage:(index:number)=>void;
setPrimaryImage:(ativeImage:number)=>void;
setActiveImage:(index:number)=>void;
}
export default function ImageUploader(props:ImageUploaderPops){
    const {
        selectedImages,
        activeImage,
        primaryImage,
        openImages,
        removeImage,
        setPrimaryImage,
        setActiveImage,
    } = props
    const theme  = useTheme();
     //preview images on Drop
     const onDrop = (acceptedFiles:any) => {
      openImages(acceptedFiles);
    };
     //image dropzone initialization
     const { getRootProps, getInputProps,open} = useDropzone({
      onDrop,
      accept:{
        "image/*":[".png", ".gif", ".jpeg", ".jpg",".svg"],
      },
      noClick:selectedImages?.length>0,
      noKeyboard:selectedImages?.length>0,
    })
  return (
    <Stack
    spacing={1}
    >
   {
     (selectedImages?.length > 0 && activeImage !== -1) ?
     (
       <div
       style={{
         height:180,
         width:190,
         display:'flex',
         flexDirection:'column',
         border:'1px solid black',
         position:'relative'
       }}
       >
         <img
         src={selectedImages[activeImage]?.preview}
         width={'100%'}
         height={100}
         style={{objectFit:'contain',marginTop:'32px'}}
         />
        
           
         {
           activeImage === primaryImage ? (
             <Typography
             variant='caption'
             sx={{
               position:'absolute',
               left:.5,
               bottom:.5,
               p:1,
               color:theme.palette.primary.main
             }}
             >
             Primary
             </Typography>
           ):
           (
             <Typography
            variant='caption'
            sx={{
             position:'absolute',
             left:.5,
             bottom:.5,
             p:1,
             color:'blue',
             cursor:'pointer'
           }}
           onClick={()=>setPrimaryImage(activeImage)}
             >
               Mark as primary
             </Typography>
           )
          }
            <IconButton 
         size='small'
         sx={{
           position:'absolute',
           right:.5,
           bottom:.5,
           p:1,
         }}
         onClick={()=>removeImage(activeImage)}
         >
           <DeleteIcon fontSize='small' sx={{fontSize:'1rem'}}/>
         </IconButton>
         {/* </Stack>  */}
       
       </div>
     )
     :
     (
       <div 
       {...getRootProps({className: 'dropzone'})}
      style={{
       display:'flex',
       flexDirection:'column', 
       border:'1px solid black',
       padding:'8px',
       cursor:'pointer',
       height:180,
       width:190
       }}>
     <div 
     style={{alignSelf:'center',marginTop:'32px'}}
     >
     <input {...getInputProps()} />
     
     <Box
     sx={{
       display:'flex',
       flexDirection:'column',
       gap:1,
     }}
     >
       <img style={{alignSelf:'center'}} width={30} src="/fallbackPic.svg"/>
       <Stack>
         <Typography variant='body2'>Drag Or Select Images</Typography>
       </Stack>
     </Box>
     </div>
         </div>
     )
   }
{
 selectedImages?.length>0&&(
   <Stack 
   direction={'row'}
   sx={{overflowX:'auto'}} 
   spacing={1}
   alignItems={'center'}
   >
   {
     selectedImages?.map((selecteImage:any,index:number)=>(
       <Box
   sx={{
     
     position:'relative',
     border:index === activeImage ? `1px solid ${theme.palette.primary.main}` : '',
     borderRadius:1,
     p:.5,
     cursor:"pointer",
   }}
   onClick={()=>setActiveImage(index)}
   >
     <img src={selecteImage.preview} width={40} height={20} style={{objectFit:'contain'}}/>
   </Box>
     ))
   }
   <IconButton
   size='small'
   onClick={open}
   >
     <AddIcon
     // fontSize='small'
     />
   </IconButton>
   </Stack>
 )
}
    </Stack>
  )
}