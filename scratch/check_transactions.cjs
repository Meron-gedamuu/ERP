const fs = require('fs');

const raw = fs.readFileSync('C:\\Users\\Administrator\\.gemini\\antigravity\\brain\\95379323-e70f-42b9-bb90-1a8855cfc1b0\\scratch\\student_payment_response.json', 'utf8');
const data = JSON.parse(raw);

const records = Array.isArray(data) ? data : (data.data || []);
console.log('Total records:', records.length);

const voucherDefs = new Set();
const vehicles = new Set();
let commissionCount = 0;
let txCount = 0;

for (const rec of records) {
    if (rec.vehicle || rec.vehicleCode || rec.vehicleName || rec.vehicleTarga) {
        vehicles.add(JSON.stringify({
            code: rec.vehicleCode,
            name: rec.vehicleName,
            targa: rec.vehicleTarga,
            vehicle: rec.vehicle
        }));
    }
    if (Array.isArray(rec.paymentInfo)) {
        for (const p of rec.paymentInfo) {
            if (p.commissioned || p.commissionAmount) {
                commissionCount++;
            }
            if (Array.isArray(p.transactions)) {
                for (const tx of p.transactions) {
                    txCount++;
                    if (tx.voucherDefinition != null) {
                        voucherDefs.add(tx.voucherDefinition);
                    }
                    if (tx.voucherDefinitionCode != null) {
                        voucherDefs.add(tx.voucherDefinitionCode);
                    }
                    if (tx.documentDefinition != null) {
                        voucherDefs.add(tx.documentDefinition);
                    }
                }
            }
        }
    }
}

console.log('Unique Vehicles found in student payments:', vehicles.size);
console.log('Sample vehicles:', Array.from(vehicles).slice(0, 5));
console.log('Commission count in paymentInfo:', commissionCount);
console.log('Total transactions:', txCount);
console.log('Unique voucherDefinitions in transactions:', Array.from(voucherDefs));

