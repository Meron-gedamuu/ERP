import React,{useContext, useState} from 'react'
import {Box,Autocomplete,createFilterOptions,TextField,Drawer} from '@mui/material'
import useMediaQuery from '@mui/material/useMediaQuery';
import { useQuery } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import {useTheme} from '@mui/material/styles'
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import DeleteIcon from '@mui/icons-material/Delete';
import { IconButton, Paper , Tooltip,Button} from '@mui/material'
import getItems from '../../api/Warehouse/item/getItems';
import getStockLevels from '../../api/Warehouse/stock level/getStockLevel';
import StockLevelForm from './stockLevelForm';
import { BranchContext } from '../../components/context/branchContext';
export default function StockLevelList(){
    const theme = useTheme()
    const [selectedRowId,setSelectedRowId] = useState()
    const [selectedStockLevel,setSelectedStockLevel] = React.useState<any>()
    const [openDrawer,setOpenDrawer] = React.useState(false)
    const {activeBranch} = useContext(BranchContext)
    const handleNewStockLevelModalOpen = ()=>{
      setOpenDrawer(true)
  }
    const [confirmDelete,setConfirmDelete] = React.useState(false)
    const fullScreen = useMediaQuery(theme.breakpoints.down('md'))
    const handleClickConfirmOpen = ()=>{
        setConfirmDelete(true)
    }
    const handleNewStockLevelModalClose = ()=>{
      setOpenDrawer(false)
  }
    const handleClickConfirmClose = ()=>{
        setConfirmDelete(false)
    }
    const articleFilterOptions = createFilterOptions({
      stringify: (option:any) => option.ArticleName + option.ArticleCode
    });
  
const [articleInputValue,setArticleInputValue] = React.useState('')    
const [article,setArticle] = React.useState<
{
  articleCde:string
  articleName:string
}
| null
>()
const handleArticleChange = (e:any,newValue:any)=>{
    setArticle({
      articleCde:newValue?.ArticleCode,
      articleName:newValue?.ArticleName,
     })
  }
  const handleRowClick = (e:React.MouseEvent<HTMLTableRowElement>,row:typeof selectedStockLevel)=>{
    if(e.detail===1){
        setSelectedRowId(row?.id)
        return
    }
    if(!article?.articleCde){
      return
    }
    setOpenDrawer(true)
    setSelectedStockLevel(row)
}
      const {data:items} = useQuery({
        queryFn:()=>getItems({branch:activeBranch}),
        queryKey:['allItems',activeBranch]
    })
const {data:stockLevels,refetch} = useQuery({
    queryKey:['stock_levels',article?.articleCde],
    queryFn:()=>getStockLevels({article:article?.articleCde as string}),
    enabled:false
})
React.useEffect(()=>{
  if(!article?.articleCde){
    return
  }
  refetch()
},[article])
    return (
        <>
        <Box sx={{display:'flex',justifyContent:'end',p:1,border:'1px solid black'}}>
            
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
            <TableContainer sx={{mt:4,maxHeight:400}} component={Paper}>
      <Table 
      stickyHeader
      size='small'
      >
        <TableHead>
          <TableRow>
            <TableCell>Store</TableCell>
            <TableCell align='center'>Min</TableCell>
            <TableCell align='center'>Max</TableCell>
            <TableCell align='center'>EOQ</TableCell>
            <TableCell align='center'>Lead Time</TableCell>
            <TableCell>Remark</TableCell>
            {/* <TableCell>Responsible Person</TableCell> */}
            {/* <TableCell>Remark</TableCell> */}
            <TableCell></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {stockLevels?.map((sl:any,index:number)=>({...sl,id:index})).map((row:any) => (
            <TableRow
              key={row.id}
              sx={{border:selectedRowId===row.id?'2px solid green':'none',background:selectedRowId===row.id?'#EAECEE':''}}
              onClick={(e)=>handleRowClick(e,row)}
            >
              <TableCell component="th" scope="row">
                {row.description}
              </TableCell>
              <TableCell align='center'>{row.minLevel}</TableCell>
              <TableCell  align='center'>{row.maxLevel}</TableCell>
              <TableCell align='center'>{row.economicOrderQty}</TableCell>
              <TableCell align='center'>{row.leadTime}</TableCell>
              <TableCell >{row.remark}</TableCell>
              {/* <TableCell>
                <Box sx={{display:'flex',gap:1}}>
              <Tooltip title="Delete">
              <IconButton onClick={handleClickConfirmOpen}>
                    <DeleteIcon color='error'/>
                </IconButton>
              </Tooltip>
                    </Box>
              </TableCell> */}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    <Dialog
        fullScreen={fullScreen}
        open={confirmDelete}
        onClose={handleClickConfirmClose}
        aria-labelledby="responsive-dialog-title"
      >
        <DialogTitle id="responsive-dialog-title">
          {"Are you sure ?"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            The Item will permanently be deleted
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button color='error' autoFocus onClick={handleClickConfirmClose}>
                Yes
          </Button>
          <Button color='success' onClick={handleClickConfirmClose} autoFocus>
            No
          </Button>
        </DialogActions>
      </Dialog>
      {
        openDrawer&&(
            <Drawer
            open={openDrawer}
            anchor='right'
            PaperProps={{
                sx:{borderRadius:'12px'}
            }}
            onClose={handleClickConfirmClose}
            >
                <StockLevelForm refetch = {refetch} item = {article?.articleCde as string} data={selectedStockLevel?selectedStockLevel:{}} closeForm={handleNewStockLevelModalClose}/>
            </Drawer>
        )
      }
        </>
    )
}