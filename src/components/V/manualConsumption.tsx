import React, { useState } from 'react';
import {
  Typography,
  Box,
  Button,
  Autocomplete,
  TextField,
  Paper,
  Alert,
  Stack,
  IconButton,
  Divider,
  useTheme
} from '@mui/material';
import dayjs, { Dayjs } from 'dayjs';
import { DatePicker } from '@mui/x-date-pickers';
import { GridColDef } from '@mui/x-data-grid';
import { ArticleData, extractArticleData } from '../../Utils/generateArticleData';
import { StyledDataGrid } from '../common/styledDataGrid';
import { Close } from '@mui/icons-material';
import { BranchContext } from '../context/branchContext';
import match from 'autosuggest-highlight/match';
import parse from 'autosuggest-highlight/parse';

interface IManualConsumptionProps {
    onClose:()=>void
}
export default function ManualConsumption(props:IManualConsumptionProps) {
    const {onClose} = props
  // --- State Management with Types ---
  const theme = useTheme();
  const {activeBranch,userDetail}  = React.useContext(BranchContext)
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(dayjs());
  const [rows, setRows] = useState<ArticleData[]>([]);
  const [error, setError] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [csvData, setCsvData] = useState<string | null>(null);
  console.log(csvData)
  const [branch,setBranch] = useState<any>(null)
  const [branchInputValue,setBranchInputValue] = useState('');
  const [branchSelectionOff,setBranchSelectionOff] = React.useState(true)

  // --- Column Definitions for DataGrid with Type ---
  const columns: GridColDef[] = [
    { field: 'articleCode', headerName: 'Article Code', flex:1, },
    { field: 'articleName', headerName: 'Article Name', flex:1, },
    { field: 'quantity', headerName: 'Quantity', type: 'number', flex:1, },
  ];
  const convertToCSV = (data: any[]): string => {
    const header = ['Article Code', 'Article Name', 'Quantity'];
    const rows = data.map(row => [row.articleCode, row.articleName, row.quantity]);
    return [header, ...rows].map(r => r.join(',')).join('\n');
  };
  // --- File Validation and Processing Logic with Type-Safety ---
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
        setFileName(file?.name);
        setRows([]);
        setError('');
        const extractedData = await extractArticleData(file);
        if (!extractedData.length) {
            setError('The file is missing required headers or contains no valid data.');
            return;
          }
        setRows(extractedData)
        const csv = convertToCSV(extractedData);
        setCsvData(csv);
    }
  };
  React.useEffect(()=>{
    if(Array.isArray(userDetail?.organizationunitdefinition) && userDetail?.organizationunitdefinition?.length>0){
      setBranch(userDetail?.organizationunitdefinition?.find((b:any)=>b?.code === activeBranch))
      if(userDetail?.organizationunitdefinition?.length>1){
        setBranchSelectionOff(false)
      }
    }
  },[userDetail,activeBranch])
  // --- Render Method ---
  return (
      <Box  sx={{backgroundColor:'#ebedef',p:1,height:'100vh',display:'flex',flexDirection:'column',gap:1,}}>
        <Paper elevation={3} sx={{ p: 1,display:'flex',flexDirection:'column',gap:1, }}>
           <Stack
             direction={'row'}
             alignItems={'center'}
             justifyContent={'space-between'}
           >
            <Typography>
            Manual Raw Material Consumption
          </Typography>
            <IconButton onClick={onClose}>
                <Close color='error'/>
            </IconButton>
           </Stack>
           <Divider/>

          {/* --- Controls Section --- */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: 3, alignItems: 'center' }}>
          <Autocomplete
              disabled = {branchSelectionOff}
              value={branch}
              onChange={(event: any, newValue: any) => {
              setBranch(newValue);
            }}
          inputValue={branchInputValue}
          disableClearable
          onInputChange={(event, newInputValue) => {
              setBranchInputValue(newInputValue);
            }}
          options={userDetail?.organizationunitdefinition?userDetail?.organizationunitdefinition:[]}
          getOptionLabel={(option:any)=>option?.branchdesc}
          renderInput={(params) => (
            <TextField 
              {...params} 
              label="Branch" 
              />
          )}
          renderOption={(props, option, { inputValue })=>{
              const descriptionMatches = match(option.branchdesc, inputValue, { insideWords: true });
              const descriptionParts = parse(option.branchdesc, descriptionMatches);
              return (
                
                <Box component='li' sx={{display:"flex"}} {...props} >
                    <li style={{flexGrow:1}}>
                  <div>
                    {descriptionParts?.map((part:any, index:number) => (
                      <span
                        key={index}
                        style={{
                          fontWeight: part.highlight ? 700 : 400,
                          color: part.highlight ? theme.palette.primary.main : 'inherit',
                        }}
                      >
                        {part.text.toLowerCase()}
                      </span>
                    ))}
                  </div>
                </li>
                </Box>
                
              );
            }}
          />
            <DatePicker
              label="Select Date"
              value={selectedDate}
              onChange={(newValue: Dayjs | null) => setSelectedDate(newValue)}
            />

            <Button
              variant="contained"
              component="label"
              color="primary"
            >
              Import Excel File
              <input
                type="file"
                hidden
                accept=".xlsx, .csv"
                onChange={handleFileUpload}
              />
            </Button>
          </Box>

          {/* --- File Name and Error Display --- */}
          {fileName && (
            <Typography variant="body1">
              <strong>File:</strong> {fileName}
            </Typography>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {/* --- Data Grid Section --- */}
        
        </Paper>
        {rows.length > 0 && (
            <Box sx={{ height: 'calc(100vh - 200px)', width: '100%',backgroundColor:'white',p:1,}}>
               <Typography  gutterBottom sx={{ mb: 2, color: 'text.secondary' }}>
                Imported Data Preview
              </Typography>
              <StyledDataGrid
                rows={rows}
                columns={columns}
                getRowId={(row)=>row?.articleCode}
                disableRowSelectionOnClick
                density='compact'
              />
            </Box>
          )}
      </Box>
  );
}
