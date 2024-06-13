import React,{useContext, useEffect, useState} from 'react';
import Button from '@mui/material/Button';
import { styled } from '@mui/material/styles';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import { Autocomplete,TextField,useTheme} from '@mui/material';
import { useQuery,useMutation,QueryClient} from '@tanstack/react-query';
import saveItemStockBalance from '../../api/Warehouse/item/saveItemStockBalance';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import getStores from '../../api/Warehouse/store/getStores';
import CustomAlert from '../../components/common/alert';
import updateBeggningBalance from '../../api/Warehouse/item/updateBeggningBalance';
import { BranchContext } from '../../components/context/branchContext';
const queryClient = new QueryClient()
const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialogContent-root': {
      padding: theme.spacing(2),
    },
    '& .MuiDialogActions-root': {
      padding: theme.spacing(1),
    },
  }));
  
  export interface DialogTitleProps {
    id: string;
    children?: React.ReactNode;
    onClose: () => void;
  }
  function BootstrapDialogTitle(props: DialogTitleProps) {
    const {children, onClose, ...other } = props;
  
    return (
      <DialogTitle sx={{ m: 0, p: 2 }} {...other}>
        {children}
        {onClose ? (
          <IconButton
            aria-label="close"
            onClick={onClose}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        ) : null}
      </DialogTitle>
    );
  }
  interface newBeggningBalanceProps {
    open:boolean;
    handleClose:()=>void,
    selectedItem:string,
    selectedPeriod:string,
    refetch:any;
    isEdit?:boolean
    providedStore?:string
    providedBalance?:boolean,
    code?:string,
    providedRemark?:string
  }
  export default function NewBeggningBalance(props:newBeggningBalanceProps) {
    const {open,handleClose,selectedItem,selectedPeriod,refetch,providedBalance,providedStore,code,providedRemark,isEdit} = props
    const [balance,setBalance] = useState(providedBalance?providedBalance:'')
    const [remark,setRemark] = useState(providedRemark?providedRemark:'')
    const {activeBranch} = useContext(BranchContext)
    const theme = useTheme()
    const {data:stores} = useQuery({
      queryFn:()=>getStores(activeBranch),
      queryKey:['store']
    })
    const [store,setStore] = useState<any>(null)
    const [storeInputValue,setStoreInputValue] = useState('')
    const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
    const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
    const handleNotificationSnackbarClose = ()=>{
      setNotificationSnackbarOpen(false)
    }
    const mutation = useMutation({
      //networkMode:'always',
      mutationFn:isEdit?updateBeggningBalance:saveItemStockBalance,
      onSuccess:()=>{
        setNotficationSeverity('success')
        setBalance('');
        setRemark('');
        setStore(null)
        queryClient.invalidateQueries({
          queryKey:['balance_list']
        })
        refetch()
      },
      onError:()=>{
        setNotficationSeverity('error')
      },
      onSettled:()=>{
        setNotificationSnackbarOpen(true)
      }
    })
    const handleStockBalanceSave = ()=>{
      const stockBalanceData = {
        article:selectedItem,
        period:selectedPeriod,
        store:store?.code,
        batch:null,
        quantity:balance,
        type:'LKUP000000783',
        remark,
      }
      mutation.mutate(isEdit?{...stockBalanceData,code}:stockBalanceData)
    }
    useEffect(()=>{
      if(providedStore){
        const selectedStore = stores?.find((store:any)=>store.code === providedStore)
      setStore(selectedStore)
      }
    },[providedStore,stores])
    console.log(selectedItem)
    return (
      <div>
        <BootstrapDialog
          onClose={()=>handleClose()}
          open={open}
        >
          <BootstrapDialogTitle id="b-title" onClose={()=>handleClose()}>
            Balance
          </BootstrapDialogTitle>
          <DialogContent dividers>
            <Box sx={{display:'flex',flexDirection:'column',gap:1,width:400}}>
            <Autocomplete
                          options={stores?stores:[]}
                          value={store}
                          onChange={(event: any, newValue: any) => {
                           setStore(newValue)
                          }}
                          inputValue={storeInputValue}
                          onInputChange={(event, newInputValue) => {
                            setStoreInputValue(newInputValue);
                          }}
                          renderInput={(params) => <TextField {...params} label="Store" />}
                          getOptionLabel={(option:any)=>option?.description}
                          renderOption={(props, option, { inputValue })=>{
                            const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                            const descriptionParts = parse(option.description, descriptionMatches);
                            return (
                             
                              <Box component='li' sx={{display:"flex"}} {...props} >
                                 <li style={{flexGrow:1}}>
                                <div>
                                  {descriptionParts?.map((part:any, index:number) => (
                                    <span
                                      key={index}
                                      style={{
                                        fontWeight: part.highlight ? 700 : 400,
                                        color: part.highlight ? theme.palette.primary.main : 'inherit',
                                      }}
                                    >
                                      {part.text.toUpperCase()}
                                    </span>
                                  ))}
                                </div>
                              </li>
                              </Box>
                             
                            );
                          }}
                          />
                    
           <TextField 
           type={'number'}
           inputProps={{
            min:0,
           }}
           value={balance}
           onChange = {(e)=>setBalance(e.target.value)}
           label="Balance"/>
           <TextField
          value={remark}
          onChange = {(e)=>setRemark(e.target.value)}           
           label="Remark"/>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button
            disabled = {mutation.isPending}
             autoFocus onClick={handleStockBalanceSave}>
              {
                mutation.isPending?'Saving...':'Save'
              }
            </Button>
          </DialogActions>
        </BootstrapDialog>
        {
          notificationSnackbarOpen&&(
            <CustomAlert
            open = {notificationSnackbarOpen}
            severity={notificationSeverity}
            handleSnackBarClose = {handleNotificationSnackbarClose}
            errorMessage = {mutation.error?.message as string}
            />
          )
        }
      </div>
    );
  }  