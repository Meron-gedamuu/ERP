import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import {
    Autocomplete,
    Box,
    Button,
    Chip,
    CircularProgress,
    Collapse,
    Divider,
    FormControl,
    Grid,
    IconButton,
    InputAdornment,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    SelectChangeEvent,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableFooter,
    TableHead,
    TablePagination,
    TableRow,
    TextField,
    Typography,
    useTheme,
    Alert,
    FormControlLabel,
    Switch,
    Drawer,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { useQuery } from "@tanstack/react-query";
import dayjs, { Dayjs } from "dayjs";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useReactToPrint } from "react-to-print";
import * as XLSX from "xlsx";
import { FadingBalls } from "react-cssfx-loading";

// Icons
import Print from "@mui/icons-material/Print";
import Refresh from "@mui/icons-material/Refresh";
import FileDownloadOutlined from "@mui/icons-material/FileDownloadOutlined";
import Search from "@mui/icons-material/Search";
import FilterAlt from "@mui/icons-material/FilterAlt";
import FilterAltOff from "@mui/icons-material/FilterAltOff";
import KeyboardArrowDown from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUp from "@mui/icons-material/KeyboardArrowUp";
import PeopleAltOutlined from "@mui/icons-material/PeopleAltOutlined";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutline";
import PendingOutlined from "@mui/icons-material/PendingOutlined";
import ReceiptLongOutlined from "@mui/icons-material/ReceiptLongOutlined";
import Close from "@mui/icons-material/Close";

import getStudentPaymentReport, {
    ETHIOPIAN_MONTHS,
    PaymentStatusFilter,
    StudentPaymentQueryParams,
    StudentPaymentRecord,
    StudentPaymentDetailItem,
} from "../../../api/report/paymentReports/getStudentPaymentReport";
import getConsigneeOfDocumentDef from "../../../api/document/getConsigneeOfADocumentDef";
import { BranchContext } from "../../../components/context/branchContext";
import NoReportDataFound from "../documentReport/noReportData";
import DocumentPreview3 from "../../../components/V/preview/documentPreview3";
import { DrawerHeader } from "../../root";

// Format helper functions
function formatCurrency(amount?: number | null): string {
    if (amount == null || Number.isNaN(Number(amount))) return "-";
    return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(amount));
}

function formatDate(dateStr?: string | null): string {
    if (!dateStr) return "-";
    const d = dayjs(dateStr);
    return d.isValid() ? d.format("DD MMM YYYY") : String(dateStr);
}

// Payment status badge helper
function getStatusChip(status?: string | null) {
    const raw = String(status || "").trim().toUpperCase();
    if (!raw) return <Chip size="small" label="Unknown" variant="outlined" />;

    if (raw === "PAID" || raw === "FULLY_PAID") {
        return <Chip size="small" label={raw} color="success" />;
    }
    if (raw === "PARTIAL" || raw === "PARTIALLY_PAID") {
        return <Chip size="small" label={raw} color="warning" />;
    }
    if (raw === "UNPAID") {
        return <Chip size="small" label={raw} color="error" />;
    }
    return <Chip size="small" label={raw} variant="outlined" />;
}

// Extract transaction detail list from record safely
function extractTransactions(record: StudentPaymentRecord): StudentPaymentDetailItem[] {
    const candidates = [
        record.details,
        record.transactions,
        record.payment_info,
        record.payments,
        record.items,
        record.lineItems,
    ];

    for (const list of candidates) {
        if (Array.isArray(list) && list.length > 0) {
            return list;
        }
    }
    return [];
}

// Extract student code with fallback mappings
function getRecordStudentCode(record: StudentPaymentRecord): string {
    return String(
        record.studentCode ??
        record.personCode ??
        record.code ??
        record.id ??
        "-"
    );
}

// Extract full student name safely
function getRecordStudentName(record: StudentPaymentRecord): string {
    if (record.fullName && record.fullName !== "0") return String(record.fullName);
    if (record.studentName) return String(record.studentName);
    if (record.name) return String(record.name);
    const parts = [record.firstName, record.middleName, record.lastName].filter(
        (p) => p && p !== "0"
    );
    if (parts.length > 0) return parts.join(" ");
    return "-";
}

// Extract grade/class
function getRecordGrade(record: StudentPaymentRecord): string {
    return String(
        record.studentClass ??
        record.grade ??
        record.class ??
        record.gradeLevel ??
        "-"
    );
}

// Extract section
function getRecordSection(record: StudentPaymentRecord): string {
    return String(
        record.studentSection ??
        record.section ??
        "-"
    );
}

// Extract vehicle information
function getRecordVehicle(record: StudentPaymentRecord): string {
    if (record.vehicleName) return String(record.vehicleName);
    if (record.vehicleCode) return String(record.vehicleCode);
    if (record.vehicleTarga) return String(record.vehicleTarga);
    if (record.vehicle) return String(record.vehicle);
    return "-";
}

// Calculate row metrics based on whether an Ethiopian Month filter is selected or ALL
function getStudentRecordRowData(record: StudentPaymentRecord, selectedMonth: string) {
    const isSpecificMonth = Boolean(selectedMonth && selectedMonth !== "ALL");
    const monthItem = isSpecificMonth
        ? record.paymentInfo?.find(
            (p) => p.payment?.toLowerCase() === selectedMonth.toLowerCase()
        )
        : undefined;

    let expected = 0;
    let paid = 0;
    let remaining = 0;
    let status = "UNPAID";
    let monthLabel = "All Months (10 Mos)";
    let transactions: StudentPaymentDetailItem[] = [];

    if (isSpecificMonth && monthItem) {
        expected = Number(monthItem.expectedAmount ?? record.monthlyPrice ?? 0);
        paid = Number(monthItem.paidAmount ?? 0);
        remaining = Number(monthItem.left ?? Math.max(0, expected - paid));
        status = monthItem.status || (remaining <= 0 && expected > 0 ? "PAID" : paid > 0 ? "PARTIAL" : "UNPAID");
        monthLabel = monthItem.payment;
        transactions = monthItem.transactions || [];
    } else {
        expected = Number(
            record.totalExpected ??
            record.expectedAmount ??
            record.grandTotal ??
            record.totalAmount ??
            (record.monthlyPrice ? record.monthlyPrice * 10 : 0)
        );
        paid = Number(
            record.totalPaid ??
            record.paidAmount ??
            record.payedAmount ??
            0
        );
        remaining = Number(
            record.totalLeft ??
            record.remainingAmount ??
            record.balance ??
            Math.max(0, expected - paid)
        );
        status = record.paymentStatus || (remaining <= 0 && expected > 0 ? "PAID" : paid > 0 ? "PARTIAL" : "UNPAID");
        monthLabel = record.month ?? "10 Months";

        if (Array.isArray(record.paymentInfo) && record.paymentInfo.length > 0) {
            for (const pi of record.paymentInfo) {
                if (Array.isArray(pi.transactions) && pi.transactions.length > 0) {
                    transactions.push(...pi.transactions);
                }
            }
        }
        if (transactions.length === 0) {
            transactions = extractTransactions(record);
        }
    }

    return {
        expected,
        paid,
        remaining,
        status,
        monthLabel,
        transactions,
    };
}

interface StudentOption {
    code: string;
    name: string;
    [key: string]: unknown;
}

function parseStudentConsignees(data: unknown): StudentOption[] {
    if (!data) return [];

    let rawList: unknown[] = [];

    if (Array.isArray(data)) {
        const hasNestedConsignee = data.some(
            (item) => typeof item === "object" && item !== null && Array.isArray((item as Record<string, unknown>).consignee)
        );

        if (hasNestedConsignee) {
            rawList = data.flatMap((group) => {
                if (typeof group === "object" && group !== null && Array.isArray((group as Record<string, unknown>).consignee)) {
                    return (group as Record<string, unknown>).consignee as unknown[];
                }
                return [];
            });
        } else {
            rawList = data;
        }
    } else if (typeof data === "object" && data !== null) {
        const dataObj = data as Record<string, unknown>;
        if (Array.isArray(dataObj.consignee)) {
            rawList = dataObj.consignee;
        } else if (Array.isArray(dataObj.data)) {
            rawList = dataObj.data;
        } else if (Array.isArray(dataObj.students)) {
            rawList = dataObj.students;
        }
    }

    const map = new Map<string, StudentOption>();
    for (const item of rawList) {
        if (!item || typeof item !== "object") continue;
        const itemObj = item as Record<string, unknown>;

        const code = String(
            itemObj.code ??
            itemObj.studentCode ??
            itemObj.consigneeCode ??
            itemObj.personCode ??
            itemObj.OrganizationCode ??
            itemObj.id ??
            itemObj.consignee ??
            ""
        ).trim();

        if (!code || code === "0" || code.toLowerCase().startsWith("total")) continue;

        let name = String(
            itemObj.name ??
            itemObj.studentName ??
            itemObj.fullName ??
            itemObj.consigneeName ??
            itemObj.description ??
            itemObj.label ??
            ""
        ).trim();

        if (!name || name === "0") {
            const parts = [itemObj.firstName, itemObj.middleName, itemObj.lastName].filter(
                (p) => p && p !== "0" && typeof p === "string"
            );
            if (parts.length > 0) {
                name = parts.join(" ").trim();
            }
        }

        if (!name || name === "0") {
            name = code;
        }

        if (!map.has(code)) {
            map.set(code, {
                ...itemObj,
                code,
                name,
            });
        }
    }

    return Array.from(map.values());
}

function parseStudentFromRecord(record: StudentPaymentRecord): StudentOption | null {
    if (!record || typeof record !== "object") return null;
    const code = getRecordStudentCode(record);
    if (!code || code === "-" || code === "0" || code.toLowerCase().startsWith("total")) {
        return null;
    }
    const name = getRecordStudentName(record);
    return {
        ...record,
        code,
        name: name && name !== "-" ? name : code,
    };
}

// Retrieves all pages of consignees if the API is paginated or limited
async function fetchAllConsigneesOfDocumentDef(
    documentDefnCode: number,
    branch?: string
): Promise<StudentOption[]> {
    // 1. Request with pagination parameters (pageSize: 10000, limit: 10000, all: true)
    try {
        const initial = await getConsigneeOfDocumentDef(documentDefnCode, branch, {
            pageSize: 10000,
            limit: 10000,
            all: true,
            page: 1,
        });
        const parsed = parseStudentConsignees(initial);
        if (parsed.length > 0) {
            const cast = initial as Record<string, any>;
            const totalPages = Number(
                cast?.totalPages || cast?.totalPage || cast?.pagination?.totalPages || 0
            );
            if (totalPages > 1) {
                const allItems = [...parsed];
                for (let p = 2; p <= Math.min(totalPages, 50); p++) {
                    try {
                        const nextPage = await getConsigneeOfDocumentDef(documentDefnCode, branch, {
                            page: p,
                            pageSize: 10000,
                            limit: 10000,
                        });
                        const nextParsed = parseStudentConsignees(nextPage);
                        if (nextParsed.length === 0) break;
                        allItems.push(...nextParsed);
                    } catch {
                        break;
                    }
                }
                return allItems;
            }
            return parsed;
        }
    } catch (e) {
        console.warn("[StudentPaymentReport] Paginated consignee fetch fallback:", e);
    }

    // 2. Standard getConsigneeOfDocumentDef fallback
    try {
        const std = await getConsigneeOfDocumentDef(documentDefnCode, branch);
        return parseStudentConsignees(std);
    } catch {
        return [];
    }
}

// Searches across the entire dataset without limiting to first page or current table page
const studentFilterOptions = (options: StudentOption[], state: { inputValue: string }): StudentOption[] => {
    const q = state.inputValue.trim().toLowerCase();
    if (!q) {
        // Dropdown opens immediately: show top 100 students for instant rendering
        return options.slice(0, 100);
    }
    // Search across ALL 2,000+ students across name, code, studentCode, and fullName
    const filtered = options.filter((option) => {
        const name = (option.name || "").toLowerCase();
        const code = (option.code || "").toLowerCase();
        const sCode = String(option.studentCode || "").toLowerCase();
        const fName = String(option.fullName || "").toLowerCase();
        return name.includes(q) || code.includes(q) || sCode.includes(q) || fName.includes(q);
    });
    return filtered.slice(0, 100);
};

export default function StudentPaymentReport() {
    const theme = useTheme();
    const componentRef = useRef<HTMLDivElement | null>(null);
    const { activeBranch } = useContext(BranchContext);

    // Persistent student cache so options remain complete even when filtering by single student
    const allStudentsMapRef = useRef<Map<string, StudentOption>>(new Map());
    const [studentsVersion, setStudentsVersion] = useState<number>(0);

    // Filter states
    const [month, setMonth] = useState<string>("ALL");
    const [startDate, setStartDate] = useState<Dayjs | null>(null);
    const [endDate, setEndDate] = useState<Dayjs | null>(null);
    const [selectedStudent, setSelectedStudent] = useState<StudentOption | null>(null);
    const [studentInputValue, setStudentInputValue] = useState<string>("");
    const [grade, setGrade] = useState<string>("");
    const [section, setSection] = useState<string>("");
    const [vehicleCode, setVehicleCode] = useState<string>("");
    const [paymentStatus, setPaymentStatus] = useState<PaymentStatusFilter>("ALL");
    const [detail, setDetail] = useState<boolean>(true);

    // Resolve effective student code for API query
    const effectiveStudentCode = useMemo(() => {
        if (selectedStudent && selectedStudent.code) {
            return String(selectedStudent.code).trim();
        }
        return undefined;
    }, [selectedStudent]);

    // Pagination state
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(25);

    // Expandable row state (set of student codes / index)
    const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});

    // Voucher preview state
    const [previewCode, setPreviewCode] = useState<string | null>(null);

    // Build query params
    const queryParams: StudentPaymentQueryParams = useMemo(() => {
        return {
            month: month !== "ALL" ? month : undefined,
            period: month !== "ALL" ? month : undefined,
            startDate: startDate && startDate.isValid() ? startDate.format("YYYY-MM-DD") : undefined,
            endDate: endDate && endDate.isValid() ? endDate.format("YYYY-MM-DD") : undefined,
            student: effectiveStudentCode,
            searchText: effectiveStudentCode,
            studentCode: effectiveStudentCode,
            grade: grade.trim() || undefined,
            section: section.trim() || undefined,
            vehicleCode: vehicleCode.trim() || undefined,
            paymentStatus: paymentStatus !== "ALL" ? paymentStatus : undefined,
            detail,
        };
    }, [month, startDate, endDate, effectiveStudentCode, grade, section, vehicleCode, paymentStatus, detail]);

    // Query report data
    const {
        data: rawData,
        isFetching,
        error,
        refetch,
    } = useQuery({
        queryKey: ["student_payment_report", queryParams],
        queryFn: () => getStudentPaymentReport(queryParams),
        staleTime: 1000 * 60 * 2,
    });

    // Normalize records into typed array
    const studentRecords: StudentPaymentRecord[] = useMemo(() => {
        if (!rawData) return [];
        let items: any[] = [];
        if (Array.isArray(rawData)) {
            items = rawData;
        } else if (typeof rawData === "object" && rawData !== null) {
            const cast = rawData as Record<string, any>;
            if (Array.isArray(cast.data)) items = cast.data;
            else if (Array.isArray(cast.items)) items = cast.items;
            else if (Array.isArray(cast.students)) items = cast.students;
            else if (Array.isArray(cast.records)) items = cast.records;
            else if (Array.isArray(cast.result)) items = cast.result;
            else {
                items = [cast];
            }
        }

        // Include all records from backend response
        return items.filter(Boolean);
    }, [rawData]);

    // Debounce student input for server-side search
    const [debouncedSearch, setDebouncedSearch] = useState<string>("");
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(studentInputValue.trim());
        }, 300);
        return () => clearTimeout(timer);
    }, [studentInputValue]);

    // 1. Call getConsigneeOfDocumentDef(136) with pagination support
    const { data: consigneesData, isLoading: consigneesLoading } = useQuery({
        queryKey: ["header_reference_consignee", 136, activeBranch],
        queryFn: () => fetchAllConsigneesOfDocumentDef(136, activeBranch || undefined),
        staleTime: 1000 * 60 * 10, // Cache for 10 minutes
    });

    // 2. Load entire student catalog across dataset (detail=false for fast response)
    const { data: fullStudentCatalog = [], isLoading: isCatalogLoading } = useQuery({
        queryKey: ["all_student_catalog_2000", activeBranch],
        queryFn: async () => {
            const map = new Map<string, StudentOption>();

            // Include all consignees from document definition 136
            try {
                const consignees = await fetchAllConsigneesOfDocumentDef(136, activeBranch || undefined);
                for (const s of consignees) {
                    if (s.code && !map.has(s.code)) {
                        map.set(s.code, s);
                    }
                }
            } catch (err) {
                console.warn("[StudentPaymentReport] Consignee directory fetch error:", err);
            }

            // Include full student records across the entire dataset (2,000+ records)
            try {
                const reportCatalog = await getStudentPaymentReport({
                    detail: false,
                    pageSize: 10000,
                    limit: 10000,
                });
                let items: any[] = [];
                if (Array.isArray(reportCatalog)) {
                    items = reportCatalog;
                } else if (typeof reportCatalog === "object" && reportCatalog !== null) {
                    const cast = reportCatalog as Record<string, any>;
                    if (Array.isArray(cast.data)) items = cast.data;
                    else if (Array.isArray(cast.items)) items = cast.items;
                    else if (Array.isArray(cast.students)) items = cast.students;
                    else if (Array.isArray(cast.records)) items = cast.records;
                }
                for (const r of items) {
                    const s = parseStudentFromRecord(r);
                    if (s && !map.has(s.code)) {
                        map.set(s.code, s);
                    }
                }
            } catch (err) {
                console.warn("[StudentPaymentReport] Full report catalog fetch error:", err);
            }

            return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
        },
        staleTime: 1000 * 60 * 30, // Cache for 30 minutes
    });

    // 3. Server-side search on typing as fallback/augmentation for complete coverage
    const { data: serverSearchResults = [], isFetching: isServerSearching } = useQuery({
        queryKey: ["student_server_search", debouncedSearch, activeBranch],
        queryFn: async () => {
            if (!debouncedSearch || debouncedSearch.length < 2) return [];
            const map = new Map<string, StudentOption>();

            // Query report API with student/searchText
            try {
                const res = await getStudentPaymentReport({
                    student: debouncedSearch,
                    searchText: debouncedSearch,
                    studentCode: debouncedSearch,
                    detail: false,
                });
                let items: any[] = [];
                if (Array.isArray(res)) items = res;
                else if (typeof res === "object" && res !== null) {
                    const cast = res as Record<string, any>;
                    if (Array.isArray(cast.data)) items = cast.data;
                    else if (Array.isArray(cast.items)) items = cast.items;
                    else if (Array.isArray(cast.students)) items = cast.students;
                    else if (Array.isArray(cast.records)) items = cast.records;
                }
                for (const r of items) {
                    const s = parseStudentFromRecord(r);
                    if (s && !map.has(s.code)) map.set(s.code, s);
                }
            } catch (e) {
                console.warn("[StudentPaymentReport] Server search error:", e);
            }

            // Query consignee endpoint with search
            try {
                const cons = await getConsigneeOfDocumentDef(136, activeBranch || undefined, {
                    search: debouncedSearch,
                    searchText: debouncedSearch,
                    name: debouncedSearch,
                    code: debouncedSearch,
                });
                const parsed = parseStudentConsignees(cons);
                for (const s of parsed) {
                    if (s.code && !map.has(s.code)) map.set(s.code, s);
                }
            } catch {}

            return Array.from(map.values());
        },
        enabled: Boolean(debouncedSearch && debouncedSearch.length >= 2),
        staleTime: 1000 * 60 * 10,
    });

    // Populate students from full catalog (all 2,000+ students)
    useEffect(() => {
        if (Array.isArray(fullStudentCatalog) && fullStudentCatalog.length > 0) {
            let changed = false;
            for (const s of fullStudentCatalog) {
                if (!allStudentsMapRef.current.has(s.code)) {
                    allStudentsMapRef.current.set(s.code, s);
                    changed = true;
                }
            }
            if (changed) {
                setStudentsVersion((v) => v + 1);
            }
        }
    }, [fullStudentCatalog]);

    // Populate students from consigneesData
    useEffect(() => {
        if (Array.isArray(consigneesData) && consigneesData.length > 0) {
            let changed = false;
            for (const s of consigneesData) {
                if (!allStudentsMapRef.current.has(s.code)) {
                    allStudentsMapRef.current.set(s.code, s);
                    changed = true;
                }
            }
            if (changed) {
                setStudentsVersion((v) => v + 1);
            }
        }
    }, [consigneesData]);

    // Populate students from server search results
    useEffect(() => {
        if (Array.isArray(serverSearchResults) && serverSearchResults.length > 0) {
            let changed = false;
            for (const s of serverSearchResults) {
                if (!allStudentsMapRef.current.has(s.code)) {
                    allStudentsMapRef.current.set(s.code, s);
                    changed = true;
                }
            }
            if (changed) {
                setStudentsVersion((v) => v + 1);
            }
        }
    }, [serverSearchResults]);

    // Populate students from actual API report records (e.g. all 2,928 students)
    useEffect(() => {
        if (Array.isArray(studentRecords) && studentRecords.length > 0) {
            let changed = false;
            for (const record of studentRecords) {
                const s = parseStudentFromRecord(record);
                if (s && !allStudentsMapRef.current.has(s.code)) {
                    allStudentsMapRef.current.set(s.code, s);
                    changed = true;
                }
            }
            if (changed) {
                setStudentsVersion((v) => v + 1);
            }
        }
    }, [studentRecords]);

    // Populate Autocomplete options with all returned students, alphabetically sorted
    const studentList = useMemo(() => {
        const list = Array.from(allStudentsMapRef.current.values());
        return list.sort((a, b) => a.name.localeCompare(b.name));
    }, [studentsVersion]);

    // Calculate aggregated metrics (utilizing backend summary if present)
    const summary = useMemo(() => {
        const backendSum = (rawData as any)?.summary;

        let totalExpected = backendSum?.totalExpected ?? 0;
        let totalPaid = backendSum?.totalPaid ?? 0;
        let totalRemaining = backendSum?.totalLeft ?? 0;
        let paidCount = 0;
        let partialCount = 0;
        let unpaidCount = 0;

        for (const item of studentRecords) {
            const rowData = getStudentRecordRowData(item, month);
            if (!backendSum) {
                totalExpected += rowData.expected;
                totalPaid += rowData.paid;
                totalRemaining += rowData.remaining;
            }

            const st = String(rowData.status || "").toUpperCase();
            if (st === "PAID" || st === "FULLY_PAID") {
                paidCount++;
            } else if (st === "PARTIAL" || st === "PARTIALLY_PAID") {
                partialCount++;
            } else {
                unpaidCount++;
            }
        }

        return {
            totalStudents: backendSum?.totalStudents ?? studentRecords.length,
            totalExpected,
            totalPaid,
            totalRemaining,
            paidCount,
            partialCount,
            unpaidCount,
        };
    }, [studentRecords, rawData, month]);

    // Paginated records for fast virtualized rendering
    const paginatedRecords = useMemo(() => {
        const start = page * rowsPerPage;
        return studentRecords.slice(start, start + rowsPerPage);
    }, [studentRecords, page, rowsPerPage]);

    // Toggle expand row
    const toggleExpandRow = (key: string) => {
        setExpandedRows((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    // Expand / collapse all rows on current page
    const toggleAllCurrentPageRows = () => {
        const allExpanded = paginatedRecords.every((_, idx) => expandedRows[String(page * rowsPerPage + idx)]);
        const next = { ...expandedRows };
        paginatedRecords.forEach((_, idx) => {
            next[String(page * rowsPerPage + idx)] = !allExpanded;
        });
        setExpandedRows(next);
    };

    // Reset filters
    const handleResetFilters = () => {
        setMonth("ALL");
        setStartDate(null);
        setEndDate(null);
        setSelectedStudent(null);
        setStudentInputValue("");
        setGrade("");
        setSection("");
        setVehicleCode("");
        setPaymentStatus("ALL");
        setDetail(true);
        setPage(0);
    };

    // Print handler
    const handlePrint = useReactToPrint({
        content: () => componentRef.current,
        documentTitle: `Student_Payment_Report_${dayjs().format("YYYY-MM-DD")}`,
    });

    // Export to Excel handler (exports ALL matched records)
    const handleExportExcel = () => {
        if (!studentRecords || studentRecords.length === 0) return;

        const excelRows = studentRecords.map((item, idx) => {
            const code = getRecordStudentCode(item);
            const name = getRecordStudentName(item);
            const gr = getRecordGrade(item);
            const sec = getRecordSection(item);
            const veh = getRecordVehicle(item);
            const rowData = getStudentRecordRowData(item, month);

            return {
                "No.": idx + 1,
                "Student Code": code,
                "Student Name": name,
                "Grade / Class": gr,
                "Section": sec,
                "Vehicle": veh,
                "Period / Month": rowData.monthLabel,
                "Expected Amount": rowData.expected,
                "Paid Amount": rowData.paid,
                "Remaining Amount": rowData.remaining,
                "Payment Status": rowData.status,
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(excelRows);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Student Payments");
        XLSX.writeFile(workbook, `Student_Payment_Report_${dayjs().format("YYYYMMDD_HHmm")}.xlsx`);
    };

    return (
        <Stack spacing={2} sx={{ p: { xs: 1, sm: 2 } }}>
            {/* Filter Section Header (Matching paymentReport.tsx layout) */}
            <Paper elevation={0} variant="outlined" sx={{ p: 2, background: "white", borderRadius: 2 }}>
                <Grid container spacing={1.5} alignItems="center">
                    {/* Ethiopian Month / Period */}
                    <Grid item xs={12} sm={6} md={3}>
                        <FormControl fullWidth size="small">
                            <InputLabel id="ethiopian-month-label">Month / Period</InputLabel>
                            <Select
                                labelId="ethiopian-month-label"
                                value={month}
                                label="Month / Period"
                                onChange={(e: SelectChangeEvent) => {
                                    setMonth(e.target.value);
                                    setPage(0);
                                }}
                            >
                                <MenuItem value="ALL">All Months</MenuItem>
                                {ETHIOPIAN_MONTHS.map((m) => (
                                    <MenuItem key={m} value={m}>
                                        {m}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>

                    {/* Start Date */}
                    <Grid item xs={12} sm={6} md={3}>
                        <DatePicker
                            label="Start Date"
                            value={startDate}
                            onChange={(newValue) => {
                                setStartDate(newValue);
                                setPage(0);
                            }}
                            slotProps={{
                                textField: {
                                    size: "small",
                                    fullWidth: true,
                                },
                            }}
                        />
                    </Grid>

                    {/* End Date */}
                    <Grid item xs={12} sm={6} md={3}>
                        <DatePicker
                            label="End Date"
                            value={endDate}
                            onChange={(newValue) => {
                                setEndDate(newValue);
                                setPage(0);
                            }}
                            slotProps={{
                                textField: {
                                    size: "small",
                                    fullWidth: true,
                                },
                            }}
                        />
                    </Grid>

                    {/* Payment Status */}
                    <Grid item xs={12} sm={6} md={3}>
                        <FormControl fullWidth size="small">
                            <InputLabel id="payment-status-label">Payment Status</InputLabel>
                            <Select
                                labelId="payment-status-label"
                                value={paymentStatus}
                                label="Payment Status"
                                onChange={(e: SelectChangeEvent) => {
                                    setPaymentStatus(e.target.value as PaymentStatusFilter);
                                    setPage(0);
                                }}
                            >
                                <MenuItem value="ALL">All Statuses</MenuItem>
                                <MenuItem value="PAID">PAID</MenuItem>
                                <MenuItem value="UNPAID">UNPAID</MenuItem>
                                <MenuItem value="PARTIAL">PARTIAL</MenuItem>
                                <MenuItem value="FULLY_PAID">FULLY_PAID</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    {/* Student Search Autocomplete */}
                    <Grid item xs={12} sm={6} md={3}>
                        <Autocomplete
                            id="student-select"
                            size="small"
                            fullWidth
                            openOnFocus
                            selectOnFocus
                            options={studentList}
                            value={selectedStudent}
                            onChange={(_event, newValue: StudentOption | null) => {
                                setSelectedStudent(newValue);
                                setPage(0);
                            }}
                            inputValue={studentInputValue}
                            onInputChange={(_event, newInputValue, reason) => {
                                setStudentInputValue(newInputValue);
                                if (!newInputValue && (reason === "clear" || reason === "input")) {
                                    setSelectedStudent(null);
                                }
                            }}
                            getOptionLabel={(option) => {
                                if (!option) return "";
                                return option.name ? `${option.name} (${option.code})` : option.code || "";
                            }}
                            isOptionEqualToValue={(option, val) => option.code === val?.code}
                            filterOptions={studentFilterOptions}
                            loading={
                                isCatalogLoading ||
                                isServerSearching ||
                                consigneesLoading ||
                                (isFetching && studentList.length === 0)
                            }
                            loadingText="Loading students..."
                            noOptionsText={
                                isCatalogLoading ||
                                isServerSearching ||
                                consigneesLoading ||
                                (isFetching && studentList.length === 0)
                                    ? "Loading students..."
                                    : "No students found"
                            }
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="Search Student"
                                    placeholder="Name or code..."
                                    size="small"
                                    InputProps={{
                                        ...params.InputProps,
                                        startAdornment: (
                                            <>
                                                <InputAdornment position="start">
                                                    <Search fontSize="small" color="action" />
                                                </InputAdornment>
                                                {params.InputProps.startAdornment}
                                            </>
                                        ),
                                        endAdornment: (
                                            <>
                                                {isCatalogLoading ||
                                                isServerSearching ||
                                                consigneesLoading ||
                                                (isFetching && studentList.length === 0) ? (
                                                    <CircularProgress size={16} color="inherit" />
                                                ) : null}
                                                {params.InputProps.endAdornment}
                                            </>
                                        ),
                                    }}
                                />
                            )}
                            renderOption={(props, option, { inputValue }) => {
                                const { key, ...otherProps } = props;
                                const nameMatches = match(option.name, inputValue, { insideWords: true });
                                const nameParts = parse(option.name, nameMatches);
                                const codeMatches = match(option.code, inputValue, { insideWords: true });
                                const codeParts = parse(option.code, codeMatches);

                                return (
                                    <Box
                                        component="li"
                                        key={key || option.code}
                                        sx={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            width: "100%",
                                            gap: 1,
                                            py: 0.5,
                                        }}
                                        {...otherProps}
                                    >
                                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis",
                                                    whiteSpace: "nowrap",
                                                    fontWeight: 400,
                                                }}
                                            >
                                                {nameParts.map((part, index) => (
                                                    <span
                                                        key={index}
                                                        style={{
                                                            fontWeight: part.highlight ? 600 : 400,
                                                            color: part.highlight ? theme.palette.primary.main : "inherit",
                                                        }}
                                                    >
                                                        {part.text}
                                                    </span>
                                                ))}
                                            </Typography>
                                        </Box>

                                        {option.code && (
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    color: "text.secondary",
                                                    flexShrink: 0,
                                                    backgroundColor: "action.hover",
                                                    px: 0.75,
                                                    py: 0.25,
                                                    borderRadius: 0.5,
                                                    fontWeight: 400,
                                                }}
                                            >
                                                {codeParts.map((part, index) => (
                                                    <span
                                                        key={index}
                                                        style={{
                                                            fontWeight: part.highlight ? 600 : 400,
                                                            color: part.highlight ? theme.palette.primary.main : "inherit",
                                                        }}
                                                    >
                                                        {part.text}
                                                    </span>
                                                ))}
                                            </Typography>
                                        )}
                                    </Box>
                                );
                            }}
                        />
                    </Grid>

                    {/* Grade / Class */}
                    <Grid item xs={6} sm={3} md={2}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Grade / Class"
                            placeholder="e.g. 3, 4, Grade 10"
                            value={grade}
                            onChange={(e) => {
                                setGrade(e.target.value);
                                setPage(0);
                            }}
                        />
                    </Grid>

                    {/* Section */}
                    <Grid item xs={6} sm={3} md={2}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Section"
                            placeholder="e.g. A, B, D"
                            value={section}
                            onChange={(e) => {
                                setSection(e.target.value);
                                setPage(0);
                            }}
                        />
                    </Grid>

                    {/* Vehicle Code */}
                    <Grid item xs={12} sm={6} md={2}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Vehicle Code"
                            placeholder="e.g. CAR-001"
                            value={vehicleCode}
                            onChange={(e) => {
                                setVehicleCode(e.target.value);
                                setPage(0);
                            }}
                        />
                    </Grid>

                    {/* Detail Switch */}
                    <Grid item xs={12} sm={6} md={3}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={detail}
                                    onChange={(e) => setDetail(e.target.checked)}
                                    color="primary"
                                />
                            }
                            label="Include Transactions (Detail)"
                        />
                    </Grid>

                    {/* Action Buttons: Run Report, Reset, Print, Excel */}
                    <Grid item xs={12}>
                        <Stack direction="row" spacing={1} flexWrap="wrap" alignItems="center">
                            <Button
                                variant="contained"
                                color="primary"
                                startIcon={<FilterAlt />}
                                onClick={() => {
                                    setPage(0);
                                    refetch();
                                }}
                                disabled={isFetching}
                            >
                                Run Report
                            </Button>

                            <Button
                                variant="outlined"
                                color="inherit"
                                startIcon={<FilterAltOff />}
                                onClick={handleResetFilters}
                            >
                                Reset Filters
                            </Button>

                            <Button
                                variant="outlined"
                                color="inherit"
                                startIcon={<Refresh />}
                                onClick={() => refetch()}
                                disabled={isFetching}
                            >
                                Refresh
                            </Button>

                            <Button
                                variant="outlined"
                                color="inherit"
                                startIcon={<Print />}
                                onClick={handlePrint}
                                disabled={studentRecords.length === 0}
                            >
                                Print
                            </Button>

                            <Button
                                variant="outlined"
                                color="success"
                                startIcon={<FileDownloadOutlined />}
                                onClick={handleExportExcel}
                                disabled={studentRecords.length === 0}
                            >
                                Export Excel
                            </Button>

                            {detail && paginatedRecords.length > 0 && (
                                <Button
                                    variant="text"
                                    size="small"
                                    onClick={toggleAllCurrentPageRows}
                                >
                                    Toggle Page Transactions
                                </Button>
                            )}
                        </Stack>
                    </Grid>
                </Grid>
            </Paper>

            {/* Error banner if fetch failed */}
            {error && (
                <Alert
                    severity="error"
                    action={
                        <Button color="inherit" size="small" onClick={() => refetch()}>
                            Retry
                        </Button>
                    }
                >
                    Failed to load Student Payment Report: {String((error as any)?.message || error)}
                </Alert>
            )}

            {/* Summary KPI Cards */}
            <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                    <Paper
                        variant="outlined"
                        sx={{
                            p: 2,
                            borderLeft: `4px solid ${theme.palette.primary.main}`,
                            bgcolor: "white",
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Box
                                sx={{
                                    p: 1,
                                    borderRadius: 1.5,
                                    bgcolor: theme.palette.primary.light + "22",
                                    color: theme.palette.primary.main,
                                    display: "flex",
                                }}
                            >
                                <PeopleAltOutlined />
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary">
                                    Total Students
                                </Typography>
                                <Typography variant="h6">
                                    {summary.totalStudents.toLocaleString()}
                                </Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Paper
                        variant="outlined"
                        sx={{
                            p: 2,
                            borderLeft: `4px solid ${theme.palette.info.main}`,
                            bgcolor: "white",
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Box
                                sx={{
                                    p: 1,
                                    borderRadius: 1.5,
                                    bgcolor: theme.palette.info.light + "22",
                                    color: theme.palette.info.main,
                                    display: "flex",
                                }}
                            >
                                <ReceiptLongOutlined />
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary">
                                    Total Expected
                                </Typography>
                                <Typography variant="h6" color="info.main">
                                    {formatCurrency(summary.totalExpected)}
                                </Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Paper
                        variant="outlined"
                        sx={{
                            p: 2,
                            borderLeft: `4px solid ${theme.palette.success.main}`,
                            bgcolor: "white",
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Box
                                sx={{
                                    p: 1,
                                    borderRadius: 1.5,
                                    bgcolor: theme.palette.success.light + "22",
                                    color: theme.palette.success.main,
                                    display: "flex",
                                }}
                            >
                                <CheckCircleOutline />
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary">
                                    Total Paid
                                </Typography>
                                <Typography variant="h6" color="success.main">
                                    {formatCurrency(summary.totalPaid)}
                                </Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Paper
                        variant="outlined"
                        sx={{
                            p: 2,
                            borderLeft: `4px solid ${theme.palette.error.main}`,
                            bgcolor: "white",
                        }}
                    >
                        <Stack direction="row" alignItems="center" spacing={1.5}>
                            <Box
                                sx={{
                                    p: 1,
                                    borderRadius: 1.5,
                                    bgcolor: theme.palette.error.light + "22",
                                    color: theme.palette.error.main,
                                    display: "flex",
                                }}
                            >
                                <PendingOutlined />
                            </Box>
                            <Box>
                                <Typography variant="caption" color="text.secondary">
                                    Total Remaining
                                </Typography>
                                <Typography variant="h6" color="error.main">
                                    {formatCurrency(summary.totalRemaining)}
                                </Typography>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid>
            </Grid>

            {/* Table or Loading / Empty States */}
            {isFetching ? (
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: 280,
                        background: "white",
                        borderRadius: 2,
                        p: 4,
                    }}
                >
                    <FadingBalls color="black" />
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                        Loading Student Payment Report...
                    </Typography>
                </Box>
            ) : studentRecords.length === 0 ? (
                <NoReportDataFound />
            ) : (
                <Paper variant="outlined" sx={{ background: "white", borderRadius: 2 }}>
                    <TableContainer
                        ref={componentRef}
                        sx={{
                            overflowX: "auto",
                        }}
                    >
                        <Table size="small" aria-label="student payment table">
                            <TableHead sx={{ bgcolor: "#f8f9fa" }}>
                                <TableRow>
                                    {detail && <TableCell sx={{ width: 48 }} />}
                                    <TableCell sx={{ fontWeight: "bold" }}>Student Code</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Student Name</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Grade / Section</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Vehicle</TableCell>
                                    <TableCell sx={{ fontWeight: "bold" }}>Month</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Expected Amount
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Paid Amount
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                        Remaining Amount
                                    </TableCell>
                                    <TableCell align="center" sx={{ fontWeight: "bold" }}>
                                        Status
                                    </TableCell>
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {paginatedRecords.map((record, index) => {
                                    const globalIndex = page * rowsPerPage + index;
                                    const rowKey = String(record.studentCode ?? record.personCode ?? globalIndex);
                                    const isExpanded = Boolean(expandedRows[String(globalIndex)]);
                                    const studentName = getRecordStudentName(record);
                                    const studentCode = getRecordStudentCode(record);
                                    const gradeVal = getRecordGrade(record);
                                    const sectionVal = getRecordSection(record);
                                    const vehicleVal = getRecordVehicle(record);
                                    const rowData = getStudentRecordRowData(record, month);
                                    const txs = rowData.transactions;

                                    return (
                                        <React.Fragment key={rowKey}>
                                            <TableRow
                                                hover
                                                sx={{
                                                    bgcolor: index % 2 === 0 ? "inherit" : "#fafafa",
                                                    "& > *": { borderBottom: "unset" },
                                                }}
                                            >
                                                {/* Expand arrow if details enabled */}
                                                {detail && (
                                                    <TableCell>
                                                        {(txs.length > 0 || (Array.isArray(record.paymentInfo) && record.paymentInfo.length > 0)) ? (
                                                            <IconButton
                                                                aria-label="expand row"
                                                                size="small"
                                                                onClick={() => toggleExpandRow(String(globalIndex))}
                                                            >
                                                                {isExpanded ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                                                            </IconButton>
                                                        ) : (
                                                            <Box sx={{ width: 28 }} />
                                                        )}
                                                    </TableCell>
                                                )}

                                                <TableCell sx={{ color: "text.primary" }}>
                                                    {studentCode}
                                                </TableCell>

                                                <TableCell>
                                                    {studentName}
                                                </TableCell>

                                                <TableCell>
                                                    {gradeVal !== "-" ? `${gradeVal}` : "-"}
                                                    {sectionVal !== "-" && ` (${sectionVal})`}
                                                </TableCell>

                                                <TableCell>{vehicleVal}</TableCell>

                                                <TableCell>{rowData.monthLabel}</TableCell>

                                                <TableCell align="right">
                                                    {formatCurrency(rowData.expected)}
                                                </TableCell>

                                                <TableCell
                                                    align="right"
                                                    sx={{
                                                        color: rowData.paid > 0 ? "success.main" : "text.secondary",
                                                    }}
                                                >
                                                    {formatCurrency(rowData.paid)}
                                                </TableCell>

                                                <TableCell
                                                    align="right"
                                                    sx={{
                                                        color: rowData.remaining > 0 ? "error.main" : "text.secondary",
                                                    }}
                                                >
                                                    {formatCurrency(rowData.remaining)}
                                                </TableCell>

                                                <TableCell align="center">
                                                    {getStatusChip(rowData.status)}
                                                </TableCell>
                                            </TableRow>

                                            {/* Nested Transaction Details Collapse (when detail=true) */}
                                            {detail && (
                                                <TableRow>
                                                    <TableCell
                                                        style={{ paddingBottom: 0, paddingTop: 0 }}
                                                        colSpan={10}
                                                    >
                                                        <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                                            <Box
                                                                sx={{
                                                                    margin: 1.5,
                                                                    p: 2,
                                                                    borderRadius: 1.5,
                                                                    bgcolor: "#f4f5f7",
                                                                    border: "1px solid #dcdfe4",
                                                                }}
                                                            >
                                                                {/* If month is ALL and paymentInfo exists, show monthly breakdown */}
                                                                {month === "ALL" && Array.isArray(record.paymentInfo) && record.paymentInfo.length > 0 && (
                                                                    <Box sx={{ mb: 2 }}>
                                                                        <Typography
                                                                            variant="subtitle2"
                                                                            gutterBottom
                                                                            sx={{ fontWeight: 700, color: "text.primary" }}
                                                                        >
                                                                            Monthly Periods Breakdown
                                                                        </Typography>
                                                                        <Grid container spacing={1}>
                                                                            {record.paymentInfo.map((pInfo, pIdx) => (
                                                                                <Grid item xs={12} sm={6} md={2.4} key={pIdx}>
                                                                                    <Paper
                                                                                        variant="outlined"
                                                                                        sx={{
                                                                                            p: 1,
                                                                                            bgcolor: "white",
                                                                                            borderTop: `3px solid ${pInfo.status === "PAID"
                                                                                                    ? theme.palette.success.main
                                                                                                    : pInfo.status === "PARTIAL"
                                                                                                        ? theme.palette.warning.main
                                                                                                        : theme.palette.error.main
                                                                                                }`,
                                                                                        }}
                                                                                    >
                                                                                        <Stack direction="row" justifyContent="space-between" alignItems="center">
                                                                                            <Typography variant="caption">
                                                                                                {pInfo.payment}
                                                                                            </Typography>
                                                                                            {getStatusChip(pInfo.status)}
                                                                                        </Stack>
                                                                                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                                                                                            Exp: {formatCurrency(pInfo.expectedAmount)} | Paid: {formatCurrency(pInfo.paidAmount)}
                                                                                        </Typography>
                                                                                    </Paper>
                                                                                </Grid>
                                                                            ))}
                                                                        </Grid>
                                                                    </Box>
                                                                )}

                                                                <Typography
                                                                    variant="subtitle2"
                                                                    gutterBottom
                                                                    component="div"
                                                                    sx={{ fontWeight: 700, color: "text.primary" }}
                                                                >
                                                                    Payment Transactions ({txs.length})
                                                                </Typography>
                                                                {txs.length === 0 ? (
                                                                    <Typography variant="caption" color="text.secondary">
                                                                        No payment transactions recorded for this period.
                                                                    </Typography>
                                                                ) : (
                                                                    <Table size="small" aria-label="transactions">
                                                                        <TableHead>
                                                                            <TableRow sx={{ bgcolor: "white" }}>
                                                                                <TableCell sx={{ fontWeight: 600 }}>
                                                                                    Receipt / Voucher #
                                                                                </TableCell>
                                                                                <TableCell sx={{ fontWeight: 600 }}>
                                                                                    Issued Date
                                                                                </TableCell>
                                                                                <TableCell sx={{ fontWeight: 600 }}>
                                                                                    Payment Method
                                                                                </TableCell>
                                                                                <TableCell sx={{ fontWeight: 600 }}>
                                                                                    Reference
                                                                                </TableCell>
                                                                                <TableCell align="right" sx={{ fontWeight: 600 }}>
                                                                                    Amount
                                                                                </TableCell>
                                                                                <TableCell align="center" sx={{ fontWeight: 600 }}>
                                                                                    Action
                                                                                </TableCell>
                                                                            </TableRow>
                                                                        </TableHead>
                                                                        <TableBody>
                                                                            {txs.map((tx, txIdx) => {
                                                                                const vCode =
                                                                                    tx.documentCode ||
                                                                                    tx.parentReceiptCode ||
                                                                                    tx.voucherCode ||
                                                                                    tx.receiptNumber ||
                                                                                    String(tx.id || "");
                                                                                const txDate = tx.date || tx.IssuedDate;
                                                                                const pMethod = tx.paymentMethod || "-";
                                                                                const pRef = tx.reference || tx.paymentReference || "-";
                                                                                const txAmt = Number(tx.amount || 0);

                                                                                return (
                                                                                    <TableRow key={txIdx} sx={{ bgcolor: "white" }}>
                                                                                        <TableCell>
                                                                                            {vCode || "-"}
                                                                                        </TableCell>
                                                                                        <TableCell>
                                                                                            {formatDate(txDate)}
                                                                                        </TableCell>
                                                                                        <TableCell>{pMethod}</TableCell>
                                                                                        <TableCell>{pRef}</TableCell>
                                                                                        <TableCell
                                                                                            align="right"
                                                                                            sx={{ color: "success.main" }}
                                                                                        >
                                                                                            {formatCurrency(txAmt)}
                                                                                        </TableCell>
                                                                                        <TableCell align="center">
                                                                                            {vCode ? (
                                                                                                <Button
                                                                                                    size="small"
                                                                                                    variant="text"
                                                                                                    onClick={() => setPreviewCode(vCode)}
                                                                                                >
                                                                                                    View Voucher
                                                                                                </Button>
                                                                                            ) : (
                                                                                                "-"
                                                                                            )}
                                                                                        </TableCell>
                                                                                    </TableRow>
                                                                                );
                                                                            })}
                                                                        </TableBody>
                                                                    </Table>
                                                                )}
                                                            </Box>
                                                        </Collapse>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </TableBody>

                            {/* Grand Total Summary Footer Row */}
                            <TableFooter sx={{ bgcolor: "#f1f3f5" }}>
                                <TableRow>
                                    {detail && <TableCell />}
                                    <TableCell colSpan={4} sx={{ fontSize: "0.95rem" }}>
                                        Grand Total ({studentRecords.length.toLocaleString()} Students)
                                    </TableCell>
                                    <TableCell>-</TableCell>
                                    <TableCell align="right" sx={{ fontSize: "0.95rem" }}>
                                        {formatCurrency(summary.totalExpected)}
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{ fontSize: "0.95rem", color: "success.main" }}
                                    >
                                        {formatCurrency(summary.totalPaid)}
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{ fontSize: "0.95rem", color: "error.main" }}
                                    >
                                        {formatCurrency(summary.totalRemaining)}
                                    </TableCell>
                                    <TableCell align="center">
                                        -
                                    </TableCell>
                                </TableRow>
                            </TableFooter>
                        </Table>
                    </TableContainer>

                    {/* Pagination */}
                    <TablePagination
                        rowsPerPageOptions={[10, 25, 50, 100]}
                        component="div"
                        count={studentRecords.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={(_, newPage) => setPage(newPage)}
                        onRowsPerPageChange={(e) => {
                            setRowsPerPage(parseInt(e.target.value, 10));
                            setPage(0);
                        }}
                    />
                </Paper>
            )}

            {/* Document / Voucher Preview Drawer */}
            <Drawer
                anchor="right"
                open={Boolean(previewCode)}
                onClose={() => setPreviewCode(null)}
                PaperProps={{
                    sx: { width: { xs: "100%", sm: 600, md: 800 } },
                }}
            >
                <DrawerHeader>
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        sx={{ width: "100%", px: 2 }}
                    >
                        <Typography variant="h6">
                            Voucher Preview: {previewCode}
                        </Typography>
                        <IconButton onClick={() => setPreviewCode(null)} size="small">
                            <Close />
                        </IconButton>
                    </Stack>
                </DrawerHeader>
                <Divider />
                <Box sx={{ p: 2 }}>
                    {previewCode && (
                        <DocumentPreview3
                            handlePreviewClose={() => setPreviewCode(null)}
                            providedDocumentCode={previewCode}
                            type="L"
                            origin="reference"
                        />
                    )}
                </Box>
            </Drawer>
        </Stack>
    );
}
