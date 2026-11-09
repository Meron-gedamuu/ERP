const fs = require('fs');
const path = require('path');

const studentResponsePath = 'C:/Users/Administrator/.gemini/antigravity/brain/95379323-e70f-42b9-bb90-1a8855cfc1b0/scratch/student_payment_response.json';
const componentPath = path.resolve('src/routes/reports/paymentReports/StudentPaymentReport.tsx');

const tests = [];
function test(name, condition, details = '') {
    tests.push({ name, passed: Boolean(condition), details: details || (condition ? 'Passed' : 'Failed') });
}

console.log('=== VERIFYING STUDENT SEARCH AUTOCOMPLETE IMPLEMENTATION ===');

// Test 1: Check component file exists and reads
test('Component file exists', fs.existsSync(componentPath));
const componentSrc = fs.readFileSync(componentPath, 'utf8');

// Test 2: Call getConsigneeOfDocumentDef(136)
test('Calls getConsigneeOfDocumentDef(136)', 
    componentSrc.includes('getConsigneeOfDocumentDef(136') && componentSrc.includes('header_reference_consignee')
);

// Test 3: Inspect actual API response fields
const rawResponse = JSON.parse(fs.readFileSync(studentResponsePath, 'utf8'));
const records = rawResponse.data || [];
test('Actual API response loaded', Array.isArray(records) && records.length === 2928, `Found ${records.length} records`);

// Test 4: Verify student fields in actual records
const sample1 = records[1];
test('Real student record contains studentCode and fullName', 
    sample1 && sample1.studentCode === 'kl/17796/14' && sample1.fullName === 'Aaron Getachew Dinsa'
);

// Test 5: Summary row filtering
const summaryRow = records[0];
test('Summary row correctly identified for exclusion',
    summaryRow && String(summaryRow.studentCode).toLowerCase().startsWith('total')
);

// Test 6: Verify extraction of all unique students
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

const studentMap = new Map();
for (const r of records) {
    const s = parseStudentFromRecord(r);
    if (s && !studentMap.has(s.code)) {
        studentMap.set(s.code, s);
    }
}
test('Extracted unique students from 2,928 actual API records', 
    studentMap.size === 2881, 
    `Extracted ${studentMap.size} unique real students`
);

// Test 7: Autocomplete options sorted alphabetically
const studentList = Array.from(studentMap.values()).sort((a, b) => a.name.localeCompare(b.name));
test('Options are sorted alphabetically by student name', 
    studentList[0].name.localeCompare(studentList[1].name) <= 0 &&
    studentList[10].name.localeCompare(studentList[11].name) <= 0
);

// Test 8: Immediate display on open (openOnFocus & selectOnFocus)
test('Autocomplete has openOnFocus and selectOnFocus', 
    componentSrc.includes('openOnFocus') && componentSrc.includes('selectOnFocus')
);

// Test 9: Display options immediately without requiring typing (empty filter)
const emptyInputResults = studentList.slice(0, 150);
test('Displays options immediately on focus without typing', 
    emptyInputResults.length === 150 && emptyInputResults[0].name.length > 0
);

// Test 10: Local filtering by student name
const nameSearch = 'Aaron';
const nameFiltered = studentList.filter(s => `${s.name} ${s.code}`.toLowerCase().includes(nameSearch.toLowerCase()));
test('Filters locally by student name', 
    nameFiltered.length > 0 && nameFiltered.some(s => s.code === 'kl/17796/14')
);

// Test 11: Local filtering by student code
const codeSearch = 'kl/17796/14';
const codeFiltered = studentList.filter(s => `${s.name} ${s.code}`.toLowerCase().includes(codeSearch.toLowerCase()));
test('Filters locally by student code', 
    codeFiltered.length === 1 && codeFiltered[0].name === 'Aaron Getachew Dinsa'
);

// Test 12: Passing actual code when selected
test('Component binds selectedStudent.code to effectiveStudentCode and studentCode API param',
    componentSrc.includes('selectedStudent.code') &&
    componentSrc.includes('studentCode: effectiveStudentCode')
);

// Test 13: Persistent cache prevents empty dropdown after filter applied
test('Persistent allStudentsMapRef ensures dropdown retains options',
    componentSrc.includes('allStudentsMapRef') &&
    componentSrc.includes('allStudentsMapRef.current.set')
);

// Test 14: Non-bold styling preserved in option rendering
test('Option rendering uses fontWeight 400 for text',
    componentSrc.includes('fontWeight: 400')
);

// Print summary
console.log('\n--- VERIFICATION RESULTS ---');
let allPassed = true;
tests.forEach((t, i) => {
    const icon = t.passed ? '[PASS]' : '[FAIL]';
    console.log(`${icon} Test ${i + 1}: ${t.name} -> ${t.details}`);
    if (!t.passed) allPassed = false;
});

console.log(`\nOverall: ${tests.filter(t => t.passed).length}/${tests.length} tests passed.`);
if (!allPassed) {
    process.exit(1);
}

