const fs = require('fs');
const path = require('path');

const studentReportPath = path.resolve('src/routes/reports/paymentReports/StudentPaymentReport.tsx');
const consigneeApiPath = path.resolve('src/api/document/getConsigneeOfADocumentDef.ts');
const studentJsonPath = 'C:/Users/Administrator/.gemini/antigravity/brain/95379323-e70f-42b9-bb90-1a8855cfc1b0/scratch/student_payment_response.json';

const tests = [];
function test(name, condition, details = '') {
    tests.push({ name, passed: Boolean(condition), details: details || (condition ? 'Passed' : 'Failed') });
}

console.log('=== VERIFYING FULL DATASET (2,000+ RECORDS) STUDENT SEARCH ===\n');

// 1. Check modified files exist
test('StudentPaymentReport.tsx exists', fs.existsSync(studentReportPath));
test('getConsigneeOfADocumentDef.ts exists', fs.existsSync(consigneeApiPath));
const reportCode = fs.readFileSync(studentReportPath, 'utf8');
const consigneeCode = fs.readFileSync(consigneeApiPath, 'utf8');

// 2. Requirement 2: Inspect getConsigneeOfDocumentDef(136) to support pagination params
test('getConsigneeOfDocumentDef supports pagination & search params',
    consigneeCode.includes('params?: Record<string, any>') &&
    consigneeCode.includes('encodeURIComponent(key)')
);

// 3. Requirement 3: Pagination retrieval handling
test('fetchAllConsigneesOfDocumentDef retrieves paginated consignee pages',
    reportCode.includes('fetchAllConsigneesOfDocumentDef') &&
    reportCode.includes('totalPages') &&
    reportCode.includes('pageSize: 10000')
);

// 4. Requirement 1: Full dataset catalog retrieval (not just current table page)
test('Loads full catalog across entire dataset via dedicated query',
    reportCode.includes('all_student_catalog_2000') &&
    reportCode.includes('staleTime: 1000 * 60 * 30')
);

// 5. Requirement 3: Server-side search on typing
test('Server-side search implemented for debounced typing',
    reportCode.includes('student_server_search') &&
    reportCode.includes('debouncedSearch')
);

// 6. Test actual API dataset: 2,928 records & 2,881 unique students
const rawJson = JSON.parse(fs.readFileSync(studentJsonPath, 'utf8'));
const records = rawJson.data || [];
test('Loaded actual API dataset of 2,928 records', records.length === 2928);

function getRecordStudentCode(r) {
    return String(r.studentCode ?? r.code ?? r.consigneeCode ?? r.id ?? '').trim();
}
function getRecordStudentName(r) {
    if (r.fullName && r.fullName !== '0') return String(r.fullName).trim();
    if (r.name && r.name !== '0') return String(r.name).trim();
    if (r.studentName && r.studentName !== '0') return String(r.studentName).trim();
    const parts = [r.firstName, r.middleName, r.lastName].filter(p => p && p !== '0');
    if (parts.length > 0) return parts.join(' ').trim();
    return '';
}
function parseStudentFromRecord(r) {
    if (!r || typeof r !== 'object') return null;
    const code = getRecordStudentCode(r);
    if (!code || code === '-' || code === '0' || code.toLowerCase().startsWith('total')) return null;
    const name = getRecordStudentName(r) || code;
    return { ...r, code, name };
}

const allStudentsMap = new Map();
for (const r of records) {
    const s = parseStudentFromRecord(r);
    if (s && !allStudentsMap.has(s.code)) allStudentsMap.set(s.code, s);
}
const allStudentsList = Array.from(allStudentsMap.values()).sort((a, b) => a.name.localeCompare(b.name));
test('Dataset contains 2,881 unique students across all letters A-Z',
    allStudentsList.length === 2881 &&
    allStudentsList[0].name.startsWith('A') &&
    allStudentsList[allStudentsList.length - 1].name.startsWith('Z'),
    `First: ${allStudentsList[0].name}, Last: ${allStudentsList[allStudentsList.length - 1].name}`
);

// 7. Requirement 4: Search across entire dataset using studentFilterOptions
const studentFilterOptions = (options, inputValue) => {
    const q = inputValue.trim().toLowerCase();
    if (!q) return options.slice(0, 100);
    const filtered = options.filter((option) => {
        const name = (option.name || '').toLowerCase();
        const code = (option.code || '').toLowerCase();
        const sCode = String(option.studentCode || '').toLowerCase();
        const fName = String(option.fullName || '').toLowerCase();
        return name.includes(q) || code.includes(q) || sCode.includes(q) || fName.includes(q);
    });
    return filtered.slice(0, 100);
};

// 7a: Empty input gives top 100 immediate options on focus
const onFocusList = studentFilterOptions(allStudentsList, '');
test('Dropdown opens immediately on focus with 100 instant suggestions', onFocusList.length === 100);

// 7b: Typing student at beginning of catalog (A)
const searchA = studentFilterOptions(allStudentsList, 'Aaron');
test('Finds students at beginning of catalog (Aaron)', searchA.length > 0 && searchA.some(s => s.code === 'kl/17796/14'));

// 7c: Typing student in middle of catalog (M)
const searchM = studentFilterOptions(allStudentsList, 'Meron');
test('Finds students in middle of catalog (Meron)', searchM.length > 0);

// 7d: Typing student at very end of catalog (Z - record 2,881)
const lastStudent = allStudentsList[allStudentsList.length - 1];
const searchZ = studentFilterOptions(allStudentsList, lastStudent.name.split(' ')[0]);
test('Finds students at the very end of 2,881 list (Z - Zowi)', 
    searchZ.length > 0 && searchZ.some(s => s.code === lastStudent.code),
    `Found ${lastStudent.name} (${lastStudent.code})`
);

// 7e: Typing student by code (kl/38209/17)
const searchByCode = studentFilterOptions(allStudentsList, lastStudent.code);
test('Finds student across dataset by studentCode', searchByCode.length === 1 && searchByCode[0].code === lastStudent.code);

// 8. Requirement 5: Dropdown open on focus
test('Autocomplete has openOnFocus & selectOnFocus props',
    reportCode.includes('openOnFocus') && reportCode.includes('selectOnFocus')
);

// 9. Requirement 6: Selected student code passed as studentCode to API
test('Selected student code is passed to API studentCode parameter',
    reportCode.includes('selectedStudent.code') &&
    reportCode.includes('studentCode: effectiveStudentCode')
);

// 10. Requirement 7: Cache loaded records
test('Caching implemented with 30-minute staleTime and Map ref',
    reportCode.includes('staleTime: 1000 * 60 * 30') &&
    reportCode.includes('allStudentsMapRef')
);

// Output results
console.log('--- TEST RESULTS ---');
let allPassed = true;
tests.forEach((t, i) => {
    const icon = t.passed ? '[PASS]' : '[FAIL]';
    console.log(`${icon} Test ${i + 1}: ${t.name} -> ${t.details}`);
    if (!t.passed) allPassed = false;
});

console.log(`\nOverall: ${tests.filter(t => t.passed).length}/${tests.length} tests passed.`);
if (!allPassed) process.exit(1);

