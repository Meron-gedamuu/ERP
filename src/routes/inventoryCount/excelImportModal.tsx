import { useState, useEffect } from 'react';
import {
  Modal,
  Box,
  Typography,
  Button,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  CircularProgress,
  Stack
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import * as XLSX from 'xlsx';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import uploadInvCountFromExcel from '../../api/count/uploadInvCountFromExcel';
import { Dayjs } from 'dayjs';
import { GridColDef } from '@mui/x-data-grid';
import { StyledDataGrid } from '../../components/common/styledDataGrid';

interface ExcelImportModalProps {
  open: boolean;
  onClose: () => void;
  file: File | null;
  store: any;
  date: Dayjs | null;
  countType: any;
  onSuccess: () => void;
}

interface PreviewDataState {
  headers: string[];
  rows: any[];
  isValid: boolean;
}

export default function ExcelImportModal({
  open,
  onClose,
  file,
  store,
  date,
  countType,
  onSuccess
}: ExcelImportModalProps) {
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  const [previewData, setPreviewData] = useState<PreviewDataState>({
    headers: [],
    rows: [],
    isValid: true
  });

  // Parse workbook when modal opens or file changes
  useEffect(() => {
    if (open && file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const wb = XLSX.read(data, { type: 'binary', cellDates: true });
          setWorkbook(wb);
          setSheetNames(wb.SheetNames);
          if (wb.SheetNames.length > 0) {
            setSelectedSheet(wb.SheetNames[0]);
          }
        } catch (err: any) {
          toast.error("Failed to read Excel file: " + err.message);
        }
      };
      reader.readAsBinaryString(file);
    } else {
      setWorkbook(null);
      setSheetNames([]);
      setSelectedSheet('');
      setPreviewData({ headers: [], rows: [], isValid: true });
    }
  }, [open, file]);

  // Reset preview data instantly on sheet change to clear out previous sheet's structure
  useEffect(() => {
    setPreviewData({ headers: [], rows: [], isValid: true });
  }, [selectedSheet]);

  // Parse selected sheet when sheet or workbook changes
  useEffect(() => {
    if (workbook && selectedSheet) {
      const worksheet = workbook.Sheets[selectedSheet];
      if (worksheet) {
        // Extract headers from the first row of range
        const range = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
        const sheetHeaders: string[] = [];
        const R = range.s.r;
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const cell = worksheet[XLSX.utils.encode_cell({ r: R, c: C })];
          const val = cell && cell.v !== undefined ? String(cell.v).trim() : '';
          sheetHeaders.push(val);
        }

        // Validation: must have required columns: 'Item', 'quantity', and 'serial'. 'cost' is optional.
        const required = ['Item', 'quantity', 'serial'];
        const hasRequired = required.every(col => sheetHeaders.includes(col));
        const hasCost = sheetHeaders.includes('cost');
        const valid = hasRequired && (
          (sheetHeaders.length === 3 && !hasCost) ||
          (sheetHeaders.length === 4 && hasCost)
        );

        // Convert worksheet rows to JSON
        const jsonData = XLSX.utils.sheet_to_json<any>(worksheet, { raw: false });

        // Update state atomically to prevent mismatched columns/rows rendering
        setPreviewData({
          headers: sheetHeaders,
          rows: jsonData,
          isValid: valid
        });
      }
    }
  }, [workbook, selectedSheet]);

  const uploadMutation = useMutation({
    mutationFn: uploadInvCountFromExcel,
    onSuccess: (response: any) => {
      toast.success(response?.data?.message || 'Inventory count uploaded successfully');
      onSuccess();
      onClose();
    },
    onError: (err: any) => {
      toast.error(err.message || 'Failed to upload inventory count');
    }
  });

  const handleUpload = () => {
    if (!file || !workbook || !selectedSheet) return;
    if (!store) {
      toast.error("Please select a store first.");
      return;
    }
    if (!date) {
      toast.error("Please select a date first.");
      return;
    }
    if (!countType) {
      toast.error("Please select an inventory count type first.");
      return;
    }

    try {
      // Re-create a single-sheet Excel workbook from the selected sheet so the backend reads it correctly
      const worksheet = workbook.Sheets[selectedSheet];
      const newWorkbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(newWorkbook, worksheet, selectedSheet);
      const wbout = XLSX.write(newWorkbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([wbout], { type: file.type || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const finalFile = new File([blob], file.name, { type: file.type || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

      uploadMutation.mutate({
        file: finalFile,
        store: store.code,
        date: date,
        countType: countType.code,
        sheet: selectedSheet,
      });
    } catch (err: any) {
      toast.error("Failed to prepare file upload: " + err.message);
    }
  };

  const gridColumns: GridColDef[] = previewData.headers.length > 0
    ? previewData.headers.map((h) => ({
      field: h,
      headerName: h || 'Unnamed Column',
      flex: 1,
      minWidth: 100
    }))
    : [
      { field: 'Item', headerName: 'Item', flex: 1 },
      { field: 'quantity', headerName: 'quantity', flex: 1 },
      { field: 'serial', headerName: 'serial', flex: 1 },
      { field: 'cost', headerName: 'cost', flex: 1 }
    ];

  const rowsWithIds = previewData.rows.map((row, idx) => ({
    id: idx,
    ...row
  }));

  return (
    <Modal open={open} onClose={onClose}>
      <Box sx={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: { xs: '95%', sm: 750 },
        height: '90vh',
        bgcolor: 'background.paper',
        borderRadius: 2,
        boxShadow: 24,
        p: 3,
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        outline: 'none'
      }}>
        {/* Header */}
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h6" fontWeight="bold">
            Excel Import Preview
          </Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Stack>

        {/* File information */}
        {file && (
          <Typography variant="body2" color="text.secondary">
            <strong>File:</strong> {file.name}
          </Typography>
        )}

        {/* Sheet dropdown selection if multiple sheets exist */}
        {sheetNames.length > 1 && (
          <FormControl fullWidth size="small">
            <InputLabel id="sheet-select-label">Select Sheet</InputLabel>
            <Select
              labelId="sheet-select-label"
              value={selectedSheet}
              label="Select Sheet"
              onChange={(e) => setSelectedSheet(e.target.value)}
            >
              {sheetNames.map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}

        {/* Preview Table */}
        <Box sx={{ flex: 1, height: 'calc(90vh - 300px)', width: '100%' }}>
          <StyledDataGrid
            key={selectedSheet + '_' + previewData.headers.join('_')}
            rows={rowsWithIds}
            columns={gridColumns}
            getRowId={(row) => row.id}
            density="compact"
            disableRowSelectionOnClick
          />
        </Box>

        {/* Validation Error Message */}
        {!previewData.isValid && (
          <Alert severity="error">
            Invalid Excel format. The sheet must have either 3 columns (<strong>'Item'</strong>, <strong>'quantity'</strong>, and <strong>'serial'</strong>) or 4 columns (including optional <strong>'cost'</strong>) (case-sensitive).
            {previewData.headers.length > 0 && (
              <Box sx={{ mt: 0.5 }}>
                Found columns: {previewData.headers.map(h => h ? `'${h}'` : "''").join(', ')}
              </Box>
            )}
          </Alert>
        )}

        {/* Warning if fields are missing */}
        {previewData.isValid && (!store || !date || !countType) && (
          <Alert severity="warning">
            Please make sure a <strong>Store</strong>, <strong>Date</strong>, and <strong>Inventory Count Type</strong> are selected on the parent page before uploading.
          </Alert>
        )}

        {/* Actions */}
        <Stack direction="row" justifyContent="flex-end" spacing={2} sx={{ mt: 1 }}>
          <Button variant="outlined" onClick={onClose} disabled={uploadMutation.isPending}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleUpload}
            disabled={!previewData.isValid || !store || !date || !countType || uploadMutation.isPending}
            startIcon={uploadMutation.isPending ? <CircularProgress size={20} color="inherit" /> : null}
          >
            {uploadMutation.isPending ? 'Saving...' : 'Save Count'}
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
}
