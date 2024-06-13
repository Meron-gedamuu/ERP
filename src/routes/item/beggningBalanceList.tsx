import * as React from 'react'
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import {Box,Paper} from '@mui/material'
import { useQuery } from '@tanstack/react-query';
import getStores from '../../api/Warehouse/store/getStores';  
import BeggningBalanceForm from './itemBeggningBalanceForm';
import { BranchContext } from '../../components/context/branchContext';
interface balanceListProps {
  beggningList:any;
  isLoading:boolean;
  refetch:any,
  selectedItem:string,
  selectedPeriod:string,
  handleBalanceSelection:(balanceCode:string)=>void
}
export default function BeggningBalanceList(props:balanceListProps){
  const {beggningList,isLoading,refetch,selectedItem,selectedPeriod,handleBalanceSelection} = props
  const [rowInfo,setRowInfo] = React.useState<any>()
  const [open,setOpen] = React.useState(false)
  const {activeBranch} = React.useContext(BranchContext)
  const handleRowClick = (e:React.MouseEvent<HTMLTableRowElement>,row:any)=>{
    if(row?.beggningBalance === '-'){
      return
    }
   else {
    if(e.detail===1){
      setRowInfo(row)
      return
    }
    setOpen(true)
   }  
    
}
  const {data:stores} = useQuery({
    queryFn:()=>getStores(activeBranch),
    queryKey:['store'],
  })

  const beggningData = stores?.map((store:any)=>{
    const storeHasBalance = beggningList?.find((bl:any)=>bl?.store === store?.code)
    
    return {
      // ...storeHasBalance,
      period:storeHasBalance?.period,
      code:storeHasBalance?.code,
      article:storeHasBalance?.article,
      storeCode:store?.code,
      storeName:store.description,
      beggningBalance:storeHasBalance?storeHasBalance?.quantity:'-',
      remark:storeHasBalance?.remark?storeHasBalance?.remark:''
    }
  })
  React.useEffect(()=>{
    if(rowInfo?.code){
      handleBalanceSelection(rowInfo?.code)
    }
  },[rowInfo])
    return (
        <Box sx={{display:'flex',flexDirection:'column'}}>
        <TableContainer component={Paper} sx={{mt:1,overflow:'auto',maxHeight:210}}>
          <Table size='small' aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell >Store</TableCell>
                <TableCell>Beggning Balance</TableCell>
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
                {beggningData?.map((begData:any) => (
                <TableRow
                  onClick = {(e)=>handleRowClick(e,begData)}
                  key={begData.name}
                  sx={{
                    '&:last-child td, &:last-child th': { border: 0 },
                  border:rowInfo?.code?rowInfo?.code===begData.code?'2px solid green':'none':"none",
                  background:rowInfo?.code?rowInfo?.code===begData.code?'#EAECEE':'':''
                }}
                >
                  
                  <TableCell >{begData?.storeName}</TableCell>
                  <TableCell >{begData?.beggningBalance}</TableCell>
                  <TableCell >{begData?.remark}</TableCell>
                </TableRow>
              ))}
                </>
              }
            </TableBody>
          </Table>
        </TableContainer>
            {
              open&&
              (
                <BeggningBalanceForm 
                isEdit
                providedStore={rowInfo?.storeCode}
                providedBalance={rowInfo?.beggningBalance}
                providedRemark={rowInfo?.remark}
                code={rowInfo?.code}
                selectedPeriod={selectedPeriod} refetch ={refetch}
                selectedItem={selectedItem} open={open} 
                handleClose={()=>setOpen(false)}/> 
              )
            }
        </Box>
    )
    }