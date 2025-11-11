import {
    Stack, Typography, IconButton, Button, Paper, Fade, CircularProgress,
    Box, Grid, Tooltip, Card, CardContent, Avatar, Alert,
    Drawer
} from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import { useMutation, useQuery } from "@tanstack/react-query";
import React, { useEffect, useState } from 'react';
import { BranchContext } from "../../components/context/branchContext";
import getItems from "../../api/Warehouse/item/getItems";
import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { useTheme } from '@mui/material';
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import {
    Scale, PlayArrow, CheckCircle,
     Inventory, Business, DirectionsCar,
    AddCircleOutline
} from "@mui/icons-material";
import { DrawerHeader, drawerStateContext, drawerWidth } from "../root";
import ConsigneeForm from "../consignee/consigneeForm";
import { useNavigate } from "react-router-dom";
import readWeighBridgeData from "../../api/weighbridge/readWeighBridgeData";
import saveWeightBridgeData from "../../api/weighbridge/saveWeightBridgeData";
import toast from 'react-hot-toast'
interface WeightBridgeFormProps {
    mode:'IN'|'OUT'
}
export default function WeightBridgeForm(props: WeightBridgeFormProps) {
    const {mode} = props
    const theme = useTheme()
    const { activeBranch } = React.useContext(BranchContext)
    const navigate = useNavigate();
    const { open: navDrawerOpened } = React.useContext(drawerStateContext)
    const [openItems,setOpenItems] = useState(false)
    const [openSuppliers,setOpenSuppliers] = useState(false)
    const { data: items,isLoading:itemsLoading } = useQuery({
        queryKey: ['allItems', activeBranch],
        queryFn: () => getItems({ branch: activeBranch }),
        enabled:openItems
    })
    const articleFilterOptions = createFilterOptions({
        stringify: (option: any) => option.ArticleName + option.ArticleCode
    });
    const { data: suppliers,isLoading:suppliersLoading } = useQuery({
        queryKey: ['consigneeList'],
        queryFn: () => getConsigneesForDocumentBrowser({
            gslType: 7,
        }),
        enabled:openSuppliers
    })
    const [openNewSupplier,setOpenNewSupplier] = useState(false);
    const [item, setItem] = React.useState<any>(null);
    const [itemInputValue, setItemInputValue] = React.useState('');
    const [supplier, setSupplier] = React.useState<any>(null);
    const [supplierInputValue, setSupplierInputValue] = React.useState('');
    const handleItemValueChange = (_: any, newValue: any) => {
        setItem(newValue);
    };
    const handleItemInputValueChange = (_: any, newInputValue: any) => {
        setItemInputValue(newInputValue);
    };
    const [plateNumber, setPlateNumber] = React.useState('');
    const [inWeight, setInWeight] = React.useState('');
    const [outWeight, setOutWeight] = React.useState('');
    const netWeight = inWeight && outWeight ? Math.abs(Number(inWeight) - Number(outWeight)) : 0;
    const {data:weighBridgeData,isRefetching,isLoading,isFetching,refetch:handleStartWeighing} = useQuery({
        queryKey:['weighBridgeData'],
        queryFn:()=>readWeighBridgeData(),
        enabled:false
    })
    const isWeighing = isRefetching || isLoading || isFetching
    const weightBridgeMutation = useMutation({
        mutationFn:saveWeightBridgeData,
        onSuccess:()=>{
            toast.success('Weight Bridge Data Saved Successfully')
        },
        onError:(error)=>{
            toast.error(error.message)
        }
    })
    const handleSave = () => {
       if(isWeighing || weightBridgeMutation.isPending) {
        return;
       }
       const payload =  {
                plateNumber,
                weighBridge: 'bridge-1',
                item: item?.ArticleCode,
                supplier: supplier ?  supplier?.OrganizationCode : null,
                firstWeight: Number(inWeight),
                status: 'Open',
                recordType: 'Inbound'
            }
       weightBridgeMutation.mutate(payload)
    }
    useEffect(()=>{
        if(weighBridgeData){
            if(mode === 'IN'){
                setInWeight(weighBridgeData.inWeight)
            }
            else {
                setOutWeight(weighBridgeData.outWeight)
            }
        }
    },[weighBridgeData])
    return (
     <>
        <Box sx={{overflowY:'auto'}}>
            {/* Header */}
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{p:1}}>
                    <Stack direction="row" alignItems="center">
                        <Box>
                            <Typography >     
                                New Weight Bridge Record
                            </Typography>
                        </Box>
                    </Stack>
                    <IconButton
                        onClick={()=>navigate(-1)}
                        sx={{
                            bgcolor: 'rgba(255,255,255,0.1)',
                            '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' }
                        }}
                        color="error"
                    >
                        <CloseIcon />
                    </IconButton>
                </Stack>
            {/* Main Content */}
            <Box sx={{ p: 1, height: 'calc(100vh - 180px)', overflowY: 'auto' }}>
                <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                        <Card elevation={3} sx={{height: '100%' }}>
                            <CardContent sx={{ p: 2}}>
                                <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                                    <Avatar sx={{ bgcolor: theme.palette.warning.main }}>
                                        <Inventory />
                                    </Avatar>
                                    <Typography variant="h6" fontWeight="bold">
                                        Cargo Information
                                    </Typography>
                                </Stack>

                                <Stack spacing={3}>
                                    <Autocomplete
                                        options={items?.filter((obj: any, index: any, self: any) =>
                                        index === self.findIndex((t: any) => t.ArticleName === obj.ArticleName)) || []}
                                        renderInput={(params) =>
                                            <TextField
                                                {...params}
                                                label="Select Item/Material"
                                                variant="outlined"
                                                InputProps={{
                                                    ...params.InputProps,
                                                    startAdornment: <Inventory sx={{ mr: 1, color: 'action.active' }} />
                                                }}
                                            />
                                        }
                                        value={item}
                                        open={openItems}
                                        onOpen={()=>setOpenItems(true)}
                                        onClose={()=>setOpenItems(false)}
                                        loading={itemsLoading}
                                        inputValue={itemInputValue}
                                        onInputChange={handleItemInputValueChange}
                                        filterOptions={articleFilterOptions}
                                        onChange={handleItemValueChange}
                                        getOptionLabel={(option: any) => `${option.ArticleName}`}
                                        renderOption={(props, option, { inputValue }) => {
                                            const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
                                            const nameParts = parse(option.ArticleName, nameMatches);
                                            return (
                                                <Box component='li' {...props} sx={{ p: 2 }}>
                                                    <Stack>
                                                        <Typography>
                                                            {nameParts.map((part: any, index: number) => (
                                                                <span
                                                                    key={index}
                                                                    style={{
                                                                        fontWeight: part.highlight ? 700 : 400,
                                                                        color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                                    }}
                                                                >
                                                                    {part.text}
                                                                </span>
                                                            ))}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary">
                                                            Code: {option.ArticleCode}
                                                        </Typography>
                                                    </Stack>
                                                </Box>
                                            );
                                        }}
                                    />

                                    <Stack
                                      direction={'row'}
                                      alignItems={'center'}
                                      spacing={1}
                                    >
                                      <Autocomplete
                                        options={suppliers || []}
                                        open={openSuppliers}
                                        onOpen={()=>setOpenSuppliers(true)}
                                        onClose={()=>setOpenSuppliers(false)}
                                        loading={suppliersLoading}
                                        renderInput={(params) =>
                                            <TextField
                                                {...params}
                                                label="Select Supplier"
                                                variant="outlined"
                                                InputProps={{
                                                    ...params.InputProps,
                                                    startAdornment: <Business sx={{ mr: 1, color: 'action.active' }} />
                                                }}
                                            />
                                        }
                                        value={supplier}
                                        inputValue={supplierInputValue}
                                        onInputChange={(_, newInputValue) => setSupplierInputValue(newInputValue)}
                                        onChange={(_, newValue) => setSupplier(newValue)}
                                        getOptionLabel={(option: any) => `${option?.tradeName}`}
                                        renderOption={(props, option, { inputValue }) => {
                                            const nameMatches = match(option?.tradeName, inputValue, { insideWords: true });
                                            const nameParts = parse(option?.tradeName, nameMatches);
                                            return (
                                                <Box component='li' {...props} sx={{ p: 2 }}>
                                                    <Typography>
                                                        {nameParts.map((part: any, index: number) => (
                                                            <span
                                                                key={index}
                                                                style={{
                                                                    fontWeight: part.highlight ? 700 : 400,
                                                                    color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                                }}
                                                            >
                                                                {part.text}
                                                            </span>
                                                        ))}
                                                    </Typography>
                                                </Box>
                                            );
                                        }}
                                        sx={{flexGrow:1,}}
                                    />
                                    <IconButton 
                                    color="primary"
                                    onClick={()=>setOpenNewSupplier(true)}
                                    >
                                        <AddCircleOutline/>
                                    </IconButton>
                                    </Stack>

                                    <TextField
                                        label="Vehicle Plate Number"
                                        value={plateNumber}
                                        onChange={(e) => setPlateNumber(e.target.value)}
                                        fullWidth
                                        variant="outlined"
                                        placeholder="e.g., ABC-1234"
                                        InputProps={{
                                            startAdornment: <DirectionsCar sx={{ mr: 1, color: 'action.active' }} />
                                        }}
                                    />
                                </Stack>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Weight Measurement */}
                    <Grid item xs={12} md={6}>
                        <Card elevation={3} sx={{height: '100%' }}>
                            <CardContent sx={{ p: 2 }}>
                                <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                                    <Avatar sx={{ bgcolor: theme.palette.success.main }}>
                                        <Scale />
                                    </Avatar>
                                    <Typography variant="h6" fontWeight="bold">
                                        Weight Measurements
                                    </Typography>
                                </Stack>

                                <Stack spacing={3}>
                                    {/* Gross Weight (In) */}
                                    <Paper
                                        variant="outlined"
                                        sx={{
                                            p: 2,
                                            borderRadius: 2,
                                            bgcolor: isWeighing && mode === 'IN' ? 'action.hover' : 'background.paper'
                                        }}
                                    >
                                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                                            <Stack spacing={0.5}>
                                                <Typography variant="body2" color="primary">
                                                    Gross Weight
                                                </Typography>
                                                <Typography variant="h3" fontWeight={800}>
                                                    {inWeight ? `${Number(inWeight).toLocaleString()} kg` : '--'}
                                                </Typography>
                                            </Stack>
                                            <Tooltip title="Start Weighing">
                                                <span>
                                                    <IconButton
                                                        color="primary"
                                                        onClick={() => {
                                                            handleStartWeighing()
                                                        }}
                                                        disabled={isWeighing || mode === 'OUT'}
                                                    >
                                                        {isWeighing && mode === 'IN' ? <CircularProgress size={20} /> : <PlayArrow />}
                                                    </IconButton>
                                                </span>
                                            </Tooltip>
                                        </Stack>
                                        {isWeighing && mode === 'IN' && (
                                            <Alert severity="info" sx={{ mt: 1 }}>
                                                Weighing in progress... Please wait.
                                            </Alert>
                                        )}
                                    </Paper>

                                    {/* Tare Weight (Out) */}
                                    <Paper
                                        variant="outlined"
                                        sx={{
                                            p: 2,
                                            borderRadius: 2,
                                            bgcolor: isWeighing && mode === 'OUT' ? 'action.hover' : 'background.paper'
                                        }}
                                    >
                                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                                            <Stack spacing={0.5}>
                                                <Typography variant="body2" color="primary">
                                                    Tare Weight
                                                </Typography>
                                                <Typography variant="h3" fontWeight={800}>
                                                    {outWeight ? `${Number(outWeight).toLocaleString()} kg` : '--'}
                                                </Typography>
                                            </Stack>
                                            <Tooltip title="Start Weighing">
                                                <span>
                                                    <IconButton
                                                        color="primary"
                                                        onClick={() => {
                                                            handleStartWeighing()
                                                        }}
                                                        disabled={isWeighing || mode === 'IN'}
                                                    >
                                                        {isWeighing && mode === 'OUT' ? <CircularProgress size={20} /> : <PlayArrow />}
                                                    </IconButton>
                                                </span>
                                            </Tooltip>
                                        </Stack>
                                        {isWeighing && mode === 'OUT' && (
                                            <Alert severity="info" sx={{ mt: 1 }}>
                                                Weighing in progress... Please wait.
                                            </Alert>
                                        )}
                                    </Paper>

                                    {/* Net Weight Display */}
                                    {netWeight > 0 && (
                                        <Paper
                                            sx={{
                                                p: 3,
                                                borderRadius: 2,
                                                bgcolor: theme.palette.success.light,
                                                border: `2px solid ${theme.palette.success.main}`
                                            }}
                                        >
                                            <Stack direction="row" alignItems="center" justifyContent="space-between">
                                                <Stack direction="row" alignItems="center" spacing={2}>
                                                    <CheckCircle color="success" />
                                                    <Typography variant="h6" fontWeight="bold">
                                                        Net Weight
                                                    </Typography>
                                                </Stack>
                                                <Typography variant="h3" fontWeight={800}>
                                                    {`${netWeight.toLocaleString()} kg`}
                                                </Typography>
                                            </Stack>
                                        </Paper>
                                    )}
                                </Stack>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            </Box>
            {/* Action Footer */}
              <TrapFocus open disableAutoFocus disableEnforceFocus>
                           <Fade appear={false} in={true}>
                             <Paper
                               role="dialog"
                               aria-modal="false"
                               aria-label="Cookie banner"
                               square
                               variant="outlined"
                               tabIndex={-1}
                               sx={{
                                 position: 'fixed',
                                 bottom: 0,
                                  left: navDrawerOpened ? drawerWidth : `calc(${theme.spacing(7)} + 1px)`,
                                 right: 0,
                                 m: 0,
                                 p: 2,
                                 borderWidth: 0,
                                 borderTopWidth: 1,
                                 height: 60,
                               }}
                             >
                               <Stack
                                 direction={{ xs: 'column', sm: 'row' }}
                                 justifyContent="space-between"
                                 gap={2}
                               >
           
                                 <Stack
                                   gap={2}
                                   direction={{
                                     xs: 'row-reverse',
                                     sm: 'row',
                                   }}
                                   sx={{
                                     flexShrink: 0,
                                     alignSelf: { xs: 'flex-end', sm: 'center' },
                                   }}
                                 >
                                   <Button
                                     size="small" variant="contained"
                                     onClick={handleSave}
                                     sx={{ display: 'flex', alignItems: 'center', gap: .5 }}
                                   >
                                     <Typography variant='body2'>
                                       {
                                         weightBridgeMutation.isPending ? 'Saving' : 'Save'
                                       }
                                     </Typography>
                                     {
                                       weightBridgeMutation.isPending && (<CircularProgress size={'1rem'} color='inherit' />)
                                     }
                                   </Button>
                                   <Button
                                     sx={{
                                       color: 'black'
                                     }}
                                     variant="text" size="small"
                                     onClick={()=>navigate(-1)}
                                   >
                                     Cancel
                                   </Button>
                                 </Stack>
                                
                               </Stack>
                             </Paper>
                           </Fade>
                         </TrapFocus>
        </Box>
         <Drawer
        open={openNewSupplier}
        anchor="right"
        onClose={()=>setOpenNewSupplier(false)}
        PaperProps={{
          sx: {
            width: 500,
          }
        }}
      >
        <DrawerHeader />
        <ConsigneeForm
            closeForm={()=>setOpenNewSupplier(false)}
            type={7}
            mode='CREATE'
            displayMode='DRAWER'
        />
      </Drawer>
     </>
    )
}