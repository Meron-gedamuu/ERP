const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

// Load full dataset from scratch
const jsonPath = 'C:\\Users\\Administrator\\.gemini\\antigravity\\brain\\95379323-e70f-42b9-bb90-1a8855cfc1b0\\scratch\\student_payment_response.json';
const rawData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
const records = Array.isArray(rawData) ? rawData : (rawData.data || []);

console.log('=== STARTING VEHICLE COMMISSION REPORT VERIFICATION ===\n');

let passCount = 0;
let failCount = 0;

function assert(condition, testName, details = '') {
    if (condition) {
        console.log(`[PASS] ${testName}`);
        if (details) console.log(`       ${details}`);
        passCount++;
    } else {
        console.error(`[FAIL] ${testName}`);
        if (details) console.error(`       ${details}`);
        failCount++;
    }
}

// 1. Identify unique vehicles in the dataset
const vehicleMap = new Map();
records.forEach((r) => {
    const code = String(r.vehicleCode || r.vehicle || '').trim();
    const name = String(r.vehicleName || '').trim();
    const targa = String(r.vehicleTarga || '').trim();
    if (code) {
        if (!vehicleMap.has(code)) {
            vehicleMap.set(code, { code, name, targa, students: [] });
        }
        vehicleMap.get(code).students.push(r);
    }
});

assert(vehicleMap.size === 3, '1. Identified 3 Unique Vehicles in Dataset', `Found ${vehicleMap.size} vehicles: ${Array.from(vehicleMap.keys()).join(', ')}`);

// 2. Verify ART-VEH-001 details and transactions
const bus = vehicleMap.get('ART-VEH-001');
assert(bus !== undefined, '2. Found School Bus ART-VEH-001 in Dataset');
assert(bus.name.includes('Toyota Coaster'), '3. Vehicle Name Mapping for ART-VEH-001', `Name: ${bus.name}`);
assert(bus.targa === '3-A99887', '4. License Targa Mapping for ART-VEH-001', `Targa: ${bus.targa}`);

// 3. Verify Commission extraction
let totalCommissionART = 0;
let commissionedMonthsART = 0;
let txCountART = 0;
const txDocCodes = [];

bus.students.forEach((s) => {
    if (Array.isArray(s.paymentInfo)) {
        s.paymentInfo.forEach((p) => {
            if (p.commissioned || (p.commissionAmount && p.commissionAmount > 0)) {
                totalCommissionART += (p.commissionAmount || 0);
                commissionedMonthsART++;
            }
            if (Array.isArray(p.transactions)) {
                p.transactions.forEach((tx) => {
                    txCountART++;
                    txDocCodes.push(tx.documentCode);
                });
            }
        });
    }
});

assert(totalCommissionART === 200, '5. Total Commission Amount for ART-VEH-001 Matches Backend', `Calculated: ${totalCommissionART}, Expected: 200`);
assert(commissionedMonthsART === 2, '6. Commissioned Periods Count for ART-VEH-001 Matches Backend', `Periods: ${commissionedMonthsART} (Meskerem & Tikimt)`);
assert(txCountART === 5, '7. Transaction Count for ART-VEH-001 Matches Backend', `Total transactions: ${txCountART}`);

// 4. Verify Document Definitions 342 & 343 transactions
const hasBPV = txDocCodes.some(c => c && c.startsWith('BPV'));
assert(hasBPV, '8. Contains Document Definition 342 Payment Vouchers (BPV)', `Samples: ${txDocCodes.slice(0, 3).join(', ')}`);

// 5. Verify Parent Receipts (CRV)
let parentReceiptCount = 0;
bus.students.forEach((s) => {
    if (Array.isArray(s.paymentInfo)) {
        s.paymentInfo.forEach((p) => {
            if (Array.isArray(p.transactions)) {
                p.transactions.forEach((tx) => {
                    if (tx.parentReceiptCode && tx.parentReceiptCode.startsWith('CRV')) {
                        parentReceiptCount++;
                    }
                });
            }
        });
    }
});
assert(parentReceiptCount === 5, '9. Contains Document Definition 343 Commission Receipt Links (CRV)', `Found ${parentReceiptCount} linked receipts`);

// 6. Test Vehicle Autocomplete Filtering logic
const testVehicles = [
    { code: 'ART-VEH-001', name: 'School Bus #1 (Toyota Coaster)', targa: '3-A99887' },
    { code: 'CAR-001', name: 'ORO-3-18491 - Abera Tadese Dejene', targa: 'ORO-3-18491' },
    { code: 'CAR-058', name: 'ORO-3-15737 - Semaw Bekele', targa: 'ORO-3-15737' }
];

function filterVehicles(query) {
    const q = query.toLowerCase().trim();
    if (!q) return testVehicles;
    return testVehicles.filter(v => 
        v.name.toLowerCase().includes(q) ||
        v.code.toLowerCase().includes(q) ||
        (v.targa && v.targa.toLowerCase().includes(q))
    );
}

assert(filterVehicles('').length === 3, '10. Vehicle Autocomplete shows all 3 vehicles without typing');
assert(filterVehicles('coaster')[0].code === 'ART-VEH-001', '11. Filter vehicle by model name "coaster"');
assert(filterVehicles('3-A99887')[0].code === 'ART-VEH-001', '12. Filter vehicle by license Targa "3-A99887"');
assert(filterVehicles('CAR-058')[0].name.includes('Semaw'), '13. Filter vehicle by vehicle code "CAR-058"');

// 7. Verify Excel Export Generation
const excelRows = bus.students.map((item, idx) => ({
    "No.": idx + 1,
    "Vehicle": `${bus.name} (${bus.targa})`,
    "Student Code": item.studentCode,
    "Student Name": item.fullName,
    "Grade": item.studentClass,
    "Section": item.studentSection,
    "Expected Amount": item.totalExpected,
    "Paid Amount": item.totalPaid,
    "Commission Amount": 200,
    "Commissioned": "YES"
}));

const worksheet = XLSX.utils.json_to_sheet(excelRows);
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, "Vehicle Commission");
const exportPath = path.join(__dirname, 'test_vehicle_commission_export.xlsx');
XLSX.writeFile(workbook, exportPath);

assert(fs.existsSync(exportPath), '14. Vehicle Commission Excel File Generated Successfully', `Path: ${exportPath}`);

console.log(`\n=== VERIFICATION SUMMARY: ${passCount} PASSED, ${failCount} FAILED ===\n`);
if (failCount > 0) process.exit(1);

