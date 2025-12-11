import { Box, Typography, Paper, Grid, Stack, Chip, CircularProgress, IconButton, Autocomplete, TextField } from '@mui/material';
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { useQuery } from '@tanstack/react-query';
import getDocumentComparision from '../../api/dashBoard/getDocumentComparision';
import { useState,useContext } from 'react';
import { BranchContext } from '../context/branchContext';
import { formatNumber } from '../../Utils/formatNumber';
interface VtoVProps {
  startDate:string,
  endDate:string,
}
export default function VtoVComparision(props:VtoVProps){
  const {startDate,endDate} = props
  const [branch, setBranch] = useState<any>(null)
  const { userDetail } = useContext(BranchContext)
  const [branchInputValue, setBranchInputValue] = useState<string>('');
  const {data:comparissionData,isFetching} = useQuery({
    queryKey:['get_comparissions',branch],
    queryFn:()=>getDocumentComparision({
      startDate,
      endDate,
      branch:branch ? branch?.code : '',
      voucherDef1:'118',
      voucherDef2:'131'
    })
  })
  return (
    <KpiCardContainer 
    title="Document Comparison"
    considerSmallScreen
    cardActionButton={
        <Stack
            direction={{xs:'row',sm:'row'}}
            alignItems={'center'}
            spacing={2}

        >
            <Stack
                direction={'row'}
                alignItems={'center'}
                spacing={.2}
            >
                {/* <label>Branch:{' '}</label> */}
                <Autocomplete
                    sx={{ width: {xs:'42vw',sm:220} }} // Adjusted width for better appearance
                    id="custom-input-demo"
                    options={userDetail?.organizationunitdefinition || []}
                    getOptionLabel={(option) => option?.branchdesc}
                    value={branch}
                    onChange={(event, newValue) => {
                        setBranch(newValue);
                    }}
                    inputValue={branchInputValue}
                    onInputChange={(event, newInputValue) => {
                        setBranchInputValue(newInputValue);
                    }}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            variant="outlined"
                            size="small"
                            label="Branch"
                            InputProps={{
                                ...params.InputProps,
                                sx: {
                                    fontFamily: 'Montserrat, sans-serif',
                                    fontSize: '0.9rem',
                                    fontWeight: 500,
                                    borderRadius: 1,
                                    // Decrease padding and set minHeight to reduce overall height
                                    '& .MuiInputBase-root': {
                                        padding: '4px 8px',
                                        minHeight: 'unset',
                                    },
                                    '& .MuiInputBase-input': {
                                        padding: 0, // Remove internal padding if any
                                        height: 'auto', // Allow height to adjust based on content and outer padding
                                    },
                                },
                            }}
                            InputLabelProps={{
                                sx: {
                                    fontFamily: 'Roboto, sans-serif',
                                    fontSize: '0.9rem',
                                    color: 'text.secondary'
                                }
                            }}
                        />
                    )}
                />
            </Stack>
            <Stack
                direction={'row'}
                alignItems={'center'}
                spacing={.2}
            >
                {/* <label>Documents:{' '}</label> */}
                <Autocomplete
                    sx={{ width: {xs:'42vw',sm:220} }}  // Adjusted width for better appearance
                    id="custom-input-demo"
                    options={userDetail?.organizationunitdefinition || []}
                    getOptionLabel={(option) => option?.branchdesc}
                    value={branch}
                    onChange={(event, newValue) => {
                        setBranch(newValue);
                    }}
                    inputValue={branchInputValue}
                    onInputChange={(event, newInputValue) => {
                        setBranchInputValue(newInputValue);
                    }}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            label="Documents"
                            variant="outlined"
                            size="small"
                            InputProps={{
                                ...params.InputProps,
                                sx: {
                                    fontFamily: 'Montserrat, sans-serif',
                                    fontSize: '0.9rem',
                                    fontWeight: 500,
                                    borderRadius: 1,
                                    // Decrease padding and set minHeight to reduce overall height
                                    '& .MuiInputBase-root': {
                                        padding: '4px 8px',
                                        minHeight: 'unset',
                                    },
                                    '& .MuiInputBase-input': {
                                        padding: 0, // Remove internal padding if any
                                        height: 'auto', // Allow height to adjust based on content and outer padding
                                    },
                                },
                            }}
                            InputLabelProps={{
                                sx: {
                                    fontFamily: 'Roboto, sans-serif',
                                    fontSize: '0.9rem',
                                    color: 'text.secondary'
                                }
                            }}
                        />
                    )}
                />
            </Stack>
        </Stack>
    }
    >
      <Stack spacing={1} sx={{p:1,}}>
      {
        isFetching ? (
          <Box alignSelf={'center'}>
            <CircularProgress/>
          </Box>
        ):
        (
          <Grid container spacing={1} alignItems={'center'}>
          {/* Referring Document Card */}
          <Grid item xs={12} md={4}>
            <Paper variant='outlined' sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
                <Typography>{comparissionData?.result?.voucherDef1?.description||'-'}</Typography>
                <Chip label="Referring" color="primary" size="small" />
              </Stack>
              <Stack spacing={1}>
                <Typography variant="body1"><strong>Quantity:</strong> {formatNumber(comparissionData?.result?.voucherDef1?.quantity)}</Typography>
                <Typography variant="body1"><strong>Amount:</strong> {formatNumber(comparissionData?.result?.voucherDef1?.value)}</Typography>
              </Stack>
            </Paper>
          </Grid>
  
          {/* Referenced Document Card */}
          <Grid item xs={12} md={4}>
            <Paper variant='outlined' sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
                <Typography >{comparissionData?.result?.voucherDef2?.description||'-'}</Typography>
                <Chip label="Referenced" color="secondary" size="small" />
              </Stack>
              <Stack spacing={1}>
                <Typography variant="body1"><strong>Quantity:</strong> {formatNumber(comparissionData?.result?.voucherDef2?.quantity)}</Typography>
                <Typography variant="body1"><strong>Amount:</strong> {formatNumber(comparissionData?.result?.voucherDef2?.value)}</Typography>
              </Stack>
            </Paper>
          </Grid>
  
          {/* Difference Card */}
          <Grid item xs={12} md={4}>
            <Paper variant='outlined' sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography  gutterBottom>Difference</Typography>
              <Stack direction="column" alignItems="center" spacing={1}>
                <Typography variant="body1">
                  <strong>Qty:</strong> {formatNumber(comparissionData?.result?.comparison?.quantityDifference)} {' '}
                  {comparissionData?.result?.comparison?.quantityDifference > 0 ? <ArrowUpwardIcon color="success" fontSize="small" /> : comparissionData?.result?.comparison?.quantityDifference < 0 ? <ArrowDownwardIcon color="error" fontSize="small" /> : null}
                </Typography>
                <Typography variant="body1">
                  <strong>Amt:</strong> {formatNumber(comparissionData?.result?.comparison?.valueDifference)} {' '}
                  {comparissionData?.result?.comparison?.valueDifference > 0 ? <ArrowUpwardIcon color="success" fontSize="small" /> : comparissionData?.result?.comparison?.valueDifference < 0 ? <ArrowDownwardIcon color="error" fontSize="small" /> : null}
                </Typography>
              </Stack>
            </Paper>
          </Grid>
        </Grid>
        )
      }
      </Stack>
    </KpiCardContainer>
  );
}
