
import {useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { Autocomplete, Typography } from '@mui/material';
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
const amounts = [
  {
    name:'ST',
    value:'value'
  },
  {
    name:'Ac',
    value:'value'
  },
  {
    name:'Dc',
    value:'value'
  },
  {
    name:'task',
    value:'value'
  },
  {
    name:'GT',
    value:'value'
  },
]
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
function AmountInfo(){
  return (
    <Box sx={{p:1,mt:2,width:'100%'}}>
       {
        amounts.map((amnt,index)=>(
          <React.Fragment key={`${amnt.name}-${index}`} >
          <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
          <Box sx={{flexGrow:1}}>
            <Typography variant='h6'>
            {amnt.name}
            </Typography>
          </Box>
          <Box sx={{mr:1}}>
            <Typography>
            {amnt.value}
            </Typography>
          </Box>
       </Box>
       <Divder/>
          </React.Fragment>
        ))
       }
           
    </Box>
  )
}
function LineitemTable({smallScreen}:{smallScreen:boolean}){
const [selectedRow,setSelectedRow] = React.useState(-1)
const handleRowClick = (e:React.MouseEvent<HTMLTableRowElement>,rowId:number)=>{
    if(e.detail===1){
        setSelectedRow(rowId)
        return
    }
    alert('removed')
}
return(
    <TableContainer sx={{mt:4,width:'100%',overflowX:'scroll'}} component={Paper}>
      <Table size='small'>
        <TableHead>
          <TableRow>
            <TableCell>Dessert (100g serving)</TableCell>
            <TableCell align="right">Calories</TableCell>
            <TableCell align="right">Fat&nbsp;(g)</TableCell>
            <TableCell align="right">Carbs&nbsp;(g)</TableCell>
            <TableCell align="right">Protein&nbsp;(g)</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row,index)=>({...row,id:index})).map((row) => (
            <TableRow
              key={row.name}
              sx={{border:selectedRow===row.id?'2px solid green':'none',background:selectedRow===row.id?'#EAECEE':''}}
            onClick={(e)=>handleRowClick(e,row.id)}
            >
              <TableCell component="th" scope="row">
                {row.name}
              </TableCell>
              <TableCell align="right">{row.calories}</TableCell>
              <TableCell align="right">{row.fat}</TableCell>
              <TableCell align="right">{row.carbs}</TableCell>
              <TableCell align="right">{row.protein}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
)
}
export default function Vform(){
  const theme = useTheme();
  const matches = useMediaQuery(theme.breakpoints.down('sm'));
  const isbellowLarge = useMediaQuery(theme.breakpoints.down('lg'));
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
console.log(article)
    return(
       <Box sx={{display:'flex',flexDirection:'column',alignItems:'center',gap:1,mt:1,height:'97vh'}}>
       {
        articlesLoading ?(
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
                Loading Voucher information
              </Typography>
              </Box>
        ):
        (
          <>
           <Box sx={{flexGrow:1}}>
        <Box>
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
              fullWidth
              options={articles}
              value={article}
              onChange={handleArticleChange}
              getOptionLabel={(option:any)=> option.title}
              renderInput={(params) => <TextField {...params} label="Movie" />}
            />
            {/* voucher id */}
            <TextField fullWidth={matches?true:false} label="Movie id" disabled/>
            {/* consignees */}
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
             <Button sx={{height:'32px',borderRadius:'20px'}}  variant="text">Add</Button>
             <Button sx={{height:'32px',borderRadius:'20px'}}  variant="text">Remove</Button>
             <Button sx={{height:'32px',borderRadius:'20px'}}  variant="text">Clear all</Button>
            </Stack>
            <LineitemTable smallScreen={matches||isbellowLarge} />
            <TextField  sx={{mt:3,width:'100%'}} label="Note" placeholder='write some shit about your diet' />
            </Paper>
            </Grid>
            <Grid  item sm={4} xs={12}>
            <Paper sx={{padding:theme.spacing(1),}}>
            <Stack spacing={1}>
              {/* set a min value of 1 to an input element */}
              <TextField label='quantity' type='number' inputProps={{min:1}}/>
              <TextField label='price'/>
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
            <AmountInfo/>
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