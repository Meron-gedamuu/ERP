import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import {Box,Paper} from '@mui/material'
import getBeggningBalance from '../../api/getBeggningBalance';
import { useQuery } from '@tanstack/react-query';
import getStores from '../../api/getStores';
function createData(
    name: string,
    calories: number,
    fat: number,
    carbs: number,
  ) {
    return { name, calories, fat, carbs };
  }
  
  const rows = [
    createData('Frozen yoghurt', 159, 6.0, 24),
    createData('Ice cream sandwich', 237, 9.0, 37),
    createData('Eclair', 262, 16.0, 24),
    
  ];
interface balanceListProps {
  enabled:boolean;
  selectedItem:string,
  selectedPeriod:string
}
export default function BeggningBalanceList(props:balanceListProps){
  const {enabled,selectedItem,selectedPeriod} = props
  const queryData = {item:selectedItem,period:selectedPeriod}
  const {data:stores} = useQuery({
    queryFn:getStores,
    queryKey:['store'],
  })
  const {data:beggningList,isLoading} = useQuery({
    queryKey : ['balance_list',queryData],
    queryFn : ()=> getBeggningBalance(queryData),
    enabled
  })
  const beggningData = stores?.map((store:any)=>{
    const storeHasBalance = beggningList?.find((bl:any)=>bl?.store === store?.code)
    return {
      store:store.description,
      beggningBalance:storeHasBalance?storeHasBalance?.quantity:0,
      remark:storeHasBalance?.remark?storeHasBalance?.remark:''
    }
  })
  console.log(beggningList?.find((bl:any)=>bl?.store === "OUD100007842"))
    return (
        <Box sx={{display:'flex',flexDirection:'column'}}>
        <TableContainer component={Paper} sx={{mt:1,overflow:'auto',maxHeight:310}}>
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell >Store</TableCell>
                <TableCell >Beggning Balance</TableCell>
                <TableCell >Remark</TableCell>
                
              </TableRow>
            </TableHead>
            <TableBody>
              {
                isLoading ?
                null
                // <p>Loading...</p>
                :
                <>
                {beggningData.map((begData:any) => (
                <TableRow
                  key={begData.name}
                  sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                >
                  
                  <TableCell >{begData?.store}</TableCell>
                  <TableCell >{begData?.balance}</TableCell>
                  <TableCell >{begData?.remark}</TableCell>
                </TableRow>
              ))}
                </>
              }
            </TableBody>
          </Table>
        </TableContainer>
        </Box>
    )
    }