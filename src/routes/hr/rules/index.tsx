import React, { useState, FC } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Snackbar,
  Alert,
  Grid,
  TextField,
  Stack,
  InputAdornment,
  AlertColor,
  IconButton,
} from '@mui/material';
import { 
    Save, 
    AccessTime,
    Rule,
    Close
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

// --- Type Definitions for Type Safety ---
interface TimeRules {
  absent: string;
  earlyIn: string;
  earlyOut: string;
  lateIn: string;
  lateOut: string;
  minTimeBetweenLogs: string;
}

type RuleKey = keyof TimeRules;

interface SnackbarState {
  open: boolean;
  message: string;
  severity: AlertColor;
}

const initialRules: TimeRules = {
    absent: '00:15:00',
    earlyIn: '00:10:00',
    earlyOut: '00:10:00',
    lateIn: '00:05:00',
    lateOut: '00:05:00',
    minTimeBetweenLogs: '00:01:00',
};


// --- Main App Component ---
const HrRules: FC = () => {
  const [rules, setRules] = useState<TimeRules>(initialRules);
  const [snackbar, setSnackbar] = useState<SnackbarState>({ open: false, message: '', severity: 'success' });
  const navigate = useNavigate();
  const handleRuleChange = (ruleName: RuleKey, value: string) => {
    // Basic format validation can be added here if needed
    setRules(prev => ({
        ...prev,
        [ruleName]: value,
    }));
  };

  const handleSave = () => {
    // Here you would typically make an API call to save the rules
    console.log("Saving rules:", rules);
    setSnackbar({ open: true, message: 'HRMS rules saved successfully!', severity: 'success' });
  };

  const handleCloseSnackbar = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar(prev => ({ ...prev, open: false }));
  };
  
  const ruleLabels: Record<RuleKey, string> = {
      absent: 'Absent Threshold',
      earlyIn: 'Early In Grace Period',
      earlyOut: 'Early Out Grace Period',
      lateIn: 'Late In Grace Period',
      lateOut: 'Late Out Grace Period',
      minTimeBetweenLogs: 'Min Time Between Logs'
  }

  return (
      <Stack
       sx={{
        p:1,
       }}
       spacing={1}
      >
      <Paper sx={{p:1,}}>
    <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
        <Stack direction="row" spacing={1.5} alignItems="center">
        <Rule color="primary"/>
        <Typography >Attendance Rules</Typography>
        </Stack>
        <IconButton
          onClick={()=>navigate(-1)}
          size='small'
        >
            <Close color='error'/>
        </IconButton>
    </Stack>
      </Paper>
        <Paper sx={{ p: { xs: 2, md: 4 } }}>
                <Grid container spacing={3}>
                    {(Object.keys(rules) as RuleKey[]).map((key) => (
                        <Grid item xs={12} sm={6} key={key}>
                            <TextField
                                fullWidth
                                id={key}
                                label={ruleLabels[key]}
                                value={rules[key]}
                                onChange={(e) => handleRuleChange(key, e.target.value)}
                                helperText="Format: HH:mm:ss"
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <AccessTime />
                                        </InputAdornment>
                                    )
                                }}
                            />
                        </Grid>
                    ))}
                </Grid>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 2 }}>
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={handleSave}
                        // size="large"
                        startIcon={<Save />}
                    >
                        Save Rules
                    </Button>
                </Box>
            
        </Paper>
        
         <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
            <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%', borderRadius: 2 }} elevation={6} variant="filled">
                {snackbar.message}
            </Alert>
        </Snackbar>
      </Stack>
  );
};

export default HrRules;
