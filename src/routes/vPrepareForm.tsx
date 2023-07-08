
import {useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { Autocomplete, Divider, Typography, createFilterOptions, IconButton, Tooltip } from '@mui/material';
import LinearProgress from '@mui/material/LinearProgress';
import SettingsIcon from '@mui/icons-material/Settings';
import PreviewIcon from '@mui/icons-material/Preview';
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined';
//imported for table 
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import * as React from 'react'
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Divder from '@mui/material/Divider'
import Vpreview from '../components/V/vPreview'
import { useReactToPrint } from 'react-to-print'
import getVoucherInfo from '../api/getVoucherInfo'
import { useQuery } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from 'yup'
import { useForm,Controller} from 'react-hook-form';
import Vtitle from '../components/V/vTitle';
import { DatePicker } from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import { useParams,useNavigate } from 'react-router-dom';
const localArticles = [
  {id:0,label:'a1'},{id:1,label:'a2'},
]
const schema = yup.object({
  qty:yup.number().positive().integer().required(),
  unitPrice:yup.number().positive().required()
})
type LINEITEM = {
  movieCode:string
  movieName:string
  unitPrice:number
  Qty:number
  total:number
  taxAmount:number
}
type AMOUNTS = {
  subT:number
  taxableAmnt:number
  taxAmnt:number
  additionalCharge:number
  discount:number,
  grandTotal:number
}


function AmountInfo(props:AMOUNTS){
  return (
    <Box sx={{p:1,mt:2,width:'100%'}}>
          <React.Fragment>
          <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
          <Box sx={{flexGrow:1}}>
            <Typography >
            Subtotal
            </Typography>
          </Box>
          <Box sx={{mr:1}}>
          <Typography fontWeight={'bold'}>
            {props.subT.toLocaleString('en-US')}
            </Typography>
          </Box>
       </Box>
       <Divder/>
       <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
          <Box sx={{flexGrow:1}}>
            <Typography >
            Additional Carge
            </Typography>
          </Box>
          <Box sx={{mr:1}}>
          <Typography fontWeight={'bold'}>
            {props.additionalCharge.toLocaleString('en-US')}
            </Typography>
          </Box>
       </Box>
       <Divder/>
       <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
          <Box sx={{flexGrow:1}}>
            <Typography >
            Discount
            </Typography>
          </Box>
          <Box sx={{mr:1}}>
          <Typography fontWeight={'bold'}>
            {props.discount.toLocaleString('en-US')}
            </Typography>
          </Box>
       </Box>
       <Divider/>
       <Box sx={{mb:.5,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <Box >
            <Typography >
            Tax
            </Typography>
          </Box>
           <Box>
           <Typography fontWeight={'bold'}>
                {props.taxableAmnt.toLocaleString('en-US')}
              </Typography>
           </Box>
          <Box sx={{mr:1}}>
            <Typography fontWeight={'bold'}>
            {props.taxAmnt.toLocaleString('en-US')}
            </Typography>
          </Box>
       </Box>
       <Divder/>
       <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
          <Box sx={{flexGrow:1}}>
            <Typography >
            Grant total
            </Typography>
          </Box>
          <Box sx={{mr:1}}>
          <Typography fontWeight={'bold'}>
            {/* {new Intl.NumberFormat('en-US',{style:'currency',currency:"ETB"}).format(props.grandTotal)} */}
            {props.grandTotal.toLocaleString('en-US')}
            </Typography>
          </Box>
       </Box>
          </React.Fragment>   
    </Box>
  )
}
function LineitemTable({lineItems,onRowClick,selectedRow}:{lineItems:LINEITEM[],onRowClick:(e: React.MouseEvent<HTMLTableRowElement>, rowId: number|string) => void,selectedRow:string|number}){

return(
    <TableContainer sx={{mt:4,width:'100%',overflow:'auto',maxHeight:220}} component={Paper}>
      <Table size='small'>
        <TableHead>
          <TableRow>
            <TableCell>movie code</TableCell>
            <TableCell >movie name</TableCell>
            <TableCell>Price</TableCell>
            <TableCell>Qty</TableCell>
            <TableCell >total</TableCell>
            <TableCell>tax amount</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {lineItems.map((row) => (
            <TableRow
              key={row.movieCode}
              sx={{border:selectedRow===row.movieCode?'2px solid green':'none',background:selectedRow===row.movieCode?'#EAECEE':''}}
            onClick={(e)=>onRowClick(e,row.movieCode)}
            >
              <TableCell component="th" scope="row">
                {row.movieCode}
              </TableCell>
              <TableCell>{row.movieName}</TableCell>
              <TableCell>{row.unitPrice}</TableCell>
              <TableCell >{row.Qty}</TableCell>
              <TableCell >{row.total}</TableCell>
              <TableCell>{row.taxAmount.toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
)
}
export default function Vform(){
  const theme = useTheme();
  const [lineItems,setLineItems] = React.useState<LINEITEM[]>([])
  const matches = useMediaQuery(theme.breakpoints.down('sm'));
  const date = dayjs()
  const {vId} = useParams()
  const navigate = useNavigate()
  const {
    watch,
    control,
    formState:{errors},
    resetField,
    reset
  } = useForm({
    defaultValues:{
      qty:1,
      unitPrice:0
    },
    resolver:yupResolver(schema)
  })
  const [priceisZero,setPriceIsZero] = React.useState<boolean>(false)
  // to filter by tin number for suppliers and by code for articles
  const consigneeFilterOptions = createFilterOptions({
    stringify: (option:any) => option?.name + option?.idNumber
  });
  const articleFilterOptions = createFilterOptions({
    stringify: (option:any) => option.ArticleName + option.ArticleCode
  });
  const [selectedRow,setSelectedRow] = React.useState<number|string>(-1)

  const handleRowClick = (e:React.MouseEvent<HTMLTableRowElement>,rowId:typeof selectedRow)=>{
      if(e.detail===1){
          setSelectedRow(rowId)
          return
      }
      handleRemoveLineItem()
  }
const  handleAddLineitem = ()=>{
   if(watch('unitPrice')===0 || !Boolean(watch('unitPrice'))){
      setPriceIsZero(true)
      return
   }
    setLineItems(prev=>[...lineItems,
      {
        movieCode:Math.random().toString(),
        movieName:'movie one',
        unitPrice:watch('unitPrice'),
        Qty:watch('qty'),
        total:watch('qty') * watch('unitPrice'),
        taxAmount:0.15*(watch('qty') * watch('unitPrice'))
      }
    ])
    setPriceIsZero(false)
    reset()
}
const handleRemoveLineItem = ()=>{
  setLineItems(
    lineItems.filter(lt=>lt.movieCode !== selectedRow)
  )
 reset()
}
const handleClearLineItem = ()=>{
  setLineItems(
   []
  )
  reset()
}

  const componentRef= React.useRef(null)   
   const handlePrint = useReactToPrint({
      content:()=>componentRef.current
   })
 const {data:voucherInfo,isLoading:voucherInfoLoading} = useQuery({
  queryKey:['voucher-info'],
  queryFn:getVoucherInfo,
 })
 console.log(voucherInfo?.second_consignee.length)
 // change handler functions and states  bellow
 const [consignee,setConsignee] = React.useState<{
  code:string,
  idNumber:string
 } | null>();
const handleConsigneeChange = (e:any,newValue:any) =>{
  setConsignee({
    code:newValue?.code,
    idNumber:newValue?.idNumber
  })
  
}
const [article,setArticle] = React.useState<
{
  articleCde:string
  articleName:string
  articleUom:string
  articleCategory:string
}
| null
>()
const handleArticleChange = (e:any,newValue:any)=>{
  setArticle({
    articleCde:newValue?.ArticleCode,
    articleName:newValue?.ArticleName,
    articleUom:newValue?.Unit,
    articleCategory:newValue?.preferenceDesc,

  })
}
console.log(article)
    return(
       <Box sx={{display:'flex',flexDirection:'column',alignItems:'center',gap:1,height:'98vh',}}>
       {
        voucherInfoLoading ?(
          <Box sx={{ width: 300,
            position:'absolute',
            top:'50%',
            left:'50%',
            margin:0,
            // -ms-transform: translate(-50%, -50%);
            transform: 'translate(-50%, -50%)',
          }}>
              <LinearProgress/>
              <Typography sx={{mt:2}} variant='h6' textAlign={'center'}>
                Loading Diet information
              </Typography>
              </Box>
        ):
        (
          <>
           <Box sx={{flexGrow:1,width:'100%'}}>
        <Box sx={{display:'flex',justifyContent:'space-between',borderBottom:'1px solid black',alignItems:'center'}}>
          <Box>
          <Vtitle title='Daily Diet intake'/>
          </Box>
          <Box>
          <TextField
        sx={{width:`${voucherInfo?.voucher_code.length}ch`}}
        defaultValue={voucherInfo?.voucher_code}
        InputProps={{
          readOnly: true,
        }}
        variant="standard"
      />
          </Box>
         <Box sx={{display:'flex',gap:1}}>
          <Tooltip title="browse daily diet intake">
          <IconButton 
          onClick={()=>navigate(`/v/${vId}/view`)}
          size='large'
          >
          <PreviewIcon fontSize='inherit'/>
          </IconButton >
          </Tooltip>
            <Tooltip title="settings">
            <IconButton size='large'>
          <SettingsIcon fontSize='inherit'/>
          </IconButton>
            </Tooltip>
         </Box>
        </Box>
        <Box>
        <Grid container spacing={4}>
            <Grid item xs={12} sm={8} >
            <Paper sx={{padding:theme.spacing(1)}}>
            {
        [
        {objectKey:'first_consignee',label:'Frist Consignee'},
        {objectKey:'second_consignee',label:'Second Consignee'},
        {objectKey:'thired_consignee',label:'Third Consignee'},
        {objectKey:'fourth_consignee',label:'Fourth Consignee'},
      ].map((con,index)=>{
        
        return (
           <Box key={con.objectKey} sx={{width:"100%",alignItems:'center',gap:1,display:voucherInfo[con.objectKey].length>0?'flex':'none'}}>
                <Box sx={{flexGrow:1,}}>
                <Autocomplete
              options={voucherInfo[con.objectKey]}
              renderInput={(params) => <TextField {...params}
              // label={con.label} 
              label={`Actor ${index+1}`} 
               />}
              value={consignee}
              filterOptions = {consigneeFilterOptions}
              onChange={handleConsigneeChange}
              getOptionLabel={(option:any)=> `${option?.name}`}
              // renderOption={(props, option, { inputValue })=>{
              //   const nameMatches = match(option?.name, inputValue, { insideWords: true });
              //   const nameParts = parse(option?.name, nameMatches);
              //   const idNumMatches = match(option?.idNumber, inputValue, { insideWords: true });
              //   const idNumParts = parse(option?.idNumber, idNumMatches);
              //   return (
                 
              //     <Box component='li' sx={{display:"flex"}} {...props} >
              //        <li style={{flexGrow:1}}>
              //       <div>
              //         {nameParts?.map((part:any, index:number) => (
              //           <span
              //             key={index}
              //             style={{
              //               fontWeight: part.highlight ? 700 : 400,
              //               color: part.highlight ? theme.palette.primary.main : 'inherit',
              //             }}
              //           >
              //             {part.text.toLowerCase()}
              //           </span>
              //         ))}
              //       </div>
              //     </li>

              //        <li>
              //       <div>
              //         {idNumParts?.map((part:any, index:number) => (
              //           <span
              //             key={index}
              //             style={{
              //               fontWeight: part.highlight ? 700 : 400,
              //               color: part.highlight ? theme.palette.primary.main : 'inherit',
              //             }}
              //           >
              //             {part.text}
              //           </span>
              //         ))}
              //       </div>
              //     </li>
                    
              //     </Box>
                 
              //   );
              // }}
            />
                </Box>
                <Box sx={{display:'flex',alignItems:'center'}}>
                  <Box sx={{display:Boolean(consignee?.idNumber)?'':'none',background:theme.palette.primary.main,color:'white',p:.2}}>
                  <Typography >
                    {consignee?.idNumber}
                  </Typography>
                  </Box>
                 <Box>
                 <Tooltip title="Add new actor">
                 <IconButton
                 size='large'
                 onClick={()=>alert('open modal ')}
                 >
                  <AddCircleOutlinedIcon fontSize='inherit'/>
                  </IconButton>
                 </Tooltip>
                 </Box>
                 
                </Box>
              </Box>
        )
      }
         
        )
                
              }
               <Autocomplete
              sx={{mt:1}}
              options={voucherInfo['article']}
              renderInput={(params) => <TextField {...params}
              label={`Movie`} 
               />}
              value={article}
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
              <Box sx={{mt:3,display:'flex',flexDirection:matches?'column':'row',justifyContent:'space-between',gap:1}}>
             {/* article name */}
            <TextField value={article?.articleCde} placeholder="Movie title" disabled/>
            {/* UOM */}
            <TextField value={article?.articleUom} placeholder="Genere" disabled/>
            {/* article Category */}
            <TextField value={article?.articleCategory} placeholder="Genere" disabled/>
            </Box>
            <Stack sx={{alignSelf:'start',mt:4,border:'1px solid black',p:.5}} direction="row" spacing={2}>
              {/* add remove clear buttons */}
             <Button
              sx={{height:'32px',borderRadius:'20px'}} 
              variant="text"
              onClick={handleAddLineitem}
              >Add</Button>
             <Button
               disabled = {selectedRow === -1}
               sx={{height:'32px',borderRadius:'20px'}} 
               variant="text"
               onClick={handleRemoveLineItem}
               >Remove</Button>
             <Button 
             sx={{height:'32px',borderRadius:'20px'}} 
             variant="text"
             disabled={lineItems.length===0}
             onClick={handleClearLineItem}
             >Clear all</Button>
            </Stack>
            <LineitemTable lineItems={lineItems} onRowClick={handleRowClick} selectedRow={selectedRow} />
            <TextField  sx={{mt:3,width:'100%'}} label="Note" placeholder='write some shit about your diet' />
            </Paper>
            </Grid>
            <Grid  item sm={4} xs={12}>
            <Paper sx={{padding:theme.spacing(1),maxHeight:340,overflowY:'auto'}}>
            <Stack spacing={1}>
              {/* set a min value of 1 to an input element */}
               <DatePicker label="Date" defaultValue={date} disabled/>
              <Controller
               name='qty'
               control={control}
               rules = {{required:true}}
               render = {({field})=><TextField label='Quantity' type='number'  {...field}/>}
              />
              <Controller
              name="unitPrice"
              control={control}
              rules={{required:true}}
              render = {({field})=><TextField type={'number'}  label='Price'
              inputProps={{min:0}}
              {...field}/>}
              />
              {/* from store */}
              <Autocomplete
               options={localArticles}
               renderInput={(params) => <TextField {...params} label="Cinema 1" />}
              />
              {/* to store */}
              <Autocomplete
               options={localArticles}
               renderInput={(params) => <TextField {...params} label="Cinema 2" />}
              />
               {/* voucher extenssions */}
              
               {
                voucherInfo?.vouher_extension_by_defn?.map((ve:any)=>(
                  <TextField name={ve.code} label={ve.description} inputProps={{required:ve.IsMandatory}}/>
                ))
               }
              
            </Stack>
            </Paper>
            <Paper>
            <AmountInfo 
            subT={lineItems.reduce((acc,cv)=>(acc+cv.total),0)}
            additionalCharge={0}
            discount={0}
            taxableAmnt={lineItems.reduce((acc,cv)=>(acc+cv.total),0)}
            taxAmnt={lineItems.reduce((acc,cv)=>(acc+cv.taxAmount),0)}
            grandTotal={lineItems.reduce((acc,cv)=>(acc+(cv.total+cv.taxAmount)),0)}
            />
            </Paper>
            
            </Grid>
        </Grid>
        </Box>
        </Box>
        <Box sx={{display:'flex',width:'100%',height:'45px',background:'#1A2027',alignItems:'center'}}>

           <Box sx={{flexGrow:1}}>
           <Button
           sx={{size:'small',ml:1,color:'white',borderRadius:'20px',}}
           variant='text'
           >Cancel</Button>
           <Button
           onClick={handlePrint}
           sx={{ml:2,color:'white'}}
           variant='text'
           >Print or preview</Button>
           </Box>
           <Button
           size='small'
           sx={{borderRadius:'20px',mr:1}}
           >Save</Button>
            <Box style={{display:'none'}}>
          <Vpreview ref={componentRef}/>
        </Box>
        </Box>
          </>
        )
       }
       </Box>
    )
}