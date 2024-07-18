import * as React from 'react'
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Collapse from '@mui/material/Collapse';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import {Box,CircularProgress,Drawer,IconButton} from '@mui/material'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { useQuery } from '@tanstack/react-query';
import PreviewDialog from '../../../../components/common/previewDialog';
import DocumentPreview from '../../../../components/V/documentPreview';
import getDocuments from '../../../../api/document/getDocuments';
import { DrawerHeader } from '../../../root';
import { useSearchParams } from 'react-router-dom';
import DocumentPreview2 from '../../../../components/V/documentPreview2';

  function Row(props:any) {
  const [previewOpen,setPreviewOpen] = React.useState(false)
  const handlePreviewClose = () => {
    setPreviewOpen(false);
  };
  const [selectedRow,setSelectedRow] = React.useState<{
    documentName:string,
    documentCode:string,
    documentDef:string|number,
    binCardItem?:string
  }>()
  const handleRowClick = (e:React.MouseEvent<HTMLTableRowElement>,documentInfo:typeof selectedRow)=>{
    if(e.detail===1){
        // setSelectedRow(rowId)
        return
    }
    setSelectedRow(documentInfo)
    console.log(documentInfo)
    setPreviewOpen(true)
    addSearchParam('detailOpen',`${true}`)
    addSearchParam('selectedDocument',`${documentInfo?.documentCode}`)
    if(documentInfo?.binCardItem){
      addSearchParam('binCardItem',documentInfo?.binCardItem)
    }
}

  const { row,documentData,store} = props;
  const [open,setOpen] = React.useState('')
  const handleOpen = (item:string)=>{
    setOpen(item)
  }
  const [consigneeInfo,setConsigneeInfo] = React.useState<any>()
  const {data:selectedDocument} = useQuery({
    queryKey:['documentForAttachment',selectedRow],
    queryFn:()=>getDocuments({voucherDefnition:String(selectedRow?.documentDef) ,code:selectedRow?.documentCode as string}),
    enabled:!!selectedRow
    
  })
  let previousBalance = documentData?.previous_balacne?.quantity?documentData?.previous_balacne?.quantity:0
  let creditedAmnts:any = []
  let debitedAmnts:any = []
  let balance = previousBalance||0
  const [searchParams, setSearchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const addSearchParam = (name:string,value:string) => {
    params.set(name, value);
    setSearchParams(params);
  };
  const removePrams = (name:string,) => {
    params.delete(name);
    setSearchParams(params); 
  };

 React.useEffect(()=>{
  if(selectedDocument){
    setConsigneeInfo({
      name:selectedDocument[0].consigneeName,
      tin:selectedDocument[0].consigneeTIN,
      phone:selectedDocument[0].consigneeTelephone,
    })
  }
 },[selectedDocument])
 
    return (
      <React.Fragment>
        {/* <PreviewDialog
        previewOpen={previewOpen}
        handlePreviewClose={handlePreviewClose}
        >
          <Vpreview 
            handlePreviewClose={handlePreviewClose} 
            title={selectedRow?.documentName as string}  
            voucherCode={selectedRow?.documentCode as string} 
            consigneeInfo = {consigneeInfo}
            />
        </PreviewDialog> */}
         {
          
          <Drawer
          anchor="right"
          open={previewOpen}
          onClose={handlePreviewClose}
          hideBackdrop
          >
            <DrawerHeader/>
            <DocumentPreview2
               handlePreviewClose={()=>{
                handlePreviewClose();
                removePrams('detailOpen')
                removePrams('selectedDocument')
                removePrams('binCardItem')
            }}   
            
            providedDocumentName={selectedRow?.documentName}
            providedDocumentCode={selectedRow?.documentDef as string}
            origin='binCard'
            />
          </Drawer>
       }
        <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
          <TableCell>
            <IconButton
              aria-label="expand row"
              size="small"
              onClick={()=>handleOpen(open===''?row?.code:'')}
            >
              {open===row?.code ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            </IconButton>
          </TableCell>
          <TableCell component="th" scope="row">
            {row.code}
          </TableCell>
          <TableCell>{row.name}</TableCell>
          <TableCell>{row.uom}</TableCell>
          {/* <TableCell>{balance}</TableCell> */}
        </TableRow>
        <TableRow>
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
            <Collapse in={open===row?.code} timeout="auto" unmountOnExit>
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
                      documentData?.previous_balacne?.PeriodEnd?new Date(documentData?.previous_balacne?.PeriodEnd).toLocaleDateString():'-'
                      }</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>
                      {documentData?.previous_balacne?.quantity?documentData?.previous_balacne?.quantity:'-'}
                    </TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>
                    {documentData?.previous_balacne?.quantity?documentData?.previous_balacne?.quantity:0}
                    </TableCell>
                    </TableRow>
                    {
                      documentData?.transaction?.map((data:any)=>{
                        
                        let modifiedData:any = {}
                         if(data?.destination && data?.destination === store){
                          modifiedData = {...data,balance:data?.quantity+previousBalance}
                          debitedAmnts.push(modifiedData?.quantity)
                         }
                         if(data?.source && data.source === store){
                          modifiedData = {...data,balance:previousBalance-data?.quantity}
                          creditedAmnts.push(modifiedData?.quantity)
                         }

                        previousBalance = modifiedData.balance
                        balance = modifiedData?.balance
                        return (
                          <TableRow 
                          key={modifiedData.code}
                          onClick={
                            (e)=>handleRowClick(
                              e,
                              {
                                documentName:modifiedData?.VoucherDefName as string,
                                documentCode:modifiedData?.code as string,
                                documentDef:modifiedData?.VoucherDefCode as string|number,
                                binCardItem:modifiedData?.article
                              }
                            )
                          }
                          >
                          <TableCell>
                          {modifiedData?.code}
                        </TableCell>
                         <TableCell>
                         {modifiedData?.number}
                       </TableCell>
                       <TableCell>
                         {
                         (modifiedData?.consigneeName && modifiedData?.consigneeName?.toUpperCase() !== 'NULL')?modifiedData.consigneeName:"-"
                         }
                       </TableCell>
                       <TableCell>
                         {modifiedData?.VoucherDefName}
                       </TableCell>
                       <TableCell>
                         {new Date(modifiedData?.IssuedDate).toLocaleDateString()}
                       </TableCell>
                       <TableCell>
                        {modifiedData?.cost}
                       </TableCell>
                      
                       <TableCell>
                        {
                          modifiedData['destination'] === store ? modifiedData?.quantity:'-'
                        }
                       </TableCell>
                       <TableCell>
                        {
                          modifiedData['source'] === store ?modifiedData?.quantity:'-'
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
                    <TableRow>
                      <TableCell/>
                      <TableCell/>
                      <TableCell/>
                      <TableCell/>
                      <TableCell/>
                      <TableCell/>
                      <TableCell style={{fontWeight:'bolder'}}>
                        {debitedAmnts?.reduce((acc:number,cv:any)=>acc+cv,0)+documentData?.previous_balacne?.quantity}
                      </TableCell>
                      <TableCell style={{fontWeight:'bolder'}}>
                      {creditedAmnts?.reduce((acc:number,cv:any)=>acc+cv,0)}
                      </TableCell>
                      <TableCell style={{fontWeight:'bolder'}}>
                        {
                        balance
                        }
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      </React.Fragment>
    );
  }
export default function BCGrid({data,loading,selectedStore}:{data:any,loading:boolean,selectedStore:string}){
    return (
     <>
     {
      loading?
      (
< Box sx={{alignSelf:'center',mt:4,display:'flex',flexDirection:'column',alignItems:'center'}}>
              <CircularProgress/>
              <span style={{marginTop:'4px'}}>Loading Report...</span>
            </Box>
      ):
      (
        <TableContainer component={Paper}>
        <Table>
        <TableHead>
                 <TableRow>
                   <TableCell />
                   <TableCell>Code</TableCell>
                   <TableCell>Name</TableCell>
                   <TableCell >UOM</TableCell>
                   {/* <TableCell >Balance</TableCell> */}
                 </TableRow>
   
               </TableHead>
               <TableBody>
                   {
                     data?.map((reportData:any)=>(
                       <>
                      
                        <Row 
                       // open={open}
                       // handleOpen={handleOpen}
                       store={selectedStore}
                       documentData={reportData}
                       row={reportData?.article}/>
                       </>
                     )) 
                   }
               </TableBody>
        </Table>
       </TableContainer>
      )
     }
     </>
    )
    }