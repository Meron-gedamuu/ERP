import { Autocomplete, Box, Button, CircularProgress, Divider, IconButton, MenuItem, Stack, TextField, Typography } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close'
import { Fragment, useContext, useEffect, useState } from "react";
import { BranchContext } from "../../components/context/branchContext";
import InitializeDocument from "../../api/document/initializeDocument";
import { FadingBalls } from "react-cssfx-loading";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs, { Dayjs } from "dayjs";
interface ExtProps  {
    handleClose:()=>void,
    priceTypes : any[],
    onSave:(priceType?:string,extenssion?:any[],withholdingAmount?:number)=>void
    savePending:boolean,
    withholdingType:'NotApplicable'|'Payable'|'Receivable'
}
export default function SalesExtenssion(props:ExtProps){
    const {handleClose,priceTypes,onSave,savePending,withholdingType} = props
    const [priceType,setPriceType] = useState<any>(null)
    const [priceTypeInputValue,setPriceTypeInputValue] = useState('')
    const {activeBranch} = useContext(BranchContext)
    const [wthholdingAmount,setWithholdingAmount] = useState('0')
    const loggedinUserCode = localStorage.getItem('code')
    const [remainingDepositDate,setRemainingDepositDate] = useState<Dayjs | null>(null)
    const {data:documentSettings,isLoading:documentSettingsLoading} = useQuery({
        queryKey:['sales_settings',activeBranch],
        queryFn:()=>InitializeDocument({voucherDef:'106',loggedInUserCode:loggedinUserCode as string,branch:activeBranch}),
        enabled:Boolean(activeBranch)
       })
       const [salesExtenssions,setSalesExtenssions] = useState<{[key:string]:any|null}|any>(null)
       const handleSalesExtenssionChange = (e:React.ChangeEvent<HTMLInputElement>)=>{
         const value = e.target.value;
         const sanitizedValue = value.replace(/[^0-9.]/g, '');  // accept only numbers
         const name = e.target.name;
         setSalesExtenssions({
           ...salesExtenssions,
           [name]:sanitizedValue
         })
       }
       const createExtenssionObject = (extenssionDescriptonData:any)=>{
        let extenssionValues = []
        for(let i=0;i<extenssionDescriptonData?.length;i++){
          let extD = extenssionDescriptonData[i]
          if(!salesExtenssions[extD]){
            break;
          }
          extenssionValues.push({
            voucherExtension:extD,
            number:salesExtenssions[extD],
          })
        }
        return extenssionValues
      }
    const handleSubmit = ()=>{
        const extenssionDescription = salesExtenssions? Object?.keys(salesExtenssions!):null
        const type = priceType?.storeSpecialization as string
        const extenssion = extenssionDescription?createExtenssionObject(extenssionDescription):undefined
        const remainingExtCode = documentSettings?.vouher_extension_by_defn?.find((ext:any)=>ext?.description === 'Remaining Deposit')?.code
        const extValuesWithDate = extenssion?.map((ext:any)=>({...ext,remark:ext?.voucherExtension === remainingExtCode ? dayjs(remainingDepositDate).format('YYYY-MM-DD'):null}))
        if(savePending && !type && !extValuesWithDate) {
            return;
        }
        onSave(type,extValuesWithDate,Number(wthholdingAmount))
    }
    useEffect(()=>{
    if(Array.isArray(documentSettings?.vouher_extension_by_defn) && documentSettings?.length>0){
        setSalesExtenssions(
            documentSettings?.vouher_extension_by_defn?.reduce((acc:any,cv:any)=>({
              ...acc, [cv?.code]:""
            }),{})
          )
    }
},[documentSettings])
useEffect(()=>{
  const defaultPriceType = priceTypes?.find((type:any)=>type?.isDefault)
  if(defaultPriceType){
    setPriceType(defaultPriceType)
  }
},[priceTypes])
    return (
        <Stack
        sx={{
            p:1,
            height:'90vh',
            justifyContent:'space-between'
        }}
        component={'form'}
        onSubmit={(e)=>{
          e.preventDefault();
          handleSubmit();
        }}
        >
        {
            documentSettingsLoading ? (
                <Box
                sx={{
                 alignSelf:'center'
                }}
                >
                  <FadingBalls color="black"/>
                </Box>
            ):
            (
               <>
                <Stack
                spacing={1}
                >
                <Stack
                direction={'row'}
                alignItems={'center'}
                justifyContent={'space-between'}
                >
                <Typography fontWeight={'bold'}>
                    Sales Information
                </Typography>
                <IconButton
                onClick={handleClose}
                >
                    <CloseIcon fontSize="small" color="error"/>
                </IconButton>
                </Stack>
                <Divider/>
             
                        <Box
                        sx={{
                            display:'flex',
                            flexDirection:'column',
                            gap:2,
                        }}
                        component={'form'}
                        name="sales_ext"
                        id="sales_extenssion"
                        >
                             {
                  documentSettings?.vouher_extension_by_defn?.map((ve:any)=>{
                             
                              return  (
                                <Fragment
                                key={ve?.code}
                                >
                                 {
                                  ve?.description === 'Remaining Deposit' ? (
                                    <Stack
                                    direction={'row'}
                                    alignItems={'center'}
                                    spacing={1}
                                    >
                                    <Stack
                                    spacing={.5}
                                    sx={{
                                      width:'100%'
                                    }}
                                    >
                                    <Typography
                                    variant="body2"
                                    >
                                      {
                                        ve?.description
                                      }
                                    </Typography>
                                    <TextField 
                                      fullWidth
                                      id={ve.description}
                                      onChange={handleSalesExtenssionChange} 
                                      value={salesExtenssions?salesExtenssions[`${ve.code}`]:''}
                                      key={ve.description} 
                                      name={ve.code}  
                                      required={ve?.IsMandatory}
                                      />
                                    </Stack>
                                      <Stack
                                      spacing={.5}
                                      sx={{
                                        width:'100%'
                                      }}
                                      >
                                      <Typography variant="body2">
                                        Date
                                      </Typography>
                                      <DatePicker
                                       value={remainingDepositDate}
                                       onChange={(newValue)=>setRemainingDepositDate(newValue)}
                                      />
                                      </Stack>
                                    </Stack>
                                  ):
                                  (
                                    <Stack  spacing={.5}>
                                    <Stack
                                    direction={'row'}
                                    alignItems={'center'}
                                    spacing={1}
                                    >
                                        <Typography variant="body2">
                                         {ve.description}
                                       </Typography>
                                       
                                    </Stack>
                                      
                                     <Box>
                                       {
                                          ve.ExDataType === 'Date Time' && (
                                           <input
                                           required={ve?.IsMandatory}
                                          key={ve.description}
                                          id={ve.description}
                                          style={{
                                            borderRadius: 4,
                                            position: 'relative',
                                            backgroundColor: '#F3F6F9',
                                            border: '1px solid',
                                            borderColor: '#E0E3E7',
                                            fontSize: 16,
                                           //  width: 'auto',
                                            padding: '10px 12px',
                                            width:'100%'
                                          }}
                                          
                                          type='text' 
                                          name={ve.code}
                                          onFocus={(e)=>e.target.type="date"}
                                          onBlur={(e)=>e.target.type="text"}
                                          onChange={handleSalesExtenssionChange} 
                                          value={salesExtenssions?salesExtenssions[`${ve.code}`]:null}
                                           />
                                          )
                                         }
                                          {
                                           ve.ExDataType === 'String' && (
                                         <TextField 
                                           fullWidth
                                           id={ve.description}
                                           onChange={handleSalesExtenssionChange} 
                                           value={salesExtenssions?salesExtenssions[`${ve.code}`]:''}
                                           key={ve.description} 
                                           name={ve.code}  
                                           required={ve?.IsMandatory}
                                           />
                                           )
                                          }
                                         {
                                           ve.ExDataType === 'Combo' && (
                                             <TextField
                                             name={ve?.code}
                                             fullWidth
                                             required={ve?.IsMandatory}
                                             select
                                             id={ve.description}
                                             onChange={handleSalesExtenssionChange} 
                                             value={salesExtenssions?salesExtenssions[`${ve.code}`]:''}   
                                             >
                                              {
                                               ve?.combo?.map((comboValues:any)=>(
                                               <MenuItem 
                                               value={comboValues?.description}
                                               key={comboValues?.code}
                                               >
                                                 {
                                                   comboValues?.description
                                                 }
                                               </MenuItem>
                                               ))
                                              }
                                             </TextField>
                                           )
                                         }
                                      
                                     </Box>
                                     </Stack>     
                                  )
                                 }       
                                </Fragment>
                                       )
                            }
                            )
                           } 
                           <Stack
                           spacing={.5}
                           >
                            <Typography variant="body2">
                                Price Type
                            </Typography>
                            <Autocomplete
                                value={priceType}
                                onChange = {(e,newValue:any)=>setPriceType(newValue)}
                                inputValue = {priceTypeInputValue}
                                onInputChange={(e,newValue:string)=>setPriceTypeInputValue(newValue)}
                                options={priceTypes}
                                getOptionLabel={(option:any)=>option?.storeSpecializationDescription}
                                renderInput={(params) => <TextField required {...params}  />}
                                  />
                           </Stack>
                           {
                            withholdingType !== 'NotApplicable' && (
                              <Stack
                              spacing={.5}
                              >
                               <Typography variant="body2">
                               Withholding
                               </Typography>
                               <TextField
                               name="wthholdingAmount"
                               value={wthholdingAmount}
                               onChange={(e)=>{
                                 const value = e.target.value
                                 const sanitizedValue = value.replace(/[^0-9.]/g, '');
                                 setWithholdingAmount(sanitizedValue)
                                }}
                               />
                              </Stack>
                            )
                           }
                        </Box>
                </Stack>
                <Button
                fullWidth
                sx={{
                   justifySelf:'flex-end',
                   display:'flex',
                   alignItems:'center',
                   gap:1,
                }}
                type="submit"
                >
                   <Typography>
                   {
                      savePending ? 'Saving...' : 'Save'
                    }
                   </Typography>
                   {
                    savePending &&(<CircularProgress  size={'1rem'} color='inherit'/>)
                  }
                </Button>
               </>
            )
        }
       
        </Stack>
    )
}