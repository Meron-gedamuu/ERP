import {
    Paper,
    Typography,
    Stack,
    Box,
    Button,
    Divider,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Modal,
    Grid,
    TextField,
    Autocomplete,
    useTheme
} from "@mui/material";
import React, { useContext, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DatePicker } from "@mui/x-date-pickers";
import { Print, FilterList, ExpandMore, ChevronRight } from "@mui/icons-material";
import Select, { SelectChangeEvent } from '@mui/material/Select';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import useDate from "../../../Utils/useDate";
import dateCriteria from "../../../Utils/dateCriteria";
import { useReactToPrint } from 'react-to-print';
import { BranchContext } from "../../../components/context/branchContext";
import styled from '@emotion/styled';
import getAttendanceAnalysisSummary from "../../../api/hr/attendance/getAttendanceAnalysisSummary";
import formatDuration from "../../../Utils/formatDuration";
import { FadingBalls } from "react-cssfx-loading";
import getUsersForDb from "../../../api/User/getUsersForDB";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import getOrganizationDef from "../../../api/User/getOrganizationDef";
const HeaderWrapper = styled.footer`
    display: block;
    background: white;
    padding:8px;
    border-radius: 4px;
  @media print {
   display:none;
  }
`;
const TitleWrapper = styled.footer`
  display:none;
  @media print {
   display:flex;
   flex-direction:column;
   gap:4px;
   align-self: center;
  }
`;
const FooterWrapper = styled.footer`
  display:none;
  @media print {
   display:flex;
   flex-direction:row;
   margin-top:8px;
   align-items: center;
   padding:8px;
   justify-content: space-between;
   border:1px solid #ccc;
  background-color:#FAFAFA;
  }
`;
const footerComponents = [
    'Checked by',
    'Approved by',
    'Authorized by'
]
type EmployeeAttendance = {
    code: string;
    fullName: string;
    totalWorkingDays: number;
    totalSessions: number;
    totalAbsentSessions: number;
    totalAbsentDays: number;
    totalLateMinutes: number;
    totalEarlyOutminutes: number;
    totalExpectedWorkHour: number;
    totalActualWorkedHour: number;
    totalOvertimeInMinutes: number;
    totalLeaveDays: number;
};

type DepartmentData = {
    department: string;
    employeeAttendanceDetail: EmployeeAttendance[];
};



function formatHours(hours: number): string {
    if (hours === 0) {
        return '-';
    }
    const hrs = Math.floor(hours);
    const mins = Math.round((hours - hrs) * 60);
    if (hrs > 0 && mins > 0) {
        return `${hrs}h ${mins}m`;
    } else if (hrs > 0) {
        return `${hrs}h`;
    } else {
        return `${mins}m`;
    }
}

// Mock data for testing

export default function AttendanceAnalysisSummary() {
    const [openFilter, setOpenFilter] = useState(false);
    const [dateCriterion, setDateCriterion] = useState<string>('monthly');
    const [expandedDepartments, setExpandedDepartments] = useState<Set<string>>(new Set());
    const theme = useTheme();
    const { companyDetail, activeBranch } = useContext(BranchContext)
    const printRef = React.useRef<HTMLDivElement>(null);
    const {
        fromDate,
        toDate,
        handleFromDate,
        handleToDate
    } = useDate(dateCriterion);

    const handleReactPrint = useReactToPrint({
        content: () => printRef.current,
        pageStyle: `
            @page { size: landscape; margin: 10mm;}
            @media print {
                body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
        `,
        documentTitle: `${companyDetail?.name} Attendance Analysis Summary ${fromDate?.format('YYYY-MM-DD')} - ${toDate?.format('YYYY-MM-DD')}`
    });

    const handleDateCriterionChange = (e: SelectChangeEvent) => {
        setDateCriterion(e.target.value);
    };
    const [person, setPerson] = useState<any>(null);
    const [personInputValue, setPersonInputvalue] = useState('')
    const [openPreson, setOpenPerson] = useState(false)
    const { data: employees, isLoading: employeesLoading, } = useQuery({
        queryFn: () => getUsersForDb(activeBranch),
        queryKey: ['userForDb'],
        enabled: openPreson
    })
    const [openDepts, setOpenDepts] = React.useState(false)
    const { data: departments, isLoading: deptsLoading } = useQuery({
        queryKey: ['get_departemens'],
        queryFn: () => getOrganizationDef('LKUP000000492'),
        enabled: openDepts
    })
    const [department, setDepartment] = React.useState<any>(null)
    const [departmentInputValue, setDepartmentInputValue] = React.useState('')
    // Using mock data instead of API call
    const { data: summaryData, isFetching, refetch } = useQuery({
        queryKey: ['attendance_analysis_summary', fromDate, toDate],
        queryFn: () => getAttendanceAnalysisSummary({
            startDate: fromDate!.format('YYYY-MM-DD'),
            endDate: toDate!.format('YYYY-MM-DD'),
            employee: person?.personcode,
            department: department?.code
        }),
        enabled: false
    });

    const handlePrint = () => {
        // Expand all departments for printing
        if (summaryData && Object.values(summaryData)?.length > 0) {
            const allDepts = new Set(Object.values(summaryData)?.map((dept: any) => dept.department));
            setExpandedDepartments(allDepts);
            setTimeout(() => {
                handleReactPrint && handleReactPrint();
            }, 100);
        }
        // Small delay to ensure state updates before printing
    };

    const toggleDepartment = (deptName: string) => {
        setExpandedDepartments(prev => {
            const newSet = new Set(prev);
            if (newSet.has(deptName)) {
                newSet.delete(deptName);
            } else {
                newSet.add(deptName);
            }
            return newSet;
        });
    };

    // Table header cell styling - trying different fonts
    const headerCellStyle = {
        fontWeight: 600,
        fontSize: '0.7rem',
        backgroundColor: 'grey.200',
        // Try Inter for a more modern look
        fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        letterSpacing: '0.4px',
        textTransform: 'uppercase',
        py: 1.2
    };
    useEffect(() => {
        if (summaryData) {
            const allDepts = new Set(Object.values(summaryData)?.map((dept: any) => dept.department));
            setExpandedDepartments(allDepts);
        }
    }, [summaryData])
    return (
        <>
            <Stack sx={{ p: 1 }} spacing={1}>
                <HeaderWrapper>
                    <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                        <Typography>Attendance Analysis Summary</Typography>
                        <Stack direction={'row'} spacing={1}>
                            <Button
                                onClick={() => setOpenFilter(true)}
                                size="small"
                                startIcon={<FilterList />}
                            >
                                Filter
                            </Button>
                            <Button
                                onClick={handlePrint}
                                size="small"
                                startIcon={<Print />}
                                variant="contained"
                                disabled={(summaryData && Object.values(summaryData)?.length === 0) || isFetching}
                            >
                                Print
                            </Button>
                        </Stack>
                    </Stack>
                </HeaderWrapper>
                <Paper sx={{ p: 1, height: 'calc(100vh - 138px)', overflow: 'auto' }}>
                    {
                        isFetching ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                                <FadingBalls color='black' />
                            </Box>
                        ) :
                            (
                                <>
                                    {
                                        !summaryData ? (
                                            <div
                                                style={{
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    minHeight: "60vh",
                                                    textAlign: "center",
                                                    color: "#555",
                                                    background: "#fafafa",
                                                    borderRadius: "16px",
                                                    padding: "2rem",
                                                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                                                }}
                                            >


                                                <p style={{ maxWidth: "400px", lineHeight: 1.6 }}>
                                                    To get started, please choose a <strong>start date</strong> and an{" "}
                                                    <strong>end date</strong> to view your data.
                                                </p>
                                            </div>
                                        ) : (
                                            <>
                                                {
                                                    summaryData && Object.values(summaryData)?.length === 0 ?
                                                        (
                                                            <div
                                                                style={{
                                                                    display: "flex",
                                                                    flexDirection: "column",
                                                                    alignItems: "center",
                                                                    justifyContent: "center",
                                                                    minHeight: "60vh",
                                                                    textAlign: "center",
                                                                    color: "#555",
                                                                    background: "#fafafa",
                                                                    borderRadius: "16px",
                                                                    padding: "2rem",
                                                                    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                                                                }}
                                                            >


                                                                <p style={{ maxWidth: "400px", lineHeight: 1.6 }}>
                                                                    No data available for the selected period
                                                                </p>
                                                            </div>
                                                        ) :
                                                        (
                                                            <Stack
                                                                spacing={1}
                                                                sx={{
                                                                    p: 1
                                                                }}
                                                                ref={printRef}
                                                            >
                                                                <TitleWrapper>
                                                                    <Typography
                                                                        textAlign={'center'}
                                                                        fontWeight={'bold'}
                                                                        textTransform={'uppercase'}
                                                                    >
                                                                        {
                                                                            companyDetail?.name
                                                                        }
                                                                    </Typography>
                                                                    <Typography
                                                                        textAlign={'center'}
                                                                    >
                                                                        {
                                                                            `Employees Attendance Analysis Summary`
                                                                        }
                                                                    </Typography>
                                                                    <Typography
                                                                        textAlign={'center'}
                                                                    >
                                                                        {
                                                                            `
                            ${fromDate?.format('YYYY-MM-DD')} - ${toDate?.format('YYYY-MM-DD')}
                            `
                                                                        }
                                                                    </Typography>
                                                                </TitleWrapper>
                                                                <TableContainer>
                                                                    <Table stickyHeader size="small">
                                                                        <TableHead>
                                                                            <TableRow>
                                                                                <TableCell sx={headerCellStyle}>Code</TableCell>
                                                                                <TableCell sx={headerCellStyle}>Full Name</TableCell>
                                                                                <TableCell align="center" sx={headerCellStyle}>Working Days</TableCell>
                                                                                <TableCell align="center" sx={headerCellStyle}>Sessions</TableCell>
                                                                                <TableCell align="center" sx={headerCellStyle}>Absent Days</TableCell>
                                                                                {/* <TableCell align="center" sx={headerCellStyle}>Leave Days</TableCell> */}
                                                                                <TableCell align="center" sx={headerCellStyle}>Late Time</TableCell>
                                                                                <TableCell align="center" sx={headerCellStyle}>Late Time From Grace</TableCell>
                                                                                <TableCell align="center" sx={headerCellStyle}>Late Days</TableCell>
                                                                                <TableCell align="center" sx={headerCellStyle}>Early Out</TableCell>
                                                                                {/* <TableCell align="center" sx={headerCellStyle}>Overtime</TableCell> */}
                                                                                <TableCell align="center" sx={headerCellStyle}>Expected Hours</TableCell>
                                                                                <TableCell align="center" sx={headerCellStyle}>Actual Hours</TableCell>
                                                                                <TableCell align="center" sx={headerCellStyle}>Attendance %</TableCell>
                                                                            </TableRow>
                                                                        </TableHead>
                                                                        <TableBody>
                                                                            {Object.values(summaryData).map((dept: any) => {
                                                                                const isExpanded = expandedDepartments.has(dept.department);
                                                                                return (
                                                                                    <React.Fragment key={dept.department}>
                                                                                        <TableRow>
                                                                                            <TableCell
                                                                                                colSpan={13}
                                                                                                sx={{
                                                                                                    backgroundColor: 'primary.light',
                                                                                                    color: 'primary.contrastText',
                                                                                                    fontWeight: 'bold',
                                                                                                    fontSize: '0.875rem',
                                                                                                    py: 0.75,
                                                                                                    cursor: 'pointer',
                                                                                                    userSelect: 'none'
                                                                                                }}
                                                                                                onClick={() => toggleDepartment(dept.department)}
                                                                                            >
                                                                                                <Stack direction={'row'} alignItems={'center'} spacing={0.5}>
                                                                                                    {isExpanded ? (
                                                                                                        <ExpandMore fontSize="small" />
                                                                                                    ) : (
                                                                                                        <ChevronRight fontSize="small" />
                                                                                                    )}
                                                                                                    <Typography component="span" variant="body2" sx={{ fontWeight: 'bold' }}>
                                                                                                        {dept.department || 'Unspecified Department'}
                                                                                                    </Typography>
                                                                                                </Stack>
                                                                                            </TableCell>
                                                                                        </TableRow>
                                                                                        {isExpanded && dept?.employeeAttendanceDetail?.map((emp: any, idx: number) => (
                                                                                            <TableRow key={emp.code || idx}>
                                                                                                <TableCell sx={{ pl: 3, fontSize: '0.8rem' }}>{emp.code}</TableCell>
                                                                                                <TableCell sx={{ fontSize: '0.75rem' }}>{emp.fullName}</TableCell>
                                                                                                <TableCell align="center" sx={{ fontSize: '0.8rem' }}>{emp.totalWorkingDays}</TableCell>
                                                                                                <TableCell align="center" sx={{ fontSize: '0.8rem' }}>{emp.totalSessions}</TableCell>
                                                                                                <TableCell align="center" sx={{ fontSize: '0.8rem' }}>{emp.totalAbsentDays}</TableCell>
                                                                                                {/* <TableCell align="center" sx={{ fontSize: '0.8rem' }}>{emp.totalLeaveDays}</TableCell> */}
                                                                                                <TableCell align="center" sx={{ fontSize: '0.8rem' }}>{emp.totalLateTime}</TableCell>
                                                                                                <TableCell align="center" sx={{ fontSize: '0.8rem' }}>{emp.totalLateTimeFromGrace}</TableCell>
                                                                                                <TableCell align="center" sx={{ fontSize: '0.8rem' }}>{emp.totalLateDays}</TableCell>
                                                                                                <TableCell align="center" sx={{ fontSize: '0.8rem' }}>{emp.totalEarlyOutTime}</TableCell>
                                                                                                {/* <TableCell align="center" sx={{ fontSize: '0.8rem' }}>{formatDuration(emp.totalOvertimeHours)}</TableCell> */}
                                                                                                <TableCell align="center" sx={{ fontSize: '0.8rem' }}>{emp.totalExpectedHours}</TableCell>
                                                                                                <TableCell align="center" sx={{ fontSize: '0.8rem' }}>{emp.totalWorkedHours}</TableCell>
                                                                                                <TableCell align="center" sx={{ fontSize: '0.8rem' }}>{`${emp.attendancePercentage}%`}</TableCell>

                                                                                            </TableRow>
                                                                                        ))}
                                                                                        <TableRow>
                                                                                            <TableCell
                                                                                                colSpan={13}
                                                                                                sx={{
                                                                                                    pt: 1,
                                                                                                    pb: 1,
                                                                                                    border: 'none'
                                                                                                }}
                                                                                            />
                                                                                        </TableRow>
                                                                                    </React.Fragment>
                                                                                );
                                                                            })}
                                                                        </TableBody>
                                                                    </Table>
                                                                </TableContainer>
                                                                <FooterWrapper

                                                                >
                                                                    {footerComponents.map((footerComponent, index) => (
                                                                        <Stack
                                                                            key={index}
                                                                            spacing={.5}
                                                                        >
                                                                            <Grid
                                                                                container
                                                                                spacing={1}
                                                                                alignItems={'center'}
                                                                                direction={'row'}
                                                                            >
                                                                                <Grid
                                                                                    item
                                                                                >
                                                                                    <Typography variant="body2">
                                                                                        {footerComponent}
                                                                                    </Typography>
                                                                                </Grid>
                                                                                <Grid item>
                                                                                    <Typography variant="body2">
                                                                                        ____________________
                                                                                    </Typography>
                                                                                </Grid>
                                                                            </Grid>
                                                                            <Grid
                                                                                container
                                                                                spacing={1}
                                                                                alignItems={'center'}
                                                                                direction={'row'}
                                                                            >
                                                                                <Grid item>
                                                                                    <Typography variant="body2">
                                                                                        {'Date'}
                                                                                    </Typography>
                                                                                </Grid>
                                                                                <Grid item>
                                                                                    <Typography variant="body2">
                                                                                        ____________________
                                                                                    </Typography>
                                                                                </Grid>
                                                                            </Grid>
                                                                            <Grid
                                                                                container
                                                                                spacing={1}
                                                                                alignItems={'center'}
                                                                                direction={'row'}
                                                                            >
                                                                                <Grid item>
                                                                                    <Typography variant="body2">
                                                                                        {'Sign'}
                                                                                    </Typography>
                                                                                </Grid>
                                                                                <Grid item>
                                                                                    <Typography variant="body2">
                                                                                        ____________________
                                                                                    </Typography>
                                                                                </Grid>
                                                                            </Grid>
                                                                        </Stack>
                                                                    ))}
                                                                </FooterWrapper>
                                                            </Stack>
                                                        )
                                                }
                                            </>
                                        )
                                    }
                                </>
                            )
                    }

                </Paper>
            </Stack>

            {/* Filter Modal */}
            <Modal open={openFilter} onClose={() => setOpenFilter(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        left: '50%',
                        top: '20%',
                        transform: 'translate(-50%, -50%)',
                        width: { xs: '90%', sm: 500 },
                        bgcolor: 'background.paper',
                        boxShadow: 24,
                        p: 3,
                        borderRadius: 1,
                    }}
                >
                    <Stack spacing={2}>
                        <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                            <Typography variant="h6">Filter Summary</Typography>
                            <IconButton onClick={() => setOpenFilter(false)}>
                                <Typography>✕</Typography>
                            </IconButton>
                        </Stack>
                        <Divider />
                        <FormControl fullWidth>
                            <InputLabel id="date-criteria-label">Date Criteria</InputLabel>
                            <Select
                                labelId="date-criteria-label"
                                value={dateCriterion}
                                label="Date criteria"
                                onChange={handleDateCriterionChange}
                            >
                                {dateCriteria.map((dc) => (
                                    <MenuItem key={dc.id} value={dc.id}>
                                        {dc.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <Stack direction={'row'} spacing={1}>
                            <DatePicker
                                slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                label={dateCriterion === 'atdo' ? 'Date' : 'From'}
                                value={fromDate}
                                onChange={(newValue) => handleFromDate(newValue)}
                                disabled={
                                    dateCriterion === 'daily' ||
                                    dateCriterion === 'weekly' ||
                                    dateCriterion === 'monthly' ||
                                    dateCriterion === 'annually' ||
                                    dateCriterion === 'showall'
                                }
                            />
                            {dateCriterion !== 'atdo' && (
                                <DatePicker
                                    slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                    label="To"
                                    value={toDate}
                                    onChange={(newValue) => handleToDate(newValue)}
                                    disabled={
                                        dateCriterion === 'daily' ||
                                        dateCriterion === 'weekly' ||
                                        dateCriterion === 'monthly' ||
                                        dateCriterion === 'annually' ||
                                        dateCriterion === 'showall'
                                    }
                                />
                            )}
                        </Stack>
                        <Autocomplete
                            loading={employeesLoading}
                            open={openPreson}
                            onOpen={() => setOpenPerson(true)}
                            onClose={() => setOpenPerson(false)}
                            options={employees || []}
                            getOptionLabel={(option: any) => `${option?.firstName} ${option?.lastName || ''}`}
                            renderInput={(params) => <TextField {...params} label={'Employee'} />}
                            value={person}
                            inputValue={personInputValue}
                            onInputChange={(_, value) => setPersonInputvalue(value)}
                            onChange={(_, value) => setPerson(value)}
                            renderOption={(props, option, { inputValue }) => {
                                const nameMatches = match(`${option?.firstName} ${option?.lastName || ''}`, inputValue, { insideWords: true });
                                const nameParts = parse(`${option?.firstName} ${option?.lastName || ''}`, nameMatches);
                                const codeMatches = match(option?.personcode, inputValue, { insideWords: true });
                                const codeParts = parse(option?.personcode, codeMatches);
                                return (
                                    <Box component='li' sx={{ display: "flex" }} {...props} key={option?.personcode} >
                                        <li style={{ flexGrow: 1 }}>
                                            <div>
                                                {nameParts.map((part: any, index: number) => (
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

                                        <li>
                                            <div>
                                                {codeParts.map((part: any, index: number) => (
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
                                            </div>
                                        </li>

                                    </Box>

                                );
                            }}
                        />
                        <Autocomplete
                            options={departments || []}
                            value={department}
                            onChange={(event: any, newValue: any) => {
                                setDepartment(newValue);
                            }}
                            open={openDepts}
                            loading={deptsLoading}
                            onOpen={() => setOpenDepts(true)}
                            onClose={() => setOpenDepts(false)}
                            sx={{ width: '100%' }}
                            inputValue={departmentInputValue}
                            onInputChange={(event, newInputValue) => {
                                setDepartmentInputValue(newInputValue);
                            }}
                            renderInput={(params) => <TextField {...params} label="Department" />}
                            getOptionLabel={(option: any) => option?.description}
                            renderOption={(props, option, { inputValue }) => {
                                const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                                const descriptionParts = parse(option.description, descriptionMatches);
                                return (
                                    <Box component='li' sx={{ display: "flex" }} {...props} >
                                        <li style={{ flexGrow: 1 }}>
                                            <div>
                                                {descriptionParts?.map((part: any, index: number) => (
                                                    <span
                                                        key={index}
                                                        style={{
                                                            fontWeight: part.highlight ? 700 : 400,
                                                            color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                        }}
                                                    >
                                                        {part.text.toUpperCase()}
                                                    </span>
                                                ))}
                                            </div>
                                        </li>
                                    </Box>

                                );
                            }}
                        />
                        <Divider />
                        <Stack direction={'row'} gap={1} justifyContent={'flex-end'}>
                            <Button
                                onClick={() => setOpenFilter(false)}
                                size='small'
                                variant='text'
                                sx={{ color: 'black' }}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={() => {
                                    refetch();
                                    setOpenFilter(false);
                                }}
                                size='small'
                                variant='contained'
                            >
                                Apply
                            </Button>
                        </Stack>
                    </Stack>
                </Box>
            </Modal>

            {/* Print Styles */}
            <style media="print">{`
                @page { size: landscape; margin: 10mm; }
                @media print {
                    button, [class*="MuiButton-"] {
                        display: none !important;
                    }
                    [class*="MuiStack-"] {
                        padding: 0 !important;
                    }
                    [class*="MuiPaper-"] {
                        box-shadow: none !important;
                        padding: 8px !important;
                    }
                    [class*="MuiTableContainer-"] {
                        overflow: visible !important;
                        height: auto !important;
                    }
                    table {
                        page-break-inside: auto;
                    }
                    tr {
                        page-break-inside: avoid;
                        page-break-after: auto;
                    }
                    thead {
                        display: table-header-group;
                    }
                    tfoot {
                        display: table-footer-group;
                    }
                }
            `}</style>
        </>
    );
}
