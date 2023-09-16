import * as React from 'react'
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Collapse from '@mui/material/Collapse';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import {Box,IconButton} from '@mui/material'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { useQuery } from '@tanstack/react-query';
import getItems from '../../../../api/Warehouse/item/getItems';
import PreviewDialog from '../../../../components/common/previewDialog';
import Vpreview from '../../../../components/V/vPreview';
import { sampleVouchers } from '../../../../Utils/sampleVouchers';
  function getItemNameAndUnit(items:any,itemCode:any){
    const item = items?.find((it:any)=>it.ArticleCode === itemCode)
    return {name:item?.ArticleName,unit:item?.Unit}
  }
  function Row(props:any) {
  const [previewOpen,setPreviewOpen] = React.useState(false)
  const handlePreviewClose = () => {
    setPreviewOpen(false);
  };
  const [selectedRow,setSelectedRow] = React.useState<{
    documentName:string,
    documentCode:string
  }>()
  const handleRowClick = (e:React.MouseEvent<HTMLTableRowElement>,documentInfo:typeof selectedRow)=>{
    if(e.detail===1){
        // setSelectedRow(rowId)
        return
    }
    setSelectedRow(documentInfo)
    setPreviewOpen(true)
}

  const { row,voucherData,open,handleOpen } = props;
  let previousBalance = voucherData?.at(-1)?.previos_balance?.quantity?voucherData?.at(-1)?.previos_balance?.quantity:0
  
    return (
      <React.Fragment>
        <PreviewDialog
        previewOpen={previewOpen}
        handlePreviewClose={handlePreviewClose}
        >
          {/* <Vpreview handlePreviewClose={handlePreviewClose} title={selectedRow?.documentName as string}  voucherCode={selectedRow?.documentCode as string}/> */}
        </PreviewDialog>
        <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
          <TableCell>
            <IconButton
              aria-label="expand row"
              size="small"
              onClick={handleOpen}
            >
              {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            </IconButton>
          </TableCell>
          <TableCell component="th" scope="row">
            {row.code}
          </TableCell>
          <TableCell>{row.name}</TableCell>
          <TableCell>{row.uom}</TableCell>
        </TableRow>
        <TableRow>
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
            <Collapse in={open} timeout="auto" unmountOnExit>
              <Box sx={{ margin: 1 }}>
                    
                <Table size="small" aria-label="purchases">
                  <TableHead>
                    <TableRow>
                      <TableCell>Document Code</TableCell>
                      <TableCell>Document Ext</TableCell>
                      <TableCell >Consignee</TableCell>
                      <TableCell >Document Name</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Unit Amount</TableCell>
                      <TableCell >Debit Quantity</TableCell>
                      <TableCell >Credit Quantity</TableCell>
                      <TableCell >Balance</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow sx={{background:'#EAECEE'}}>
                    <TableCell>-</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>Beggning</TableCell>
                    <TableCell>{
                      voucherData?.at(-1)?.previos_balance?.PeriodEnd?new Date(voucherData?.at(-1)?.previos_balance?.PeriodEnd).toLocaleDateString():'-'
                      }</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>
                      {voucherData?.at(-1)?.previos_balance?.quantity?voucherData?.at(-1)?.previos_balance?.quantity:'-'}
                    </TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>
                    {voucherData?.at(-1)?.previos_balance?.quantity?voucherData?.at(-1)?.previos_balance?.quantity:0}
                    </TableCell>
                    </TableRow>
                    {
                      voucherData?.slice(0,voucherData?.length-1).map((data:any)=>{
                        
                        let modifiedData:any = {}
                         if(data?.destination){
                          modifiedData = {...data,balance:data?.quantity+previousBalance}
                         }
                         if(data?.source){
                          modifiedData = {...data,balance:previousBalance-data?.quantity}
                         }

                        previousBalance = modifiedData.balance
                        
                        return (
                          <TableRow 
                          key={modifiedData.code}
                          onClick={(e)=>handleRowClick(e,{documentName:modifiedData?.VoucherDefName as string,documentCode:modifiedData?.code as string})}
                          >
                          <TableCell>
                          {modifiedData?.code}
                        </TableCell>
                         <TableCell>
                         {modifiedData?.number}
                       </TableCell>
                       <TableCell>
                         {
                         (modifiedData?.consignee && modifiedData?.consignee?.toUpperCase() !== 'NULL')?modifiedData.consignee:"-"
                         }
                       </TableCell>
                       <TableCell>
                         {modifiedData?.VoucherDefName}
                       </TableCell>
                       <TableCell>
                         {new Date(modifiedData?.IssuedDate).toLocaleDateString()}
                       </TableCell>
                       <TableCell>
                        {modifiedData?.unitAmt}
                       </TableCell>
                      
                       <TableCell>
                        {
                          modifiedData['destination']?modifiedData?.quantity:'-'
                        }
                       </TableCell>
                       <TableCell>
                        {
                          modifiedData['source']?modifiedData?.quantity:'-'
                        }
                       </TableCell>
                       <TableCell>
                        {
                          modifiedData?.balance
                        }
                       </TableCell>
                        </TableRow>
                        )
                      })
                    }
                  </TableBody>
                </Table>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      </React.Fragment>
    );
  }
export default function BCGrid({data,item,open,handleOpen}:{data:any,item:string|undefined,open:boolean,handleOpen:()=>void}){
  const {data:items} = useQuery({
    queryFn:getItems,
    queryKey:['allItems'],
  })
  // console.log(items)
  // console.log(getItemNameAndUnit(items,item)?.unit)
    return (
        <TableContainer component={Paper}>
     <Table>
     <TableHead>
              <TableRow>
                <TableCell />
                <TableCell>Code</TableCell>
                <TableCell>Name</TableCell>
                <TableCell >UOM</TableCell>
              </TableRow>
              <TableBody>
    
              </TableBody>
            </TableHead>
            <TableBody>
                {
                   
                    <Row 
                    open={open}
                    handleOpen={handleOpen}
                    voucherData={data}
                    row={
                      {name:getItemNameAndUnit(items,item)?.name,
                        uom:getItemNameAndUnit(items,item)?.unit,
                        code:item
                        }
                    }/>
                   
                }
            </TableBody>
     </Table>
    </TableContainer>
    )
    }