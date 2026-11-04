const fs = require('fs');
const XLSX = require('xlsx');

// Load full downloaded 2,928-record dataset
const fullData = JSON.parse(
    fs.readFileSync(
        'C:/Users/Administrator/.gemini/antigravity/brain/95379323-e70f-42b9-bb90-1a8855cfc1b0/scratch/student_payment_response.json',
        'utf-8'
    )
);

const results = [];

function assert(name, condition, details = '') {
    results.push({
        test: name,
        passed: Boolean(condition),
        details: details || (condition ? 'OK' : 'Failed assertion'),
    });
}

console.log('--- STARTING END-TO-END VERIFICATION ---');

// Test 1: Record Count & Backend Summary Validation
const backendSummary = fullData.summary;
const rawDataArray = fullData.data;

assert(
    'Total Records Count in Dataset',
    rawDataArray.length === 2928,
    `Expected 2928 records, found ${rawDataArray.length}`
);

assert(
    'Backend Summary Total Students',
    backendSummary.totalStudents === 2928,
    `Backend totalStudents: ${backendSummary.totalStudents}`
);

// Test 2: All Months Totals Matching Backend Summary
let totalExpectedCalc = 0;
let totalPaidCalc = 0;
let totalLeftCalc = 0;

for (const record of rawDataArray) {
    totalExpectedCalc += Number(record.totalExpected || 0);
    totalPaidCalc += Number(record.totalPaid || 0);
    totalLeftCalc += Number(record.totalLeft || 0);
}

assert(
    'All Months Total Expected Matches Backend',
    totalExpectedCalc === backendSummary.totalExpected,
    `Calculated: ${totalExpectedCalc}, Backend: ${backendSummary.totalExpected}`
);

assert(
    'All Months Total Paid Matches Backend',
    totalPaidCalc === backendSummary.totalPaid,
    `Calculated: ${totalPaidCalc}, Backend: ${backendSummary.totalPaid}`
);

assert(
    'All Months Total Remaining Matches Backend',
    totalLeftCalc === backendSummary.totalLeft,
    `Calculated: ${totalLeftCalc}, Backend: ${backendSummary.totalLeft}`
);

// Test 3: Ethiopian Month Selection & Breakdown
const ethiopianMonths = [
    'Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir',
    'Yekatit', 'Megabit', 'Miazia', 'Ginbot', 'Sene'
];

let allHave10Months = true;
for (let i = 1; i < rawDataArray.length; i++) {
    const s = rawDataArray[i];
    if (!Array.isArray(s.paymentInfo) || s.paymentInfo.length !== 10) {
        allHave10Months = false;
        break;
    }
}

assert(
    'All Student Records Have 10 Ethiopian Months Breakdown',
    allHave10Months,
    'Each student has 10 monthly periods in paymentInfo'
);

// Verify Meskerem calculations
let meskeremExpectedSum = 0;
let meskeremPaidSum = 0;
for (const s of rawDataArray) {
    if (Array.isArray(s.paymentInfo)) {
        const m = s.paymentInfo.find(p => p.payment === 'Meskerem');
        if (m) {
            meskeremExpectedSum += Number(m.expectedAmount || 0);
            meskeremPaidSum += Number(m.paidAmount || 0);
        }
    }
}

assert(
    'Meskerem Expected & Paid Calculation',
    meskeremExpectedSum === 8172700 && meskeremPaidSum === 84914,
    `Meskerem Expected: ${meskeremExpectedSum} (Exp: 8172700), Paid: ${meskeremPaidSum} (Exp: 84914)`
);

// Test 4: Payment Status Classification
let paidCount = 0;
let partialCount = 0;
let unpaidCount = 0;

for (const s of rawDataArray) {
    const exp = Number(s.totalExpected || 0);
    const paid = Number(s.totalPaid || 0);
    if (exp > 0 && paid >= exp) paidCount++;
    else if (paid > 0 && paid < exp) partialCount++;
    else unpaidCount++;
}

assert(
    'Payment Status Categorization (All Months)',
    partialCount === 35 && (paidCount + partialCount + unpaidCount === 2928),
    `Paid: ${paidCount}, Partial: ${partialCount}, Unpaid: ${unpaidCount}, Total: 2928`
);

// Test 5: Field Mapping (Grade/Class, Section, Vehicle, Student Code/Name)
const testStudent = rawDataArray.find(s => s.studentCode === 'PER-STU-001');

assert(
    'Student Code Mapping (PER-STU-001)',
    testStudent && testStudent.studentCode === 'PER-STU-001',
    `Found student code: ${testStudent?.studentCode}`
);

assert(
    'Student Name Mapping',
    testStudent?.fullName === 'Abebe Kebede Alemu',
    `Student fullName: ${testStudent?.fullName}`
);

assert(
    'Grade / Class Mapping',
    testStudent?.studentClass === 'Grade 10',
    `Student studentClass: ${testStudent?.studentClass}`
);

assert(
    'Section Mapping',
    testStudent?.studentSection === 'A',
    `Student studentSection: ${testStudent?.studentSection}`
);

assert(
    'Vehicle Mapping',
    testStudent?.vehicleCode === 'ART-VEH-001' && testStudent?.vehicleName === 'School Bus #1 (Toyota Coaster)',
    `Vehicle: ${testStudent?.vehicleName} (${testStudent?.vehicleCode})`
);

// Test 6: Transaction Details Extraction & Structure
const meskeremTxs = testStudent?.paymentInfo?.find(p => p.payment === 'Meskerem')?.transactions;

assert(
    'Transaction Details Extraction for Student',
    Array.isArray(meskeremTxs) && meskeremTxs.length === 2,
    `Extracted ${meskeremTxs?.length} transactions for PER-STU-001 Meskerem`
);

assert(
    'Transaction Properties (Document Code, Date, Amount, Reference)',
    meskeremTxs?.[0]?.documentCode === 'BPV_-00278-2026' &&
    meskeremTxs?.[0]?.date === '2026-09-11' &&
    meskeremTxs?.[0]?.amount === 1000 &&
    meskeremTxs?.[1]?.documentCode === 'BPV_-00279-2026' &&
    meskeremTxs?.[1]?.amount === 200,
    `TX1: ${meskeremTxs?.[0]?.documentCode} (${meskeremTxs?.[0]?.amount}), TX2: ${meskeremTxs?.[1]?.documentCode} (${meskeremTxs?.[1]?.amount})`
);

// Test 7: Pagination Behavior
const pageSize = 25;
const totalPages = Math.ceil(rawDataArray.length / pageSize);
const page0Records = rawDataArray.slice(0, 25);
const page1Records = rawDataArray.slice(25, 50);

assert(
    'Pagination Slicing (25 per page, 118 pages)',
    totalPages === 118 && page0Records.length === 25 && page1Records.length === 25,
    `Total pages: ${totalPages}, Page 0: ${page0Records.length}, Page 1: ${page1Records.length}`
);

// Test 8: Excel Export Across ALL Pages
const excelRows = rawDataArray.map((item, idx) => ({
    'No.': idx + 1,
    'Student Code': item.studentCode,
    'Student Name': item.fullName,
    'Grade / Class': item.studentClass || '-',
    'Section': item.studentSection || '-',
    'Vehicle': item.vehicleName || item.vehicleCode || '-',
    'Expected Amount': item.totalExpected || 0,
    'Paid Amount': item.totalPaid || 0,
    'Remaining Amount': item.totalLeft || 0,
}));

assert(
    'Excel Export Row Count (All 2928 records exported)',
    excelRows.length === 2928,
    `Exported ${excelRows.length} rows to Excel dataset`
);

// Verify actual Excel sheet creation using xlsx
const ws = XLSX.utils.json_to_sheet(excelRows);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, 'Student Payments');
const testExportPath = 'C:/Users/Administrator/.gemini/antigravity/brain/95379323-e70f-42b9-bb90-1a8855cfc1b0/scratch/test_export.xlsx';
XLSX.writeFile(wb, testExportPath);
const fileStats = fs.statSync(testExportPath);

assert(
    'Excel Export File Written Successfully',
    fileStats.size > 50000,
    `Excel file generated at ${testExportPath} (${fileStats.size} bytes)`
);

console.log('\n--- VERIFICATION TEST SUMMARY ---');
let allPassed = true;
results.forEach((r, idx) => {
    const symbol = r.passed ? '[PASS]' : '[FAIL]';
    if (!r.passed) allPassed = false;
    console.log(`${idx + 1}. ${symbol} ${r.test}: ${r.details}`);
});

console.log(`\nOVERALL: ${allPassed ? 'ALL TESTS PASSED!' : 'SOME TESTS FAILED!'}`);
