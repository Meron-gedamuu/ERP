
import {useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { Autocomplete, Divider, Typography, createFilterOptions } from '@mui/material';
import LinearProgress from '@mui/material/LinearProgress';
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
import getRequiredArticles from '../api/getRequiredArticles';
import { useQuery } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from 'yup'
import { useForm,Controller} from 'react-hook-form';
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

const localArticles=[
  {
    label:'a1',
    id:0
  },
  {
    label:'a2',
    id:1
  }
]
function createData(
    name: string,
    calories: number,
    fat: number,
    carbs: number,
    protein: number,
  ) {
    return { name, calories, fat, carbs, protein };
  }
  
  const rows = [
    createData('Frozen yoghurt', 159, 6.0, 24, 4.0),
    createData('Ice cream sandwich', 237, 9.0, 37, 4.3),
    createData('Eclair', 262, 16.0, 24, 6.0),
    createData('Cupcake', 305, 3.7, 67, 4.3),
    createData('Gingerbread', 356, 16.0, 49, 3.9),
  ];


function Vtitle({title,vNumber}:{title:string,vNumber?:string}){
return (
  <Typography  fontFamily={'Merriweather'} fontWeight={'bold'}>
    {title}
  </Typography>
 
)
}
function AmountInfo(props:AMOUNTS){
  return (
    <Box sx={{p:1,mt:2,width:'100%'}}>
          <React.Fragment>
          <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
          <Box sx={{flexGrow:1}}>
            <Typography variant='h6'>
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
            <Typography variant='h6'>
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
            <Typography variant='h6'>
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
            <Typography variant='h6'>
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
            <Typography variant='h6'>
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
    <TableContainer sx={{mt:4,width:'100%',overflowX:'scroll'}} component={Paper}>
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
              <TableCell>{row.taxAmount}</TableCell>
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
  // to filter by tin number for suppliers and by code for articles
  const filterOptions = createFilterOptions({
    stringify: (option:any) => option.title + option.id
  });
  const [selectedRow,setSelectedRow] = React.useState<number|string>(-1)

  const handleRowClick = (e:React.MouseEvent<HTMLTableRowElement>,rowId:typeof selectedRow)=>{
      if(e.detail===1){
          setSelectedRow(rowId)
          return
      }
      alert('removed')
  }
const  handleAddLineitem = ()=>{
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
 const {data:articles,isLoading:articlesLoading} = useQuery({
  queryKey:['required-articles'],
  queryFn:getRequiredArticles
 })
 // change handler functions and states  bellow
 const [article,setArticle] = React.useState<string | null>();
const handleArticleChange = (e:any,newValue:any) =>{
  setArticle(newValue?.id)
}

    return(
       <Box sx={{display:'flex',flexDirection:'column',alignItems:'center',gap:1,mt:1,height:'97vh',}}>
       {
        articlesLoading && false ?(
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
        <Box >
        <Vtitle title='Dialy Diet intake' vNumber='DMX-0001'/>
        </Box>
        <Box>
        <Grid container spacing={4}>
            <Grid item xs={12} sm={8} >
            <Paper sx={{padding:theme.spacing(1)}}>
            <Stack direction={matches?'column':'row'} spacing={2}>
              {/* articles */}
             
            <Autocomplete
            sx={{width:matches?'100%':210}}
              options={localArticles}
              renderInput={(params) => <TextField {...params} label="Actors" />}
              value={article}
              filterOptions = {filterOptions}
              onChange={handleArticleChange}
              getOptionLabel={(option:any)=> `${option.title}`}
              renderOption={(props, option, { inputValue })=>{
                const matches = match(option.title, inputValue, { insideWords: true });
                const parts = parse(option.title, matches);
                return (
                  <li {...props}>
                    <div>
                      {parts.map((part:any, index:number) => (
                        <span
                          key={index}
                          style={{
                            fontWeight: part.highlight ? 700 : 400,
                          }}
                        >
                          {part.text}
                        </span>
                      ))}
                    </div>
                  </li>
                );
              }}
            />
            <TextField fullWidth={matches?true:false} label="Movie id" disabled/>
          
            <Autocomplete
            sx={{width:matches?'100%':210}}
              options={localArticles}
              renderInput={(params) => <TextField {...params} label="Actors" />}
            />
            {/* <TextField fullWidth={matches?true:false} label="Date" disabled/> */}
              </Stack>
              <Stack sx={{mt:3}} direction={matches?'column':'row'} spacing={2}>
             {/* article name */}
            <TextField label="Movie title" disabled/>
            {/* UOM */}
            <TextField label="Genere" disabled/>
            {/* article Category */}
            <TextField label="Genere" disabled/>
            </Stack>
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
             onClick={handleClearLineItem}
             >Clear all</Button>
            </Stack>
            <LineitemTable lineItems={lineItems} onRowClick={handleRowClick} selectedRow={selectedRow} />
            <TextField  sx={{mt:3,width:'100%'}} label="Note" placeholder='write some shit about your diet' />
            </Paper>
            </Grid>
            <Grid  item sm={4} xs={12}>
            <Paper sx={{padding:theme.spacing(1),}}>
            <Stack spacing={1}>
              {/* set a min value of 1 to an input element */}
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
              render = {({field})=><TextField label='Price' {...field}/>}
              />
              {/* from store */}
              <Autocomplete
               options={articles}
               renderInput={(params) => <TextField {...params} label="Cinema 1" />}
              />
              {/* to store */}
              <Autocomplete
               options={articles}
               renderInput={(params) => <TextField {...params} label="Cinema 2" />}
              />
               {/* voucher extenssions */}
               <TextField label='additional info 1'/>
               <TextField label='additional info 2'/>
              {/* <Button>re</Button> */}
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