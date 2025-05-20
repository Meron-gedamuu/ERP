import { ArrowDropDownOutlined, Close, EditOutlined } from "@mui/icons-material";
import { Button, Divider, IconButton, Stack, Tooltip, Typography } from "@mui/material";

export default function ConsigneeDetail(){
    return (
        <Stack spacing={1}>
            <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'space-between'}
       
        >
        <Stack
        spacing={.5}
        >
        <Typography variant="h6">
            {
              'ItemDetail?.article_info?.name'
            }
        </Typography> 
        <Typography>
          {
          'itemCode'
          }
        </Typography>  
          </Stack> 
         <Stack
         direction={'row'}
         alignItems={'center'}
         spacing={1}
         >
         <Tooltip
         title="Edit"
         >
         <IconButton
         size="small"
         onClick={()=>{
        //   navigate(reference === 1 ? `/items/editItem/${itemCode}` : `/products/editProduct/${itemCode}`)
         }}
         >
            <EditOutlined
            />
         </IconButton>
         </Tooltip>
         <Divider orientation="vertical" flexItem/>
         <Button
         size="small"
         sx={{
            display:'flex',
            alignItems:'center',
            background:'white'
         }}
         color="inherit"
         >
         <Typography
         variant="body2"
         sx={{
            flexGrow:1,
         }}

         >
            More
         </Typography>
         <ArrowDropDownOutlined fontSize="small"/>
         </Button>
         <Divider orientation="vertical" flexItem/>
         <IconButton
         size="small"
        //  onClick={handleClose}
         >
            <Close
            />
         </IconButton>
         </Stack>
        </Stack>
        </Stack>
    )
}