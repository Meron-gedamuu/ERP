import { Button, Stack, IconButton, Typography, Box, Divider, TableRow, Checkbox } from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import DoDisturbOnOutlinedIcon from '@mui/icons-material/DoDisturbOnOutlined';
import { BatchRow, StyledTableCell, StyledTableRow, TableTextField } from './documentPrepareForm';
import CloseIcon from '@mui/icons-material/Close'
import { DrawerHeader } from '../root';
import { DatePicker } from '@mui/x-date-pickers';
import { serialDefValues } from '../../Utils/itemConstants';
import dayjs from 'dayjs';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { useState } from 'react';
import getBalanceBySerialSum from '../../api/report/stock report/getBalanceBySerialSum';
import { useQuery } from '@tanstack/react-query';
import dummyBatchData from '../../Utils/serialSelection.json'
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}
interface BatchControlProps  {
  handleClose:()=>void;
  lineItemRowId:string;
  itemCode:string;
  itemName:string;
  handleAddSerialInfo:(item:any)=>void,
  batchRows:{
    lineItemRowId: string;
    serialDefData: BatchRow[];
}[],
handleBatchRowChange:(lineitemRowId:string,batchRowId:string,name:string,value:string)=>void
serialInputMode:string;
store:string | undefined;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`batch-tabpanel-${index}`}
      aria-labelledby={`batch-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p:2}}>
          {children}
        </Box>
      )}
    </div>
  );
}
function a11yProps(index: number) {
  return {
    id: `batch-tab-${index}`,
    'aria-controls': `batch-tabpanel-${index}`,
  };
}

export default function BatchControl(props:BatchControlProps){
    const {handleClose,lineItemRowId,itemCode,itemName,handleAddSerialInfo,batchRows,handleBatchRowChange,serialInputMode,store} = props;
    const rowsCopy =[...batchRows]
    const rows = rowsCopy?.find((copy)=>copy.lineItemRowId === lineItemRowId)
    const [activeTab,setActiveTab] = useState(serialInputMode === 'NewInsert'? 0 : 1)
    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
      setActiveTab(newValue);
    }
    const [selectedSerial,setSelectedSerial] = useState('')
    const {data} = useQuery({
      queryKey:['serial_sum'],
      queryFn:()=>getBalanceBySerialSum('OUD100007844',itemCode),
      enabled:serialInputMode === 'Selection'
    })
    console.log(data)
    return (
       <Box
       sx={{height:'100%',overflowY:'auto'}}
       >
       <DrawerHeader/>
       <Stack spacing={1} sx={{p:1,}}>
          <Box
          sx={
            {
              display:'flex',
              alignItems:'center',
              justifyContent:'space-between'
            }
          }
          >
         <Typography>
            Batch Control - {`${itemName} [${itemCode}]`}
         </Typography>
         <IconButton onClick={handleClose}>
            <CloseIcon/>
         </IconButton>
          </Box>
          <Divider/>
          {/* tabs */}
          <Box sx={{}}>
          <Tabs value={activeTab} onChange={handleChange} aria-label="basic tabs example">
          <Tab disabled = {serialInputMode === 'Selection'} label="Insertion" {...a11yProps(0)} />
          <Tab disabled = {serialInputMode === 'NewInsert'} label="Selection" {...a11yProps(1)} />
          
        </Tabs>
          </Box>
             <CustomTabPanel value={activeTab} index={0}>
             <TableContainer>
          <Table size="small">
            <TableHead>
              <StyledTableRow>
                <StyledTableCell
                // sx={{width:'40%'}}
                >
                  Serial Definition
                </StyledTableCell>
                <StyledTableCell
                // sx={{width:'20%'}}
                >
                  Serial Number
                </StyledTableCell>
                <StyledTableCell 
                // sx={{width:'15%'}}
                >
                  Remark
                </StyledTableCell>
                <StyledTableCell
                 >
                  Production Date
                </StyledTableCell>
                <StyledTableCell>
                  Expiration Date
                </StyledTableCell>
              </StyledTableRow>
            </TableHead>
            <TableBody>
              {
                rows?.serialDefData?.map((row)=>(
                <StyledTableRow key={row?.id}>
                <StyledTableCell>
                 <TableTextField 
                 InputProps={{readOnly:true}}
                 defaultValue={serialDefValues?.find((serialDef)=>serialDef.value === row?.description)?.label}
                 />
                </StyledTableCell>
                <StyledTableCell >
                  <TableTextField
                  name={`serialNumber`}
                  onChange={(e)=>{
                    handleBatchRowChange(lineItemRowId,row.id,'serialNumber',e.target.value)
                  }}
                  value={row?.serialNumber}
                  
                  />                
                </StyledTableCell>
                <StyledTableCell >
                
                    <TableTextField 
                    name={`remark`}
                    onChange={(e)=>{
                      handleBatchRowChange(lineItemRowId,row.id,'remark',e.target.value)
                    }}
                    value={row?.remark}
                    
                     />
                
                </StyledTableCell>
                <StyledTableCell>
                {/* <TableTextField placeholder='Production Date'/> */}
                <DatePicker
                value={row?.productionDate?dayjs(row?.productionDate):row?.productionDate}
                onChange={(newValue)=>handleBatchRowChange(lineItemRowId,row?.id,'productionDate',dayjs(newValue)?.format('YYYY-MM-DD'))}
                slots={{
                    textField:TableTextField,
                }}
                slotProps={{
                    openPickerIcon:{fontSize:'small'},
                    openPickerButton:{size:'small'},
                    textField:{name:'productionDate'}
                }}
                />
                </StyledTableCell>
                <TableCell >
                <DatePicker
                value={row?.expairyDate ? dayjs(row?.expairyDate) : row?.expairyDate}
                onChange={(newValue)=>handleBatchRowChange(lineItemRowId,row?.id,'expairyDate',dayjs(newValue)?.format('YYYY-MM-DD'))}
                slots={{
                    textField:TableTextField,
                }}
                slotProps={{
                    openPickerIcon:{fontSize:'small'},
                    openPickerButton:{size:'small'},
                    textField:{name:'expairyDate'}
                }}
                />
                </TableCell>
                <TableCell>
                 {/* <Tooltip
                 title={onlyOneItemLeft?"":"Remove"}
                 arrow={false}
                 placement="right-end"
                 > */}
                 <IconButton
                //  onClick={()=>{
                //   handleLineItemRemove(row?.id)
                //  }}
                 >
                    <DoDisturbOnOutlinedIcon sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                  </IconButton>
                 {/* </Tooltip> */}
                </TableCell>
              </StyledTableRow>
                ))
              }
            </TableBody>
          </Table>
        </TableContainer>
             </CustomTabPanel>
             <CustomTabPanel value={activeTab} index={1}>
              <TableContainer sx={{height:240}}>
             <Table size='small'>
             <TableHead>
                  <TableCell>
                    Serial Number
                  </TableCell>
                  <TableCell>
                    Balance
                  </TableCell>
                  <TableCell>
                    Serial Description
                  </TableCell>
                  <TableCell>
                    Production Date
                  </TableCell>
                  <TableCell>
                    Expiration Date
                  </TableCell>
                  <TableCell/>
                </TableHead>
                <TableBody>
                  {
                    dummyBatchData?.map((data)=>(
                      <TableRow>
                        <TableCell>
                          {data?.serialNum}
                        </TableCell>
                        <TableCell>
                          {data?.balance}
                        </TableCell>
                        <TableCell>
                          {data?.serialDescription}
                        </TableCell>
                        <TableCell>
                          {data?.prodDate}
                        </TableCell>
                        <TableCell>
                          {data?.expiryDate}
                        </TableCell>
                        <TableCell>
                          <Checkbox 
                          checked={selectedSerial === data?.id} size='small'
                          onChange={()=>{
                            if(selectedSerial === data?.id){
                              setSelectedSerial('')
                              return;
                            }
                            setSelectedSerial(data?.id)
                          }}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  }
                </TableBody>
             </Table>
              </TableContainer>
             </CustomTabPanel>
        </Stack>
        <Stack direction={'row'} alignItems={'center'} spacing={1} sx={{position:'absolute',bottom:16,right:16}}>
         <Button
         size='small'
         onClick={()=>{
          handleAddSerialInfo([...batchRows]?.find((batchRow)=>batchRow.lineItemRowId === lineItemRowId))
          handleClose();
         }}
    
         >
          Add
         </Button>
         <Button
         color='inherit'
         size='small'
         onClick={handleClose}
         >
          Cancel
         </Button>
        </Stack>
       </Box>
    )
}