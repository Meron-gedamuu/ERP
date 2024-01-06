import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box'
import {useTheme} from '@mui/material/styles'
import getItems from '../../api/Warehouse/item/getItems';
import TextField from '@mui/material/TextField';
import React, {useContext, useRef, useState} from 'react'
import {Grid, Stack, Typography, createFilterOptions, Button, Avatar} from '@mui/material'
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
// import "yet-another-react-lightbox/styles.css";
import ImageGallery from '../../components/image/imageGallery';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import SaveIcon from '@mui/icons-material/Save';
import { useMutation,QueryClient,useQuery } from '@tanstack/react-query';
import addItemImage from '../../api/Warehouse/item/addItemPictures';
import CustomAlert from '../../components/common/alert';
import { IMAGE_BASE_URL } from '../../api/apiConfig';
import CircularProgress from '@mui/material/CircularProgress';
import DeleteIcon from '@mui/icons-material/Delete';
import Slide from '@mui/material/Slide';
import { TransitionProps } from '@mui/material/transitions';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import { styled } from '@mui/material/styles';
import { BranchContext } from '../../components/context/branchContext';
const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    paddingLeft: theme.spacing(2),
    fontWeight:theme.typography.fontWeightBold
  },
  '& .MuiDialogContentText-root': {
    fontWeight:theme.typography.fontWeightBold,
    color:'black'
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}));
const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});
const queryClient = new QueryClient()
export default function ItemPictures(){
  const [openDeleteConfirm, setOpenDeleteConfirm] = React.useState(false);

  const handleDeleteConfirmOpen = () => {
    setOpenDeleteConfirm(true);
  };

  const handleDeleteConfirmClose = () => {
    setOpenDeleteConfirm(false);
  };

    const theme = useTheme()
    const {activeBranch} = useContext(BranchContext)
    const {data:items,refetch} = useQuery({
        queryFn:()=>getItems({branch:activeBranch}),
        queryKey:['allItems',activeBranch]
    })
  const [localImageURI,setLoaclImageURI] = useState<any>(null)

    const articleFilterOptions = createFilterOptions({
        stringify: (option:any) => option.ArticleName + option.ArticleCode
      });
    
  const [articleInputValue,setArticleInputValue] = React.useState('')    
  const [article,setArticle] = React.useState<any>(null)
  const handleArticleChange = (e:any,newValue:any)=>{
    setArticle(newValue)
  }
const fileUploadRef = useRef<HTMLInputElement>(null)
const handleClick = ()=>{
  fileUploadRef.current?.click()
}
const [selectedFiles,setSelectedFiles] = useState<any>([])
const mutation = useMutation({
  mutationKey:['imageUpload'],
  mutationFn:addItemImage,
  onSuccess:()=>{
    setNotficationSeverity('success')
    setLoaclImageURI(null)
    queryClient.invalidateQueries({queryKey:['allItems']})
    refetch()
  },
  onError:()=>{
    setNotficationSeverity('error')
  },
  onSettled:()=>{
    setNotificationSnackbarOpen(true)
  }
})
const handleImageUpload = (e:any)=>{
  e.preventDefault()
  if(mutation.isLoading || !article || !selectedFiles){
    return;
  }
  const formData = new FormData()
  formData.append('image',selectedFiles)
  formData.append('code',article?.ArticleCode)
  mutation.mutate(formData)
  // console.log(formData.get('image'))
}
const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
const handleNotificationSnackbarClose = ()=>{
  setNotificationSnackbarOpen(false)
}

const handleFileChange = (e:any)=>{
  // setSelectedFiles(selectedFiles?.concat(e.target.files))
  setSelectedFiles(e.target.files[0])
  if(e.target.files && e.target.files[0]){
    let reader = new FileReader();
    reader.onload = function(ev:any){
      setLoaclImageURI(ev.target.result);
    }
    reader.readAsDataURL(e.target.files[0]);
  }
}
    return (
       <>
       <Box sx={{display:'flex',justifyContent:'space-between',p:1,border:'1px solid black',alignItems:'center'}}>
       <Stack spacing={2} direction={'row'}>
              <Button 
                onClick={handleClick}
                size='small' sx={{display:'flex',alignItems:'center',gap:.5}}>
                  <Typography>Add</Typography>
                    <FileUploadIcon fontSize='small'/>
                </Button>
              <Button 
              onClick={handleImageUpload}
              size='small' sx={{display:'flex',alignItems:'center',gap:.5}}>
                <Typography>
                  {
                    mutation.isLoading?'Saving...':'Save'
                  }
                </Typography>
                {
                  mutation.isLoading?(<CircularProgress color='inherit' size={20} sx={{}}/>):(<SaveIcon fontSize='small'/>)
                }
                                
              </Button>
              <Button 
                onClick={handleDeleteConfirmOpen}
                size='small' sx={{display:'flex',alignItems:'center',gap:.5}}>
                  <Typography>Delete</Typography>
                    <DeleteIcon fontSize='small' color='error'/>
                </Button>
       </Stack>
        <Box >
           <Autocomplete
                  
                  sx={{width:250}}
                  options={
                    items?items?.filter((obj:any, index:any, self:any) =>
                    index === self.findIndex((t:any) => t.ArticleName === obj.ArticleName)):[]
                  }
                  renderInput={(params) => <TextField {...params}
                  label={`Item`} 
                   />}
                  value={article}
                  inputValue={articleInputValue}
                  onInputChange={(event, newInputValue) => {
                    setArticleInputValue(newInputValue);
                  }}
                  filterOptions = {articleFilterOptions}
                  onChange={handleArticleChange}
                  getOptionLabel={(option:any)=> `${option.ArticleName}`}
                  renderOption={(props, option, { inputValue })=>{
                    const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
                    const nameParts = parse(option.ArticleName, nameMatches);
                    const codeMatches = match(option.ArticleCode, inputValue, { insideWords: true });
                    const codeParts = parse(option.ArticleCode, codeMatches);
                    return (
                     
                      <Box component='li' sx={{display:"flex"}} {...props} >
                         <li style={{flexGrow:1}}>
                        <div>
                          {nameParts.map((part:any, index:number) => (
                            <span
                              key={index}
                              style={{
                                fontWeight: part.highlight ? 700 : 400,
                                color: part.highlight ? theme.palette.primary.main : 'inherit',
                              }}
                            >
                              {part.text.toLowerCase()}
                            </span>
                          ))}
                        </div>
                      </li>
    
                         <li>
                        <div>
                          {codeParts.map((part:any, index:number) => (
                            <span
                              key={index}
                              style={{
                                fontWeight: part.highlight ? 700 : 400,
                                color: part.highlight ? theme.palette.primary.main : 'inherit',
                              }}
                            >
                              {part.text}
                            </span>
                          ))}
                        </div>
                      </li>
                        
                      </Box>
                     
                    );
                  }}    
                /> 
           </Box>
       </Box>
       <Box
       sx={{
        p:1,
        mt:2,
        border:'1px solid black',
       }}
       >
        <Grid container spacing={2} justifyContent={'space-between'}>
        <Grid item xs={12} sm={6} >
        {
          (Array.isArray(article?.images) && article?.images?.length>0)?(
            <ImageGallery
            images={
              article?.images?.map((image:any)=>(
                {
                  
                    id:image,
                    path:`${IMAGE_BASE_URL}${image}`
                
                }
              ))
            }
            />
          ):(
           <Box sx={{height:400,mt:14,display:'flex',alignItems:'center',flexDirection:'column',gap:1}}>
            <Avatar 
            sx={{width:100,height:100}}
            src='/images/noImage.jfif'/>
             <Typography variant='h6' sx={{textAlign:'center',}}>
              No Images Are Available for Preview
            </Typography>
           </Box>
          )
        }
        </Grid>
        <Grid item xs={12} sm={6}>
            <img width={'100%'}  src={localImageURI}/>
      </Grid>
        </Grid>
        <input
        multiple
       accept="image/*"
       name='image'
       ref={fileUploadRef}
       style={{display:'none'}}
       type='file'
       onChange={handleFileChange}
       />
      
       </Box>
          {
              notificationSnackbarOpen&&(
                <CustomAlert
                open={notificationSnackbarOpen}
                handleSnackBarClose = {handleNotificationSnackbarClose}
                severity={notificationSeverity}
                errorMessage={mutation.error as string}
                />
              )
                  }
        <BootstrapDialog
        
        open={openDeleteConfirm}
        TransitionComponent={Transition}
        keepMounted
        onClose={handleDeleteConfirmClose}
        aria-describedby="alert-dialog-slide-description"
      >
        {/* <DialogTitle>{"Are Your Sure You want to Delete the Selected Picture"}</DialogTitle> */}
        <DialogContent dividers>
          <DialogContentText id="alert-dialog-slide-description">
          Are Your Sure You want to Delete the Selected Picture ?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button sx={{p:0}} variant='text' size='small' onClick={handleDeleteConfirmClose}>No</Button>
          <Button sx={{p:0}} variant='text' size='small' color='error' onClick={handleDeleteConfirmClose}>Yes</Button>
        </DialogActions>
      </BootstrapDialog>
       </>
    )
}