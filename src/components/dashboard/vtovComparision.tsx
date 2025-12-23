import { Box, Typography, Paper, Grid, Stack, Chip, CircularProgress, IconButton, Autocomplete, TextField } from '@mui/material';
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { useQuery } from '@tanstack/react-query';
import getDocumentComparision from '../../api/dashBoard/getDocumentComparision';
import { useState, useContext } from 'react';
import { BranchContext } from '../context/branchContext';
import { formatNumber } from '../../Utils/formatNumber';
import getDocumentsReferenceRelations from '../../api/document/getDocumentsReferenceRelations';
import { useNavigate } from 'react-router-dom';
import { Launch } from '@mui/icons-material';
interface VtoVProps {
  startDate: string,
  endDate: string,
}
export default function VtoVComparision(props: VtoVProps) {
  const { startDate, endDate } = props
  const navigate = useNavigate();
  const [branch, setBranch] = useState<any>(null)
  const { userDetail } = useContext(BranchContext)
  const [branchInputValue, setBranchInputValue] = useState<string>('');
  const [openDocumentReferenceRelations, setOpenDocumentReferenceRelations] = useState(false)
  const { data: documentsReferenceRelations, isFetching: documentsReferenceRelationsFetching } = useQuery({
    queryKey: ['get_documents_reference_relations'],
    queryFn: () => getDocumentsReferenceRelations(),
    enabled: openDocumentReferenceRelations
  })
  const [selectedRelationDocuments, setSelectedRelationDocuments] = useState<any>(null)
  const [selectedRelationDocumentsInputValue, setSelectedRelationDocumentsInputValue] = useState('')
  const { data: comparissionData, isFetching } = useQuery({
    queryKey: ['get_comparissions', branch, selectedRelationDocuments],
    queryFn: () => getDocumentComparision({
      startDate,
      endDate,
      branch: branch ? branch?.code : '',
      voucherDef1: selectedRelationDocuments?.referenceObject || '131',
      voucherDef2: selectedRelationDocuments?.referringObject || '118'
    })
  })
  return (
    <KpiCardContainer
      title="Document Comparison"
      considerSmallScreen
      cardActionButton={
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={'center'}
          spacing={1}
        >

          <Autocomplete
            sx={{ width: { xs: 250, sm: 320 } }} // Adjusted width for better appearance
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

          <Autocomplete
            sx={{ width: { xs: 250, sm: 320 } }}  // Adjusted width for better appearance
            id="ref-documents-filter-dashboard"
            options={documentsReferenceRelations || []}
            getOptionLabel={(option) => `${option?.referenceObjectName} => ${option?.referringObjectName}`}
            value={selectedRelationDocuments}
            onChange={(event, newValue) => {
              setSelectedRelationDocuments(newValue);
            }}
            inputValue={selectedRelationDocumentsInputValue}
            onInputChange={(event, newInputValue) => {
              setSelectedRelationDocumentsInputValue(newInputValue);
            }}
            loading={documentsReferenceRelationsFetching}
            onOpen={() => setOpenDocumentReferenceRelations(true)}
            onClose={() => setOpenDocumentReferenceRelations(false)}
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
                    fontWeight: 300,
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
          <IconButton
            onClick={() => navigate(`reports/reference?startDate=${startDate}&endDate=${endDate}&branch=${branch?.code || ''}&d1=${selectedRelationDocuments?.referenceObject || '131'}&d2=${selectedRelationDocuments?.referringObject || '118'}`)}
          >
            <Launch />
          </IconButton>
        </Stack>
      }
    >
      <Stack spacing={1} sx={{ p: 1, }}>
        {
          isFetching ? (
            <Box alignSelf={'center'}>
              <CircularProgress />
            </Box>
          ) :
            (
              <Grid container spacing={1} alignItems={'center'}>
                <Grid item xs={12} md={4}>
                  <Paper variant='outlined' sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
                      <Typography>{comparissionData?.result?.voucherDef1?.description || '-'}</Typography>
                      <Chip label="Referenced" color="primary" size="small" />
                    </Stack>
                    <Stack spacing={1}>
                      <Typography variant="body1"><strong>Quantity:</strong> {formatNumber(comparissionData?.result?.voucherDef1?.quantity)}</Typography>
                      <Typography variant="body1"><strong>Amount:</strong> {formatNumber(comparissionData?.result?.voucherDef1?.value)}</Typography>
                    </Stack>
                  </Paper>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Paper variant='outlined' sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
                      <Typography >{comparissionData?.result?.voucherDef2?.description || '-'}</Typography>
                      <Chip label="Referring" color="secondary" size="small" />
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
                    <Typography gutterBottom>Difference</Typography>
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
