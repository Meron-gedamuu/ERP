import React,{useEffect, useState} from 'react'
import {Tab,Tabs,createFilterOptions, Stack, IconButton, Tooltip,Box,Autocomplete,Typography,TextField,Divider} from '@mui/material'
import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import BeggningCostList from './begnningCostList';
import BeggningBalanceList from './beggningBalanceList';
import BeggningCostForm from './itemBeggningCostForm';
import BeggningBalanceForm from './itemBeggningBalanceForm';
import { useQuery,useMutation,QueryClient} from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import {useTheme} from '@mui/material/styles'
import Popover from '@mui/material/Popover'
import VisibilityIcon from '@mui/icons-material/Visibility';
import getPeriodByType from '../../api/common/getPeriodByType';
import useMediaQuery from '@mui/material/useMediaQuery';
import getItems from '../../api/Warehouse/item/getItems';
import getBeggningBalance from '../../api/Warehouse/item/getBeggningBalance';
import getBegnningCost from '../../api/Warehouse/item/getBeggningCost';
import { useReactToPrint } from 'react-to-print';
import deleteCost from '../../api/Warehouse/item/deleteItemCost';
import deleteStockBalance from '../../api/Warehouse/item/deleteItemStockBalance';
import CustomAlert from '../../components/common/alert';
import { BranchContext } from '../../components/context/branchContext';
const queryClient = new QueryClient()
interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
  }
  
  function CustomTabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;
  
    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`simple-tabpanel-${index}`}
        aria-labelledby={`simple-tab-${index}`}
        {...other}
      >
        {value === index && (
          <Box sx={{ p: 3 }}>
            {children}
          </Box>
        )}
      </div>
    );
  }
  function a11yProps(index: number) {
    return {
      id: `simple-tab-${index}`,
      'aria-controls': `simple-tabpanel-${index}`,
    };
  }

export default function ItemInvetoryInfo(){
    const theme = useTheme()
    const [value, setValue] = React.useState(0);
    const [open,setOpen] = React.useState(false)
    const [selectedCost,setSelectedCost] = useState('')
    const [selectedBalance,setSelectedBalance] = useState('')
    const activeBranch = localStorage.getItem('branch') as string
    const handleCostSelection = (costCode:string)=>{
      setSelectedCost(costCode)
    }
    const handleBalanceSelection = (balanceCode:string)=>{
      setSelectedBalance(balanceCode)
    }

    const smallScreen = useMediaQuery(theme.breakpoints.down('md'))
    const componentRef = React.useRef(null)
    const handlePrint = useReactToPrint({
      content:()=>componentRef.current
    })
    const articleFilterOptions = createFilterOptions({
      stringify: (option:any) => option.ArticleName + option.ArticleCode
    });
   
    
const [article,setArticle] = React.useState<
{
  articleCde:string
  articleName:string
}
| null
>()
const [itemAnchorEl, setItemAnchorEl] = React.useState<HTMLButtonElement | null>(null);
const itemAutocompleteRef = React.useRef(null)
const openItemPopOver = Boolean(itemAnchorEl);
const ItemPopOverID = openItemPopOver ? 'item-popover' : undefined;
const [periodAnchorEl, setPeriodAnchorEl] = React.useState<HTMLButtonElement | null>(null);
const periodAutocompleteRef = React.useRef(null)
const openPeriodPopOver = Boolean(periodAnchorEl);
const periodPopOverID = openPeriodPopOver ? 'period-popover' : undefined;
const [showData,setShowData] = useState(false)
const [articleInputValue,setArticleInputValue] = React.useState('')
const handleArticleChange = (e:any,newValue:any)=>{
  setArticle({
    articleCde:newValue?.ArticleCode,
    articleName:newValue?.ArticleName,
   })
}

    const {data:items,} = useQuery({
      queryFn:()=>getItems({branch:activeBranch}),
      queryKey:['allItems',activeBranch]
  })
  const {data:accountingPeriod} = useQuery({
    queryFn:getPeriodByType,
    queryKey:['period']
  })
  const [period,setPeriod] = useState<{
    periodName:string;
    code:string;
  }|null>()
  const [periodInputValue,setPeriodInputValue] = useState('')
  const periodFilterOptions = createFilterOptions({
    stringify: (option:any) => `${new Date(option.start).toLocaleDateString()}` + `${new Date(option.end).toLocaleDateString()}`
  });
    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
      setValue(newValue);
    };
    const handleItemPopoverClose = ()=>{
      setItemAnchorEl(null)
    }
    const handlePeriodPopoverClose = ()=>{
      setPeriodAnchorEl(null)
    }
    const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
    const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
    const handleNotificationSnackbarClose = ()=>{
      setNotificationSnackbarOpen(false)
    }
    const queryData = {item:article?.articleCde as string,period:period?.code as string}
    const {data:beggningList,isLoading,refetch:refetchBalance} = useQuery({
      queryKey : ['balance_list',queryData],
      queryFn : ()=> getBeggningBalance(queryData),
      enabled:showData,
    })
    const {data:begnningCostData,refetch:refetchCost} = useQuery({
      queryKey:['begnning_cost',article?.articleCde],
      queryFn:()=>getBegnningCost(article?.articleCde as string),
      enabled:false
    })
    const mutation = useMutation({
      mutationKey:['costAndBalanceDelete'],
      mutationFn:value===0?deleteCost:deleteStockBalance,
      networkMode:'always',
      onSuccess:()=>{
        setNotficationSeverity('success')
        queryClient.invalidateQueries(['balance_list','begnning_cost'])
        refetchCost()
        refetchBalance()
      },
      onError:()=>{
        setNotficationSeverity('error')
      },
      onSettled:()=>{
        setNotificationSnackbarOpen(true)
      }
      
    })
    useEffect(()=>{
      if(article){
        refetchCost()
      }
      return
    },[article])
 useEffect(()=>{
  setSelectedBalance('')
  setSelectedCost('')
 },[value])
    return (
        <Box sx={{ width: '100%'}}>
         <Box sx={{
          border:'1px solid black',
          p:1,
          display:'flex',alignItems:smallScreen?'flex-start':'center',
          gap:2,justifyContent:'space-between',
          flexDirection:smallScreen?'column':'row',
          }}>
         <Stack direction="row">
            <Tooltip title="New">
            <IconButton onClick={()=>{
              if(!article?.articleCde){
                setItemAnchorEl(itemAutocompleteRef.current);
                return
              }
              if(!period?.code){
                setItemAnchorEl(periodAutocompleteRef.current);
                return
              }
              setOpen(true)
            }}>
                <AddIcon  fontSize='large' color='primary'/>
            </IconButton>
            </Tooltip>
            <Divider orientation='vertical' flexItem/>
            <Tooltip color='primary' title="show">
              <IconButton
              onClick={()=>setShowData(true)}
              >
                <VisibilityIcon fontSize='large'/>
              </IconButton>
            </Tooltip>
            <Divider orientation='vertical' flexItem/>
            <Tooltip title="Print">
            <IconButton 
            onClick={handlePrint}
            >
                <PrintIcon color='primary' fontSize='large'/>
            </IconButton>
            </Tooltip>
            <Divider orientation='vertical' flexItem/>
            <Tooltip title="Delete">
            <IconButton
            onClick={()=>{
              if(value===0){
                if(selectedCost){
                  mutation.mutate(selectedCost)
                }
              }
              if(selectedBalance){
                mutation.mutate(selectedBalance)
              }
            }}
            >
                <DeleteIcon color='error' fontSize='large'/>
            </IconButton>
            </Tooltip>
        </Stack>
        <Autocomplete
                        ref={periodAutocompleteRef}
                        sx={{width:250}}
                        value={period}
                        onChange = {(e,newValue:any)=>{
                          setPeriod({
                            periodName:newValue?.periodName,
                            code:newValue?.code
                          })
                        }}
                        filterOptions={periodFilterOptions}
                        inputValue = {periodInputValue}
                        onInputChange={(event, newInputValue) => {
                          setPeriodInputValue(newInputValue);
                        }}
                        options={
                          accountingPeriod?accountingPeriod?.filter((obj:any, index:any, self:any) =>
                          index === self.findIndex((t:any) => t.periodName === obj.periodName))
                          : []
                        }
                        getOptionLabel={(option:any)=>option?.periodName}
                        renderInput={(params) => <TextField {...params} label="Period" />}
                        renderOption={(props, option, { inputValue })=>{
                          const nameMatches = match(option.start, inputValue, { insideWords: true });
                          const nameParts = parse(option.start, nameMatches);
                          const codeMatches = match(option.end, inputValue, { insideWords: true });
                          const codeParts = parse(option.end, codeMatches);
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
                                    {new Date(part.text).toLocaleDateString().toLowerCase()}
                                    {/* {part.text.toLowerCase()} */}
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
                                    {new Date(part.text).toLocaleDateString().toLowerCase()}
                                  </span>
                                ))}
                              </div>
                            </li>
                              
                            </Box>
                              
                          
                           
                          );
                        }}
                        />
        <Box sx={{display:'flex',alignItems:"center",gap:1}}>
        <Autocomplete
                  ref = {itemAutocompleteRef}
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
                  getOptionLabel={(option:any)=> `${option.ArticleCode}`}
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
        <Typography sx={{maxWidth:200}}>
                {article?.articleName}
            </Typography>
        </Box>
        
          
         </Box>
           <Box sx={{border:'1px solid black',p:1,mt:2}}>
           <Box sx={{ borderBottom: 1, borderColor: 'divider',mt:2 }}>
            <Tabs
            sx={{
                '& .MuiTabs-indicator': {
        display: 'flex',
        justifyContent: 'center',
        backgroundColor: 'transparent',
      },
      '& .MuiTabs-indicatorSpan': {
        maxWidth: 60,
        width: '100%',
        backgroundColor: '#239B56',
      },
            }}
            TabIndicatorProps={{ children: <span className="MuiTabs-indicatorSpan" /> }} value={value} onChange={handleChange} aria-label="basic tabs example">
              <Tab label="Beggning Cost" {...a11yProps(0)} />
              <Tab label="Beggning Balance" {...a11yProps(1)} />
            </Tabs>
          </Box>
          <CustomTabPanel value={value} index={0}>
            <div ref={componentRef}>
            <BeggningCostList handleCostSelection = {handleCostSelection} refetch={refetchCost} beggningCost={begnningCostData}/>
            </div>
          </CustomTabPanel>
          <CustomTabPanel value={value} index={1}>
            <div ref={componentRef}>
            <BeggningBalanceList handleBalanceSelection = {handleBalanceSelection} beggningList={beggningList} isLoading={isLoading} refetch={refetchBalance} selectedItem={article?.articleCde as string} selectedPeriod={period?.code as string} />
            </div>
          </CustomTabPanel>
           </Box>
          {
            open
            &&
            (
               value===0?
               <BeggningCostForm
                refetch={refetchCost} selectedPeriod={period?.code as string} 
                selectedItem={article?.articleCde as string} open={open} 
                handleClose={()=>setOpen(false)}/>
                :
                <BeggningBalanceForm 
                    selectedPeriod={period?.code as string} refetch ={refetchBalance}
                    selectedItem={article?.articleCde as string} open={open} 
                    handleClose={()=>setOpen(false)}
                    /> 
            )
           
          }
           {
            openItemPopOver&&(
              <Popover
        id={ItemPopOverID}
        open={openItemPopOver}
        anchorEl={itemAnchorEl}
        onClose={handleItemPopoverClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
      >
        <Typography color = {'error'} sx={{ p: 2}}>Select an item first.</Typography>
      </Popover>
            )
           }
      {
        openPeriodPopOver&&(
          <Popover
        id={periodPopOverID}
        open={openPeriodPopOver}
        anchorEl={periodAnchorEl}
        onClose={handlePeriodPopoverClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
      >
        <Typography color = {'error'} sx={{ p: 2}}>Select Period first.</Typography>
      </Popover>
        )
      }
       {
                                notificationSnackbarOpen&&(
                                 <CustomAlert
                                 successMessage = {'Successfully Deleted'}
                                 open={notificationSnackbarOpen}
                                 handleSnackBarClose = {handleNotificationSnackbarClose}
                                 severity={notificationSeverity}
                                 errorMessage={mutation.error as string}
                                 />
                                )
                               }
        </Box>
      );
}

function useContext(BranchContext: React.Context<{ activeBranch: any; setActiveBranch: any; }>): { activeBranch: any; } {
  throw new Error('Function not implemented.');
}
