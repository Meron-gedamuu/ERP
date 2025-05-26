import { Box, Stack } from "@mui/material";
import PreviewBody from "../../components/V/preview/previewBody";
import * as React from 'react'
import PreviewFooterComponent from "../../components/V/preview/footerComponent";
import { useParams } from "react-router-dom";
import getDocumentInfoByCode from "../../api/document/getDocumentInfoBycode";
import { useQuery } from "@tanstack/react-query";
import { BranchContext } from "../../components/context/branchContext";
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import  {forwardRef} from 'react'
import {Grid,Divider, useTheme,  Typography} from '@mui/material'
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { styled as styled2 } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime'
import getDocumentStates from "../../api/document/getDocumentStateList";
dayjs.extend(relativeTime)
const StyledTableCell = styled2(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    // backgroundColor: 'rgb(60 61 58)',
    backgroundColor:'#5abcc8',
    color: '002B5B',
    padding:7,
    fontSize:13,
    
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 12,
    border: "1px solid rgba(224, 224, 224, 1)"
  },
}));
const StyledTableRow = styled2(TableRow)(({ theme }) => ({
  '&:last-child td, &:last-child th': {
  },
}))
 function formatToBirr(amount:number){
 const formatedAmount = new Intl.NumberFormat('en-US',{
    style:'currency',
    currency:'ETB',
    maximumFractionDigits:3
 }).format(amount)
 return formatedAmount
}
function convertToWords(amount:number) {
  let words = '';

  const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const teens = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];

  function convertHundreds(num:number) {
    if (num > 99) {
      words += ones[Math.floor(num / 100)] + ' hundred ';
      num = num % 100;
    }
    if (num > 9 && num < 20) {
      words += teens[num - 10] + ' ';
    } else {
      words += tens[Math.floor(num / 10)] + ' ' + ones[num % 10] + ' ';
    }
  }

  let dollars = Math.floor(amount);
  const cents = Math.round((amount - dollars) * 100);

  if (dollars >= 1000000000) {
    convertHundreds(Math.floor(dollars / 1000000000));
    words += 'billion ';
    dollars = dollars % 1000000000;
  }
  if (dollars >= 1000000) {
    convertHundreds(Math.floor(dollars / 1000000));
    words += 'million ';
    dollars = dollars % 1000000;
  }
  if (dollars >= 1000) {
    convertHundreds(Math.floor(dollars / 1000));
    words += 'thousand ';
    dollars = dollars % 1000;
  }
  if (dollars >= 0) {
    convertHundreds(dollars);
    words += 'Birr ';
  }
  if (cents > 0) {
    words += 'and ';
    convertHundreds(cents);
    words += 'cents ';
  }

  return words;
}
const TaxEnums = {
    1:15,
    2:2,
    3:10,
    4:0,
}
function removeDuplicates(activityHistory:any[]) {
    const uniqueCodes:any = {};
    const result:any = [];
  
    activityHistory?.forEach(obj => {
        if (!uniqueCodes[obj.activitiyDefinition]) {
            result.push(obj);
            uniqueCodes[obj.activitiyDefinition] = true;
        }
    });
  
    return result;
  }
export default function NotificationAttachment(){
const mainContentRef = React.useRef<null|HTMLElement>(null)
const footerRef = React.useRef<null|HTMLElement>(null)
const {dId,documentCode} = useParams();
const [companyDetail,setCompanyDetail] = React.useState()
 const {data:documentAttachmentInfo,isFetching} = useQuery({
      queryKey:['document_info',documentCode,dId],
      queryFn:()=>getDocumentInfoByCode(documentCode as string),
      enabled:Boolean(documentCode)
})
 const {data:companyInfo,isLoading} = useQuery({
    queryKey:['companyInfo'],
    queryFn:()=>getConsigneesForDocumentBrowser({gslType:0}),
    enabled:!companyDetail
  })
  
    const {data:documetnSates} = useQuery({
        queryKey:['document_states',dId],
        queryFn:()=>getDocumentStates(String(dId))
        })
      
    const getIsManualStates = ()=>{
        const activityDefs = Array.from(new Set(documentAttachmentInfo?.activity_data?.map((history:any)=>history?.activitiyDefinition)))
        return documetnSates?.filter((state:any)=>!activityDefs?.includes(state.code) && state?.isManual)
      }  
React.useEffect(()=>{
  if(Array.isArray(companyInfo) && companyInfo?.length > 0) {
    if(setCompanyDetail){
      setCompanyDetail(companyInfo?.at(0))
    }
  }
},[companyInfo])
    const documentExpirationDate = documentAttachmentInfo?.date_extension?.find((dateValue:any)=>dateValue?.description === "Valid Untill")
    const paymentDate = documentAttachmentInfo?.date_extension?.find((dateValue:any)=>dateValue?.description === "Payment Date")
return (
    <Box
     bgcolor={'white'}
    >
    <Stack
        sx={{
            position:'relative',
            flex:1,
            p:1,
        }}
       >
        {/* <PreviewBody
            companyInfo={companyDetail} 
            documentAttachment={documentAttachmentInfo}
            isFromPreparation={false}
            printValues={'UnitAmountOnly'}
            ref={mainContentRef}
            showGrandTotalInfo={true}
            /> */}
             <Box sx={{
                    display:'flex',
                    flexDirection:'column',
                    px:1,
                    gap:2,
                    }}
                    >
                   
                     <img
                       src="/decentHeader.png"
                      //  height={60}
                       style={{
                        // objectFit:'contain',
                        // alignSelf:'center'
                       }}
                       width={'100%'}
                      />
                     
                     <Divider/>
                      <Box>
                      <Stack
                      spacing={1}
                      >
                      <Grid
                      container
                      alignItems={'flex-end'}
                      columnSpacing={1}
                    >
                      <Grid
                        item
                        xs={12}
                        sm={4}
                      >
                      <Stack>
                      <Typography 
                      fontWeight={'bold'}
                      >
                        {companyInfo?.name}
                        
                        </Typography>
                        <Typography variant='body2'>
                            {
                              `Tin : ${companyInfo?.TIN}`
                            }
                        </Typography>
                        <Typography variant='body2'>
                          {
                          `Address : ${companyInfo?.cityAddress || 'Addis Abbaba Ethiopia'}`
                          }
                        
                        </Typography>
                    </Stack>
                      </Grid>
                      <Grid
                        item
                        xs={12}
                        sm={8}
                      >
                        <Grid
                        container
                        spacing={.5}
                        columnSpacing={3}
                        >
                          {
                        documentAttachmentInfo?.address_info?.map((addressInfo:any)=>(
                          <Grid
                            item
                            xs={12}
                            sm={6}
                          >
                          <Typography 
                          variant='body2'
                          >
                            {`${addressInfo?.description} : ${addressInfo?.value}`}
                          </Typography>
                          </Grid>
                        ))
                      }
                        </Grid>
                      </Grid>
                    </Grid>  
                     <Divider
                     sx={{
                      "&::before, &::after": {
                        border: "solid black",
                        borderWidth:'thin'
                      },
                    }}
                     >
                     <Typography 
                     variant='h6'
                     sx={{
                      p:.5,
                      // background:'#B10207',
                      color:'#B10207'
                     }}
                     >
                {documentAttachmentInfo?.voucher_data?.voucherDefinitionName?.toUpperCase()}
                      </Typography>
                     </Divider>
                        <Grid
                         container
                         spacing={1}
                        >
                          <Grid
                           item
                           xs={12}
                           sm={4}
                          >
                       <Stack spacing={.5}>
                       <Typography variant='body2'>
                           <span style={{fontWeight:'bold'}}>Document# </span>   {`${documentAttachmentInfo?.voucher_data?.code}`}
                         </Typography>
                         <Typography variant='body2'>
                         <span style={{fontWeight:'bold'}}>Date </span>
                              {
                               dayjs(documentAttachmentInfo?.voucher_data?.IssuedDate).format('ddd, DD MMM YYYY')
                              }
                          </Typography>
                          {
                                  Boolean(documentAttachmentInfo?.store_taransaction_data?.source)&&
                                   (
                                      <Typography variant='body2'>
                                        <span style={{fontWeight:'bold'}}>Source </span>
                                        {
                                          `${`${documentAttachmentInfo?.store_taransaction_data?.sourceName}`}`
                                        }
                                      </Typography>
                                   
                                  )
                                 }
                               {
                                  documentAttachmentInfo?.store_taransaction_data?.destination&&(
                                   
                                    <Typography  variant='body2'>
                                    <span style={{fontWeight:'bold'}}>Destination </span>
                                    {
                                    `${documentAttachmentInfo?.store_taransaction_data?.destinationName}`
                                    }
                                  </Typography>
                                   
                                  )
                                }
                                  {
                                  documentAttachmentInfo?.voucher_data?.branch && (
                                   
                                    <Typography  variant='body2'>
                                    <span style={{fontWeight:'bold'}}>Branch </span>
                                    {
                                    documentAttachmentInfo?.voucher_data?.branch
                                    }
                                  </Typography>
                                   
                                  )
                                }
                            
                       </Stack>
                          </Grid>
                          <Grid
                           item
                           xs={12}
                           sm={4}
                          >
                            {
                              (documentAttachmentInfo?.voucher_data?.main_consignee || documentAttachmentInfo?.voucher_data?.first_consignee) && (
                                <Box>
                                   <Stack>
                                     <Box sx={{display:'flex',flexDirection:'column',padding:1,gap:.5}}>
                                   {
                                     documentAttachmentInfo?.voucher_data?.main_consignee && (
                                       <>
                                        <Typography fontWeight={'bold'} variant='body2'>
                                           {
                                             `${documentAttachmentInfo?.voucher_data?.main_consignee?.gslName} : ${documentAttachmentInfo?.voucher_data?.main_consignee?.name}`
                                           }
                                       </Typography>
                                       {
                                         documentAttachmentInfo?.voucher_data?.main_consignee?.idNumber&&(
                                           <>
                                              <Typography variant='body2'>
                                              <span style={{fontWeight:'bold'}}>Tin </span>
                                              {
                                              documentAttachmentInfo?.voucher_data?.main_consignee?.idNumber
                                              }
                                          </Typography>
                                           </>
                                         )
                                       }
                                       {
                                         documentAttachmentInfo?.voucher_data?.main_consignee?.Address&&(
                                           <Typography variant='body2'>
                                           <span style={{fontWeight:'bold'}}>Phone </span>
                                           {
                                               documentAttachmentInfo?.voucher_data?.main_consignee?.Address
                                           }
                                       </Typography>
                                         )
                                       }
                                       </>
                                     )
                                   }
                                  </Box>
                                  <Box sx={{display:'flex',padding:1,gap:.5}}>
                                   {
                                     documentAttachmentInfo?.voucher_data?.first_consignee&&(
                                       <>
                                        <Typography variant="body2" fontWeight={'bold'}>
                                           {
                                             documentAttachmentInfo?.voucher_data?.first_consignee?.gslName
                                           }
                                       </Typography>
                                        {
                                       documentAttachmentInfo?.voucher_data?.first_consignee.name&&(
                                         <>
                                           <Typography variant="body2" >
                                           {documentAttachmentInfo?.voucher_data?.first_consignee.name}
                                       </Typography>
                                         </>
                                       )
                                        }
                                     
                                       </>
                                     )
                                   }
                                  </Box>
                                   </Stack>
                               </Box>
                              )
                            }
                          </Grid>
                          <Grid
                           item
                           xs={12}
                           sm={4}
                          >
                             {
                            Array.isArray(documentAttachmentInfo?.voucher_extension_transaction_data) && documentAttachmentInfo.voucher_extension_transaction_data?.length>0 && (
                            <Box>
                            <Stack>
                              <Typography
                              variant='body2'
                              fontWeight={'bold'}
                              >
                                Additional Info
                              </Typography>
                                <Box sx={{display:'flex',padding:1,gap:.5}}>
                               {
                                
                                (
                                  <>
                                  {
                                      
                                      documentAttachmentInfo?.voucher_extension_transaction_data?.map((ext:any)=>(
                                      <Typography variant="body2" key={ext?.name}>
                                      {`${ext?.name}: ${ext.number}`}
                                  </Typography>
                                    ))
                                  
                                  }
                                  </>
                                )
                              }
                               </Box>
                              </Stack>
                            
                        </Box>
                            )
                           }
                          </Grid>
                        </Grid>
                        <Stack
                          spacing={.5}
                        >
                           {
                          documentAttachmentInfo?.referening?.length>0 && (
                            <Box>
                             <Stack direction={'row'} alignItems={'center'} spacing={1}>
                              <Typography variant='body2' fontWeight={'bold'}>
                                References: 
                            </Typography>
                            <Stack direction={'row'} alignItems={'center'} gap={.5}>
                                {
                                  [...new Set(documentAttachmentInfo?.referening)]?.map((ref:any)=>(
                                      <Typography
                                        variant='body2'
                                        sx={{
                                        cursor:'pointer',
                                        color:'#2E84CC',
                                        textDecoration:'underline'
                                        }}
                                        key={ref?.code as string}
                                        >
                                          {
                                            `${ref?.code}`
                                          }
                                    </Typography>
                                  ))
                                }
                            </Stack>
                            </Stack>
                          </Box>
                            )
                           }
                           {
                            documentAttachmentInfo?.referedBy?.length>0 && (
                              <Box>
                               <Stack direction={'row'} alignItems={'center'} gap={.5}>
                              <Typography variant='body2' fontWeight={'bold'}>
                                Refered by : 
                            </Typography>
                            <Stack direction={'row'} alignItems={'center'} spacing={1}>
                                {
                                  [...new Set(documentAttachmentInfo?.referedBy)]?.map((ref:any)=>(
                                      <Typography
                                        variant='body2'
                                        sx={{
                                        cursor:'pointer',
                                        textDecoration:'underline',
                                        color:'#2E84CC',
                                        }}
                                        key={ref?.code as string}
                                        >
                                          {
                                            `${ref?.code}`
                                          }
                                    </Typography>
                                  ))
                                }
                            </Stack>
                            </Stack>
                            </Box>
                            )
                           }
                        </Stack>
                      </Stack>
                      
                <Stack
                >
              <TableContainer sx={{width:'100%',mt:1}}>
              <Table
              size='small'
              >
                <TableHead>
                  <TableRow>
                    <StyledTableCell >#</StyledTableCell>
                    <StyledTableCell >Description</StyledTableCell>
                    <StyledTableCell  align='center'>Qty</StyledTableCell>
                  
                        <StyledTableCell align='center'>Unit Amount</StyledTableCell>
                    
                    
                        <StyledTableCell align='center'>Tax Amount</StyledTableCell>
                    
                        <StyledTableCell align='center'>Total Amount</StyledTableCell>
                     
                  </TableRow>
                </TableHead>
                <TableBody>
                  {documentAttachmentInfo?.line_item_data?.map((lt:any,index:number) => (
                   <>
                    <StyledTableRow
                      key={lt?.lineItemCode}
                    >
                      <StyledTableCell component="th" scope="row">
                        {index+1}
                      </StyledTableCell>
                      <StyledTableCell >
                        <Stack spacing={.5}>
                        <Typography variant='caption'>
                        {lt?.remark ? lt?.remark : lt?.articleName}
                        </Typography>
                          {
                           Array.isArray(lt?.serial_definition) && lt?.serial_definition?.length>0 &&(
                             <Typography variant='caption'>
                            {
                              `[ ${lt?.serial_definition?.map((sDef:any)=>sDef?.number)?.join(',')} ]`
                            }
                          </Typography> 
                           )
                          }
                        </Stack>
                      </StyledTableCell>
                      <StyledTableCell align='center'>
                       <Stack
                       spacing={.2}
                       >
                        <Typography
                        variant='caption'
                        >
                        {`${lt?.quantity} ${lt.unit?.toLowerCase()}`}
                        </Typography>
                         {
                          lt?.conversion && (
                            <Typography
                            variant='caption'
                            textTransform={'lowercase'}
                          >
                            {
                              `[${lt?.conversion?.balance} ${lt?.conversion?.defaultUomDescription}]`
                            }
                          </Typography>
                          )
                         }
                       </Stack>
                      </StyledTableCell>
                     
                          <StyledTableCell align='center'>{
                            new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.unitAmt)
                          }
                          </StyledTableCell>
                       
                       
                          <StyledTableCell align='center'>{
                            new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.taxAmount)
                          }
                          </StyledTableCell>
                       
                     
                          <StyledTableCell align='center'>{
                            new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.totalAmount + lt?.taxAmount)
                          }
                          </StyledTableCell>
                       
                    </StyledTableRow>
                     {
                      // for subsitution 
                    Array.isArray(lt?.replacement_info) && lt?.replacement_info.length>0 && (
                      <StyledTableRow
                      key={lt?.lineItemCode}
                      sx={{
                        backgroundColor:'#feecec'
                      }}
                    >
                      <StyledTableCell component="th" scope="row" align='right'>
                        {'sub'}
                      </StyledTableCell>
                      <StyledTableCell align='right'>
                        <Stack spacing={.5}>
                        <Typography variant='caption'>
                        {lt?.remark ? lt?.remark : lt?.articleName}
                        </Typography>
                          {
                           Array.isArray(lt?.serial_definition) && lt?.serial_definition?.length>0 &&(
                             <Typography variant='caption'>
                            {
                              `[ ${lt?.serial_definition?.map((sDef:any)=>sDef?.number)?.join(',')} ]`
                            }
                          </Typography> 
                           )
                          }
                        </Stack>
                      </StyledTableCell>
                      <StyledTableCell align='center'>
                       <Stack
                       spacing={.2}
                       >
                        <Typography
                        variant='caption'
                        >
                        {`${lt?.quantity} ${lt.unit?.toLowerCase()}`}
                        </Typography>
                         {
                          lt?.conversion && (
                            <Typography
                            variant='caption'
                            textTransform={'lowercase'}
                          >
                            {
                              `[${lt?.conversion?.balance} ${lt?.conversion?.defaultUomDescription}]`
                            }
                          </Typography>
                          )
                         }
                       </Stack>
                      </StyledTableCell>
                      
                          <StyledTableCell align='center'>{
                            new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.unitAmt)
                          }
                          </StyledTableCell>
                     
                          <StyledTableCell align='center'>{
                            new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.taxAmount)
                          }
                          </StyledTableCell>
                       
                          <StyledTableCell align='center'>{
                            new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.totalAmount + lt?.taxAmount)
                          }
                          </StyledTableCell>
                      
                    </StyledTableRow>
                    )
                     }
                   </>
                    
                  ))}
                  
                </TableBody>
              </Table>
              </TableContainer>
              
              <Stack
               direction={'row'}
               alignItems={'center'}
               justifyContent={'space-between'}
              >
              {
                     documentAttachmentInfo?.voucher_data?.grandTotal>0 &&(
                      <Box sx={{mt:1,width:300,}}>
                      <Typography variant='caption'  fontStyle={'italic'} fontWeight={'bold'}>
                      {convertToWords(documentAttachmentInfo?.voucher_data?.grandTotal)} only
                      </Typography>
                      </Box>
                    )
                   }
              <Box sx={{mt:1,}}>
                <Stack
                spacing={2}
                >
              <Table size='small'>
                <TableBody>
               
                    <StyledTableRow>
                    <StyledTableCell colSpan={2}>Subtotal</StyledTableCell>
                    <StyledTableCell>
                      {
                        formatToBirr(documentAttachmentInfo?.voucher_value_data?.subTotal)
                      }
                    </StyledTableCell>
                  </StyledTableRow>
                  
                
                    <>
                   {
                    documentAttachmentInfo?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType !== 6)?.map((tax:any)=>(
                      <StyledTableRow key={tax?.taxType}>
                      <StyledTableCell>
                         {
                          `Tax [${TaxEnums[tax?.taxType as 1|2|3|4]}%]`
                         }
                        </StyledTableCell>
                      <StyledTableCell >
                        {
                        formatToBirr(tax?.taxableAmount)
                        }
                      </StyledTableCell>
                      <StyledTableCell >
                        {
                      formatToBirr(tax?.taxAmount)
                
                        }
                      </StyledTableCell>
                    </StyledTableRow>
                    ))
                   }
                   </>
                
                
                    <StyledTableRow>
                    <StyledTableCell colSpan={2}>Discount</StyledTableCell>
                    <StyledTableCell>
                      {
                        formatToBirr(documentAttachmentInfo?.voucher_value_data?.discount)
                      }
                    </StyledTableCell>
                  </StyledTableRow>
                
                
                    <StyledTableRow sx={{backgroundColor:'#EBEDEF'}} >
                    <StyledTableCell >Total</StyledTableCell>
                    <StyledTableCell/>
                    <StyledTableCell>
                      {
                        formatToBirr(documentAttachmentInfo?.voucher_data?.grandTotal)
                      }
                    </StyledTableCell>
                  </StyledTableRow>
                </TableBody>
              </Table>
                
                </Stack>
              </Box>
              </Stack>
              {
               Array.isArray(documentAttachmentInfo?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType === 6)) && documentAttachmentInfo?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType === 6)?.length > 0 && (
                <Stack
                sx={{
                  my:2,
                  width:300,
                }}
                >
                <Grid
                container
                spacing={1}
                >
                  <Grid
                  item
                  xs={12}
                  sm={6}
                  >
                  <Typography
                    fontWeight={'bold'}
                  >
                  Withhold Amount
                </Typography>
                  </Grid>
                  <Grid
                  item
                  xs={12}
                  sm={6}
                  >
                   <Typography
                    fontWeight={'bold'}
                   >
                      {
                        formatToBirr(documentAttachmentInfo?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType === 6)?.at(0)?.taxAmount)
                      }
                </Typography>
                  </Grid>
                </Grid>
                <Grid
                container
                spacing={1}
                >
                  <Grid
                  item
                  xs={12}
                  sm={6}
                  >
                  <Typography
                   fontWeight={'bold'}
                  >
                  Net Payment
                </Typography>
                  </Grid>
                  <Grid
                  item
                  xs={12}
                  sm={6}
                  >
                   <Typography
                    fontWeight={'bold'}
                   >
                     {
                        formatToBirr((documentAttachmentInfo?.voucher_data?.grandTotal) - (documentAttachmentInfo?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType === 6)?.at(0)?.taxAmount))
                      }
                </Typography>
                  </Grid>
                </Grid>
               
                </Stack>
               )
              }
              {
                  Array.isArray(documentAttachmentInfo?.payment_info) && documentAttachmentInfo?.payment_info?.length > 0 && (
                    <Stack
                    alignSelf={'flex-end'}
                    sx={{
                      mt:2,
                    }}
                    >
                      <Typography
                      variant='body2'
                      fontWeight={'bold'}
                      >
                      Payment Methods
                    </Typography>
                      {
                        documentAttachmentInfo?.payment_info?.map((paymentInfo:any)=>(
                          <Typography
                          variant='body2'
                          textAlign={'center'}
                          key={paymentInfo?.description}
                          >
                            {
                              `${paymentInfo?.description} : ${formatToBirr(paymentInfo?.amount)}`
                            }
                            {
                              paymentInfo?.depositRef && (
                                <Typography variant='caption' color={'primary'}>
                                {
                                  ` (${paymentInfo?.depositRef})`
                                }
                              </Typography>
                              )
                            }
                          </Typography>
                        ))
                      }
                        {
                          paymentDate && (
                            <Typography variant='caption' color={'secondary'}>
                              {
                                `Payment Date : ${dayjs(paymentDate?.date).format('YYYY-MM-DD')}`
                              }
                            </Typography>
                          )
                        }
                    </Stack>
                  )
                }
                </Stack>
                     {
                      ((Array.isArray(documentAttachmentInfo?.voucher_term) && documentAttachmentInfo?.voucher_term?.length > 0) || Boolean(documentExpirationDate))
                      && (
                        <Box sx={{
                          mt:4,
                          display:'flex',
                          flexDirection:'column',
                          gap:2
                          }}>
                         <Stack>
                          {
                            documentExpirationDate?.date && (
                              <Typography variant='body2' fontWeight={'bold'}>
                              {
                              `Terms of Validity : ${dayjs(documentExpirationDate?.date).from(dayjs(documentAttachmentInfo?.voucher_data?.IssuedDate))}`
                              }
                          </Typography>
                            )
                          }
                          {
                            documentAttachmentInfo?.voucher_term?.map((term:any)=>(
                              <Typography variant='body2' fontWeight={'bold'} key={term.description}>
                              {
                              `${term?.description} : ${term?.value}`
                              }
                            </Typography>
                            ))
                          }
                         </Stack>
                           <Stack
                           spacing={.5}
                           >
                           <Typography            >
                            Please don't hesitate to contact us if you have any questions about the terms stated above.
                          </Typography>
                          <Typography>
                            Best Regards !
                          </Typography>
                           </Stack>
                          
                        </Box>
                      )
                     }
            
                      {
                      documentAttachmentInfo?.voucher_note_data?.note && ( 
                        <Box sx={{mt:3}}>
                          <Typography >
                             Note:  
                          </Typography>
                          <Typography sx={{ml:1}}>
                            {
                              documentAttachmentInfo?.voucher_note_data?.note
                            }
                          </Typography>
                          </Box>
                      )
                    }
                      </Box>
                    </Box>     
       </Stack> 
        {/* <PreviewFooterComponent
        activity_data={documentAttachmentInfo?.activity_data}
        documentDef={dId as string}
        ref={footerRef}
        /> */}
         <Box sx={{m:1}}>
            <Box sx={{display:'flex',gap:4,mb:3,mt:2}}>
              <Grid 
              container
              spacing={2}
               >
              {
                removeDuplicates(documentAttachmentInfo?.activity_data?.filter((ah:any)=>ah.isPrint))?.map((history:any)=>(
                 <Grid
                 item 
                 xs={12}
                 sm={6}
                 md={4}
                 >
                   <Box key={history?.id} sx={{display:'flex',gap:1}}>
                  <Typography variant='body2'>
                    {
                      `${history?.ActivitiyDefinition_Desc}`
                    }
                  </Typography>
                  <Typography variant='body2'>
                   By
                  </Typography>
                  <Typography variant='body2'>
                    {
                      history?.user_name
                    }
                  </Typography>
                  </Box>
                 </Grid>
                ))
              }
              {
                getIsManualStates()?.map((state:any)=>(
                  <Grid
                  item 
                  xs={12}
                  sm={6}
                  md={4}
                  >
                 <Box
                 sx={{
                  display:'flex',
                  alignItems:'center',
                  gap:1
                 }}
                 >
                  <Typography
                  variant='body2'
                  >
                    {
                      state?.ObjectState
                    }
                  </Typography>
                  <Typography
                  variant='body2'
                  >
                   By
                  </Typography>
                 <Box
                   sx={{
                    borderBottom:'1px solid black',
                    width:'100%',
                    // alignSelf:'flex-end'
                    mt:.8
                   }}
                   /> 
                 </Box>
                  </Grid>
                ))
              }
              </Grid>
            </Box>
            {/* <Divider
             sx={{
              marginBottom:"20px",
              "&::before, &::after": {
                border: "solid #0A2A49",
                borderWidth:'thin'
              },
            }}
            /> */}
            {/* <Typography variant='body2' textAlign={'right'}>
              powered by <span style={{fontWeight:'bold'}}>4loop</span> : contact@4loopes.com
               </Typography> */}
                   <img
                   src="/decentFooter.png"
                   width={'100%'}
                   />
        </Box>
    </Box>
    )
}