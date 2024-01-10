import { Box, Divider, Stack, Typography,IconButton, TextField, Tooltip, Button, Autocomplete, Paper,useTheme } from "@mui/material";
import Grid from "@mui/material/Grid";
import AddIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import CloseIcon from '@mui/icons-material/Close'
import { useNavigate } from "react-router-dom";
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { styled } from '@mui/material/styles';
import DoDisturbOnOutlinedIcon from '@mui/icons-material/DoDisturbOnOutlined';
import { useContext, useState } from "react";
import { randomId } from "@mui/x-data-grid-generator";
import React from "react";
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import { drawerStateContext, drawerWidth } from "../root";
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import Fade from '@mui/material/Fade';
import { DatePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
const date = dayjs()
interface ROW {
  id:string
  description:string,
  Qty:string
  unitAmnt:string
  placeHolder?:string,
  frameBaseName?:string
}
const options = ['105 Brown', '108 Red']
const TableTextField = styled(TextField)(({theme})=>({
  '& .MuiInput-underline:after': {
    borderBottomColor: '#B2BAC2',
  },
  '& .MuiInputBase-input':{
    fontSize:14
  },
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: 'white',
    },
    '&:hover fieldset': {
      borderColor: theme.palette.primary.main,
    },
    '&.Mui-focused fieldset': {
      borderColor: theme.palette.primary.main,
      borderWidth:'thin',
    },
  },
}));
const PaymentDetailField = styled(TextField)(({theme})=>({

  '& .MuiOutlinedInput-root': {
     backgroundColor:'white',
    '&:hover fieldset': {
      borderColor: theme.palette.primary.main,
    },
    '&.Mui-focused fieldset': {
      borderColor: theme.palette.primary.main,
      borderWidth:'thin',
    },
  },
}));
const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    color: theme.palette.common.black,
    padding:7,
    fontSize:'.8rem',
    borderRight:'1px solid #C6C6C6',
   
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 13,
    borderRight:'1px solid #C6C6C6',
  },
 
}));
const StyledTableRow = styled(TableRow)(({ theme }) => ({
  
  '&:last-child td, &:last-child th': {
  },
}));
export default function OrderForm(){
  const navigte = useNavigate()
  const [value, setValue] = React.useState<string | null>(null);
  const [inputValue, setInputValue] = React.useState('');
  const {open} = useContext(drawerStateContext)
  const theme = useTheme()
  const [issueDate,setIssueDate] = React.useState<typeof date|null>(date)
  const [lineItemRows,setLineItemRows] = useState<ROW[]>([
    {
      id:randomId(),
      description:'',
      Qty:'1',
      unitAmnt:'0',
      placeHolder:'click to select an item',
      frameBaseName:'',
    }
  ])
  const onlyOneItemLeft = lineItemRows?.length === 1
  const handleLineItemRemove = (id:string)=>{
  if(onlyOneItemLeft){
    return;
  }
  setLineItemRows(lineItemRows.filter((row:any)=>row.id !== id))
  }
  const handleLineItemAdd = ()=>{
    setLineItemRows([...lineItemRows,{
      id:randomId(),
      description:'',
      Qty:'1',
      unitAmnt:'0',
      placeHolder:'click to select an item',
      frameBaseName:'',
    }])
    setValue(null)
  }
  const taxAmnt = lineItemRows?.filter((row)=>Number(row.unitAmnt)>0 && row.frameBaseName)?.reduce((acc:any,cv:any)=>{
  return acc + ((Number(cv?.Qty) * Number(cv?.unitAmnt))/(1+(15/100))*(15/100))
  },0)
  const subTotal = lineItemRows?.filter((row)=>Number(row.unitAmnt)>0 && row.frameBaseName)?.reduce((acc:any,cv:any)=>{
   return acc + ((Number(cv?.Qty) * Number(cv?.unitAmnt))/(1+(15/100)))
    },0)
    const totalQuantity = lineItemRows?.filter((row)=>Number(row.unitAmnt)>0 && row.frameBaseName)?.reduce((acc:any,cv:any)=>{
      return acc + Number(cv?.Qty) 
       },0)
  const total = Number(subTotal) + Number(taxAmnt)
  const handleRowChange = (rowId:string,name:string,value:string)=>{
   const rowsCopy = [...lineItemRows]
   const rowIndexToUpdate = lineItemRows?.findIndex((row)=>row?.id === rowId)
   const rowToUpdate = lineItemRows?.find((row)=>row?.id === rowId)
   let updatedRow:any = {}
   if(rowIndexToUpdate !== -1 && rowToUpdate){
    if(name === 'frameBaseName'){
      updatedRow = {...rowToUpdate,[name]:value,description:value}
    }
     else {
      updatedRow = {...rowToUpdate,[name]:value}
     }
    rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
    setLineItemRows(rowsCopy)
   }
  }
  const resetRow = (rowId:string,)=>{
    const rowsCopy = [...lineItemRows]
    const rowIndexToUpdate = lineItemRows?.findIndex((row)=>row?.id === rowId)
    const rowToUpdate = lineItemRows?.find((row)=>row?.id === rowId)
    let updatedRow:any = {}
    if(rowIndexToUpdate !== -1 && rowToUpdate){
       updatedRow = {...rowToUpdate,Qty:'1',unitAmnt:'0',frameBaseName:''}
     rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
     setLineItemRows(rowsCopy)
    }
   }
    return (
      <>
        <Box
        sx={{
          p:1,
          display:'flex',
          flexDirection:'column',
          backgroundColor:'#f9f9fb',
          height:`calc(100vh - 80px)`,
          overflowY:'auto'
        }}
        >
        <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between',p:1}}>
        <Typography variant="h5" fontWeight={'lighter'}>
          New Order
        </Typography>
        <IconButton
        onClick={()=>navigte(-1)}
        >
          <CloseIcon/>
        </IconButton>
        </Box>
        <Divider/>
       
       <Grid
       container
       spacing={2}
       sx={{p:1}}
       >
         <Grid item xs={12} sm={5}>
        <Grid container spacing={1} alignItems={'center'} sx={{mb:1}}>
         <Grid item lg={4}>
         <Typography variant="body1">
              Order Code
            </Typography>
         </Grid>
           <Grid item lg={8}>
           <TextField
           fullWidth
             InputProps={{
              readOnly:true
             }}
             defaultValue={'ORD-0001'}
             />
           </Grid>
          </Grid>
          <Grid container spacing={1} alignItems={'center'} sx={{mb:1}}>
         <Grid item lg={4}>
        
         <Typography variant="body1">
              Customer
            </Typography>
            
         
         </Grid>
           <Grid item lg={8}>
           <Box
         sx={{
          display:'flex',alignItems:'center',gap:1
         }}
         >
           <TextField
           fullWidth
             InputProps={{
              readOnly:true
             }}
             defaultValue={'Melaku ayalew'}
             />
             <IconButton>
              <AddIcon color="primary"/>
            </IconButton>
         </Box>
          
           </Grid>
          </Grid>
          <Grid container spacing={1} alignItems={'center'} sx={{mb:1}}>
         <Grid item lg={4}>
         <Typography variant="body1">
              Date
            </Typography>
         </Grid>
           <Grid item lg={8}>
           <DatePicker
           sx={{width:'100%'}}
           disableFuture  value={issueDate} onChange={(newValue)=>setIssueDate(newValue)} disabled/>
           </Grid>
          </Grid>
        </Grid>
        <Grid item xs={12} sm={7}>

        </Grid>
       </Grid>
        <Divider/>
        <Box
        sx={{
          p:1,
          mt:1,
          // border:'1px solid black',
          backgroundColor:'#ededed',
          width:open?'100%':'90%',
          borderTopRightRadius:'8px',
          borderTopLeftRadius:'8px'
        }}
        >
          <Typography fontWeight={'bold'} variant="subtitle1">
            Item Table
          </Typography>
        </Box>
        <Box sx={{backgroundColor:'white',p:1,width:open?'100%':'90%'}}>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <StyledTableRow>
                <StyledTableCell
                sx={{width:'45%'}}
                >
                  Item Details
                </StyledTableCell>
                <StyledTableCell
                sx={{width:'20%'}}
                >
                  Qty
                </StyledTableCell>
                <StyledTableCell 
                sx={{width:'20%'}}
                >
                  Unit Price
                </StyledTableCell>
                <StyledTableCell
                 align="right"
                 sx={{width:'15%'}}
                 >
                  Total
                </StyledTableCell>
              </StyledTableRow>
            </TableHead>
            <TableBody>
              {
                lineItemRows?.map((row)=>(
                  <StyledTableRow key={row?.id}>
                <StyledTableCell>
                 {
                  row.frameBaseName?
                  (
                  <Stack>
                    <Box
                  sx={{display:'flex',alignItems:'center',justifyContent:'space-between'}}
                  >
                   <Box
                   sx={{display:'flex',alignItems:'center',gap:1}}
                   >
                    <Box
                    sx={{
                        width:40,
                      // p:.2,
                      
                    }}
                    >
                    <img width={'100%'} src="/ykLogo.jpg" style={{objectFit:'contain'}} />
                    </Box>
                     <Typography variant="caption" fontSize={'.8rem'} fontWeight={'bold'}>
                      {row?.frameBaseName}
                    </Typography>
                   </Box>
                    <IconButton
                    onClick={()=>{
                      setValue(null)
                      resetRow(row.id)
                    }}
                    >
                      <CloseIcon sx={{fontSize:'.8rem'}} fontSize="small"/>
                    </IconButton>
                  </Box>
                  <TableTextField
                  name={`description`}
                  onChange={(e)=>{
                    handleRowChange(row.id,'description',e.target.value)
                  }}
                  
                  sx={{
                    backgroundColor:'#fbfafa',
                    ml:'41px'
                  }}
                  value={row.description}
                  />
                  </Stack>
                  ):
                  (
                    <Autocomplete
                    value={value}
                    onChange={(event: any, newValue: string | null) => {
                      setValue(newValue);
                      handleRowChange(row.id,'frameBaseName',newValue as string)
                    }}
                    inputValue={inputValue}
                    onInputChange={(event, newInputValue) => {
                      setInputValue(newInputValue);
                    }}
                    id="frame-item"
                    popupIcon={null}
                    options={options}
                    sx={{ width: 300 }}
                    renderInput={(params) => <TableTextField placeholder={row?.placeHolder} {...params} />}
                    />
                  )
                 }
                </StyledTableCell>
                <StyledTableCell >
                  <TableTextField
                  inputProps={{
                    min:1
                  }}
                  name={`Qty`}
                  onChange={(e)=>{
                    handleRowChange(row.id,'Qty',e.target.value)
                  }}
                  value={row?.Qty}
                  type="number"/>
                  <Typography
                  sx={{ml:1}}
                  variant="caption">
                    Pcs
                  </Typography>
                </StyledTableCell>
                <StyledTableCell >
                <TableTextField 
                name={`unitAmnt`}
                onChange={(e)=>{
                  handleRowChange(row.id,'unitAmnt',e.target.value)
                }}
                value={row?.unitAmnt}
                type="number"
                inputProps={{
                  min:0
                }} 
                 />
                </StyledTableCell>
                <TableCell align="right">
                  <Typography
                  variant="body2"
                  fontWeight={'bold'}
                  >
                  {Number(row?.Qty)*Number(row?.unitAmnt)}
                  </Typography>
                </TableCell>
                <TableCell>
                 <Tooltip
                 title={onlyOneItemLeft?"":"Remove"}
                 arrow={false}
                 placement="right-end"
                 >
                 <IconButton
                 onClick={()=>{
                  handleLineItemRemove(row?.id)
                 }}
                 >
                    <DoDisturbOnOutlinedIcon sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                  </IconButton>
                 </Tooltip>
                </TableCell>
              </StyledTableRow>
                ))
              }
            </TableBody>
          </Table>
        </TableContainer>
        <Box
        sx={{
          display:'flex',
          alignItems:'flex-start',
          justifyContent:'space-between',
          mt:2,
          color:'#212529'
        }}
        >
           <Button
        onClick={handleLineItemAdd}
        size="small"
        disableRipple
        sx={{
          backgroundColor:'#f9f9fb',
          color:'#212529',
          display:'flex',
          alignItems:'center',
          gap:.5,
          '&:hover':{
            backgroundColor:'#f9f9fb',
            color:'#212529',
          }
        }}
        >
          <AddIcon color="primary" fontSize="small"/>
          <Typography variant="body2">
            Add New Row
          </Typography>
        </Button>
        <Box
        sx={{
          backgroundColor:'#f9f9fb',
          p:2,
          width:'50%',
          display:'flex',
          flexDirection:'column',
          gap:1,
          borderRadius:'8px',
        }}
        >
          <Box
          sx={{
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between'
          }}
          >
          <Typography variant="body2">
            Sub Total
          </Typography>
          <Typography fontWeight={'bold'}>
            {
              new Intl.NumberFormat('en-Us',{maximumSignificantDigits:3}).format(subTotal)
            }
          </Typography>
          </Box>
          <Box
          sx={{
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between'
          }}
          >
          <Typography variant="body2">
            Tax
          </Typography>
          <Typography fontWeight={'bold'}>
            {
              new Intl.NumberFormat('en-Us',{maximumSignificantDigits:3}).format(taxAmnt)
            }
          </Typography>
          </Box>
          <Divider/>
          <Box
          sx={{
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between'
          }}
          >
          <Typography fontWeight={'bold'}>
            {`Total (ETB)`}
          </Typography>
          <Typography fontWeight={'bold'}>
            {
              new Intl.NumberFormat('en-Us',{maximumSignificantDigits:3}).format(total)
            }
          </Typography>
          </Box>
        </Box>
        </Box> 
        </Box>
       
          <Grid
           container
           columnSpacing={4}
           alignItems={'center'}
           sx={{
            mt:2,
            width:open?'100%':'90%',
            pb:1,
          }}
            >
            <Grid item xs={12} sm={4}>
            <Stack spacing={.5}>
            <Typography variant="body2">
              Advance Payment
            </Typography>
            <PaymentDetailField/>
          </Stack>
            </Grid>
            <Grid item xs={12} sm={4}>
            <Stack spacing={.5}>
            <Typography variant="body2">
              Payment Method
            </Typography>
            <FormControl fullWidth>
        <Select
        sx={{
          backgroundColor:'white'
        }}
          labelId="demo-simple-select-label"
          id="demo-simple-select"
        >
          <MenuItem value={10}>TeleBirr</MenuItem>
          <MenuItem value={20}>Cash</MenuItem>
          <MenuItem value={30}>Some Bank</MenuItem>
        </Select>
      </FormControl>
          </Stack>
              </Grid>
              <Grid item xs={12} sm={4}>
              <Stack spacing={.5}>
            <Typography variant="body2">
              Order Note:
            </Typography>
            <PaymentDetailField
             multiline
             rows={2}
            />
          </Stack>
              </Grid>
          </Grid>  
        </Box>
        <TrapFocus open disableAutoFocus disableEnforceFocus>
        <Fade appear={false} in={true}>
          <Paper
            role="dialog"
            aria-modal="false"
            aria-label="Cookie banner"
            square
            variant="outlined"
            tabIndex={-1}
            sx={{
              position: 'fixed',
              bottom: 0,
              left: open?drawerWidth:`calc(${theme.spacing(7)} + 1px)`,
              right: 0,
              m: 0,
              p: 2,
              borderWidth: 0,
              borderTopWidth: 1,
              height:80,
            }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              gap={2}
            >
              
              <Stack
                gap={2}
                direction={{
                  xs: 'row-reverse',
                  sm: 'row',
                }}
                sx={{
                  flexShrink: 0,
                  alignSelf: { xs: 'flex-end', sm: 'center' },
                }}
              >
                <Button size="small"  variant="contained">
                  Save
                </Button>
                <Button
                sx={{
                  color:'black'
                }}
                variant="text" size="small" 
                onClick={()=>navigte(-1)}
                >
                  Cancel
                </Button>
              </Stack>
              <Box
                sx={{
                  flexShrink: 1,
                  alignSelf: { xs: 'flex-start', sm: 'center' },
                }}
              >
                <Typography variant="body2" fontWeight="bold">Total Amount : {
                  `ETB ${new Intl.NumberFormat('en-Us',{maximumSignificantDigits:3}).format(total)}`
                }</Typography>
                <Typography variant="caption">
                  Total Quantity :{totalQuantity}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        </Fade>
      </TrapFocus>
        </>
    )
}