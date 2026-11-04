const fs = require('fs');

const raw = fs.readFileSync('C:\\Users\\Administrator\\.gemini\\antigravity\\brain\\95379323-e70f-42b9-bb90-1a8855cfc1b0\\scratch\\student_payment_response.json', 'utf8');
const data = JSON.parse(raw);
const records = Array.isArray(data) ? data : (data.data || []);

const vehicleMap = new Map();

for (const r of records) {
    const code = String(r.vehicleCode || r.vehicle || '').trim();
    const name = String(r.vehicleName || '').trim();
    const targa = String(r.vehicleTarga || '').trim();
    const driver = String(r.driverName || '').trim();

    if (code || name || targa) {
        const key = code || targa || name;
        if (!vehicleMap.has(key)) {
            vehicleMap.set(key, {
                code: code || key,
                name: name || code || targa,
                targa: targa || '',
                driver: driver || '',
                studentCount: 0,
                totalExpected: 0,
                totalPaid: 0,
                totalCommission: 0,
                commissionMonthsCount: 0
            });
        }
        const v = vehicleMap.get(key);
        v.studentCount++;
        v.totalExpected += (r.totalExpected || 0);
        v.totalPaid += (r.totalPaid || 0);

        if (Array.isArray(r.paymentInfo)) {
            for (const p of r.paymentInfo) {
                if (p.commissioned || (p.commissionAmount && p.commissionAmount > 0)) {
                    v.totalCommission += (p.commissionAmount || 0);
                    v.commissionMonthsCount++;
                }
            }
        }
    }
}

console.log('Unique Vehicles in entire dataset:', vehicleMap.size);
console.log(Array.from(vehicleMap.values()));

