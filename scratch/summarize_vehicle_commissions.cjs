const fs = require('fs');

const raw = fs.readFileSync('C:\\Users\\Administrator\\.gemini\\antigravity\\brain\\95379323-e70f-42b9-bb90-1a8855cfc1b0\\scratch\\student_payment_response.json', 'utf8');
const data = JSON.parse(raw);
const records = Array.isArray(data) ? data : (data.data || []);

const vehicles = {};

for (const r of records) {
    const vCode = r.vehicleCode || r.vehicle;
    if (!vCode) continue;

    if (!vehicles[vCode]) {
        vehicles[vCode] = {
            vehicleCode: vCode,
            vehicleName: r.vehicleName || '',
            vehicleTarga: r.vehicleTarga || '',
            driverName: r.driverName || '',
            students: [],
            totalExpected: 0,
            totalPaid: 0,
            totalCommission: 0,
            totalApprovedCommission: 0,
            commissionedMonths: 0,
            transactions: []
        };
    }

    const v = vehicles[vCode];
    v.students.push({
        studentCode: r.studentCode,
        fullName: r.fullName,
        studentClass: r.studentClass,
        studentSection: r.studentSection,
        monthlyPrice: r.monthlyPrice,
        totalExpected: r.totalExpected,
        totalPaid: r.totalPaid
    });
    v.totalExpected += (r.totalExpected || 0);
    v.totalPaid += (r.totalPaid || 0);

    if (Array.isArray(r.paymentInfo)) {
        for (const p of r.paymentInfo) {
            if (p.commissioned || (p.commissionAmount && p.commissionAmount > 0)) {
                v.totalCommission += (p.commissionAmount || 0);
                v.commissionedMonths++;
            }
            if (Array.isArray(p.transactions) && p.transactions.length > 0) {
                for (const tx of p.transactions) {
                    v.transactions.push({
                        studentCode: r.studentCode,
                        studentName: r.fullName,
                        month: p.payment,
                        commissionAmount: p.commissionAmount || 0,
                        commissioned: p.commissioned,
                        ...tx
                    });
                }
            }
        }
    }
}

console.log('Vehicle Commission Summary Breakdown:');
for (const [code, v] of Object.entries(vehicles)) {
    console.log(`Vehicle: ${code} - ${v.vehicleName} (Targa: ${v.vehicleTarga})`);
    console.log(`  Assigned Students: ${v.students.length}`);
    console.log(`  Total Expected: ${v.totalExpected}`);
    console.log(`  Total Paid: ${v.totalPaid}`);
    console.log(`  Total Commission: ${v.totalCommission}`);
    console.log(`  Commissioned Periods: ${v.commissionedMonths}`);
    console.log(`  Total Transactions Recorded: ${v.transactions.length}`);
    if (v.transactions.length > 0) {
        console.log('  Transactions sample:', v.transactions.slice(0, 3));
    }
    console.log('----------------------------------------------------');
}

