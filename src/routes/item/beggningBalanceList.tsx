import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import {Box,Paper} from '@mui/material'
import { useQuery } from '@tanstack/react-query';
import getStores from '../../api/Warehouse/store/getStores';  
interface balanceListProps {
  beggningList:any;
  isLoading:boolean
}
export default function BeggningBalanceList(props:balanceListProps){
  const {beggningList,isLoading} = props
  
  const {data:stores} = useQuery({
    queryFn:getStores,
    queryKey:['store'],
  })

  const beggningData = stores?.map((store:any)=>{
    const storeHasBalance = beggningList?.find((bl:any)=>bl?.store === store?.code)
    return {
      store:store.description,
      beggningBalance:storeHasBalance?storeHasBalance?.quantity:0,
      remark:storeHasBalance?.remark?storeHasBalance?.remark:''
    }
  })
  
    return (
        <Box sx={{display:'flex',flexDirection:'column'}}>
        <TableContainer component={Paper} sx={{mt:1,overflow:'auto',maxHeight:210}}>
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
                  <TableCell >{begData?.beggningBalance}</TableCell>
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