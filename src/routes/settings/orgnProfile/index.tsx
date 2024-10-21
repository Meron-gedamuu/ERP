import {Box, Divider, Stack, Typography,useTheme,IconButton, Grid, TextField } from "@mui/material";
import React from "react";
import { useDropzone } from "react-dropzone";
import UploadIcon from '@mui/icons-material/Upload';
import DeleteIcon from '@mui/icons-material/Delete'
export default function OrganaizationProfile(){
    const theme = useTheme()
    const [selectedImages, setSelectedImages] = React.useState<any>([]);
    const openImages = (acceptedImages:any) => {
      const newFiles = acceptedImages.map((file:any,index:number) => {
        return {
          file,
          preview: URL.createObjectURL(file),
        };
      });
      setSelectedImages((prevFiles:any) => [...prevFiles, ...newFiles]);
    };
    const onDrop = (acceptedFiles:any) => {
        openImages(acceptedFiles);
      };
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
        <Typography
        variant="h5"
        sx={{
            p:.5,
        }}
        >
            Organization Profile
        </Typography>
        <Divider/>
        <Grid
        container
        spacing={1}
        sx={{
            p:1,
        }}
        >
        <Grid
            item
            xs={12}
            sm={6}
        >
              <Stack
                spacing={1.5}
              >
         <Typography>
         Organization Logo
         </Typography>
         <Stack
         spacing={1}
         >
   {
     (selectedImages?.length > 0) ?
     (
       <div
       style={{
         display:'flex',
         flexDirection:'column',
         border:'1px dashed black',
         padding:'8px',
         cursor:'pointer',
         position:'relative',
         width:'60%'
       }}
       >
         <img
         src={selectedImages[0]?.preview}
         height={70}
         style={{objectFit:'contain',}}
         />
        <IconButton 
         size='small'
         sx={{
           position:'absolute',
           right:.5,
           bottom:.5,
           p:1,
         }}
         >
           <DeleteIcon fontSize='small' sx={{fontSize:'1rem'}} color="error"/>
         </IconButton>
       </div>
     )
     :
     (
        <div 
        {...getRootProps({className: 'dropzone'})}
       style={{
        display:'flex',
        flexDirection:'column', 
        border:'1px dashed black',
        padding:'18px',
        cursor:'pointer',
        alignSelf:'flex-start'
        }}>
      <div 
      style={{alignSelf:'center'}}
      >
      <input {...getInputProps()} />
      
      <Box
      sx={{
        display:'flex',
        flexDirection:'column',
        gap:1,
      }}
      >
        <Stack
        spacing={1}
        direction={'row'}
        alignItems={'center'}
        >
         <UploadIcon/>
          <Typography>
             Upload Your Organization Logo
          </Typography>
        </Stack>
      </Box>
      </div>
          </div>
     )
   }

    </Stack>
        </Stack>
        </Grid>
        </Grid>
        <Divider/>
         <Grid
         container
         spacing={1}
         >
        <Grid
        item
        xs={12}
        sm={7}
        >
        <Stack
        spacing={1}
        >
        <Box
        sx={{
            display:'flex',
            flexDirection:'row',
            alignItems:'center',
            justifyContent:'space-between'
        }}
        >
        <Typography
          sx={{
            color:theme.palette.error.main
          }}
        >
            Organization Name *
        </Typography>
        <TextField
        sx={{
            width:350,
        }}
        />
        </Box>
        </Stack>
        </Grid>
         </Grid>
       </Stack>
    )
}